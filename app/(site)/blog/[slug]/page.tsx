import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import { meta, pageSchema, articleSchema } from '@/lib/seo';
import { SITE, abs } from '@/lib/site';
import { postBySlug, tagSlug } from '@/lib/posts';
import '@/styles/home.css';
import '@/styles/blog.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await postBySlug((await params).slug);
  if (!p) return { title: 'Not found' };
  const path = `/blog/${p.slug}`;
  const title = p.seo.title || p.title;
  const image = p.seo.ogImage || p.cover || undefined;
  const m = meta({ path, title, description: p.excerpt, image, type: 'article' });
  return {
    ...m,
    keywords: p.keywords,
    alternates: { canonical: p.seo.canonical || path },
    robots: { index: !p.seo.noindex, follow: !p.seo.nofollow },
    openGraph: {
      type: 'article', url: path, title: p.seo.ogTitle || `${title} | ${SITE.name}`, description: p.seo.ogDescription || p.excerpt, siteName: SITE.name, locale: 'en_GH',
      ...(image ? { images: [image] } : {}),
      publishedTime: new Date(p.publishAt).toISOString(), modifiedTime: new Date(p.updatedAt).toISOString(), authors: [SITE.author], section: p.category, tags: p.tags,
    },
    twitter: { card: 'summary_large_image', title: p.seo.ogTitle || `${title} | ${SITE.name}`, description: p.seo.ogDescription || p.excerpt, ...(image ? { images: [image] } : {}) },
  };
}

export default async function PostPage({ params }: Props) {
  const p = await postBySlug((await params).slug);
  if (!p) notFound();
  const when = new Date(p.publishAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const crumbs: [string, string][] = [['Blog', '/blog'], ...(p.categorySlug ? [[p.category, `/blog/category/${p.categorySlug}`] as [string, string]] : []), [p.title, `/blog/${p.slug}`]];
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ path: `/blog/${p.slug}`, title: p.title, description: p.excerpt, crumbs })} />
      {p.seo.schema !== 'None' && <JsonLd data={{ ...articleSchema({ ...p, type: p.seo.schema }), ...(p.seo.canonical ? { url: p.seo.canonical } : { url: abs(`/blog/${p.slug}`) }) }} />}
      <article className="bl-post">
        <div className="in">
          <nav className="bl-crumbs" aria-label="Breadcrumb">
            <Link href="/blog">Blog</Link>
            {p.categorySlug && <><span aria-hidden="true">/</span><Link href={`/blog/category/${p.categorySlug}`}>{p.category}</Link></>}
          </nav>
          <h1>{p.title}</h1>
          <p className="bl-meta">{when} · {p.readMins} min read</p>
          {p.cover ? (
            <figure className="bl-fig">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.cover} alt={p.coverAlt || p.title} />
              {p.coverCaption ? <figcaption>{p.coverCaption}</figcaption> : null}
            </figure>
          ) : null}
          {/* html was cleaned with an allowlist when the post was saved (lib/sanitize.ts) */}
          <div className="bl-body" dangerouslySetInnerHTML={{ __html: p.html }} />
          {p.tags.length > 0 && (
            <p className="bl-tags"><b>Tags:</b> {p.tags.map((t) => <Link key={t} href={`/blog/tag/${tagSlug(t)}`}>{t}</Link>)}</p>
          )}
          <div className="bl-cta">
            <h2 className="big hl">Your competitors are <b>reading this too.</b></h2>
            <a className="cta-w" href="/health-check"><span>Take the free health check</span><i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M21 3 3 10.5l7.6 2.9L13.5 21z" fill="#fff" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" transform="scale(-1,1) translate(-24,0)" /></svg></i></a>
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
