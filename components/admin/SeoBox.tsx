'use client';
import { useState } from 'react';
import { SEO_GROUPS, scoreBand, seoTitleOf, type SeoTest } from '@/lib/seo-score';
import { SCHEMA_TYPES } from '@/lib/validation';
import { cssUrl } from '@/lib/css';

/**
 * SEO box under the editor, laid out like Rank Math: General (snippet preview, focus keyword, tests),
 * Advanced (robots, canonical), Schema (article type) and Social (Facebook and X preview).
 */
export type SeoFields = { title: string; focusKeyword: string; pillar: boolean; noindex: boolean; nofollow: boolean; canonical: string; schema: (typeof SCHEMA_TYPES)[number]; ogTitle: string; ogDescription: string; ogImage: string };
type Props = {
  seo: SeoFields; setSeo: (s: Partial<SeoFields>) => void;
  title: string; slug: string; setSlug: (s: string) => void; excerpt: string; setExcerpt: (s: string) => void;
  cover: string; score: number; tests: SeoTest[]; host: string; onUpload: (f: File) => Promise<string>;
  invalid?: string;
};
const SCHEMA_LABEL: Record<SeoFields['schema'], [string, string]> = {
  BlogPosting: ['Blog post', 'Best for most articles: guides, tips and stories.'],
  Article: ['Article', 'For longer, evergreen pieces that aren’t tied to the blog.'],
  NewsArticle: ['News article', 'For news and announcements. Google may show it in Top stories.'],
  None: ['None', 'No article schema on this post. The page still has your site and breadcrumb schema.'],
};
const Tick = ({ ok }: { ok: boolean }) => (
  <svg className={ok ? 'tk ok' : 'tk no'} width="16" height="16" viewBox="0 0 24 24" aria-label={ok ? 'Passed' : 'Needs work'}>
    {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />}
  </svg>
);

export default function SeoBox(p: Props) {
  const [tab, setTab] = useState<'general' | 'advanced' | 'schema' | 'social'>('general');
  const [edit, setEdit] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({ 'Basic SEO': true });
  const [ogBusy, setOgBusy] = useState(false);
  const [ogErr, setOgErr] = useState('');
  const seoTitle = seoTitleOf({ title: p.title, seoTitle: p.seo.title });
  const desc = p.excerpt || 'Add a meta description: the line Google shows under your title.';
  const band = scoreBand(p.score);
  const tl = seoTitle.length, dl = p.excerpt.length;

  return (
    <section className="wbox seo">
      <header className="wbox-h"><h3>SEO</h3><span className={`sc-badge ${band}`}>{p.score} / 100</span></header>
      <div className="seo-tabs" role="tablist">
        {([['general', 'General'], ['advanced', 'Advanced'], ['schema', 'Schema'], ['social', 'Social']] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="seo-pane">
          <h4>Preview</h4>
          <div className="serp">
            <span className="serp-url">{p.host} › blog › {p.slug || 'your-post'}</span>
            <span className="serp-t">{seoTitle.length > 62 ? seoTitle.slice(0, 60) + '…' : seoTitle}</span>
            <span className="serp-d">{desc.length > 160 ? desc.slice(0, 158) + '…' : desc}</span>
          </div>
          <button type="button" className="wbtn pri sm" onClick={() => setEdit(!edit)}>{edit ? 'Close snippet editor' : 'Edit snippet'}</button>
          {edit && (
            <div className="snip">
              <label className="wl">Title <small className={tl > 65 ? 'warn' : ''}>{tl} / 60</small>
                <input className="wi" maxLength={120} value={p.seo.title} placeholder={p.title || 'Uses the post title'} onChange={(e) => p.setSeo({ title: e.target.value })} />
              </label>
              <label className="wl">Permalink
                <input className="wi" maxLength={90} value={p.slug} onChange={(e) => p.setSlug(e.target.value)} aria-invalid={p.invalid === 'slug'} />
              </label>
              <label className="wl">Description <small className={dl && (dl < 120 || dl > 160) ? 'warn' : ''}>{dl} / 160</small>
                <textarea className="wi" rows={3} maxLength={200} value={p.excerpt} onChange={(e) => p.setExcerpt(e.target.value.replace(/\n/g, ' '))} aria-invalid={p.invalid === 'excerpt'} placeholder="120 to 160 characters, with your focus keyword" />
              </label>
            </div>
          )}

          <h4 className="mt">Focus keyword</h4>
          <div className={`fk ${band}`}>
            <input className="wi" maxLength={120} value={p.seo.focusKeyword} placeholder="e.g. social media marketing in Ghana" onChange={(e) => p.setSeo({ focusKeyword: e.target.value })} />
            <span>{p.score} / 100</span>
          </div>
          <p className="whint">Add more than one by separating them with commas. The first one is scored.</p>
          <label className="wc"><input type="checkbox" checked={p.seo.pillar} onChange={(e) => p.setSeo({ pillar: e.target.checked })} /> This post is Pillar Content</label>

          <div className="tests">
            {SEO_GROUPS.map((g) => {
              const list = p.tests.filter((t) => t.group === g), bad = list.filter((t) => !t.ok).length;
              return (
                <div key={g} className="tg">
                  <button type="button" className="tg-h" aria-expanded={!!open[g]} onClick={() => setOpen({ ...open, [g]: !open[g] })}>
                    <span>{g}</span><em className={bad ? 'no' : 'ok'}>{bad ? `${bad} to fix` : 'All good'}</em>
                  </button>
                  {open[g] && <ul>{list.map((t) => <li key={t.id}><Tick ok={t.ok} />{t.text}</li>)}</ul>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'advanced' && (
        <div className="seo-pane">
          <h4>Robots meta</h4>
          <label className="wc"><input type="checkbox" checked={p.seo.noindex} onChange={(e) => p.setSeo({ noindex: e.target.checked })} /> No index: keep this post out of Google</label>
          <label className="wc"><input type="checkbox" checked={p.seo.nofollow} onChange={(e) => p.setSeo({ nofollow: e.target.checked })} /> No follow: Google shouldn’t follow the links in it</label>
          {p.seo.noindex && <p className="whint warn">This post won’t appear in Google or in your sitemap.</p>}
          <h4 className="mt">Canonical URL</h4>
          <input className="wi" maxLength={500} value={p.seo.canonical} placeholder={`https://${p.host}/blog/${p.slug || 'your-post'}`} onChange={(e) => p.setSeo({ canonical: e.target.value.trim() })} aria-invalid={p.invalid === 'seo.canonical'} />
          <p className="whint">Leave empty unless this post was first published somewhere else.</p>
        </div>
      )}

      {tab === 'schema' && (
        <div className="seo-pane">
          <h4>Schema type</h4>
          <div className="sch">
            {SCHEMA_TYPES.map((t) => (
              <label key={t} className={`sch-o${p.seo.schema === t ? ' on' : ''}`}>
                <input type="radio" name="schema" checked={p.seo.schema === t} onChange={() => p.setSeo({ schema: t })} />
                <b>{SCHEMA_LABEL[t][0]}</b><small>{SCHEMA_LABEL[t][1]}</small>
              </label>
            ))}
          </div>
          <p className="whint">Headline, description, image, dates, author, category, tags and word count are filled in from the post.</p>
        </div>
      )}

      {tab === 'social' && (
        <div className="seo-pane">
          <h4>Facebook, WhatsApp and X preview</h4>
          <div className="og">
            <span className="og-img" style={(p.seo.ogImage || p.cover) ? { backgroundImage: cssUrl(p.seo.ogImage || p.cover) } : undefined}>{!(p.seo.ogImage || p.cover) && 'Add a featured image or a social image'}</span>
            <span className="og-host">{p.host.toUpperCase()}</span>
            <b>{p.seo.ogTitle || seoTitle}</b>
            <small>{p.seo.ogDescription || p.excerpt}</small>
          </div>
          <label className="wl">Social title<input className="wi" maxLength={120} value={p.seo.ogTitle} placeholder={seoTitle} onChange={(e) => p.setSeo({ ogTitle: e.target.value })} /></label>
          <label className="wl">Social description<textarea className="wi" rows={2} maxLength={200} value={p.seo.ogDescription} placeholder={p.excerpt || 'Uses the meta description'} onChange={(e) => p.setSeo({ ogDescription: e.target.value.replace(/\n/g, ' ') })} /></label>
          <div className="row">
            <label className="wbtn sm">{ogBusy ? 'Uploading…' : 'Upload social image'}
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={async (e) => {
                const f = e.target.files?.[0]; if (!f) return; setOgBusy(true); setOgErr('');
                try { p.setSeo({ ogImage: await p.onUpload(f) }); } catch (x) { setOgErr((x as Error).message); } finally { setOgBusy(false); e.target.value = ''; }
              }} />
            </label>
            {p.seo.ogImage && <button type="button" className="wbtn link" onClick={() => p.setSeo({ ogImage: '' })}>Use the featured image</button>}
          </div>
          {ogErr && <p className="werr">{ogErr}</p>}
          <p className="whint">Best size: 1200 × 630.</p>
        </div>
      )}
    </section>
  );
}
