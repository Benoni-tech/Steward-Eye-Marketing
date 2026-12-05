'use client';

import { useEffect, useRef, useState } from 'react';
import { ColourField, DownIcon, ItemsField, LOGO_KEY, LogoField, Seg, WaIcon, docNo, fmt, initials, nowLocal, store, usePrintOnly, useToast, waNumber, type Item } from './shared';

/* The receipt generator. Business details and logo are kept in this browser so the next receipt is quicker. */

type Method = 'momo' | 'cash' | 'bank' | 'card';
type Biz = { name: string; phone: string; addr: string; col: string };
type Rc = { no: number; from: string; phone: string; when: string; method: Method; tx: string; items: Item[]; paid: string; notes: string; style: 'a4' | 'slip' };

const METHODS: [Method, string][] = [['momo', 'MoMo'], ['cash', 'Cash'], ['bank', 'Bank transfer'], ['card', 'Card']];
const TX_LABEL: Record<Method, string> = { momo: 'MoMo transaction ID', bank: 'Bank reference', card: 'Card approval code', cash: '' };
const EXAMPLE_BIZ: Biz = { name: "Ama's Perfumes", phone: '024 123 4567', addr: 'Spintex Road, Accra', col: '#E4572E' };
const EXAMPLE_RC: Omit<Rc, 'no' | 'when'> = {
  from: 'Kwesi Boateng', phone: '', method: 'momo', tx: 'MP261115.1432.C04811',
  items: [{ d: 'Oud Royale 50ml', q: 1, p: 450 }, { d: 'Delivery within Accra', q: 1, p: 30 }],
  paid: '', notes: 'Thank you. Exchanges within 7 days with this receipt.', style: 'a4',
};
const K = { biz: 'se-rc-business', next: 'se-rc-next' };

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function w3(n: number) {
  let s = '';
  if (n >= 100) { s += ONES[Math.floor(n / 100)] + ' hundred'; n %= 100; if (n) s += ' and '; }
  if (n >= 20) { s += TENS[Math.floor(n / 10)]; if (n % 10) s += '-' + ONES[n % 10]; } else if (n) s += ONES[n];
  return s;
}
function words(x: number) {
  const ced = Math.floor(x + 1e-9), pes = Math.round((x - ced) * 100);
  let n = ced; const parts: string[] = [];
  for (const [u, l] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']] as const) if (n >= u) { parts.push(w3(Math.floor(n / u)) + ' ' + l); n %= u; }
  if (n) parts.push(w3(n));
  let s = (parts.join(' ') || 'zero') + ' Ghana cedi' + (ced === 1 ? '' : 's');
  if (pes) s += ' and ' + w3(pes) + ' pesewa' + (pes === 1 ? '' : 's');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function totals(rc: Rc) {
  const total = rc.items.reduce((a, it) => a + (+it.q || 0) * (+it.p || 0), 0);
  const raw = rc.paid.trim() === '' ? total : Math.max(0, parseFloat(rc.paid) || 0);
  const paid = Math.min(raw, total);
  return { total, paid, bal: Math.max(0, total - paid) };
}

function Paper({ rc, biz, logo }: { rc: Rc; biz: Biz; logo: string | null }) {
  const { total, paid, bal } = totals(rc);
  const d = rc.when ? new Date(rc.when) : null;
  const when = d && !isNaN(+d) ? d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  const method = METHODS.find((m) => m[0] === rc.method)![1];
  return (
    <div className={'rp' + (rc.style === 'slip' ? ' slip' : '')} style={{ '--brand': biz.col } as React.CSSProperties}>
      <div className="rp-top">
        <div className="rp-who">
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo is a data: URL from this device, nothing to optimise */}
          {logo ? <span className="rp-logo img"><img src={logo} alt="" /></span> : <span className="rp-logo">{initials(biz.name)}</span>}
          <div className="rp-biz"><b>{biz.name || 'Your business name'}</b>{biz.addr && <span>{biz.addr}</span>}{biz.phone && <span>{biz.phone}</span>}</div>
        </div>
        <div className="rp-title"><b>Receipt</b><span>{docNo('RCT', rc.no)}</span><span>{when}</span></div>
      </div>
      <div className="rp-meta">
        <div><small>Received from</small><b>{rc.from || 'Customer name'}</b></div>
        <div><small>Paid by</small>{method}{rc.method !== 'cash' && rc.tx && <div className="rp-tx">ID: {rc.tx}</div>}</div>
      </div>
      <table className="rp-table">
        <thead><tr><th>Item</th><th className="r">Qty</th><th className="r">Amount</th></tr></thead>
        <tbody>{rc.items.map((it, i) => <tr key={i}><td>{it.d || 'Item'}</td><td className="r">{+it.q || 0}</td><td className="r">{fmt((+it.q || 0) * (+it.p || 0))}</td></tr>)}</tbody>
      </table>
      <div className="rp-sumrow">
        <span className="rp-stamp">{bal ? 'PART PAID' : 'PAID'}</span>
        <div className="rp-sum">
          <div><span>Total</span><span>{fmt(total)}</span></div>
          <div className="tot"><span>Amount paid</span><span>{fmt(paid)}</span></div>
          {bal > 0 && <div className="bal"><span>Balance due</span><span>{fmt(bal)}</span></div>}
        </div>
      </div>
      <div className="rp-words">Amount in words: <b>{words(paid)}</b></div>
      {rc.notes && <div className="rp-note"><small>Note</small>{rc.notes}</div>}
      <div className="rp-foot"><span>Issued by {biz.name || 'your business'}. Keep this receipt.</span><span>Made with Steward Eye&apos;s free receipt tool</span></div>
    </div>
  );
}

export default function ReceiptTool() {
  const [biz, setBiz] = useState<Biz>(EXAMPLE_BIZ);
  const [logo, setLogo] = useState<string | null>(null);
  const [rc, setRc] = useState<Rc>({ ...EXAMPLE_RC, no: 1, when: '' });
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [err, setErr] = useState('');
  const [toastView, toast] = useToast();
  const [printArea, printOnly] = usePrintOnly();
  const fromRef = useRef<HTMLInputElement>(null);
  const loaded = useRef(false);

  // read what this browser remembered (after mount, so the server render matches)
  useEffect(() => {
    const saved = store.get<Biz | null>(K.biz, null);
    if (saved) setBiz({ ...EXAMPLE_BIZ, ...saved });
    setLogo(store.get<string | null>(LOGO_KEY, null));
    setRc((r) => ({ ...r, no: store.get<number>(K.next, 1), when: nowLocal() }));
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) store.set(K.biz, biz); }, [biz]);

  const up = <F extends keyof Rc>(k: F, v: Rc[F]) => setRc((r) => ({ ...r, [k]: v }));
  const upBiz = (k: keyof Biz, v: string) => setBiz((b) => ({ ...b, [k]: v }));

  const ok = () => {
    if (rc.from.trim()) return true;
    setErr('Add who paid you.'); setTab('edit');
    requestAnimationFrame(() => fromRef.current?.focus());
    return false;
  };
  // after a receipt goes out, the next visit starts on the next number
  const issued = () => store.set(K.next, Math.max(store.get<number>(K.next, 1), rc.no + 1));

  const { total, paid, bal } = totals(rc);
  const method = METHODS.find((m) => m[0] === rc.method)![1];
  const msg = [
    `Receipt ${docNo('RCT', rc.no)} from ${biz.name || 'us'}`,
    `Received from: ${rc.from}`,
    ...rc.items.filter((i) => i.d).map((i) => `• ${i.d} x${i.q}: ${fmt((+i.q || 0) * (+i.p || 0))}`),
    `Paid: ${fmt(paid)} by ${method}${rc.method !== 'cash' && rc.tx ? ` (ID: ${rc.tx})` : ''}`,
    ...(bal ? [`Balance due: ${fmt(bal)}`] : []),
    'Thank you!',
  ].join('\n');
  const wa = `https://wa.me/${waNumber(rc.phone)}?text=${encodeURIComponent(msg)}`;

  const newReceipt = () => {
    const next = Math.max(store.get<number>(K.next, 1), rc.no + 1);
    store.set(K.next, next);
    setRc({ ...rc, no: next, from: '', phone: '', tx: '', paid: '', when: nowLocal(), items: [{ d: '', q: 1, p: 0 }] });
    setErr(''); setTab('edit');
    toast(`Ready for ${docNo('RCT', next)}`);
    requestAnimationFrame(() => fromRef.current?.focus());
  };

  return (
    <div className="rg-tool" data-tab={tab}>
      <div className="rg-tabs" role="group" aria-label="Show">
        <button type="button" aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>Fill in</button>
        <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>Preview <em>{fmt(paid)}</em></button>
      </div>

      <form className="rg-ctrl" onSubmit={(e) => e.preventDefault()} noValidate>
        <fieldset>
          <legend><i>1</i>Your business</legend>
          <div className="rg-row">
            <label className="rg-f wide"><span>Business name</span><input value={biz.name} maxLength={60} onChange={(e) => upBiz('name', e.target.value)} placeholder="e.g. Ama's Perfumes" autoComplete="organization" /></label>
            <label className="rg-f"><span>Phone</span><input value={biz.phone} maxLength={20} inputMode="tel" onChange={(e) => upBiz('phone', e.target.value)} placeholder="024 123 4567" /></label>
            <label className="rg-f"><span>Location</span><input value={biz.addr} maxLength={60} onChange={(e) => upBiz('addr', e.target.value)} placeholder="Spintex Road, Accra" /></label>
          </div>
          <div className="rg-row">
            <LogoField logo={logo} setLogo={setLogo} toast={toast} />
            <ColourField value={biz.col} onChange={(c) => upBiz('col', c)} />
          </div>
        </fieldset>

        <fieldset>
          <legend><i>2</i>Who paid, and how</legend>
          <div className="rg-row">
            <label className="rg-f wide">
              <span>Received from</span>
              <input ref={fromRef} value={rc.from} maxLength={60} aria-invalid={!!err || undefined} aria-describedby="rg-from-err"
                onChange={(e) => { up('from', e.target.value); if (e.target.value.trim()) setErr(''); }} placeholder="Customer name" />
              <em className="rg-err" id="rg-from-err" role="alert">{err}</em>
            </label>
            <label className="rg-f"><span>Their WhatsApp <small>(optional)</small></span><input value={rc.phone} maxLength={16} inputMode="tel" onChange={(e) => up('phone', e.target.value)} placeholder="020 987 6543" /></label>
            <label className="rg-f"><span>Date and time</span><input type="datetime-local" value={rc.when} onChange={(e) => up('when', e.target.value)} /></label>
          </div>
          <div className="rg-f"><span>Paid by</span><Seg label="Paid by" opts={METHODS} value={rc.method} onChange={(v) => up('method', v)} /></div>
          {rc.method !== 'cash' && (
            <label className="rg-f"><span>{TX_LABEL[rc.method]} <small>(optional)</small></span><input value={rc.tx} maxLength={40} onChange={(e) => up('tx', e.target.value)} placeholder="From the payment message" /></label>
          )}
        </fieldset>

        <fieldset>
          <legend><i>3</i>What they paid for</legend>
          <ItemsField items={rc.items} onChange={(items) => up('items', items)} placeholder="What they paid for" />
          <div className="rg-row">
            <label className="rg-f">
              <span>Amount paid <small>(leave empty if paid in full)</small></span>
              <input type="number" min={0} step={0.01} inputMode="decimal" value={rc.paid} onChange={(e) => up('paid', e.target.value)} placeholder={total.toFixed(2)} />
            </label>
            <label className="rg-f"><span>Receipt number</span><input type="number" min={1} step={1} inputMode="numeric" value={rc.no} onChange={(e) => up('no', Math.max(1, parseInt(e.target.value) || 1))} /></label>
          </div>
          <label className="rg-f"><span>Note <small>(optional)</small></span><textarea rows={2} maxLength={200} value={rc.notes} onChange={(e) => up('notes', e.target.value)} placeholder="Thank you for your business" /></label>
          <div className="rg-f"><span>Size</span><Seg label="Receipt size" opts={[['a4', 'Full page'], ['slip', 'Till slip']] as const} value={rc.style} onChange={(v) => up('style', v)} /></div>
        </fieldset>
      </form>

      <div className="rg-prev">
        <div className="rg-paperwrap"><Paper rc={rc} biz={biz} logo={logo} /></div>
        <div className="rg-acts">
          <div className="rg-sum"><small>{bal ? 'Paid so far' : 'Paid'}</small><b>{fmt(paid)}</b>{bal > 0 && <span>{fmt(bal)} still due</span>}</div>
          <a className="cta-w sm" href={wa} target="_blank" rel="noopener" onClick={(e) => { if (!ok()) { e.preventDefault(); return; } issued(); }}>
            <span>Send on WhatsApp</span><i aria-hidden="true"><WaIcon /></i>
          </a>
          <button type="button" className="cta-w sm" onClick={() => {
            if (!ok()) return;
            issued(); printOnly(<Paper rc={rc} biz={biz} logo={logo} />, `Receipt ${docNo('RCT', rc.no)} ${rc.from.trim()}`);
            toast('Choose “Save as PDF” in the print window');
          }}>
            <span>Save PDF or print</span><i aria-hidden="true"><DownIcon /></i>
          </button>
          <button type="button" className="rg-new" onClick={newReceipt}>Start a new receipt</button>
        </div>
      </div>
      {toastView}
      {printArea}
    </div>
  );
}
