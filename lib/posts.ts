import 'server-only';
import { store, type Doc } from './db';
import { renderMarkdown } from './markdown';

export type PostSeo = { title: string; description: string; focusKeyword: string; noindex: boolean; nofollow: boolean; canonical: string; schema: 'BlogPosting' | 'Article' | 'NewsArticle' | 'None'; ogTitle: string; ogDescription: string; ogImage: string };
export type PublicPost = {
  id: string; title: string; slug: string; excerpt: string;
  category: string; categorySlug: string; tags: string[]; keywords: string[];
  cover: string; coverAlt: string; coverCaption: string;
  html: string; words: number; readMins: number;
  publishAt: number; updatedAt: number; seo: PostSeo;
};

export const tagSlug = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

const toPublic = (d: Doc): PublicPost => {
  const s = (d.seo || {}) as Record<string, unknown>;
  // posts written before the visual editor stored Markdown in "body"
  const html = String(d.html || '') || (d.body ? renderMarkdown(String(d.body)) : '');
  const words = Number(d.words) || html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const tags = Array.isArray(d.tags) ? (d.tags as string[]) : Array.isArray(d.keywords) ? (d.keywords as string[]) : [];
  const excerpt = String(d.excerpt || '');
  return {
    id: d.id,
    title: String(d.title || ''),
    slug: String(d.slug || ''),
    excerpt,
    category: String(d.categoryName || d.category || 'Guides'),
    categorySlug: String(d.categoryId || ''),
    tags,
    keywords: [String(s.focusKeyword || ''), ...tags].filter(Boolean),
    cover: String(d.cover || ''),
    coverAlt: String(d.coverAlt || d.coverCaption || ''),
    coverCaption: String(d.coverCaption || ''),
    html,
    words,
    readMins: Math.max(1, Math.round(words / 220)),
    publishAt: Number(d.publishAt) || 0,
    updatedAt: Math.max(Number(d.updatedAt) || 0, Number(d.publishAt) || 0),
    seo: {
      title: String(s.title || ''),
      description: excerpt,
      focusKeyword: String(s.focusKeyword || ''),
      noindex: !!s.noindex,
      nofollow: !!s.nofollow,
      canonical: String(s.canonical || ''),
      schema: (['BlogPosting', 'Article', 'NewsArticle', 'None'].includes(String(s.schema)) ? s.schema : 'BlogPosting') as PostSeo['schema'],
      ogTitle: String(s.ogTitle || ''),
      ogDescription: String(s.ogDescription || ''),
      ogImage: String(s.ogImage || ''),
    },
  };
};

const isLive = (r: Doc) => (r.status === 'published' || r.status === 'scheduled') && r.visibility !== 'private' && Number(r.publishAt) <= Date.now();

/** Published posts plus scheduled ones whose time has come. Drafts and private posts never leave the server. */
export async function livePosts(limit = 60, filter?: { category?: string; tag?: string }): Promise<PublicPost[]> {
  const db = await store();
  const rows = await db.list('posts', { where: [['publishAt', '<=', Date.now()]], orderBy: ['publishAt', 'desc'], limit: filter ? 500 : limit });
  let out = rows.filter(isLive).map(toPublic);
  if (filter?.category) out = out.filter((p) => p.categorySlug === filter.category);
  if (filter?.tag) out = out.filter((p) => p.tags.some((t) => tagSlug(t) === filter.tag));
  return out.slice(0, limit);
}

export async function postBySlug(slug: string): Promise<PublicPost | null> {
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  const db = await store();
  const [d] = await db.list('posts', { where: [['slug', '==', slug]], limit: 1 });
  return d && isLive(d) ? toPublic(d) : null;
}

export type Category = { id: string; name: string; description: string };
export async function categories(): Promise<Category[]> {
  const db = await store();
  return (await db.list('categories', { orderBy: ['name', 'asc'], limit: 200 })).map((c) => ({ id: c.id, name: String(c.name), description: String(c.description || '') }));
}
export async function categoryBySlug(slug: string): Promise<Category | null> {
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  const c = await (await store()).get('categories', slug);
  return c ? { id: c.id, name: String(c.name), description: String(c.description || '') } : null;
}
