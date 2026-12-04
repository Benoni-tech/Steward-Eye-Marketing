import type { NextRequest } from 'next/server';
import { handle, readJson, ok } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { postSchema } from '@/lib/validation';
import { preparePost, uniqueSlug } from '@/lib/post-save';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

/** All posts for the admin list (without their content). */
export const GET = handle(async (_req: NextRequest) => {
  await requireAdmin();
  const db = await store();
  const posts = await db.list('posts', { orderBy: ['updatedAt', 'desc'], limit: 500 });
  return ok({
    posts: posts.map((p) => ({
      id: p.id, title: p.title, slug: p.slug, status: p.status, visibility: p.visibility || 'public',
      category: p.categoryName || p.category || '', categoryId: p.categoryId || '', tags: p.tags || p.keywords || [],
      author: p.author || '', publishAt: p.publishAt ?? null, updatedAt: p.editedAt || p.updatedAt,
      score: (p.seo as { score?: number } | undefined)?.score ?? null, focusKeyword: (p.seo as { focusKeyword?: string } | undefined)?.focusKeyword || '',
    })),
  });
});

export const POST = handle(async (req: NextRequest) => {
  const me = await requireAdmin();
  const p = await readJson(req, postSchema, 600 * 1024);
  const slug = await uniqueSlug(p.slug, null);
  const doc = await preparePost({ ...p, slug }, null, me.email);
  const db = await store();
  const id = await db.add('posts', { ...doc, author: me.email, createdAt: Date.now() });
  return ok({ id, slug, status: doc.status, publishAt: doc.publishAt }, 201);
});
