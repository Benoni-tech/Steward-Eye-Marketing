import type { MetadataRoute } from 'next';
import { livePosts, categories } from '@/lib/posts';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://stewardeye.com';
  const pages = ['', '/services', '/services/website-design', '/services/social-media', '/services/ads', '/services/branding', '/services/sms-email', '/work', '/blog', '/meet-them', '/how-we-work', '/pricing', '/faq', '/health-check', '/book'];
  // /tools pages stay out until the tools launch (they're marked noindex while they say "coming soon")
  const posts = (await livePosts(500).catch(() => [])).filter((p) => !p.seo.noindex && !p.seo.canonical);
  const used = new Set(posts.map((p) => p.categorySlug));
  const cats = (await categories().catch(() => [])).filter((c) => used.has(c.id));
  return [
    ...cats.map((c) => ({ url: `${site}/blog/category/${c.id}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...pages.map((p) => ({ url: site + p, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.8 })),
    ...posts.map((p) => ({ url: `${site}/blog/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
