import { homeHtml } from '@/content/home';

/**
 * Dedicated pages (pricing, FAQ, booking...) reuse the home page design: same header, footer and scripts,
 * keeping only the sections that page needs. The markup is our own static content.
 */
const SECTION = /<section\b[^>]*\bid="([\w-]+)"[^>]*>[\s\S]*?<\/section>/g;
const cache = new Map<string, string>();

export function homeWith(keep: string[]): string {
  const key = keep.join(',');
  let html = cache.get(key);
  if (!html) {
    html = homeHtml.replace(SECTION, (block, id: string) => (keep.includes(id) ? block : ''));
    cache.set(key, html);
  }
  return html;
}

/** The home FAQ as [question, answer] pairs, read from the same markup visitors see, for the FAQ schema. */
export function homeFaqs(): [string, string][] {
  const faq = homeHtml.match(/<section\b[^>]*\bid="faq"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
  const text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
  return [...faq.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>\s*([\s\S]*?)<\/details>/g)].map((m) => [text(m[1]), text(m[2])] as [string, string]);
}
