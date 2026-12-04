import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { postSchema } from '@/lib/validation';
import { preparePost, uniqueSlug } from '@/lib/post-save';
import { renderMarkdown } from '@/lib/markdown';
import { store } from '@/lib/db';

export const runtime = 'nodejs';
const ID = /^[A-Za-z0-9]{1,40}$/;
type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: NextRequest, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  if (!ID.test(id)) return fail('Not found.', 404);
  const p = await (await store()).get('posts', id);
  if (!p) return fail('Not found.', 404);
  // older Markdown posts open in the visual editor as HTML
  return ok({ post: { ...p, content: String(p.html || '') || (p.body ? renderMarkdown(String(p.body)) : '') } });
});

export const PUT = handle(async (req: NextRequest, { params }: Ctx) => {
  const me = await requireAdmin();
  const { id } = await params;
  if (!ID.test(id)) return fail('Not found.', 404);
  const p = await readJson(req, postSchema, 600 * 1024);
  const db = await store();
  const old = await db.get('posts', id);
  if (!old) return fail('Not found.', 404);
  const slug = await uniqueSlug(p.slug, id);
  const doc = await preparePost({ ...p, slug }, old, me.email);
  await db.update('posts', id, doc);
  return ok({ ok: true, slug, status: doc.status, publishAt: doc.publishAt });
});

/** Move to trash (deletes the post). */
export const DELETE = handle(async (_req: NextRequest, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  if (!ID.test(id)) return fail('Not found.', 404);
  await (await store()).remove('posts', id);
  return ok({ ok: true });
});
