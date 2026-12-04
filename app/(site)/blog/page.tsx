import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import PostGrid from '@/components/blog/PostGrid';
import { meta, pageSchema, blogSchema } from '@/lib/seo';
import { livePosts, categories } from '@/lib/posts';
import '@/styles/home.css';
import '@/styles/blog.css';

export const dynamic = 'force-dynamic';
const P = { path: '/blog', title: 'Business Tips and Marketing Guides | Steward Eye Blog', description: 'Short, practical marketing guides for businesses in Ghana. Learn how to get found on Google, win customers on social media and get paid faster.' };
export const metadata = meta({ ...P, absoluteTitle: true });

export default async function BlogPage() {
  const [posts, cats] = await Promise.all([livePosts(), categories()]);
  const used = new Set(posts.map((p) => p.categorySlug));
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ ...P, type: 'CollectionPage', crumbs: [['Blog', P.path]] })} />
      <JsonLd data={blogSchema(posts)} />
      <section className="bl-hero">
        <div className="in">
          <h1 className="big hl">Read this <b>before your next post.</b><span className="sub">Short, practical and free.</span></h1>
        </div>
      </section>
      <PostGrid posts={posts} cats={cats.filter((c) => used.has(c.id))} />
    </SiteShell>
  );
}
