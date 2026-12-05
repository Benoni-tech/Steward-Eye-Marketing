import type { MetadataRoute } from 'next';
import { livePosts, categories } from '@/lib/posts';
import { LIVE_TOOLS } from '@/lib/tools';

export const dynamic = 'force-dynamic';

/**
 * Only pages we want in Google. lastmod is the real date the content changed, so it's only given for posts and
 * categories; Google ignores priority and changefreq, so they're left out (see the SEO guide).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://stewardeye.com';
  const pages = ['', '/services', '/services/website-design', '/services/social-media', '/services/ads', '/services/seo', '/services/branding', '/work', '/blog', '/meet-them', '/how-we-work', '/pricing', '/faq', '/health-check', '/book-a-call', '/privacy', '/terms'];
  // each free tool joins once it launches; the rest are noindex while they say "coming soon". Tag pages are noindex
  pages.push('/tools', ...LIVE_TOOLS.map((t) => `/tools/${t}`));
  const posts = (await livePosts(500).catch(() => [])).filter((p) => !p.seo.noindex && !p.seo.canonical);
  const latest = new Map<string, number>();
  for (const p of posts) latest.set(p.categorySlug, Math.max(latest.get(p.categorySlug) || 0, p.updatedAt));
  const cats = (await categories().catch(() => [])).filter((c) => latest.has(c.id));
  return [
    ...pages.map((p) => ({ url: site + p })),
    ...cats.map((c) => ({ url: `${site}/blog/category/${c.id}`, lastModified: new Date(latest.get(c.id)!) })),
    ...posts.map((p) => ({ url: `${site}/blog/${p.slug}`, lastModified: new Date(p.updatedAt) })),
  ];
}
