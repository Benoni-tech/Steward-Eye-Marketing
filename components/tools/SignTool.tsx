'use client';

import { useEffect, useRef, useState } from 'react';
import { DownIcon, Seg, loadPhoto, saveDataUrl, usePrintOnly, useToast } from './shared';
import type { OpenPdf, PageSize, Stamp } from './pdf';

/* Sign online: draw, type or upload a signature. Download it as a PNG, or place it on a PDF or a photo of a page
   and save a signed PDF. Nothing is uploaded: the signature and the document stay in this browser. */

type Goal = 'only' | 'doc';
type Mode = 'draw' | 'type' | 'upload';
type FontKey = 'dancing' | 'caveat' | 'homemade';
type Placed = { id: number; page: number; type: 'sig' | 'text'; src?: string; text?: string; x: number; y: number; size: number };
type Doc = { kind: 'sample' } | { kind: 'image'; name: string; src: string; size: PageSize } | ({ kind: 'pdf' } & OpenPdf);

const INKS = [['#111111', 'Black ink'], ['#1E3A8A', 'Blue ink']] as const;
// the CSS variables come from next/font on the page (self-hosted, so visitors never call Google)
const FONTS: Record<FontKey, { label: string; cssVar: string; fallback: string }> = {
  dancing: { label: 'Classic', cssVar: '--font-dancing', fallback: "'Dancing Script'" },
  caveat: { label: 'Casual', cssVar: '--font-caveat', fallback: "'Caveat'" },
  homemade: { label: 'Handwritten', cssVar: '--font-homemade', fallback: "'Homemade Apple'" },
};
const PAD_W = 1000, PAD_H = 340;
const A4 = 1 / 1.414;
const TEXT_FONT = 'var(--font-urbanist), Urbanist, Arial, sans-serif';

function Sample() {
  return (
    <div className="sg-sample">
      <h4>Service agreement</h4>
      <p>This agreement is between <b>Ama&apos;s Perfumes</b> (“the client”) and <b>Kofi Designs</b> (“the designer”), made on 15 November 2026.</p>
      <p><b>1. Work.</b> The designer will create a logo, business cards and a price list for the client.</p>
      <p><b>2. Fee.</b> GH₵2,400 in total: half before work starts and half on delivery, paid by MoMo.</p>
      <p><b>3. Timing.</b> First designs within 7 days. Two rounds of changes are included.</p>
      <p><b>4. Ownership.</b> The client owns the final designs once fully paid.</p>
      <p><b>5. Ending early.</b> Either side may end this agreement in writing. Work already done is paid for.</p>
      <div className="sg-lines"><div>Client signature and date</div><div>Designer signature and date</div></div>
    </div>
  );
}

/** One page with what's placed on it. Used on screen (interactive) and for printing the sample. */
function PageView({ ratio, bg, items, sel, onDown, onKey, pageRef }: {
  ratio: number; bg: React.ReactNode; items: Placed[]; sel: number | null;
  onDown?: (e: React.PointerEvent<HTMLDivElement>) => void; onKey?: (e: React.KeyboardEvent<HTMLDivElement>, id: number) => void; pageRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div className="sg-doc" ref={pageRef} onPointerDown={onDown} style={{ aspectRatio: String(ratio) }}>
      {bg}
      {items.map((it) => (
        <div key={it.id} data-id={it.id} className={'sg-placed' + (sel === it.id ? ' sel' : '')}
          style={{ left: `${it.x}%`, top: `${it.y}%`, ...(it.type === 'sig' ? { width: `${it.size}%` } : { fontSize: `calc(${it.size} * 100cqw / 600)`, fontFamily: TEXT_FONT }) }}
          tabIndex={onDown ? 0 : undefined} role={onDown ? 'button' : undefined}
          aria-label={onDown ? `${it.type === 'sig' ? 'Signature' : it.text}. Drag or use the arrow keys to move.` : undefined}
          onKeyDown={onKey ? (e) => onKey(e, it.id) : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the signature is a data: URL made on this device */}
          {it.type === 'sig' ? <img src={it.src} alt="" /> : it.text}
        </div>
      ))}
    </div>
  );
}

export default function SignTool() {
  const [goal, setGoal] = useState<Goal>('only');
  const [mode, setMode] = useState<Mode>('draw');
  const [ink, setInk] = useState<string>(INKS[0][0]);
  const [font, setFont] = useState<FontKey>('dancing');
  const [name, setName] = useState('');
  const [upl, setUpl] = useState<string | null>(null);
  const [ver, setVer] = useState(0); // bumps when the drawing changes
  const [sig, setSig] = useState<string | null>(null);
  const [doc, setDoc] = useState<Doc>({ kind: 'sample' });
  const [page, setPage] = useState(0);
  const [pageImgs, setPageImgs] = useState<Record<number, string>>({});
  const [items, setItems] = useState<Placed[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [err, setErr] = useState({ up: '', doc: '' });
  const [busy, setBusy] = useState('');
  const [toastView, toast] = useToast();
  const [printArea, printOnly] = usePrintOnly();
  const root = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<number[][][]>([]);
  const drawing = useRef(false);
  const pageEl = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const nid = useRef(1);

  // real family names of the self-hosted fonts, for drawing on a canvas
  const cssFont = (v: string, fb: string) => (root.current ? getComputedStyle(root.current).getPropertyValue(v).trim() : '') || fb;
  const family = (k: FontKey) => cssFont(FONTS[k].cssVar, FONTS[k].fallback);

  /* ----- drawing pad ----- */
  const ctx = () => pad.current?.getContext('2d') ?? null;
  const seg = (a: number[], b: number[]) => {
    const x = ctx(); if (!x) return;
    x.strokeStyle = ink; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
  };
  const redraw = () => { const x = ctx(); if (!x) return; x.clearRect(0, 0, PAD_W, PAD_H); strokes.current.forEach((s) => { if (s.length === 1) seg(s[0], s[0]); for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]); }); };
  useEffect(redraw, [ink, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) * PAD_W) / r.width, ((e.clientY - r.top) * PAD_H) / r.height]; };
  const padDown = (e: React.PointerEvent<HTMLCanvasElement>) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const p = pos(e); strokes.current.push([p]); seg(p, p); };
  const padMove = (e: React.PointerEvent<HTMLCanvasElement>) => { if (!drawing.current) return; const s = strokes.current[strokes.current.length - 1]; const p = pos(e); seg(s[s.length - 1], p); s.push(p); };
  const padUp = () => { if (drawing.current) setVer((v) => v + 1); drawing.current = false; };
  const clearPad = () => { strokes.current = []; redraw(); setVer((v) => v + 1); };

  /* ----- the signature as a cropped, transparent image ----- */
  useEffect(() => {
    let live = true;
    (async () => {
      let out: string | null = null;
      if (mode === 'upload') out = upl;
      else if (mode === 'type') {
        const t = name.trim();
        if (t) {
          const f = `96px ${family(font)}, cursive`;
          try { await document.fonts.load(f, t); } catch { /* draw with whatever is ready */ }
          const m = document.createElement('canvas').getContext('2d')!; m.font = f;
          const c = document.createElement('canvas'); c.width = Math.ceil(m.measureText(t).width) + 60; c.height = 170;
          const y = c.getContext('2d')!; y.font = f; y.fillStyle = ink; y.textBaseline = 'middle'; y.fillText(t, 30, 90);
          out = c.toDataURL('image/png');
        }
      } else if (strokes.current.length && pad.current) {
        const all = strokes.current.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), m = 12;
        const x0 = Math.max(0, Math.min(...xs) - m), y0 = Math.max(0, Math.min(...ys) - m);
        const x1 = Math.min(PAD_W, Math.max(...xs) + m), y1 = Math.min(PAD_H, Math.max(...ys) + m);
        const c = document.createElement('canvas'); c.width = Math.max(1, x1 - x0); c.height = Math.max(1, y1 - y0);
        c.getContext('2d')!.drawImage(pad.current, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
        out = c.toDataURL('image/png');
      }
      if (live) setSig(out);
    })();
    return () => { live = false; };
  }, [mode, ink, font, name, upl, ver]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- signature photo: the paper turns transparent, the ink stays ----- */
  const onSigFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setErr((x) => ({ ...x, up: '' }));
    try {
      const { src } = await loadPhoto(f, 8 * 1024 * 1024, 900);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const x = c.getContext('2d')!; x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height);
        for (let i = 0; i < d.data.length; i += 4) if ((d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3 > 185) d.data[i + 3] = 0;
        x.putImageData(d, 0, 0);
        setUpl(c.toDataURL('image/png'));
        toast('Signature ready');
      };
      im.src = src;
    } catch (m) { setErr((x) => ({ ...x, up: String(m).replace('Use a PDF, or a JPG or PNG photo of the page.', 'Use a JPG or PNG photo of your signature.') })); }
  };

  /* ----- the document: a PDF or a photo of a page ----- */
  const resetDoc = (d: Doc) => { setDoc(d); setPage(0); setPageImgs({}); setItems([]); setSel(null); };
  const onDocFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setErr((x) => ({ ...x, doc: '' }));
    if (/\.(docx?|odt|pages|rtf)$/i.test(f.name)) { setErr((x) => ({ ...x, doc: 'Word files can’t be opened here. In Word choose File, Save as, PDF, then upload the PDF.' })); return; }
    setBusy('Opening…');
    try {
      const { isPdf, openPdf } = await import('./pdf');
      if (isPdf(f)) {
        const p = await openPdf(f);
        resetDoc({ kind: 'pdf', ...p });
        toast(p.sizes.length > 1 ? `${p.sizes.length} pages opened. Now place your signature.` : 'PDF opened. Now place your signature.');
      } else {
        const ph = await loadPhoto(f);
        resetDoc({ kind: 'image', name: f.name, src: ph.src, size: { w: ph.w, h: ph.h } });
        toast('Page added. Now place your signature.');
      }
    } catch (m) { setErr((x) => ({ ...x, doc: typeof m === 'string' ? m : 'That file couldn’t be opened. Try another.' })); }
    finally { setBusy(''); }
  };
  // draw PDF pages as they're needed (and the next one, so turning the page is quick)
  useEffect(() => {
    if (doc.kind !== 'pdf') return;
    let live = true;
    for (const i of [page, page + 1]) {
      if (i >= doc.sizes.length || pageImgs[i]) continue;
      doc.render(i).then((src) => { if (live) setPageImgs((m) => ({ ...m, [i]: src })); }).catch(() => { if (live && i === page) toast('That page couldn’t be shown.'); });
    }
    return () => { live = false; };
  }, [doc, page, pageImgs]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = doc.kind === 'pdf' ? doc.sizes.length : 1;
  const ratio = doc.kind === 'pdf' ? doc.sizes[page].w / doc.sizes[page].h : doc.kind === 'image' ? doc.size.w / doc.size.h : A4;
  const bg =
    doc.kind === 'sample' ? <Sample />
    // eslint-disable-next-line @next/next/no-img-element -- pages are drawn on this device as data: URLs
    : doc.kind === 'image' ? <img className="sg-page" src={doc.src} alt="Your document" />
    // eslint-disable-next-line @next/next/no-img-element -- pages are drawn on this device as data: URLs
    : pageImgs[page] ? <img className="sg-page" src={pageImgs[page]} alt={`Page ${page + 1} of your document`} />
    : <div className="sg-loading">Loading page {page + 1}…</div>;

  /* ----- placing things on the page ----- */
  const add = (it: Omit<Placed, 'id' | 'page'>) => { const id = nid.current++; setItems((a) => [...a, { ...it, id, page }]); setSel(id); setTab('preview'); };
  const addSig = () => {
    if (!sig) { toast(mode === 'type' ? 'Type your name first' : mode === 'upload' ? 'Upload your signature first' : 'Draw your signature first'); return; }
    add({ type: 'sig', src: sig, x: 28, y: 84, size: 28 });
  };
  const addName = () => { if (!name.trim()) { toast('Type your name first'); return; } add({ type: 'text', text: name.trim(), x: 28, y: 90.5, size: 14 }); };
  const addDate = () => add({ type: 'text', text: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), x: 28, y: 94.5, size: 13 });
  const move = (id: number, x: number, y: number) => setItems((a) => a.map((i) => (i.id === id ? { ...i, x: Math.min(97, Math.max(3, x)), y: Math.min(98, Math.max(2, y)) } : i)));
  const remove = (id: number) => { setItems((a) => a.filter((i) => i.id !== id)); setSel(null); };

  const docDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
    if (!el) { setSel(null); return; }
    const id = +el.dataset.id!;
    setSel(id); drag.current = id;
    e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault();
  };
  useEffect(() => {
    const d = pageEl.current; if (!d) return;
    const mv = (e: PointerEvent) => { if (drag.current === null) return; const r = d.getBoundingClientRect(); move(drag.current, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); };
    const upE = () => { drag.current = null; };
    d.addEventListener('pointermove', mv); d.addEventListener('pointerup', upE); d.addEventListener('pointercancel', upE);
    return () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', upE); d.removeEventListener('pointercancel', upE); };
  }, [goal]);
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>, id: number) => {
    const it = items.find((i) => i.id === id); if (!it) return;
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (d) { move(id, it.x + d[0], it.y + d[1]); e.preventDefault(); }
    if (e.key === 'Delete' || e.key === 'Backspace') { remove(id); e.preventDefault(); }
  };
  const onPage = items.filter((i) => i.page === page);
  const selected = items.find((i) => i.id === sel);
  const goPage = (n: number) => { setPage(Math.min(pages - 1, Math.max(0, n))); setSel(null); };

  /* ----- downloads ----- */
  const download = async (white: boolean) => {
    if (!sig) { toast('Make your signature first'); return; }
    let url = sig;
    if (white) {
      const im = new Image(); im.src = sig; await im.decode();
      const c = document.createElement('canvas'), p = 24; c.width = im.width + p * 2; c.height = im.height + p * 2;
      const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, p, p);
      url = c.toDataURL('image/png');
    }
    saveDataUrl(url, white ? 'my-signature-white.png' : 'my-signature.png');
    toast('Saved to your downloads');
  };

  /** Everything placed, as images with their position, ready to write into the PDF. */
  const toStamps = async (): Promise<Stamp[]> => {
    const out: Stamp[] = [];
    const textFam = cssFont('--font-urbanist', 'Urbanist');
    for (const it of items) {
      if (it.type === 'sig' && it.src) {
        const im = new Image(); im.src = it.src; await im.decode();
        const w = it.size / 100;
        out.push({ page: it.page, png: it.src, cx: it.x / 100, cy: it.y / 100, w, h: (w * im.height) / im.width });
      } else if (it.text) {
        // text is drawn the way it looks on screen, then placed as an image
        const F = 96, f = `600 ${F}px ${textFam}, Arial, sans-serif`;
        try { await document.fonts.load(f, it.text); } catch { /* use what's ready */ }
        const m = document.createElement('canvas').getContext('2d')!; m.font = f;
        const c = document.createElement('canvas'); c.width = Math.ceil(m.measureText(it.text).width) + 16; c.height = Math.round(F * 1.3);
        const x = c.getContext('2d')!; x.font = f; x.fillStyle = '#111'; x.textBaseline = 'middle'; x.fillText(it.text, 8, c.height / 2);
        const em = it.size / 600; // the font size as a share of the page width
        out.push({ page: it.page, png: c.toDataURL('image/png'), cx: it.x / 100, cy: it.y / 100, w: (c.width / F) * em, h: (c.height / F) * em });
      }
    }
    return out;
  };
  const savePdf = async () => {
    if (!items.some((i) => i.type === 'sig')) { toast('Add your signature to the page first'); return; }
    if (doc.kind === 'sample') {
      printOnly(<PageView ratio={A4} bg={<Sample />} items={items} sel={null} />, 'Signed document');
      toast('Choose “Save as PDF” in the print window');
      return;
    }
    setBusy('Saving…');
    try {
      const { stampPdf, stampImage, savePdfBytes } = await import('./pdf');
      const stamps = await toStamps();
      const bytes = doc.kind === 'pdf' ? await stampPdf(doc.bytes, stamps) : await stampImage(doc.src, doc.size, stamps);
      savePdfBytes(bytes, doc.name.replace(/\.[^.]+$/, '') + '-signed.pdf');
      toast('Signed PDF saved to your downloads');
    } catch { toast('That didn’t work. Please try again.'); }
    finally { setBusy(''); }
  };

  return (
    <div className="rg-tool sg" data-tab={tab} ref={root}>
      <div className="rg-tabs" role="group" aria-label="Show">
        <button type="button" aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>Make it</button>
        <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>{goal === 'doc' ? 'The page' : 'Preview'}</button>
      </div>

      <form className="rg-ctrl" onSubmit={(e) => e.preventDefault()} noValidate>
        <div className="rg-f"><span>What do you need?</span><Seg label="What do you need?" opts={[['only', 'Just my signature'], ['doc', 'Sign a document']] as const} value={goal} onChange={(v) => { setGoal(v); setSel(null); }} /></div>

        <fieldset>
          <legend><i>1</i>Make your signature</legend>
          <Seg label="How to make it" opts={[['draw', 'Draw'], ['type', 'Type'], ['upload', 'Upload']] as const} value={mode} onChange={setMode} />
          {mode === 'draw' && (
            <div className="rg-f">
              <div className="sg-padwrap">
                <canvas ref={pad} width={PAD_W} height={PAD_H} className="sg-pad" aria-label="Signature pad. Draw your signature with your finger, pen or mouse."
                  onPointerDown={padDown} onPointerMove={padMove} onPointerUp={padUp} onPointerCancel={padUp} />
                <span className="sg-line" aria-hidden="true">Sign above the line</span>
              </div>
              <button type="button" className="rg-mini ghost sg-clear" onClick={clearPad}>Clear</button>
            </div>
          )}
          {(mode === 'type' || goal === 'doc') && (
            <label className="rg-f"><span>Your full name</span><input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ama Mensah" autoComplete="name" /></label>
          )}
          {mode === 'type' && (
            <div className="rg-f">
              <span>Style</span>
              <div className="sg-fonts" role="group" aria-label="Signature style">
                {(Object.keys(FONTS) as FontKey[]).map((k) => (
                  <button key={k} type="button" aria-pressed={font === k} onClick={() => setFont(k)}>
                    <b style={{ fontFamily: `var(${FONTS[k].cssVar}), cursive`, color: ink }}>{name.trim() || 'Your name'}</b>
                    <small>{FONTS[k].label}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
          {mode === 'upload' && (
            <div className="rg-f">
              <span id="sg-up-l">Photo of your signature</span>
              <div className="rg-logo">
                <span className={'rg-thumb wide' + (upl ? ' has' : '')} style={upl ? { backgroundImage: `url("${upl}")` } : undefined} aria-hidden="true" />
                <label className="rg-mini">{upl ? 'Change' : 'Upload'}<input type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif" onChange={onSigFile} aria-labelledby="sg-up-l" /></label>
              </div>
              <small className="rg-hint">Sign on white paper with a dark pen and take a clear photo. We remove the paper for you.</small>
              {err.up && <em className="rg-err" role="alert">{err.up}</em>}
            </div>
          )}
          {mode !== 'upload' && (
            <div className="rg-f">
              <span id="sg-ink-l">Ink</span>
              <div className="rg-cols" role="group" aria-labelledby="sg-ink-l">
                {INKS.map(([c, l]) => <button key={c} type="button" aria-pressed={ink === c} aria-label={l} style={{ background: c }} onClick={() => setInk(c)} />)}
              </div>
            </div>
          )}
        </fieldset>

        {goal === 'doc' && (
          <>
            <fieldset>
              <legend><i>2</i>Add the document</legend>
              <div className="rg-logo">
                <label className={'rg-mini' + (busy === 'Opening…' ? ' wait' : '')}>{busy === 'Opening…' ? 'Opening…' : doc.kind === 'sample' ? 'Upload PDF or photo' : 'Change document'}
                  <input type="file" accept="application/pdf,.pdf,image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif" onChange={onDocFile} aria-describedby="sg-doc-hint" disabled={!!busy} />
                </label>
                {doc.kind !== 'sample' && <button type="button" className="rg-mini ghost" onClick={() => resetDoc({ kind: 'sample' })}>Use the sample</button>}
              </div>
              <small className="rg-hint" id="sg-doc-hint">
                {doc.kind === 'sample' ? 'Showing a sample agreement. Upload your own PDF, or a photo or screenshot of the page (up to 25 MB).'
                  : <>Opened <b>{doc.name}</b>{doc.kind === 'pdf' && pages > 1 ? `, ${pages} pages` : ''}.</>}
              </small>
              {err.doc && <em className="rg-err" role="alert">{err.doc}</em>}
            </fieldset>
            <fieldset>
              <legend><i>3</i>Place it on the page</legend>
              <div className="sg-adds">
                <button type="button" className="rg-pill" onClick={addSig}>+ Signature</button>
                <button type="button" className="rg-pill" onClick={addName}>+ Your name</button>
                <button type="button" className="rg-pill" onClick={addDate}>+ Today&apos;s date</button>
              </div>
              <small className="rg-hint">{pages > 1 ? `Adds to the page you're looking at (page ${page + 1}). ` : ''}Drag anything on the page to move it. Tap it to resize or remove it.</small>
            </fieldset>
          </>
        )}
      </form>

      <div className="rg-prev">
        {goal === 'only' ? (
          <div className="rg-paperwrap sg-only">
            <div className="sg-check">
              {/* eslint-disable-next-line @next/next/no-img-element -- the signature is a data: URL made on this device */}
              {sig ? <img src={sig} alt="Your signature" /> : <p>Your signature shows here.<br />Draw, type or upload it.</p>}
            </div>
          </div>
        ) : (
          <div className="rg-paperwrap sg-pages">
            <PageView ratio={ratio} bg={bg} items={onPage} sel={sel} onDown={docDown} onKey={onKey} pageRef={pageEl} />
            {pages > 1 && (
              <div className="sg-pagenav" role="group" aria-label="Pages">
                <button type="button" onClick={() => goPage(page - 1)} disabled={page === 0} aria-label="Previous page">‹</button>
                <span aria-live="polite">Page {page + 1} of {pages}{items.some((i) => i.page !== page) ? ' · signed on other pages too' : ''}</span>
                <button type="button" onClick={() => goPage(page + 1)} disabled={page === pages - 1} aria-label="Next page">›</button>
              </div>
            )}
          </div>
        )}
        <div className="rg-acts">
          {goal === 'only' ? (
            <>
              <div className="rg-sum"><small>Transparent PNG</small><b>{sig ? 'Ready' : 'Not yet'}</b><span>Works on Word, Canva and PDFs</span></div>
              <button type="button" className="cta-w sm" onClick={() => download(false)}><span>Download PNG</span><i aria-hidden="true"><DownIcon /></i></button>
              <button type="button" className="rg-new" onClick={() => download(true)}>Download on a white background instead</button>
            </>
          ) : (
            <>
              {selected ? (
                <div className="sg-seltools">
                  <label><span>Size</span><input type="range" min={8} max={selected.type === 'sig' ? 60 : 30} value={selected.size}
                    onChange={(e) => setItems((a) => a.map((i) => (i.id === selected.id ? { ...i, size: +e.target.value } : i)))} aria-label="Size" /></label>
                  <button type="button" className="rg-mini ghost dark" onClick={() => remove(selected.id)}>Remove</button>
                </div>
              ) : (
                <div className="rg-sum"><small>On the document</small><b>{items.length ? `${items.length} item${items.length > 1 ? 's' : ''}` : 'Nothing yet'}</b><span>{items.length ? 'Tap one to resize it' : 'Add your signature on the left'}</span></div>
              )}
              <button type="button" className="cta-w sm" onClick={savePdf} disabled={!!busy} aria-busy={busy === 'Saving…'}>
                <span>{busy === 'Saving…' ? 'Saving…' : 'Save signed PDF'}</span><i aria-hidden="true"><DownIcon /></i>
              </button>
            </>
          )}
        </div>
      </div>
      {toastView}
      {printArea}
    </div>
  );
}
