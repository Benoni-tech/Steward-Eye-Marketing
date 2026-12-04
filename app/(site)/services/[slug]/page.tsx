import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { meta, pageSchema, serviceSchema } from '@/lib/seo';
import { servicesHtml } from '@/content/services';
import '@/styles/services.css';

// low and high: package prices in cedis (keep in step with public/js/services.js)
const ROUTES: Record<string, { route: string; title: string; description: string; low: number; high: number; perMonth: boolean }> = {
  'website-design': { route: 'web', title: 'Website design', description: 'Websites with free domain and hosting, Google Business Profile, SEO articles and Meta ad credit.', low: 3900, high: 5000, perMonth: false },
  'social-media': { route: 'social', title: 'Social media', description: 'Graphics and short videos every month, posted on time, with replies handled and Meta ad credit.', low: 1800, high: 4800, perMonth: true },
  ads: { route: 'ads', title: 'Ads', description: 'Facebook, Instagram and TikTok ads that bring buyers to your WhatsApp, with SMS follow-up.', low: 1000, high: 2400, perMonth: true },
  branding: { route: 'branding', title: 'Branding', description: 'Logo, colours, fonts and templates so every post, flyer and profile looks like you.', low: 1200, high: 4500, perMonth: false },
  'sms-email': { route: 'sms', title: 'SMS and email', description: 'SMS from your business name and email newsletters, written and sent for you, with follow-ups that run on their own.', low: 600, high: 2000, perMonth: true },
};

export function generateStaticParams() {
  return Object.keys(ROUTES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = ROUTES[(await params).slug];
  const slug = (await params).slug;
  return r ? meta({ path: `/services/${slug}`, title: r.title, description: r.description }) : {};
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
