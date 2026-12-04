import Link from 'next/link';
import type { Category, PublicPost } from '@/lib/posts';
import { cssUrl } from '@/lib/css';

const date = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Category links above the posts, then the post cards. Used by the blog, category and tag pages. */
export default function PostGrid({ posts, cats, current }: { posts: PublicPost[]; cats: Category[]; current?: string }) {
  return (
    <section className="bl-list">
      <div className="in">
        {cats.length > 0 && (
          <nav className="bl-cats" aria-label="Categories">
            <Link href="/blog" aria-current={!current ? 'page' : undefined}>All</Link>
            {cats.map((c) => <Link key={c.id} href={`/blog/category/${c.id}`} aria-current={current === c.id ? 'page' : undefined}>{c.name}</Link>)}
          </nav>
        )}
        {posts.length === 0 ? (
          <p className="bl-empty">New articles are on the way. Check back soon.</p>
        ) : (
          <div className="bl-grid">
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="bl-card">
                <span className="bl-cover" style={p.cover ? { backgroundImage: cssUrl(p.cover) } : undefined} role="img" aria-label={p.coverAlt || p.title} />
                <em>{p.category}</em>
                <b>{p.title}</b>
                <small>{date(p.publishAt)} · {p.readMins} min read</small>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
