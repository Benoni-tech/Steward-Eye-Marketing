import type { NextRequest } from 'next/server';
import { randomUUID } from 'node:crypto';
import { handle, ok, HttpError, clientIp } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { firebaseApp, firebaseConfigured } from '@/lib/firebase';

export const runtime = 'nodejs';

const MAX = 5 * 1024 * 1024; // 5 MB
// The file's first bytes decide its type, not its name or what the browser says
const sniff = (b: Buffer): { ext: string; type: string } | null => {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', type: 'image/png' };
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
};

/** Admin only: uploads a blog image to Firebase Storage and returns its public link. */
export const POST = handle(async (req: NextRequest) => {
  const me = await requireAdmin();
  rateLimit('upload:' + clientIp(req), 40, 60 * 60_000);
  if (!firebaseConfigured()) throw new HttpError(503, 'Image uploads need the Firebase settings. Paste an image link for now.');
  if (Number(req.headers.get('content-length') || 0) > MAX + 64 * 1024) throw new HttpError(413, 'Images must be 5 MB or smaller.');
  if (!(req.headers.get('content-type') || '').startsWith('multipart/form-data')) throw new HttpError(415, 'Send the image as a file.');

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof Blob)) throw new HttpError(400, 'Choose an image.');
  if (file.size > MAX) throw new HttpError(413, 'Images must be 5 MB or smaller.');
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind) throw new HttpError(415, 'Use a JPG, PNG or WebP image.');

  const now = new Date();
  const path = `blog/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}.${kind.ext}`;
  const token = randomUUID();
  const { getStorage } = await import('firebase-admin/storage');
  const bucket = getStorage(await firebaseApp()).bucket();
  await bucket.file(path).save(buf, {
    resumable: false,
    contentType: kind.type,
    metadata: { cacheControl: 'public, max-age=31536000, immutable', metadata: { firebaseStorageDownloadTokens: token, uploadedBy: me.email } },
  });
  // A token link works without opening the bucket to the public. storage.rules still blocks all browser access.
  const url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
  return ok({ url }, 201);
});
