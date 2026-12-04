import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import PostGrid from '@/components/blog/PostGrid';
import { meta, pageSchema } from '@/lib/seo';
import { livePosts, tagSlug } from '@/lib/posts';
import '@/styles/home.css';
import '@/styles/blog.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ tag: string }> };
const find = async (slug: string) => {
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return null;
  const posts = await livePosts(60, { tag: slug });
  const name = posts[0]?.tags.find((t) => tagSlug(t) === slug);
  return name ? { name, posts } : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).tag;
  const t = await find(slug);
  if (!t) return { title: 'Not found' };
  // tag pages help visitors but are thin for Google, so they stay out of search (like Rank Math's default)
  return { ...meta({ path: `/blog/tag/${slug}`, title: `Articles tagged ${t.name}`, description: `Steward Eye articles tagged ${t.name}.` }), robots: { index: false, follow: true } };
}

export default async function TagPage({ params }: Props) {
  const slug = (await params).tag;
  const t = await find(slug);
  if (!t) notFound();
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ path: `/blog/tag/${slug}`, title: t.name, description: t.name, type: 'CollectionPage', crumbs: [['Blog', '/blog'], [t.name, `/blog/tag/${slug}`]] })} />
      <section className="bl-hero">
        <div className="in"><h1 className="big hl">Tagged <b>{t.name}.</b></h1></div>
      </section>
      <PostGrid posts={t.posts} cats={[]} />
    </SiteShell>
  );
}
