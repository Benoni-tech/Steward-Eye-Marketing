import 'server-only';
import type { PublicPost } from './posts';
import { cssUrl } from './css';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Shown on cards whose post has no cover image, so each card still looks different
const PATTERNS = [
  'repeating-radial-gradient(circle at 75% 35%,rgba(255,255,255,.07) 0 1px,transparent 1px 22px)',
  'repeating-linear-gradient(115deg,rgba(255,255,255,.06) 0 1px,transparent 1px 16px)',
  'radial-gradient(rgba(255,255,255,.13) 1px,transparent 1.5px) 0 0/16px 16px',
];

const card = (p: PublicPost, i: number) => {
  const plate = p.cover
    ? `<span class="plate" style="${esc(`background-image:${cssUrl(p.cover)};background-size:cover;background-position:center`)}" role="img" aria-label="${esc(p.coverAlt || p.title)}"></span>`
    : `<span class="plate" style="--pat:${PATTERNS[i % PATTERNS.length]}"><span>${p.readMins}m</span></span>`;
  return `<a class="panel post" href="/blog/${esc(p.slug)}">${plate}<em>${esc(p.category)}</em><b>${esc(p.title)}</b><small>${p.readMins} min read</small></a>`;
};

const POSTS = /<div class="posts">[\s\S]*?\n {6}<\/div>/;
const STORIES = /\s*<!-- STORIES -->\s*<section\b[^>]*\bid="stories"[^>]*>[\s\S]*?<\/section>/;

/** Puts the latest posts in the home page "stories" section, or drops the section when there are none yet. */
export function withLatestPosts(html: string, posts: PublicPost[]): string {
  if (!posts.length) return html.replace(STORIES, '');
  return html
    .replace(POSTS, `<div class="posts">\n        ${posts.map(card).join('\n        ')}\n      </div>`)
    .replace('<a class="more" href="#stories">', '<a class="more" href="/blog">');
}
