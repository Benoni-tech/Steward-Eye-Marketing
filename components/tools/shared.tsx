'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/* Pieces every free tool uses. Nothing here talks to a server: what people type stays in their browser. */

export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* private mode */ } },
};
/** One logo for every tool, kept on this device only. */
export const LOGO_KEY = 'se-logo';

// Fixed formatting (not toLocaleString) so server and browser always agree
export const fmt = (n: number) => { const [a, b] = (Math.round(n * 100) / 100).toFixed(2).split('.'); return `GH₵ ${a.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${b}`; };
export const docNo = (prefix: string, n: number) => `${prefix}-${String(Math.max(1, Math.floor(n) || 1)).padStart(4, '0')}`;
export const nowLocal = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
export const isoDay = (plusDays = 0) => { const d = new Date(Date.now() + plusDays * 864e5); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export const fdate = (s: string) => { if (!s) return ''; const d = new Date(s + 'T00:00:00Z'); return isNaN(+d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
export const initials = (s: string) => (s || 'Your business').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

/** A Ghana mobile number as 10 local digits (0241234567), or '' if it isn't one. */
export function ghPhone(p: string) {
  const d = p.replace(/\D/g, '');
  if (/^0\d{9}$/.test(d)) return d;
  if (/^233\d{9}$/.test(d)) return '0' + d.slice(3);
  return '';
}
/** For wa.me links: 233XXXXXXXXX, or '' so WhatsApp lets the sender pick the chat. */
export const waNumber = (p: string) => { const g = ghPhone(p); return g ? '233' + g.slice(1) : ''; };

export function readImage(file: File, max = 2 * 1024 * 1024): Promise<string> {
  return new Promise((res, rej) => {
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) return rej('Use a PNG, JPG, WebP or SVG image.');
    if (file.size > max) return rej(`That image is over ${Math.round(max / 1048576)} MB. Try a smaller one.`);
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej('Couldn’t read that file. Try another.');
    r.readAsDataURL(file);
  });
}
/** Shrink big photos so they stay light in the browser. */
export function shrink(url: string, m = 600): Promise<string> {
  return new Promise((res) => {
    if (url.startsWith('data:image/svg')) return res(url);
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, m / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d')?.drawImage(im, 0, 0, c.width, c.height);
      res(c.toDataURL('image/png'));
    };
    im.onerror = () => res(url);
    im.src = url;
  });
}
/** A photo from the phone as a PNG no bigger than m pixels on its longest side, with its size.
    Also opens iPhone (HEIC) photos wherever the browser can read them, and explains what to do where it can't. */
export function loadPhoto(file: File, max = 8 * 1024 * 1024, m = 1600): Promise<{ src: string; w: number; h: number }> {
  return new Promise((res, rej) => {
    const heic = /hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    if (!heic && !/^image\/(png|jpeg|webp)$/.test(file.type)) return rej('Use a PDF, or a JPG or PNG photo of the page.');
    if (file.size > max) return rej(`That photo is over ${Math.round(max / 1048576)} MB. Try a smaller one.`);
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
      c.getContext('2d')?.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res({ src: c.toDataURL('image/png'), w: c.width, h: c.height });
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      rej(heic ? 'This browser can’t open iPhone (HEIC) photos. Take a screenshot of the photo and upload that instead.' : 'Couldn’t read that photo. Try another.');
    };
    im.src = url;
  });
}

export function saveDataUrl(url: string, name: string) {
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}

export function Seg<T extends string>({ label, opts, value, onChange }: { label: string; opts: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="rg-seg" role="group" aria-label={label}>
      {opts.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  );
}
export const XIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const WaIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.1z" /></svg>;
export const DownIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>;

/** A short message at the bottom of the screen. */
export function useToast() {
  const [toast, setToast] = useState('');
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);
  const view = <div className="rg-toast" role="status" aria-live="polite">{toast && <span>{toast}</span>}</div>;
  return [view, setToast] as const;
}

/** Prints only the given node (the browser's own "Save as PDF"), then puts the page back. */
export function usePrintOnly() {
  const [job, setJob] = useState<{ node: React.ReactNode; title: string } | null>(null);
  useEffect(() => {
    if (!job) return;
    const html = document.documentElement, old = document.title;
    html.classList.add('se-printing');
    document.title = job.title;
    const done = () => { html.classList.remove('se-printing'); document.title = old; setJob(null); };
    addEventListener('afterprint', done, { once: true });
    // wait for any images in the copy (logo, signatures, the document photo) before printing
    const t = setTimeout(async () => {
      const imgs = [...document.querySelectorAll<HTMLImageElement>('#se-print-area img')].filter((i) => !i.complete);
      await Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
      print();
    }, 80);
    return () => { clearTimeout(t); removeEventListener('afterprint', done); };
  }, [job]);
  const portal = job ? createPortal(<div id="se-print-area">{job.node}</div>, document.body) : null;
  return [portal, (node: React.ReactNode, title: string) => setJob({ node, title })] as const;
}

/** Logo picker shared by the receipt and invoice tools. */
export function LogoField({ logo, setLogo, toast }: { logo: string | null; setLogo: (v: string | null) => void; toast: (m: string) => void }) {
  const [err, setErr] = useState('');
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setErr('');
    try {
      const url = await shrink(await readImage(f));
      setLogo(url);
      if (!store.set(LOGO_KEY, url)) toast('Logo added (it won’t be remembered on this device)');
    } catch (m) { setErr(String(m)); }
  };
  return (
    <div className="rg-f">
      <span id="rg-logo-l">Logo <small>(optional)</small></span>
      <div className="rg-logo">
        <span className={'rg-thumb' + (logo ? ' has' : '')} style={logo ? { backgroundImage: `url("${logo}")` } : undefined} aria-hidden="true" />
        <label className="rg-mini">{logo ? 'Change' : 'Upload'}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onFile} aria-labelledby="rg-logo-l" /></label>
        {logo && <button type="button" className="rg-mini ghost" onClick={() => { setLogo(null); store.del(LOGO_KEY); }}>Remove</button>}
      </div>
      {err && <em className="rg-err" role="alert">{err}</em>}
    </div>
  );
}

export const COLOURS = ['#E4572E', '#111111', '#1F7A4D', '#1E3A8A', '#7A1F5C'];
export function ColourField({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="rg-f">
      <span id="rg-col-l">Colour</span>
      <div className="rg-cols" role="group" aria-labelledby="rg-col-l">
        {COLOURS.map((c) => <button key={c} type="button" aria-pressed={value === c} aria-label={c} style={{ background: c }} onClick={() => onChange(c)} />)}
      </div>
    </div>
  );
}

/** Item rows with description, quantity and price. */
export type Item = { d: string; q: number; p: number };
export function ItemsField({ items, onChange, placeholder }: { items: Item[]; onChange: (items: Item[]) => void; placeholder: string }) {
  const up = (i: number, k: keyof Item, v: string) => onChange(items.map((it, j) => (j === i ? { ...it, [k]: k === 'd' ? v : Math.max(0, parseFloat(v) || 0) } : it)));
  const del = (i: number) => { const n = items.filter((_, j) => j !== i); onChange(n.length ? n : [{ d: '', q: 1, p: 0 }]); };
  return (
    <div className="rg-items">
      <div className="rg-ih" aria-hidden="true"><span>Item</span><span>Qty</span><span>Price (GH₵)</span><span /></div>
      {items.map((it, i) => (
        <div className="rg-it" key={i}>
          <input aria-label={`Item ${i + 1} description`} value={it.d} maxLength={80} onChange={(e) => up(i, 'd', e.target.value)} placeholder={placeholder} />
          <input aria-label={`Item ${i + 1} quantity`} type="number" min={0} step={1} inputMode="numeric" value={it.q} onChange={(e) => up(i, 'q', e.target.value)} />
          <input aria-label={`Item ${i + 1} price in cedis`} type="number" min={0} step={0.01} inputMode="decimal" value={it.p} onChange={(e) => up(i, 'p', e.target.value)} />
          <button type="button" className="rg-x" onClick={() => del(i)} aria-label={`Remove item ${i + 1}`}><XIcon /></button>
        </div>
      ))}
      <button type="button" className="rg-add" onClick={() => onChange([...items, { d: '', q: 1, p: 0 }])}>+ Add item</button>
    </div>
  );
}
