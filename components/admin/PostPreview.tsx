'use client';
import { useEffect, useState } from 'react';
import { api } from './api';

type P = { title: string; content: string; cover: string; coverAlt: string; coverCaption: string; category: string; tags: string[]; at: number };

/** Shows the editor's current post with the real article design. The HTML is cleaned by the server first, as on save. */
export default function PostPreview() {
  const [p, setP] = useState<P | null>(null);
  const [html, setHtml] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    const load = () => {
      let d: P | null = null;
      try { d = JSON.parse(localStorage.getItem('se-preview') || 'null'); } catch { /* blocked */ }
      if (!d) { setErr('Open Preview from the post editor.'); return; }
      setP(d);
      api<{ html: string }>('/api/admin/preview', { method: 'POST', body: { content: d.content } }).then((r) => setHtml(r.html)).catch((e) => setErr(e.message));
    };
    load();
    addEventListener('focus', load); // pressing Preview again refreshes this tab
    return () => removeEventListener('focus', load);
  }, []);
  if (!p) return <article className="bl-post"><div className="in"><p className="bl-meta">{err || 'Loading preview…'}</p></div></article>;
  return (
    <article className="bl-post">
      <div className="in">
        <p className="bl-prevbar">Preview. Not published yet: only you can see this.</p>
        {p.category && <em className="bl-cat">{p.category}</em>}
        <h1>{p.title || 'Untitled'}</h1>
        <p className="bl-meta">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        {p.cover && (
          <figure className="bl-fig">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover} alt={p.coverAlt} />
            {p.coverCaption && <figcaption>{p.coverCaption}</figcaption>}
          </figure>
        )}
        {err && <p className="bl-meta">{err}</p>}
        {/* cleaned on the server by the same rules as saving (lib/sanitize.ts) */}
        <div className="bl-body" dangerouslySetInnerHTML={{ __html: html }} />
        {p.tags.length > 0 && <p className="bl-tags">{p.tags.map((t) => <span key={t}>#{t}</span>)}</p>}
      </div>
    </article>
  );
}
