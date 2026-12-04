import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://stewardeye.com';
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/preview-post'] }], sitemap: `${site}/sitemap.xml` };
}
