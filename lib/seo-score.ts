/**
 * SEO score for a blog post, in the style of Rank Math: a list of tests, each worth some points, out of 100.
 * Runs in the editor as you type (no server needed) and its result is saved with the post.
 * Includes Steward Eye's own article rules: headline about 85 characters, subheadings of 7 words or fewer,
 * a meta description, tags, and at least 2 image captions.
 */
export type SeoInput = {
  title: string; // post headline
  seoTitle: string; // title shown on Google ('' = use the headline)
  slug: string;
  description: string; // meta description
  focusKeyword: string; // first keyword is the main one; others separated by commas
  html: string; // article body
  coverAlt: string;
  tags: string[];
  category: string;
  siteHost: string;
  usedKeywords?: string[]; // focus keywords of the other posts
};
export type SeoTest = { id: string; group: SeoGroup; ok: boolean; text: string; points: number };
export type SeoGroup = 'Basic SEO' | 'Additional' | 'Title readability' | 'Content readability' | 'Steward Eye rules';
export const SEO_GROUPS: SeoGroup[] = ['Basic SEO', 'Additional', 'Title readability', 'Content readability', 'Steward Eye rules'];

const strip = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const words = (t: string) => (t.match(/[\p{L}\p{N}’']+/gu) || []).length;
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const has = (hay: string, kw: string) => !!kw && norm(hay).includes(kw);
const count = (hay: string, kw: string) => (kw ? norm(hay).split(kw).length - 1 : 0);

export const seoTitleOf = (i: { title: string; seoTitle: string }) => (i.seoTitle.trim() || i.title.trim()) + ' | Steward Eye';

export function scoreSeo(i: SeoInput): { score: number; tests: SeoTest[]; words: number } {
  const kw = norm(i.focusKeyword.split(',')[0] || '');
  const text = strip(i.html);
  const wc = words(text);
  const title = i.seoTitle.trim() || i.title.trim();
  const subs = [...i.html.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)].map((m) => strip(m[1]));
  const alts = [...i.html.matchAll(/<img\b[^>]*\balt="([^"]*)"/gi)].map((m) => m[1]).concat(i.coverAlt ? [i.coverAlt] : []);
  const imgs = (i.html.match(/<img\b/gi) || []).length;
  const captions = (i.html.match(/<figcaption\b[^>]*>\s*[^<\s][\s\S]*?<\/figcaption>/gi) || []).length;
  const links = [...i.html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
  const internal = links.filter((h) => h.startsWith('/') || h.includes(i.siteHost)).length;
  const external = links.length - internal;
  const paras = [...i.html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => words(strip(m[1])));
  const first10 = text.split(' ').slice(0, Math.max(30, Math.ceil(wc * 0.1))).join(' ');
  const density = kw && wc ? (count(text, kw) * words(kw)) / wc * 100 : 0;
  const url = `${i.siteHost}/blog/${i.slug}`;
  const dlen = i.description.trim().length;
  const kwSlug = kw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const T = (id: string, group: SeoGroup, ok: boolean, text: string, points: number): SeoTest => ({ id, group, ok, text, points });

  const tests: SeoTest[] = [
    T('kw-set', 'Basic SEO', !!kw, kw ? 'Focus keyword is set.' : 'Add a focus keyword to analyse this post.', 4),
    T('kw-title', 'Basic SEO', has(title, kw), 'Focus keyword is in the SEO title.', 8),
    T('kw-desc', 'Basic SEO', has(i.description, kw), 'Focus keyword is in the meta description.', 6),
    T('kw-url', 'Basic SEO', !!kwSlug && i.slug.includes(kwSlug), 'Focus keyword is in the URL.', 5),
    T('kw-start', 'Basic SEO', has(first10, kw), 'Focus keyword appears in the first 10% of the content.', 4),
    T('kw-body', 'Basic SEO', has(text, kw), 'Focus keyword is in the content.', 5),
    T('length', 'Basic SEO', wc >= 600, wc >= 600 ? `Content is ${wc} words long. Good job.` : `Content is ${wc} words long. Aim for at least 600.`, wc >= 1000 ? 8 : wc >= 600 ? 6 : 8),
    T('kw-subs', 'Additional', subs.some((s) => has(s, kw)), 'Focus keyword is in a subheading (H2, H3 or H4).', 4),
    T('kw-alt', 'Additional', alts.some((a) => has(a, kw)), 'Focus keyword is in an image’s alt text.', 3),
    T('density', 'Additional', density >= 0.5 && density <= 2.5, kw ? `Keyword density is ${density.toFixed(2)}%. Aim for 0.5% to 2.5%.` : 'Keyword density: add a focus keyword first.', 5),
    T('url-len', 'Additional', url.length <= 75, `URL is ${url.length} characters long${url.length > 75 ? '. Keep it under 75.' : '.'}`, 3),
    T('ext-links', 'Additional', external > 0, external ? `Links to ${external} outside source${external > 1 ? 's' : ''}.` : 'Link to at least one outside source.', 3),
    T('int-links', 'Additional', internal > 0, internal ? `Links to ${internal} page${internal > 1 ? 's' : ''} on your site.` : 'Link to at least one of your own pages.', 4),
    T('kw-new', 'Additional', !kw || !(i.usedKeywords || []).map(norm).includes(kw), 'You haven’t used this focus keyword before.', 2),
    T('kw-title-start', 'Title readability', !!kw && norm(title).indexOf(kw) >= 0 && norm(title).indexOf(kw) <= norm(title).length / 2, 'Focus keyword is near the start of the SEO title.', 3),
    T('title-number', 'Title readability', /\d/.test(title), 'Title has a number in it.', 1),
    T('paras', 'Content readability', paras.length > 0 && paras.every((n) => n <= 120), 'Paragraphs are short (120 words or fewer).', 3),
    T('images', 'Content readability', imgs > 0, imgs ? `Content has ${imgs} image${imgs > 1 ? 's' : ''}.` : 'Add at least one image to the content.', 3),
    T('headline', 'Steward Eye rules', i.title.trim().length >= 70 && i.title.trim().length <= 100, `Headline is ${i.title.trim().length} characters. Aim for about 85.`, 4),
    T('sub-words', 'Steward Eye rules', subs.length > 0 && subs.every((s) => words(s) <= 7), subs.length ? 'Every subheading is 7 words or fewer.' : 'Add subheadings of 7 words or fewer.', 4),
    T('captions', 'Steward Eye rules', captions >= 2, `${captions} image caption${captions === 1 ? '' : 's'}. You need at least 2.`, 4),
    T('desc-len', 'Steward Eye rules', dlen >= 120 && dlen <= 160, `Meta description is ${dlen} characters. Aim for 120 to 160.`, 4),
    T('tags', 'Steward Eye rules', i.tags.length >= 3, `${i.tags.length} tag${i.tags.length === 1 ? '' : 's'}. Add at least 3.`, 2),
    T('category', 'Steward Eye rules', !!i.category, 'A category is picked.', 2),
  ];
  const total = tests.reduce((s, t) => s + t.points, 0);
  const got = tests.reduce((s, t) => s + (t.ok ? t.points : 0), 0);
  return { score: kw ? Math.round((got / total) * 100) : 0, tests, words: wc };
}

/** Colour band for a score: green 80+, amber 50 to 79, orange below. */
export const scoreBand = (s: number) => (s >= 80 ? 'good' : s >= 50 ? 'ok' : 'low');
