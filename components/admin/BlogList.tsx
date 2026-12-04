'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { scoreBand } from '@/lib/seo-score';
import '@/styles/editor.css';

/** Posts list, like WordPress → Posts: status filters, search, category filter, SEO score, row actions. */
type Post = { id: string; title: string; slug: string; status: string; visibility: string; category: string; categoryId: string; tags: string[]; author: string; publishAt: number | null; updatedAt: number; score: number | null; focusKeyword: string };
const FILTERS = [['all', 'All'], ['published', 'Published'], ['scheduled', 'Scheduled'], ['draft', 'Drafts'], ['private', 'Private']] as const;
const date = (t: number) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function BlogList() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [f, setF] = useState<(typeof FILTERS)[number][0]>('all');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [err, setErr] = useState('');
  const load = () => api<{ posts: Post[] }>('/api/admin/posts').then((d) => setPosts(d.posts)).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const match = (p: Post, k: string) => k === 'all' || (k === 'private' ? p.visibility === 'private' : p.status === k && p.visibility !== 'private');
  const cats = useMemo(() => [...new Map((posts || []).filter((p) => p.categoryId).map((p) => [p.categoryId, p.category])).entries()], [posts]);
  const rows = (posts || []).filter((p) => match(p, f) && (!cat || p.categoryId === cat) && (!q || (p.title + ' ' + p.tags.join(' ') + ' ' + p.focusKeyword).toLowerCase().includes(q.toLowerCase())));

  async function trash(p: Post) {
    if (!window.confirm(`Move “${p.title || 'Untitled'}” to the trash? It will be deleted.`)) return;
    try { await api(`/api/admin/posts/${p.id}`, { method: 'DELETE' }); load(); } catch (e) { setErr((e as Error).message); }
  }

  return (
    <main className="wp">
      <div className="wp-head"><h1>Posts</h1><Link className="wbtn sm" href="/admin/blog/new">Add New Post</Link></div>
      {err && <div className="wp-notice err"><p>{err}</p></div>}
      <div className="wl-bar">
        <ul className="wl-filters">{FILTERS.map(([k, l]) => (
          <li key={k}><button type="button" aria-pressed={f === k} onClick={() => setF(k)}>{l} <span>({(posts || []).filter((p) => match(p, k)).length})</span></button></li>
        ))}</ul>
        <span className="sp" />
        <select className="wi auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>{cats.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <input className="wi auto" type="search" placeholder="Search posts" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} aria-label="Search posts" />
      </div>
      <div className="wbox flat">
        {!posts ? <p className="wp-load">Loading…</p> : rows.length ? (
          <table className="wl-table">
            <thead><tr><th>Title</th><th className="hide-sm">Author</th><th className="hide-sm">Category</th><th className="hide-md">Tags</th><th>SEO</th><th className="hide-sm">Date</th></tr></thead>
            <tbody>{rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link className="wl-t" href={`/admin/blog/${p.id}`}>{p.title || '(no title)'}</Link>
                  {p.status !== 'published' && <em className="wl-st"> · {p.status === 'draft' ? 'Draft' : 'Scheduled'}</em>}
                  {p.visibility === 'private' && <em className="wl-st"> · Private</em>}
                  <div className="wl-acts">
                    <Link href={`/admin/blog/${p.id}`}>Edit</Link>
                    {p.status === 'published' && p.visibility !== 'private' && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener">View</a>}
                    <button type="button" className="danger" onClick={() => trash(p)}>Trash</button>
                  </div>
                </td>
                <td className="hide-sm">{p.author.split('@')[0]}</td>
                <td className="hide-sm">{p.category || 'Uncategorised'}</td>
                <td className="hide-md">{p.tags.length ? p.tags.join(', ') : 'No tags'}</td>
                <td><span className={`sc-badge ${p.score === null ? 'none' : scoreBand(p.score)}`}>{p.score === null ? 'N/A' : `${p.score} / 100`}</span>{p.focusKeyword && <small className="wl-kw">{p.focusKeyword.split(',')[0]}</small>}</td>
                <td className="hide-sm wl-date">{p.status === 'published' ? 'Published' : p.status === 'scheduled' ? 'Scheduled' : 'Last modified'}<br />{date(p.status === 'draft' ? p.updatedAt : p.publishAt || p.updatedAt)}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : <p className="wp-load">No posts found.</p>}
      </div>
    </main>
  );
}
