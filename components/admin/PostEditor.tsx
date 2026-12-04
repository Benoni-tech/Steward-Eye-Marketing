'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError, uploadImage } from './api';
import RichEditor from './RichEditor';
import SeoBox, { type SeoFields } from './SeoBox';
import { postSchema } from '@/lib/validation';
import { scoreSeo, scoreBand } from '@/lib/seo-score';
import '@/styles/editor.css';

/**
 * Add / edit a blog post, laid out like WordPress: title, permalink, visual editor and SEO box on the left;
 * Publish, Categories (a dropdown), Tags and Featured image on the right.
 */
type Status = 'draft' | 'published' | 'scheduled';
type Form = {
  title: string; slug: string; content: string; excerpt: string; categoryId: string; tags: string[];
  cover: string; coverAlt: string; coverCaption: string; visibility: 'public' | 'private'; publishAt: string; lockModified: boolean; seo: SeoFields;
};
type Cat = { id: string; name: string; count: number };
const SEO0: SeoFields = { title: '', focusKeyword: '', pillar: false, noindex: false, nofollow: false, canonical: '', schema: 'BlogPosting', ogTitle: '', ogDescription: '', ogImage: '' };
const EMPTY: Form = { title: '', slug: '', content: '', excerpt: '', categoryId: '', tags: [], cover: '', coverAlt: '', coverCaption: '', visibility: 'public', publishAt: '', lockModified: false, seo: SEO0 };
const RESERVED = new Set(['category', 'tag', 'page', 'feed']);
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const toLocal = (t: number) => { const d = new Date(t - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
const nice = (t: number) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const HOST = typeof window !== 'undefined' ? window.location.host.replace(/^www\./, '') : 'stewardeye.com';

export default function PostEditor({ id: startId }: { id: string }) {
  const router = useRouter();
  const [id, setId] = useState(startId);
  const isNew = id === 'new';
  const [f, setF] = useState<Form>(EMPTY);
  const [status, setStatus] = useState<Status>('draft');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [publishedAt, setPublishedAt] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(isNew);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<'' | 'draft' | 'publish' | 'trash'>('');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; msg: string; field?: string } | null>(null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [editSlug, setEditSlug] = useState(false);
  const [cats, setCats] = useState<Cat[]>([]);
  const [newCat, setNewCat] = useState<string | null>(null);
  const [catErr, setCatErr] = useState('');
  const [tagIn, setTagIn] = useState('');
  const [popular, setPopular] = useState<{ name: string; count: number }[]>([]);
  const [showPopular, setShowPopular] = useState(false);
  const [usedKw, setUsedKw] = useState<string[]>([]);
  const [edit, setEdit] = useState<'' | 'visibility' | 'date'>('');
  const [dateDraft, setDateDraft] = useState('');
  const [coverBusy, setCoverBusy] = useState(false);
  const [backup, setBackup] = useState<{ at: number; form: Form } | null>(null);
  const coverFile = useRef<HTMLInputElement>(null);

  // ---------- load ----------
  useEffect(() => {
    api<{ categories: Cat[] }>('/api/admin/categories').then((d) => setCats(d.categories)).catch(() => null);
    api<{ tags: { name: string; count: number }[]; keywords: { id: string; keyword: string }[] }>('/api/admin/tags')
      .then((d) => { setPopular(d.tags); setUsedKw(d.keywords.filter((k) => k.id !== startId).map((k) => k.keyword)); }).catch(() => null);
    if (startId === 'new') return;
    api<{ post: Record<string, unknown> }>(`/api/admin/posts/${startId}`).then(({ post: p }) => {
      const s = (p.seo || {}) as Partial<SeoFields>;
      const form: Form = {
        title: String(p.title || ''), slug: String(p.slug || ''), content: String(p.content || ''), excerpt: String(p.excerpt || ''),
        categoryId: String(p.categoryId || ''), tags: Array.isArray(p.tags) ? (p.tags as string[]) : Array.isArray(p.keywords) ? (p.keywords as string[]) : [],
        cover: String(p.cover || ''), coverAlt: String(p.coverAlt || ''), coverCaption: String(p.coverCaption || ''),
        visibility: p.visibility === 'private' ? 'private' : 'public',
        publishAt: p.publishAt && p.status !== 'published' ? toLocal(Number(p.publishAt)) : '',
        lockModified: !!p.lockModified, seo: { ...SEO0, ...s },
      };
      setF(form);
      setStatus((['draft', 'published', 'scheduled'].includes(String(p.status)) ? p.status : 'draft') as Status);
      setPublishedAt(p.publishAt ? Number(p.publishAt) : null);
      const saved = Number(p.editedAt || p.updatedAt) || 0;
      setSavedAt(saved || null);
      try {
        const b = JSON.parse(localStorage.getItem('se-post-' + startId) || 'null') as { at: number; form: Form } | null;
        if (b && b.at > saved + 2000) setBackup(b);
      } catch { /* no storage */ }
      setLoaded(true);
    }).catch((e) => setNotice({ kind: 'err', msg: e.message }));
  }, [startId]);

  // ---------- keep a local backup and warn before leaving with unsaved changes ----------
  useEffect(() => {
    if (!dirty) return;
    const t = setTimeout(() => { try { localStorage.setItem('se-post-' + id, JSON.stringify({ at: Date.now(), form: f })); } catch { /* full or blocked */ } }, 1200);
    return () => clearTimeout(t);
  }, [f, dirty, id]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = useCallback(<K extends keyof Form>(k: K, v: Form[K]) => {
    setDirty(true);
    setF((o) => ({ ...o, [k]: v, ...(k === 'title' && !slugTouched ? { slug: slugify(String(v)) } : {}) }));
  }, [slugTouched]);
  const setSeo = (s: Partial<SeoFields>) => { setDirty(true); setF((o) => ({ ...o, seo: { ...o.seo, ...s } })); };
  const onContent = useCallback((html: string) => { setDirty(true); setF((o) => (o.content === html ? o : { ...o, content: html })); }, []);

  // ---------- SEO score, live ----------
  const catName = cats.find((c) => c.id === f.categoryId)?.name || '';
  const seo = useMemo(() => scoreSeo({
    title: f.title, seoTitle: f.seo.title, slug: f.slug, description: f.excerpt, focusKeyword: f.seo.focusKeyword,
    html: f.content, coverAlt: f.coverAlt, tags: f.tags, category: catName, siteHost: HOST, usedKeywords: usedKw,
  }), [f, catName, usedKw]);

  // ---------- save ----------
  const future = !!f.publishAt && Date.parse(f.publishAt) > Date.now();
  async function save(kind: 'draft' | 'publish') {
    const target: Status = kind === 'draft' ? 'draft' : future ? 'scheduled' : 'published';
    const slug = RESERVED.has(f.slug) ? f.slug + '-post' : f.slug || slugify(f.title) || 'post-' + Date.now().toString(36);
    const body = {
      ...f, slug, status: target, seo: { ...f.seo, score: seo.score },
      publishAt: f.publishAt ? new Date(f.publishAt).toISOString() : null,
    };
    const check = postSchema.safeParse(body); // same rules the server uses
    if (!check.success) {
      const i = check.error.issues[0];
      setNotice({ kind: 'err', msg: i?.message || 'Check the post.', field: i?.path.join('.') });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setBusy(kind); setNotice(null);
    try {
      type Saved = { id?: string; slug: string; status: Status; publishAt: number | null };
      const r = isNew
        ? await api<Saved>('/api/admin/posts', { method: 'POST', body: check.data })
        : await api<Saved>(`/api/admin/posts/${id}`, { method: 'PUT', body: check.data });
      try { localStorage.removeItem('se-post-' + id); } catch { /* fine */ }
      setDirty(false); setBackup(null);
      setStatus(r.status); setPublishedAt(r.publishAt); setSavedAt(Date.now());
      if (r.slug !== f.slug) setF((o) => ({ ...o, slug: r.slug }));
      if (r.status === 'published') setF((o) => ({ ...o, publishAt: '' }));
      const url = `/blog/${r.slug}`;
      setNotice({
        kind: 'ok',
        msg: r.status === 'draft' ? 'Draft saved.' : r.status === 'scheduled' ? `Post scheduled for ${nice(Number(r.publishAt))}.` : status === 'published' ? 'Post updated.' : 'Post published.',
        field: r.status === 'published' && f.visibility === 'public' ? url : undefined,
      });
      if (isNew && r.id) { const nid = r.id; setId(nid); router.replace(`/admin/blog/${nid}`); }
    } catch (x) {
      setNotice({ kind: 'err', msg: x instanceof ApiError ? x.message : 'Could not save.', field: x instanceof ApiError ? x.field : undefined });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally { setBusy(''); }
  }

  async function trash() {
    if (isNew || !window.confirm('Move this post to the trash? It will be deleted.')) return;
    setBusy('trash');
    try { await api(`/api/admin/posts/${id}`, { method: 'DELETE' }); setDirty(false); router.push('/admin/blog'); }
    catch (x) { setNotice({ kind: 'err', msg: (x as Error).message }); setBusy(''); }
  }

  function preview() {
    try {
      localStorage.setItem('se-preview', JSON.stringify({ title: f.title, content: f.content, cover: f.cover, coverAlt: f.coverAlt, coverCaption: f.coverCaption, category: catName, tags: f.tags, at: Date.now() }));
      window.open('/preview-post', 'se-preview');
    } catch { setNotice({ kind: 'err', msg: 'Your browser blocked the preview. Allow pop-ups for this site.' }); }
  }

  // ---------- categories and tags ----------
  async function addCategory() {
    const name = (newCat || '').trim();
    if (name.length < 2) { setCatErr('Name the category.'); return; }
    try {
      const { category } = await api<{ category: Cat }>('/api/admin/categories', { method: 'POST', body: { name } });
      setCats((c) => [...c, category].sort((a, b) => a.name.localeCompare(b.name)));
      set('categoryId', category.id); setNewCat(null); setCatErr('');
    } catch (x) { setCatErr((x as Error).message); }
  }
  function addTags(raw: string) {
    const add = raw.split(',').map((t) => t.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean);
    if (!add.length) return;
    const have = new Set(f.tags.map((t) => t.toLowerCase()));
    set('tags', [...f.tags, ...add.filter((t) => !have.has(t.toLowerCase()) && have.add(t.toLowerCase()))].slice(0, 20));
    setTagIn('');
  }

  async function pickCover(file?: File) {
    if (!file) return;
    setCoverBusy(true);
    try { set('cover', await uploadImage(file)); } catch (x) { setNotice({ kind: 'err', msg: (x as Error).message }); }
    finally { setCoverBusy(false); if (coverFile.current) coverFile.current.value = ''; }
  }

  if (!loaded) return <main className="wp"><p className="wp-load">{notice?.msg || 'Loading…'}</p></main>;

  const band = scoreBand(seo.score);
  const pubLabel = status === 'published' ? 'Update' : future ? 'Schedule' : 'Publish';
  const bad = (k: string) => notice?.kind === 'err' && notice.field === k;

  return (
    <main className="wp">
      <div className="wp-head">
        <h1>{isNew ? 'Add New Post' : 'Edit Post'}</h1>
        {!isNew && <Link className="wbtn sm" href="/admin/blog/new">Add New</Link>}
        <span className="sp" />
        <Link className="wbtn link" href="/admin/blog">← All posts</Link>
      </div>

      {notice && (
        <div className={`wp-notice ${notice.kind}`} role={notice.kind === 'err' ? 'alert' : 'status'}>
          <p>{notice.msg}{notice.kind === 'ok' && notice.field && <> <a href={notice.field} target="_blank" rel="noopener">View post</a></>}</p>
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>×</button>
        </div>
      )}
      {backup && (
        <div className="wp-notice warn">
          <p>There is an unsaved copy of this post in this browser from {nice(backup.at)}. <button type="button" className="wbtn link" onClick={() => { setF(backup.form); setDirty(true); setBackup(null); }}>Restore it</button></p>
          <button type="button" aria-label="Dismiss" onClick={() => { setBackup(null); try { localStorage.removeItem('se-post-' + id); } catch { /* fine */ } }}>×</button>
        </div>
      )}

      <div className="wp-cols">
        {/* ===== main column ===== */}
        <div className="wp-main">
          <input className={`wp-title${bad('title') ? ' bad' : ''}`} value={f.title} maxLength={160} placeholder="Add title" aria-label="Title" onChange={(e) => set('title', e.target.value)} />
          <div className="wp-perma">
            <span>Permalink:</span>
            {editSlug ? (
              <>
                <span className="mut">{HOST}/blog/</span>
                <input className="wi xs" value={f.slug} maxLength={90} autoFocus onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setEditSlug(false); } }} />
                <button type="button" className="wbtn sm" onClick={() => setEditSlug(false)}>OK</button>
              </>
            ) : (
              <>
                <a href={status === 'published' ? `/blog/${f.slug}` : undefined} target="_blank" rel="noopener">{HOST}/blog/<b>{f.slug || 'your-post'}</b>/</a>
                <button type="button" className="wbtn sm" onClick={() => setEditSlug(true)}>Edit</button>
              </>
            )}
            <span className="wp-len">{f.title.length} / 85 characters</span>
          </div>

          <RichEditor value={f.content} onChange={onContent} onUpload={uploadImage} invalid={bad('content')} />

          <SeoBox
            seo={f.seo} setSeo={setSeo} title={f.title} slug={f.slug} setSlug={(s) => { setSlugTouched(true); set('slug', slugify(s)); }}
            excerpt={f.excerpt} setExcerpt={(s) => set('excerpt', s)} cover={f.cover} score={seo.score} tests={seo.tests} host={HOST}
            onUpload={uploadImage} invalid={notice?.kind === 'err' ? notice.field : undefined}
          />
        </div>

        {/* ===== sidebar ===== */}
        <aside className="wp-side">
          <section className="wbox">
            <header className="wbox-h"><h3>Publish</h3></header>
            <div className="pub-top">
              {status !== 'published' && <button type="button" className="wbtn" onClick={() => save('draft')} disabled={!!busy}>{busy === 'draft' ? 'Saving…' : 'Save Draft'}</button>}
              <span className="sp" />
              <button type="button" className="wbtn" onClick={preview}>Preview</button>
            </div>
            <ul className="pub-rows">
              <li>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6c0 4.5 6 12 6 12s6-7.5 6-12a6 6 0 0 0-6-6zm0 8.5A2.5 2.5 0 1 1 12 5.5a2.5 2.5 0 0 1 0 5z" fill="currentColor" /></svg>
                <span>Status: <b>{status === 'published' ? 'Published' : status === 'scheduled' ? 'Scheduled' : 'Draft'}</b></span>
                {status === 'published' && <button type="button" className="wbtn link" onClick={() => save('draft')} disabled={!!busy}>Switch to draft</button>}
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="currentColor" /></svg>
                <span>Visibility: <b>{f.visibility === 'public' ? 'Public' : 'Private'}</b></span>
                <button type="button" className="wbtn link" onClick={() => setEdit(edit === 'visibility' ? '' : 'visibility')}>Edit</button>
              </li>
              {edit === 'visibility' && (
                <li className="pub-edit">
                  <label className="wc"><input type="radio" name="vis" checked={f.visibility === 'public'} onChange={() => set('visibility', 'public')} /> Public: anyone can read it</label>
                  <label className="wc"><input type="radio" name="vis" checked={f.visibility === 'private'} onChange={() => set('visibility', 'private')} /> Private: only you in the admin</label>
                  <button type="button" className="wbtn sm" onClick={() => setEdit('')}>OK</button>
                </li>
              )}
              <li>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zm-2 8h14v10H5z" fill="currentColor" /></svg>
                <span>{status === 'published' && publishedAt ? <>Published on: <b>{nice(publishedAt)}</b></> : f.publishAt ? <>{future ? 'Schedule for' : 'Publish on'}: <b>{nice(Date.parse(f.publishAt))}</b></> : <>Publish <b>immediately</b></>}</span>
                <button type="button" className="wbtn link" onClick={() => { setDateDraft(f.publishAt || (publishedAt ? toLocal(publishedAt) : toLocal(Date.now()))); setEdit(edit === 'date' ? '' : 'date'); }}>Edit</button>
              </li>
              {edit === 'date' && (
                <li className="pub-edit">
                  <input className="wi" type="datetime-local" value={dateDraft} onChange={(e) => setDateDraft(e.target.value)} aria-label="Publish date and time" />
                  <div className="row">
                    <button type="button" className="wbtn sm" onClick={() => { set('publishAt', dateDraft); setEdit(''); }}>OK</button>
                    <button type="button" className="wbtn link" onClick={() => { set('publishAt', ''); setEdit(''); }}>{status === 'published' ? 'Keep the original date' : 'Publish immediately'}</button>
                  </div>
                  <p className="whint">A future date schedules the post. A past date backdates it.</p>
                </li>
              )}
              <li>
                <label className="tog"><input type="checkbox" checked={f.lockModified} onChange={(e) => set('lockModified', e.target.checked)} /><i aria-hidden="true" /> Lock Modified Date</label>
              </li>
              <li className={`pub-seo ${band}`}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M3 17l5-5 4 4 8-8M15 8h5v5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>SEO: <b>{seo.score} / 100</b></span>
              </li>
            </ul>
            <div className="pub-foot">
              {!isNew && <button type="button" className="wbtn link danger" onClick={trash} disabled={!!busy}>Move to Trash</button>}
              <span className="sp" />
              <button type="button" className="wbtn pri" onClick={() => save('publish')} disabled={!!busy}>{busy === 'publish' ? 'Saving…' : pubLabel}</button>
            </div>
            {savedAt && <p className="pub-saved">{dirty ? 'Unsaved changes' : `Saved ${nice(savedAt)}`}</p>}
          </section>

          <section className={`wbox${bad('categoryId') ? ' bad' : ''}`}>
            <header className="wbox-h"><h3>Category</h3></header>
            <div className="wbox-b">
              <select className="wi" value={f.categoryId} onChange={(e) => set('categoryId', e.target.value)} aria-label="Category">
                <option value="">Choose a category</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}{c.count ? ` (${c.count})` : ''}</option>)}
              </select>
              {newCat === null ? (
                <button type="button" className="wbtn link" onClick={() => setNewCat('')}>+ Add New Category</button>
              ) : (
                <div className="newcat">
                  <input className="wi" value={newCat} maxLength={60} autoFocus placeholder="New category name" onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }} />
                  <div className="row"><button type="button" className="wbtn sm" onClick={addCategory}>Add New Category</button><button type="button" className="wbtn link" onClick={() => { setNewCat(null); setCatErr(''); }}>Cancel</button></div>
                  {catErr && <p className="werr">{catErr}</p>}
                </div>
              )}
            </div>
          </section>

          <section className="wbox">
            <header className="wbox-h"><h3>Tags</h3></header>
            <div className="wbox-b">
              <div className="row">
                <input className="wi" value={tagIn} maxLength={200} onChange={(e) => { if (e.target.value.endsWith(',')) addTags(e.target.value); else setTagIn(e.target.value); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTags(tagIn); } }} aria-label="Add tags" />
                <button type="button" className="wbtn" onClick={() => addTags(tagIn)}>Add</button>
              </div>
              <p className="whint">Separate tags with commas.</p>
              {f.tags.length > 0 && (
                <ul className="tagl">{f.tags.map((t) => (
                  <li key={t}><button type="button" aria-label={`Remove ${t}`} onClick={() => set('tags', f.tags.filter((x) => x !== t))}>×</button>{t}</li>
                ))}</ul>
              )}
              <button type="button" className="wbtn link" onClick={() => setShowPopular(!showPopular)}>Choose from the most used tags</button>
              {showPopular && (
                <p className="cloud">{popular.length ? popular.map((t) => (
                  <button key={t.name} type="button" style={{ fontSize: `${Math.min(18, 12 + t.count)}px` }} onClick={() => addTags(t.name)}>{t.name}</button>
                )) : <span className="mut">No tags used yet.</span>}</p>
              )}
            </div>
          </section>

          <section className="wbox">
            <header className="wbox-h"><h3>Featured image</h3></header>
            <div className="wbox-b">
              {f.cover ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="fi" src={f.cover} alt={f.coverAlt} onClick={() => coverFile.current?.click()} />
                  <label className="wl">Alt text<input className="wi" maxLength={160} value={f.coverAlt} onChange={(e) => set('coverAlt', e.target.value)} placeholder="Describe the image" /></label>
                  <label className="wl">Caption<input className="wi" maxLength={200} value={f.coverCaption} onChange={(e) => set('coverCaption', e.target.value)} /></label>
                  <button type="button" className="wbtn link danger" onClick={() => set('cover', '')}>Remove featured image</button>
                </>
              ) : (
                <>
                  <button type="button" className="wbtn link" onClick={() => coverFile.current?.click()} disabled={coverBusy}>{coverBusy ? 'Uploading…' : 'Set featured image'}</button>
                  <label className="wl">Or paste an image link<input className="wi" maxLength={500} placeholder="https://" onBlur={(e) => { const v = e.target.value.trim(); if (/^https:\/\//i.test(v)) set('cover', v); }} /></label>
                </>
              )}
              <input ref={coverFile} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickCover(e.target.files?.[0])} />
              <p className="whint">Best size: 1200 × 630. Also used when the post is shared.</p>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
