'use client';
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';

/**
 * WordPress-style "classic" editor: Visual and Code tabs, a formatting toolbar, Add Media with alt text and captions,
 * links, paste clean-up and a word count. Built on the browser's own editing, so it needs no extra packages.
 * What it produces is cleaned again on the server (lib/sanitize.ts) before anything is saved.
 */
type Props = { value: string; onChange: (html: string) => void; onUpload: (f: File) => Promise<string>; invalid?: boolean };
type ImgDialog = { mode: 'add' | 'edit'; src: string; alt: string; caption: string; target?: HTMLElement | null; busy?: boolean; err?: string };
type LinkDialog = { href: string; newTab: boolean; text: string; hadSelection: boolean };

const ALLOWED = new Set(['H2', 'H3', 'H4', 'P', 'BR', 'HR', 'STRONG', 'EM', 'U', 'S', 'BLOCKQUOTE', 'UL', 'OL', 'LI', 'A', 'IMG', 'FIGURE', 'FIGCAPTION', 'CODE', 'PRE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);
const RENAME: Record<string, string> = { B: 'STRONG', I: 'EM', STRIKE: 'S', DEL: 'S', H1: 'H2', H5: 'H4', H6: 'H4', DIV: 'P' };
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const KEEP_ATTR: Record<string, string[]> = { A: ['href', 'target'], IMG: ['src', 'alt'], TD: ['colspan', 'rowspan'], TH: ['colspan', 'rowspan'] };

/** Cleans pasted HTML (from Word, Google Docs, websites): keeps structure, drops styles, classes and scripts. */
export function cleanPaste(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walk = (node: Node, out: Node) => {
    node.childNodes.forEach((c) => {
      if (c.nodeType === 3) { out.appendChild(document.createTextNode(c.textContent || '')); return; }
      if (c.nodeType !== 1) return;
      const el = c as HTMLElement;
      let tag = RENAME[el.tagName] || el.tagName;
      if (el.tagName === 'SPAN' && /font-weight:\s*(bold|[6-9]00)/i.test(el.getAttribute('style') || '')) tag = 'STRONG';
      if (['SCRIPT', 'STYLE', 'META', 'LINK', 'IFRAME', 'OBJECT', 'TITLE', 'SVG', 'BUTTON', 'INPUT', 'FORM'].includes(tag)) return;
      if (!ALLOWED.has(tag)) { walk(el, out); return; } // unwrap unknown tags, keep their text
      const n = document.createElement(tag);
      for (const a of KEEP_ATTR[tag] || []) {
        const v = el.getAttribute(a);
        if (!v) continue;
        if ((a === 'href' || a === 'src') && !/^(https:\/\/|\/|mailto:|tel:)/i.test(v)) continue;
        n.setAttribute(a, v);
      }
      walk(el, n);
      out.appendChild(n);
    });
  };
  const box = document.createElement('div');
  walk(doc.body, box);
  return box.innerHTML.replace(/<p>\s*<\/p>/g, '');
}

const ICON: Record<string, ReactElement> = {
  bold: <b>B</b>, italic: <i>I</i>, underline: <u>U</u>, strike: <s>S</s>,
  ul: <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="4.5" cy="6" r="1.5" fill="currentColor" /><circle cx="4.5" cy="12" r="1.5" fill="currentColor" /><circle cx="4.5" cy="18" r="1.5" fill="currentColor" /></svg>,
  ol: <svg viewBox="0 0 24 24" width="18" height="18"><path d="M10 6h10M10 12h10M10 18h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><text x="2" y="8" fontSize="7" fill="currentColor" fontWeight="700">1</text><text x="2" y="14" fontSize="7" fill="currentColor" fontWeight="700">2</text><text x="2" y="20" fontSize="7" fill="currentColor" fontWeight="700">3</text></svg>,
  quote: <svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>,
  link: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>,
  unlink: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7" /><path d="M4 4l16 16" /></svg>,
  image: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" /></svg>,
  hr: <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  undo: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 7L4 12l5 5" /><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -6)" /></svg>,
  redo: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 7l5 5-5 5" /><path d="M20 12H10a6 6 0 0 0 0 12" transform="translate(0 -6)" /></svg>,
  clear: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 5h12M12 5l-3 14M4 20l16-16" /></svg>,
};

export default function RichEditor({ value, onChange, onUpload, invalid }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<string>('');
  const range = useRef<Range | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'visual' | 'code'>('visual');
  const [code, setCode] = useState('');
  const [state, setState] = useState<Record<string, boolean | string>>({});
  const [img, setImg] = useState<ImgDialog | null>(null);
  const [link, setLink] = useState<LinkDialog | null>(null);
  const [words, setWords] = useState(0);

  const count = (html: string) => setWords((html.replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}’']+/gu) || []).length);

  // the page's value only replaces the editor's content when it changed from outside (loading a post, Code tab)
  useEffect(() => {
    if (box.current && value !== last.current) { box.current.innerHTML = value; last.current = value; count(value); }
  }, [value, tab]);

  useEffect(() => { try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch { /* older browser */ } }, []);

  // remember where the cursor is, so toolbar buttons and dialogs act on the right spot
  const saveRange = () => {
    const sel = document.getSelection();
    if (sel && sel.rangeCount && box.current?.contains(sel.anchorNode)) range.current = sel.getRangeAt(0).cloneRange();
  };
  const emit = useCallback(() => {
    if (!box.current) return;
    saveRange();
    const html = box.current.innerHTML;
    last.current = html; count(html); onChange(html);
  }, [onChange]);

  // toolbar buttons light up for the formatting under the cursor
  useEffect(() => {
    const onSel = () => {
      const sel = document.getSelection();
      if (!sel || !box.current || !sel.anchorNode || !box.current.contains(sel.anchorNode)) return;
      range.current = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      const q = (c: string) => { try { return document.queryCommandState(c); } catch { return false; } };
      let block = 'p';
      for (let n: Node | null = sel.anchorNode; n && n !== box.current; n = n.parentNode) {
        const t = (n as HTMLElement).tagName;
        if (t && /^(H2|H3|H4|PRE|P)$/.test(t)) { block = t.toLowerCase(); break; }
      }
      setState({ bold: q('bold'), italic: q('italic'), underline: q('underline'), strike: q('strikeThrough'), ul: q('insertUnorderedList'), ol: q('insertOrderedList'), block });
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);

  const restore = () => {
    if (!box.current) return;
    box.current.focus();
    const sel = document.getSelection();
    if (!sel) return;
    if (!range.current || !box.current.contains(range.current.startContainer)) {
      // nothing selected yet: continue at the end of the post
      const r = document.createRange(); r.selectNodeContents(box.current); r.collapse(false); range.current = r;
    }
    sel.removeAllRanges(); sel.addRange(range.current);
  };
  const run = (cmd: string, arg?: string) => { restore(); document.execCommand(cmd, false, arg); emit(); };

  /** Puts a block (an image figure) after the paragraph the cursor is in, never inside it, then a fresh paragraph. */
  function insertBlock(html: string) {
    const root = box.current; if (!root) return;
    restore();
    let node: Node | null = range.current?.startContainer || null;
    while (node && node.parentNode !== root) node = node.parentNode;
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const block = tmp.firstElementChild!;
    const after = document.createElement('p'); after.appendChild(document.createElement('br'));
    const empty = node && node.nodeType === 1 && !(node as HTMLElement).textContent?.trim() && !(node as HTMLElement).querySelector('img');
    if (node && empty) root.replaceChild(block, node);
    else if (node) root.insertBefore(block, node.nextSibling);
    else root.appendChild(block);
    root.insertBefore(after, block.nextSibling);
    const r = document.createRange(); r.setStart(after, 0); r.collapse(true);
    const sel = document.getSelection(); sel?.removeAllRanges(); sel?.addRange(r); range.current = r;
  }

  // an empty editor starts with a real paragraph, so the first line is a <p> like every other
  function onFocus() {
    const root = box.current;
    if (root && !root.innerHTML.trim()) {
      root.innerHTML = '<p><br></p>';
      const r = document.createRange(); r.setStart(root.firstChild!, 0); r.collapse(true);
      const sel = document.getSelection(); sel?.removeAllRanges(); sel?.addRange(r);
    }
  }

  function onPaste(e: React.ClipboardEvent) {
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    e.preventDefault();
    if (html) document.execCommand('insertHTML', false, cleanPaste(html));
    else document.execCommand('insertHTML', false, text.split(/\n{2,}/).map((p) => `<p>${p.replace(/[&<>]/g, (c) => ESC[c]).replace(/\n/g, '<br>')}</p>`).join(''));
    emit();
  }

  function onKey(e: React.KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openLink(); }
  }

  function onClick(e: React.MouseEvent) {
    const t = e.target as HTMLElement;
    if (t.tagName === 'IMG') {
      const fig = t.closest('figure');
      setImg({ mode: 'edit', src: t.getAttribute('src') || '', alt: t.getAttribute('alt') || '', caption: fig?.querySelector('figcaption')?.textContent || '', target: (fig as HTMLElement) || t });
    }
  }

  // ----- links -----
  function openLink() {
    const sel = document.getSelection();
    const text = sel && box.current?.contains(sel.anchorNode) ? sel.toString() : '';
    let a: HTMLAnchorElement | null = null;
    for (let n: Node | null = sel?.anchorNode || null; n && n !== box.current; n = n.parentNode) if ((n as HTMLElement).tagName === 'A') { a = n as HTMLAnchorElement; break; }
    setLink({ href: a?.getAttribute('href') || '', newTab: a?.target === '_blank', text, hadSelection: !!text });
  }
  function applyLink() {
    if (!link) return;
    const href = link.href.trim();
    if (!/^(https:\/\/|\/|mailto:|tel:)/i.test(href)) { setLink({ ...link, href, text: link.text }); return; }
    restore();
    if (!link.hadSelection) document.execCommand('insertHTML', false, `<a href="${href.replace(/"/g, '%22')}">${(link.text || href).replace(/[&<>]/g, '')}</a>`);
    else document.execCommand('createLink', false, href);
    const sel = document.getSelection();
    let a: HTMLAnchorElement | null = null;
    for (let n: Node | null = sel?.anchorNode || null; n && n !== box.current; n = n.parentNode) if ((n as HTMLElement).tagName === 'A') { a = n as HTMLAnchorElement; break; }
    if (a) { if (link.newTab) a.target = '_blank'; else a.removeAttribute('target'); }
    setLink(null); emit();
  }

  // ----- images (Add Media) -----
  async function pickFile(f: File | undefined) {
    if (!f || !img) return;
    setImg({ ...img, busy: true, err: '' });
    try { const url = await onUpload(f); setImg((o) => (o ? { ...o, src: url, busy: false } : o)); }
    catch (x) { setImg((o) => (o ? { ...o, busy: false, err: (x as Error).message } : o)); }
    finally { if (file.current) file.current.value = ''; }
  }
  function applyImg() {
    if (!img) return;
    if (!/^https:\/\//i.test(img.src)) { setImg({ ...img, err: 'Upload an image or paste an https:// link.' }); return; }
    if (!img.alt.trim()) { setImg({ ...img, err: 'Add alt text. It describes the image for Google and screen readers.' }); return; }
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ESC[c]);
    const html = `<figure><img src="${esc(img.src)}" alt="${esc(img.alt.trim())}">${img.caption.trim() ? `<figcaption>${esc(img.caption.trim())}</figcaption>` : ''}</figure>`;
    if (img.mode === 'edit' && img.target) {
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      img.target.replaceWith(tmp.firstChild!);
    } else {
      insertBlock(html);
    }
    setImg(null); emit();
  }
  function removeImg() {
    if (img?.target) img.target.remove();
    setImg(null); emit();
  }

  function switchTab(t: 'visual' | 'code') {
    if (t === tab) return;
    if (t === 'code') { setCode(prettyHtml(box.current?.innerHTML || value)); }
    else { const v = code; last.current = ''; onChange(v); }
    setTab(t);
  }

  const btn = (key: string, label: string, act: () => void, on?: boolean) => (
    <button type="button" className={`rt-b${on ? ' on' : ''}`} title={label} aria-label={label} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={act}>{ICON[key]}</button>
  );

  return (
    <div className={`rt${invalid ? ' bad' : ''}`}>
      <div className="rt-top">
        <button type="button" className="rt-media" onClick={() => { const s = document.getSelection(); if (s && s.rangeCount && box.current?.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange(); setImg({ mode: 'add', src: '', alt: '', caption: '' }); }}>
          {ICON.image}<span>Add Media</span>
        </button>
        <div className="rt-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'visual'} onClick={() => switchTab('visual')}>Visual</button>
          <button type="button" role="tab" aria-selected={tab === 'code'} onClick={() => switchTab('code')}>Code</button>
        </div>
      </div>

      {tab === 'visual' && (
        <div className="rt-bar" role="toolbar" aria-label="Formatting">
          <select className="rt-sel" aria-label="Text style" value={String(state.block || 'p')} onChange={(e) => run('formatBlock', `<${e.target.value}>`)}>
            <option value="p">Paragraph</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option><option value="h4">Heading 4</option><option value="pre">Preformatted</option>
          </select>
          <span className="rt-sep" />
          {btn('bold', 'Bold (Ctrl+B)', () => run('bold'), !!state.bold)}
          {btn('italic', 'Italic (Ctrl+I)', () => run('italic'), !!state.italic)}
          {btn('underline', 'Underline (Ctrl+U)', () => run('underline'), !!state.underline)}
          {btn('strike', 'Strikethrough', () => run('strikeThrough'), !!state.strike)}
          <span className="rt-sep" />
          {btn('ul', 'Bulleted list', () => run('insertUnorderedList'), !!state.ul)}
          {btn('ol', 'Numbered list', () => run('insertOrderedList'), !!state.ol)}
          {btn('quote', 'Quote', () => run('formatBlock', '<blockquote>'))}
          <span className="rt-sep" />
          {btn('link', 'Insert link (Ctrl+K)', openLink)}
          {btn('unlink', 'Remove link', () => run('unlink'))}
          {btn('image', 'Add image', () => setImg({ mode: 'add', src: '', alt: '', caption: '' }))}
          {btn('hr', 'Horizontal line', () => { insertBlock('<hr>'); emit(); })}
          <span className="rt-sep" />
          {btn('clear', 'Clear formatting', () => { run('removeFormat'); run('formatBlock', '<p>'); })}
          {btn('undo', 'Undo (Ctrl+Z)', () => run('undo'))}
          {btn('redo', 'Redo (Ctrl+Y)', () => run('redo'))}
        </div>
      )}

      <div
        ref={box}
        className="rt-doc bl-body"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Post content"
        hidden={tab !== 'visual'}
        onInput={emit}
        onBlur={emit}
        onFocus={onFocus}
        onKeyUp={saveRange}
        onMouseUp={saveRange}
        onPaste={onPaste}
        onKeyDown={onKey}
        onClick={onClick}
        data-placeholder="Start writing. Use Heading 2 for subheadings and Add Media for images."
      />
      {tab === 'code' && (
        <textarea className="rt-code" spellCheck={false} value={code} onChange={(e) => { setCode(e.target.value); onChange(e.target.value); last.current = ''; }} aria-label="Post HTML" />
      )}
      <div className="rt-foot"><span>Word count: {words}</span><span>{tab === 'code' ? 'Scripts, styles and unsafe links are removed when you save.' : 'Click an image to change its alt text or caption.'}</span></div>

      {img && (
        <div className="dlg-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) setImg(null); }}>
          <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="dImg">
            <h3 id="dImg">{img.mode === 'add' ? 'Add media' : 'Image details'}</h3>
            {img.src ? <img className="dlg-prev" src={img.src} alt="" /> : (
              <button type="button" className="dlg-drop" onClick={() => file.current?.click()} disabled={img.busy}>{img.busy ? 'Uploading…' : 'Upload an image (JPG, PNG or WebP, 5 MB max)'}</button>
            )}
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
            <label className="wl">Or paste an image link<input className="wi" value={img.src} maxLength={500} placeholder="https://" onChange={(e) => setImg({ ...img, src: e.target.value.trim() })} /></label>
            <label className="wl">Alt text (required)<input className="wi" value={img.alt} maxLength={160} placeholder="Describe the image, using your focus keyword where it fits" onChange={(e) => setImg({ ...img, alt: e.target.value })} /></label>
            <label className="wl">Caption<input className="wi" value={img.caption} maxLength={200} placeholder="Shown under the image. You need at least 2 per post." onChange={(e) => setImg({ ...img, caption: e.target.value })} /></label>
            {img.err && <p className="werr" role="alert">{img.err}</p>}
            <div className="dlg-acts">
              {img.mode === 'edit' && <button type="button" className="wbtn link danger" onClick={removeImg}>Remove image</button>}
              <span className="sp" />
              <button type="button" className="wbtn" onClick={() => setImg(null)}>Cancel</button>
              <button type="button" className="wbtn pri" onClick={applyImg} disabled={img.busy}>{img.mode === 'add' ? 'Insert into post' : 'Update'}</button>
            </div>
          </div>
        </div>
      )}

      {link && (
        <div className="dlg-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) setLink(null); }}>
          <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="dLink">
            <h3 id="dLink">Insert link</h3>
            <label className="wl">URL<input className="wi" autoFocus value={link.href} maxLength={500} placeholder="https://… or /services" onChange={(e) => setLink({ ...link, href: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } }} /></label>
            {!link.hadSelection && <label className="wl">Link text<input className="wi" value={link.text} maxLength={160} onChange={(e) => setLink({ ...link, text: e.target.value })} /></label>}
            <label className="wc"><input type="checkbox" checked={link.newTab} onChange={(e) => setLink({ ...link, newTab: e.target.checked })} /> Open in a new tab</label>
            {link.href && !/^(https:\/\/|\/|mailto:|tel:)/i.test(link.href.trim()) && <p className="werr">Start with https://, / for your own pages, mailto: or tel:.</p>}
            <p className="whint">Links to other websites get nofollow and open in a new tab automatically.</p>
            <div className="dlg-acts"><span className="sp" /><button type="button" className="wbtn" onClick={() => setLink(null)}>Cancel</button><button type="button" className="wbtn pri" onClick={applyLink}>Add link</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Puts each block on its own line in the Code tab so the HTML is readable. */
function prettyHtml(h: string) {
  return h.replace(/>\s*</g, '><').replace(/<\/(p|h2|h3|h4|ul|ol|blockquote|figure|pre|table)>/g, '</$1>\n\n').replace(/<(hr)>/g, '<$1>\n\n').replace(/<\/li>/g, '</li>\n').trim();
}
