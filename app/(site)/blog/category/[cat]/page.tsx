import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import PostGrid from '@/components/blog/PostGrid';
import { meta, pageSchema } from '@/lib/seo';
import { livePosts, categories, categoryBySlug } from '@/lib/posts';
import '@/styles/home.css';
import '@/styles/blog.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ cat: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await categoryBySlug((await params).cat);
  if (!c) return { title: 'Not found' };
  return meta({ path: `/blog/category/${c.id}`, title: `${c.name} articles`, description: c.description || `Steward Eye articles about ${c.name.toLowerCase()} for businesses in Ghana.` });
}

export default async function CategoryPage({ params }: Props) {
  const c = await categoryBySlug((await params).cat);
  if (!c) notFound();
  const [posts, all, every] = await Promise.all([livePosts(60, { category: c.id }), categories(), livePosts(500)]);
  const used = new Set(every.map((p) => p.categorySlug));
  const path = `/blog/category/${c.id}`;
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ path, title: c.name, description: c.description || c.name, type: 'CollectionPage', crumbs: [['Blog', '/blog'], [c.name, path]] })} />
      <section className="bl-hero">
        <div className="in"><h1 className="big hl">{c.name} <b>articles.</b>{c.description && <span className="sub">{c.description}</span>}</h1></div>
      </section>
      <PostGrid posts={posts} cats={all.filter((x) => used.has(x.id))} current={c.id} />
    </SiteShell>
  );
}
