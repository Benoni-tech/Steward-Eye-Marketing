import 'server-only';
import type { PostInput } from './validation';
import { sanitizeArticle, articleText } from './sanitize';
import { store, type Doc } from './db';
import { HttpError } from './http';

/** Turns what the editor sent into what is stored: cleaned HTML, word count, category name, dates. */
export async function preparePost(p: PostInput, old: Doc | null, by: string) {
  const db = await store();
  const html = sanitizeArticle(p.content);
  const text = articleText(html);
  if (p.status !== 'draft' && text.length < 200) throw new HttpError(400, 'The post needs at least 200 characters before it can go live.');
  let categoryName = '';
  if (p.categoryId) {
    const c = await db.get('categories', p.categoryId);
    if (!c) throw new HttpError(400, 'That category no longer exists. Pick another one.');
    categoryName = String(c.name);
  }
  const now = Date.now();
  const chosen = p.publishAt ? Date.parse(p.publishAt) : NaN;
  // Publish immediately: keep the first publish date. A date you pick (past or future) is used as it is.
  const publishAt =
    p.status === 'draft' ? (Number.isFinite(chosen) ? chosen : null)
      : Number.isFinite(chosen) ? chosen
        : Number(old?.publishAt) && old?.status !== 'draft' ? Number(old!.publishAt) : now;
  const status = p.status === 'published' && publishAt && publishAt > now ? 'scheduled' : p.status;
  const tags = [...new Map(p.tags.map((t) => [t.toLowerCase(), t.trim()])).values()];
  const words = text ? text.split(' ').length : 0;
  const updatedAt = p.lockModified && old ? Number(old.updatedAt) || now : now;
  const { content: _c, ...rest } = p;
  return {
    ...rest, status, tags, html, words, categoryName, publishAt, updatedAt,
    editedAt: now, // always the real last save, for the admin list
    seo: { ...p.seo },
    updatedBy: by,
  };
}

/** Slug must be unique; "my-post" becomes "my-post-2" when taken, like WordPress. */
export async function uniqueSlug(slugIn: string, id: string | null) {
  const db = await store();
  // these would clash with /blog/category/... and /blog/tag/...
  const slug = ['category', 'tag', 'page', 'feed', 'preview'].includes(slugIn) ? slugIn + '-post' : slugIn;
  let s = slug, n = 2;
  for (;;) {
    const hit = await db.list('posts', { where: [['slug', '==', s]], limit: 2 });
    if (!hit.some((h) => h.id !== id)) return s;
    s = `${slug.slice(0, 85)}-${n++}`;
    if (n > 50) throw new HttpError(409, 'Pick a different slug.');
  }
}
