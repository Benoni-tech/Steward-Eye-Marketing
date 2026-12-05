import type { Metadata } from 'next';
import { SITE, abs } from './site';

/**
 * Search engine schema (schema.org) for every kind of page.
 * Google reads these to understand who you are, what each page is and how pages connect.
 * Test any page at https://search.google.com/test/rich-results after launch.
 */
const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;

/** Who you are. Added once, on every public page, by app/(site)/layout.tsx. */
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': ORG_ID,
        name: SITE.name,
        url: SITE.url,
        logo: abs('/icon.png'),
        image: abs('/opengraph-image.png'),
        description: SITE.description,
        telephone: SITE.phone,
        founder: { '@type': 'Person', name: SITE.founder },
        address: { '@type': 'PostalAddress', addressCountry: SITE.address.country, ...(SITE.address.locality ? { addressLocality: SITE.address.locality } : {}), ...(SITE.address.region ? { addressRegion: SITE.address.region } : {}) },
        areaServed: { '@type': 'Country', name: 'Ghana' },
        contactPoint: { '@type': 'ContactPoint', telephone: SITE.phone, contactType: 'sales', areaServed: 'GH', availableLanguage: ['English'] },
        ...(SITE.social.length ? { sameAs: SITE.social } : {}),
      },
      { '@type': 'WebSite', '@id': SITE_ID, url: SITE.url, name: SITE.name, publisher: { '@id': ORG_ID }, inLanguage: 'en-GH' },
    ],
  };
}

type Crumb = [name: string, path: string];

/** What this page is, and where it sits (Home › Services › Ads). */
export function pageSchema(opts: { path: string; title: string; description: string; type?: string; crumbs?: Crumb[] }) {
  const crumbs: Crumb[] = [['Home', '/'], ...(opts.crumbs || [])];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': opts.type || 'WebPage',
        '@id': abs(opts.path) + '#webpage',
        url: abs(opts.path),
        name: opts.title,
        description: opts.description,
        isPartOf: { '@id': SITE_ID },
        about: { '@id': ORG_ID },
        inLanguage: 'en-GH',
        breadcrumb: { '@id': abs(opts.path) + '#breadcrumb' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': abs(opts.path) + '#breadcrumb',
        itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
      },
    ],
  };
}

/** A service you sell, with its price range in cedis. */
export function serviceSchema(opts: { path: string; name: string; description: string; low: number; high: number; perMonth: boolean }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': abs(opts.path) + '#service',
    name: opts.name,
    serviceType: opts.name,
    description: opts.description,
    url: abs(opts.path),
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'Ghana' },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'GHS',
      lowPrice: opts.low,
      highPrice: opts.high,
      ...(opts.perMonth ? { priceSpecification: { '@type': 'UnitPriceSpecification', priceCurrency: 'GHS', price: opts.low, unitText: 'MONTH' } } : {}),
    },
  };
}

/** Questions and answers on a page. */
export function faqSchema(qa: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

/** A free tool that runs in the browser (receipt, invoice, sign online...). Free offer in cedis. */
export function toolSchema(opts: { path: string; name: string; description: string; features: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': abs(opts.path) + '#app',
    name: opts.name,
    description: opts.description,
    url: abs(opts.path),
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (works in the browser)',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: 'en-GH',
    featureList: opts.features,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'GHS', availability: 'https://schema.org/InStock' },
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'Ghana' },
    mainEntityOfPage: { '@id': abs(opts.path) + '#webpage' },
  };
}

/** The list of tools on /tools. */
export function toolListSchema(tools: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': abs('/tools') + '#tools',
    name: `Free tools from ${SITE.name}`,
    itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: abs(t.path) })),
  };
}

/** A blog article. */
export function articleSchema(p: { slug: string; title: string; excerpt: string; cover: string; keywords: string[]; category: string; publishAt: number; updatedAt: number; words: number; type?: 'BlogPosting' | 'Article' | 'NewsArticle' }) {
  const url = abs(`/blog/${p.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': p.type || 'BlogPosting',
    '@id': url + '#article',
    mainEntityOfPage: { '@id': url + '#webpage' },
    headline: p.title.slice(0, 110),
    description: p.excerpt,
    ...(p.cover ? { image: [p.cover] } : { image: [abs('/opengraph-image.png')] }),
    datePublished: new Date(p.publishAt).toISOString(),
    dateModified: new Date(p.updatedAt || p.publishAt).toISOString(),
    author: { '@type': 'Person', name: SITE.author, url: SITE.url },
    publisher: { '@id': ORG_ID },
    articleSection: p.category,
    keywords: p.keywords.join(', '),
    wordCount: p.words,
    inLanguage: 'en-GH',
  };
}

/** The blog list page. */
export function blogSchema(posts: { slug: string; title: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': abs('/blog') + '#blog',
    url: abs('/blog'),
    name: `${SITE.name} blog`,
    publisher: { '@id': ORG_ID },
    blogPost: posts.slice(0, 30).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: abs(`/blog/${p.slug}`) })),
  };
}

/** Title, description, canonical address and social share card for a page. */
export function meta(opts: { path: string; title: string; description: string; absoluteTitle?: boolean; image?: string; type?: 'website' | 'article' }): Metadata {
  // share cards (WhatsApp, Facebook) show the full title, brand included
  const full = opts.absoluteTitle ? opts.title : `${opts.title} | ${SITE.name}`;
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: opts.type || 'website',
      url: opts.path,
      title: full,
      description: opts.description,
      siteName: SITE.name,
      locale: 'en_GH',
      ...(opts.image ? { images: [opts.image] } : {}),
    },
    twitter: { card: 'summary_large_image', title: full, description: opts.description, ...(opts.image ? { images: [opts.image] } : {}) },
  };
}

/** The price list on /pricing. Keep in step with the pricing section in content/home.ts. */
export function offerCatalogSchema() {
  const offer = (name: string, price: number, monthly: boolean, description: string) => ({
    '@type': 'Offer',
    name,
    description,
    priceCurrency: 'GHS',
    price,
    ...(monthly ? { priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'GHS', unitText: 'MONTH' } } : {}),
    seller: { '@id': ORG_ID },
    url: abs('/pricing'),
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    '@id': abs('/pricing') + '#catalog',
    name: `${SITE.name} plans`,
    itemListElement: [
      offer('Starter', 1800, true, 'Facebook and Instagram, 3 posts a week, daily check on messages.'),
      offer('Growth', 3200, true, '5 posts a week plus TikTok, Meta and TikTok ads managed, SMS and email follow-ups.'),
      offer('Website design', 1500, false, 'One-off build with WhatsApp and MoMo built in. Price from.'),
    ],
  };
}
