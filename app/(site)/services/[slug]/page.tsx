import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { meta, pageSchema, serviceSchema } from '@/lib/seo';
import { servicesHtml } from '@/content/services';
import '@/styles/services.css';

// low and high: package prices in cedis (keep in step with public/js/services.js)
const ROUTES: Record<string, { route: string; title: string; seo: string; description: string; low: number; high: number; perMonth: boolean }> = {
  'website-design': { route: 'web', title: 'Website design', seo: 'Website Design in Ghana', description: 'Website design in Ghana with free domain and hosting, Google Business Profile set up, SEO articles and Meta ad credit. One payment from GH₵3,900.', low: 3900, high: 5000, perMonth: false },
  'social-media': { route: 'social', title: 'Social media', seo: 'Social Media Management in Ghana', description: 'Social media management in Ghana: graphics and short videos every month, posted on time, replies handled, plus Meta ad credit. From GH₵1,800 a month.', low: 1800, high: 4800, perMonth: true },
  ads: { route: 'ads', title: 'Ads', seo: 'Facebook, Instagram and TikTok Ads in Ghana', description: 'Facebook, Instagram and TikTok ads in Ghana that bring buyers to your WhatsApp, with ad graphics, videos and SMS follow-up. From GH₵1,000 a month.', low: 1000, high: 2400, perMonth: true },
  seo: { route: 'seo', title: 'SEO', seo: 'SEO Services in Ghana', description: 'SEO services in Ghana: audits, technical SEO, on-page fixes and researched articles that help Google find, trust and show your business. Audits from GH₵800.', low: 800, high: 3000, perMonth: false },
  branding: { route: 'branding', title: 'Branding', seo: 'Branding and Logo Design in Ghana', description: 'Branding and logo design in Ghana: logo, colours, fonts and templates so every post, flyer and profile looks like you. One payment from GH₵1,200.', low: 1200, high: 4500, perMonth: false },
  'sms-email': { route: 'sms', title: 'SMS and email', seo: 'Bulk SMS and Email Marketing in Ghana', description: 'Bulk SMS and email marketing in Ghana. Messages sent from your business name, written and sent for you, with follow-ups that run on their own.', low: 600, high: 2000, perMonth: true },
};

export function generateStaticParams() {
  return Object.keys(ROUTES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = ROUTES[(await params).slug];
  const slug = (await params).slug;
  return r ? meta({ path: `/services/${slug}`, title: r.seo, description: r.description }) : {};
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = ROUTES[slug];
  if (!r) notFound();
  const path = `/services/${slug}`;
  return (
    <>
      <JsonLd data={pageSchema({ path, title: r.title, description: r.description, crumbs: [['Services', '/services'], [r.title, path]] })} />
      <JsonLd data={serviceSchema({ path, name: r.title, description: r.description, low: r.low, high: r.high, perMonth: r.perMonth })} />
      <StaticPage html={servicesHtml} scripts={['/js/services.js']} route={r.route} />
    </>
  );
}
