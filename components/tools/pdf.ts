'use client';

/* PDF support for "Sign online", all in the browser (nothing is uploaded).
   Reading: Mozilla's PDF.js draws each page so people can see where to sign.
   Writing: pdf-lib stamps the signature, name and date into the ORIGINAL file, so the text stays sharp and searchable.
   Both libraries are loaded only when someone opens or saves a PDF. */

export type PageSize = { w: number; h: number };
export type OpenPdf = { name: string; bytes: Uint8Array; sizes: PageSize[]; render: (i: number) => Promise<string> };
/** Something to put on a page. cx and cy are the centre as a fraction of the page's width and height;
    w and h are fractions of the page's WIDTH (so they keep their shape on any page size). */
export type Stamp = { page: number; png: string; cx: number; cy: number; w: number; h: number };

export const MAX_PDF = 25 * 1024 * 1024;
export const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

export async function openPdf(file: File): Promise<OpenPdf> {
  if (file.size > MAX_PDF) throw 'That PDF is over 25 MB. Try a smaller file.';
  // the "legacy" build also works on older phones
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString();
  const bytes = new Uint8Array(await file.arrayBuffer());
  let pdf: Awaited<ReturnType<typeof pdfjs.getDocument>['promise']>;
  try {
    // PDF.js takes ownership of the buffer it's given, so it gets a copy and we keep the original for saving
    pdf = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  } catch (e) {
    const name = (e as { name?: string })?.name;
    if (name === 'PasswordException') throw 'This PDF is locked with a password. Open it, save a copy without the password, then upload that.';
    throw 'That PDF couldn’t be opened. It may be damaged. Try saving it again as a PDF.';
  }
  const sizes: PageSize[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const vp = (await pdf.getPage(i)).getViewport({ scale: 1 });
    sizes.push({ w: vp.width, h: vp.height });
  }
  const render = async (i: number) => {
    const page = await pdf.getPage(i + 1);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: Math.min(3, 1400 / base.width) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
    return canvas.toDataURL('image/jpeg', 0.9);
  };
  return { name: file.name, bytes, sizes, render };
}

/** Puts the stamps into a PDF and returns the new file. */
async function stamp(bytes: Uint8Array | null, build: ((doc: import('pdf-lib').PDFDocument) => Promise<void>) | null, stamps: Stamp[]) {
  const { PDFDocument, degrees } = await import('pdf-lib');
  let doc: import('pdf-lib').PDFDocument;
  if (bytes) {
    try { doc = await PDFDocument.load(bytes); }
    // "protected" PDFs (no password to open, but marked read-only) still open this way
    catch { doc = await PDFDocument.load(bytes, { ignoreEncryption: true }); }
  } else {
    doc = await PDFDocument.create();
    await build!(doc);
  }
  for (const s of stamps) {
    const page = doc.getPage(s.page);
    const rot = (((page.getRotation().angle % 360) + 360) % 360) as 0 | 90 | 180 | 270;
    const box = page.getCropBox();
    const W = box.width, H = box.height;
    // size of the page as it's shown (a page turned 90° is shown sideways)
    const DW = rot % 180 ? H : W, DH = rot % 180 ? W : H;
    const dw = s.w * DW, dh = s.h * DW;
    const left = s.cx * DW - dw / 2, bottom = s.cy * DH + dh / 2; // the stamp's bottom-left corner, measured from the top-left
    // shown position (from top-left) to PDF position (from bottom-left, before the page's rotation)
    const [u, v] =
      rot === 0 ? [box.x + left, box.y + H - bottom]
      : rot === 90 ? [box.x + bottom, box.y + left]
      : rot === 180 ? [box.x + W - left, box.y + bottom]
      : [box.x + W - bottom, box.y + H - left];
    const img = await doc.embedPng(s.png);
    page.drawImage(img, { x: u, y: v, width: dw, height: dh, rotate: degrees(rot) });
  }
  return doc.save();
}

export const stampPdf = (bytes: Uint8Array, stamps: Stamp[]) => stamp(bytes, null, stamps);

/** A one-page PDF (A4 wide) from a photo of a page, then stamped. */
export function stampImage(src: string, size: PageSize, stamps: Stamp[]) {
  return stamp(null, async (doc) => {
    const img = src.startsWith('data:image/png') ? await doc.embedPng(src) : await doc.embedJpg(src);
    const w = 595.28, h = (w * size.h) / size.w;
    doc.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
  }, stamps);
}

export function savePdfBytes(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
