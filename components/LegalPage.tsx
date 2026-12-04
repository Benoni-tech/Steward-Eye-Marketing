import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import { pageSchema } from '@/lib/seo';

/** Privacy and terms pages, laid out like a blog post. */
export default function LegalPage({ path, title, description, updated, children }: { path: string; title: string; description: string; updated: string; children: React.ReactNode }) {
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ path, title, description, crumbs: [[title, path]] })} />
      <article className="bl-post">
        <div className="in">
          <nav className="bl-crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span>{title}</span>
          </nav>
          <h1>{title}</h1>
          <p className="bl-meta">Last updated {updated}</p>
          <div className="bl-body">{children}</div>
        </div>
      </article>
    </SiteShell>
  );
}
