'use client';

import { useEffect, useRef, useState } from 'react';
import { ColourField, DownIcon, ItemsField, LOGO_KEY, LogoField, Seg, WaIcon, XIcon, docNo, fdate, fmt, ghPhone, initials, isoDay, store, usePrintOnly, useToast, waNumber, type Item } from './shared';

/* The invoice generator. Business and payment details are kept in this browser so the next invoice is quicker. */

type Biz = { name: string; phone: string; addr: string; col: string; momo: string; momoName: string; bank: string };
type Tax = { n: string; r: number };
type Inv = { no: number; cname: string; cphone: string; date: string; due: string; items: Item[]; disc: string; dtype: 'pct' | 'amt'; taxes: Tax[]; notes: string };

const EXAMPLE_BIZ: Biz = { name: "Ama's Perfumes", phone: '024 123 4567', addr: 'Spintex Road, Accra', col: '#E4572E', momo: '024 123 4567', momoName: 'Ama Mensah', bank: '' };
const EXAMPLE_INV: Omit<Inv, 'no' | 'date' | 'due'> = {
  cname: 'Kwesi Boateng', cphone: '',
  items: [{ d: 'Oud Royale 50ml', q: 2, p: 450 }, { d: 'Gift box and wrapping', q: 1, p: 40 }, { d: 'Delivery within Accra', q: 1, p: 30 }],
  disc: '5', dtype: 'pct', taxes: [], notes: 'Thank you for shopping with us. Delivery within 24 hours of payment.',
};
// se-inv-business is the same key the earlier tools design used, so details people saved there still fill in
const K = { biz: 'se-inv-business', next: 'se-inv-next' };

function totals(inv: Inv) {
  const sub = inv.items.reduce((a, it) => a + (+it.q || 0) * (+it.p || 0), 0);
  const dv = Math.max(0, parseFloat(inv.disc) || 0);
  const disc = Math.min(sub, inv.dtype === 'pct' ? (sub * Math.min(dv, 100)) / 100 : dv);
  const base = sub - disc;
  const taxes = inv.taxes.filter((t) => t.n || t.r).map((t) => ({ n: t.n || 'Tax', r: +t.r || 0, amt: (base * (+t.r || 0)) / 100 }));
  return { sub, disc, taxes, total: base + taxes.reduce((a, t) => a + t.amt, 0) };
}

function Paper({ inv, biz, logo }: { inv: Inv; biz: Biz; logo: string | null }) {
  const t = totals(inv), no = docNo('INV', inv.no);
  return (
    <div className="rp" style={{ '--brand': biz.col } as React.CSSProperties}>
      <div className="rp-top">
        <div className="rp-who">
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo is a data: URL from this device, nothing to optimise */}
          {logo ? <span className="rp-logo img"><img src={logo} alt="" /></span> : <span className="rp-logo">{initials(biz.name)}</span>}
          <div className="rp-biz"><b>{biz.name || 'Your business name'}</b>{biz.addr && <span>{biz.addr}</span>}{biz.phone && <span>{biz.phone}</span>}</div>
        </div>
        <div className="rp-title"><b>Invoice</b><span>{no}</span></div>
      </div>
      <div className="rp-meta">
        <div><small>Bill to</small><b>{inv.cname || 'Customer name'}</b>{inv.cphone && <div className="rp-tx">{inv.cphone}</div>}</div>
        <div className="rp-dates"><div><small>Date</small>{fdate(inv.date)}</div><div><small>Due</small>{fdate(inv.due)}</div></div>
      </div>
      <table className="rp-table">
        <thead><tr><th>Item</th><th className="r">Qty</th><th className="r hide-s">Price</th><th className="r">Amount</th></tr></thead>
        <tbody>{inv.items.map((it, i) => <tr key={i}><td>{it.d || 'Item'}</td><td className="r">{+it.q || 0}</td><td className="r hide-s">{fmt(+it.p || 0)}</td><td className="r">{fmt((+it.q || 0) * (+it.p || 0))}</td></tr>)}</tbody>
      </table>
      <div className="rp-sumrow">
        <span />
        <div className="rp-sum">
          <div><span>Subtotal</span><span>{fmt(t.sub)}</span></div>
          {t.disc > 0 && <div><span>Discount{inv.dtype === 'pct' ? ` (${parseFloat(inv.disc) || 0}%)` : ''}</span><span>− {fmt(t.disc)}</span></div>}
          {t.taxes.map((x, i) => <div key={i}><span>{x.n} ({x.r}%)</span><span>{fmt(x.amt)}</span></div>)}
          <div className="tot"><span>Total due</span><span>{fmt(t.total)}</span></div>
        </div>
      </div>
      {(biz.momo || biz.bank || inv.notes) && (
        <div className="rp-pay">
          {biz.momo && <div><small>Pay by MoMo</small><b>{biz.momo}</b>{biz.momoName && <div className="rp-tx">{biz.momoName}</div>}<div className="rp-tx">Reference: {no}</div></div>}
          {biz.bank && <div><small>Bank transfer</small><span className="rp-pre">{biz.bank}</span></div>}
          {inv.notes && <div className="full"><small>Note</small>{inv.notes}</div>}
        </div>
      )}
      <div className="rp-foot"><span>{biz.name}</span><span>Made with Steward Eye&apos;s free invoice tool</span></div>
    </div>
  );
}

export default function InvoiceTool() {
  const [biz, setBiz] = useState<Biz>(EXAMPLE_BIZ);
  const [logo, setLogo] = useState<string | null>(null);
  const [inv, setInv] = useState<Inv>({ ...EXAMPLE_INV, no: 1, date: '', due: '' });
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [err, setErr] = useState({ cname: '', momo: '' });
  const [toastView, toast] = useToast();
  const [printArea, printOnly] = usePrintOnly();
  const nameRef = useRef<HTMLInputElement>(null);
  const momoRef = useRef<HTMLInputElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    const saved = store.get<Partial<Biz> & { biz?: string; bphone?: string; baddr?: string; momoname?: string } | null>(K.biz, null);
    // accept both this shape and the earlier design's (biz, bphone, baddr, momoname)
    if (saved) setBiz({ ...EXAMPLE_BIZ, ...saved, name: saved.name ?? saved.biz ?? EXAMPLE_BIZ.name, phone: saved.phone ?? saved.bphone ?? EXAMPLE_BIZ.phone, addr: saved.addr ?? saved.baddr ?? EXAMPLE_BIZ.addr, momoName: saved.momoName ?? saved.momoname ?? EXAMPLE_BIZ.momoName });
    setLogo(store.get<string | null>(LOGO_KEY, null));
    setInv((v) => ({ ...v, no: store.get<number>(K.next, 1), date: isoDay(), due: isoDay(7) }));
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    const { name, phone, addr, col, momo, momoName, bank } = biz;
    store.set(K.biz, { name, phone, addr, col, momo, momoName, bank });
  }, [biz]);

  const up = <F extends keyof Inv>(k: F, v: Inv[F]) => setInv((r) => ({ ...r, [k]: v }));
  const upBiz = (k: keyof Biz, v: string) => setBiz((b) => ({ ...b, [k]: v }));
  const upTax = (i: number, k: keyof Tax, v: string) => up('taxes', inv.taxes.map((t, j) => (j === i ? { ...t, [k]: k === 'n' ? v : Math.min(100, Math.max(0, parseFloat(v) || 0)) } : t)));

  const momoBad = !!biz.momo.trim() && !ghPhone(biz.momo);
  const ok = () => {
    if (momoBad) { setErr((e) => ({ ...e, momo: 'Enter a 10-digit MoMo number, like 024 123 4567.' })); setTab('edit'); requestAnimationFrame(() => momoRef.current?.focus()); return false; }
    if (!inv.cname.trim()) { setErr((e) => ({ ...e, cname: 'Add the customer’s name.' })); setTab('edit'); requestAnimationFrame(() => nameRef.current?.focus()); return false; }
    return true;
  };
  const issued = () => store.set(K.next, Math.max(store.get<number>(K.next, 1), inv.no + 1));

  const t = totals(inv), no = docNo('INV', inv.no);
  const msg = [
    `Invoice ${no} from ${biz.name || 'us'}`,
    ...inv.items.filter((i) => i.d).map((i) => `• ${i.d} x${i.q}: ${fmt((+i.q || 0) * (+i.p || 0))}`),
    ...(t.disc ? [`Discount: − ${fmt(t.disc)}`] : []),
    ...t.taxes.map((x) => `${x.n} (${x.r}%): ${fmt(x.amt)}`),
    `Total due: ${fmt(t.total)}`,
    ...(inv.due ? [`Due: ${fdate(inv.due)}`] : []),
    ...(biz.momo ? [`Pay by MoMo: ${biz.momo}${biz.momoName ? ` (${biz.momoName})` : ''}, reference ${no}`] : []),
    ...(biz.bank ? [`Bank transfer: ${biz.bank.replace(/\n+/g, ', ')}`] : []),
  ].join('\n');
  const wa = `https://wa.me/${waNumber(inv.cphone)}?text=${encodeURIComponent(msg)}`;

  const newInvoice = () => {
    const next = Math.max(store.get<number>(K.next, 1), inv.no + 1);
    store.set(K.next, next);
    setInv({ ...inv, no: next, cname: '', cphone: '', date: isoDay(), due: isoDay(7), items: [{ d: '', q: 1, p: 0 }], disc: '', taxes: [] });
    setErr({ cname: '', momo: '' }); setTab('edit');
    toast(`Ready for ${docNo('INV', next)}`);
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  return (
    <div className="rg-tool" data-tab={tab}>
      <div className="rg-tabs" role="group" aria-label="Show">
        <button type="button" aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>Fill in</button>
        <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>Preview <em>{fmt(t.total)}</em></button>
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
          <legend><i>2</i>Who you&apos;re billing</legend>
          <div className="rg-row">
            <label className="rg-f">
              <span>Customer name</span>
              <input ref={nameRef} value={inv.cname} maxLength={60} aria-invalid={!!err.cname || undefined} aria-describedby="rg-cname-err"
                onChange={(e) => { up('cname', e.target.value); if (e.target.value.trim()) setErr((x) => ({ ...x, cname: '' })); }} placeholder="Who you're billing" />
              <em className="rg-err" id="rg-cname-err" role="alert">{err.cname}</em>
            </label>
            <label className="rg-f"><span>Their WhatsApp <small>(optional)</small></span><input value={inv.cphone} maxLength={16} inputMode="tel" onChange={(e) => up('cphone', e.target.value)} placeholder="020 987 6543" /></label>
            <label className="rg-f"><span>Invoice date</span><input type="date" value={inv.date} onChange={(e) => up('date', e.target.value)} /></label>
            <label className="rg-f"><span>Due date</span><input type="date" value={inv.due} min={inv.date || undefined} onChange={(e) => up('due', e.target.value)} /></label>
          </div>
        </fieldset>

        <fieldset>
          <legend><i>3</i>What you sold</legend>
          <ItemsField items={inv.items} onChange={(items) => up('items', items)} placeholder="What you sold" />
          <div className="rg-row">
            <div className="rg-f">
              <span>Discount <small>(optional)</small></span>
              <div className="rg-inline">
                <input type="number" min={0} step={0.01} inputMode="decimal" value={inv.disc} onChange={(e) => up('disc', e.target.value)} placeholder="0" aria-label={inv.dtype === 'pct' ? 'Discount in percent' : 'Discount in cedis'} />
                <Seg label="Discount type" opts={[['pct', '%'], ['amt', 'GH₵']] as const} value={inv.dtype} onChange={(v) => up('dtype', v)} />
              </div>
            </div>
            <label className="rg-f"><span>Invoice number</span><input type="number" min={1} step={1} inputMode="numeric" value={inv.no} onChange={(e) => up('no', Math.max(1, parseInt(e.target.value) || 1))} /></label>
          </div>
          <div className="rg-f">
            <span>Taxes <small>(optional)</small></span>
            {inv.taxes.map((tx, i) => (
              <div className="rg-tax" key={i}>
                <input aria-label={`Tax ${i + 1} name`} value={tx.n} maxLength={30} onChange={(e) => upTax(i, 'n', e.target.value)} placeholder="e.g. VAT" />
                <input aria-label={`Tax ${i + 1} rate in percent`} type="number" min={0} max={100} step={0.01} inputMode="decimal" value={tx.r} onChange={(e) => upTax(i, 'r', e.target.value)} />
                <span className="rg-pct" aria-hidden="true">%</span>
                <button type="button" className="rg-x" onClick={() => up('taxes', inv.taxes.filter((_, j) => j !== i))} aria-label={`Remove tax ${i + 1}`}><XIcon /></button>
              </div>
            ))}
            <button type="button" className="rg-add" onClick={() => up('taxes', [...inv.taxes, { n: '', r: 0 }])}>+ Add tax</button>
          </div>
        </fieldset>

        <fieldset>
          <legend><i>4</i>How to pay you</legend>
          <div className="rg-row">
            <label className="rg-f">
              <span>MoMo number <small>(optional)</small></span>
              <input ref={momoRef} value={biz.momo} maxLength={16} inputMode="tel" aria-invalid={momoBad && !!err.momo ? true : undefined} aria-describedby="rg-momo-err"
                onChange={(e) => { upBiz('momo', e.target.value); setErr((x) => ({ ...x, momo: '' })); }} placeholder="024 123 4567" />
              <em className="rg-err" id="rg-momo-err" role="alert">{momoBad ? err.momo : ''}</em>
            </label>
            <label className="rg-f"><span>Name on the MoMo account</span><input value={biz.momoName} maxLength={60} onChange={(e) => upBiz('momoName', e.target.value)} placeholder="Ama Mensah" /></label>
          </div>
          <label className="rg-f"><span>Bank details <small>(optional)</small></span><textarea rows={2} maxLength={160} value={biz.bank} onChange={(e) => upBiz('bank', e.target.value)} placeholder="Bank, account name, account number" /></label>
          <label className="rg-f"><span>Note <small>(optional)</small></span><textarea rows={2} maxLength={200} value={inv.notes} onChange={(e) => up('notes', e.target.value)} placeholder="Thank you for your business" /></label>
        </fieldset>
      </form>

      <div className="rg-prev">
        <div className="rg-paperwrap"><Paper inv={inv} biz={biz} logo={logo} /></div>
        <div className="rg-acts">
          <div className="rg-sum"><small>Total due</small><b>{fmt(t.total)}</b>{inv.due && <span>by {fdate(inv.due)}</span>}</div>
          <a className="cta-w sm" href={wa} target="_blank" rel="noopener" onClick={(e) => { if (!ok()) { e.preventDefault(); return; } issued(); }}>
            <span>Send on WhatsApp</span><i aria-hidden="true"><WaIcon /></i>
          </a>
          <button type="button" className="cta-w sm" onClick={() => {
            if (!ok()) return;
            issued(); printOnly(<Paper inv={inv} biz={biz} logo={logo} />, `Invoice ${no} ${inv.cname.trim()}`);
            toast('Choose “Save as PDF” in the print window');
          }}>
            <span>Save PDF or print</span><i aria-hidden="true"><DownIcon /></i>
          </button>
          <button type="button" className="rg-new" onClick={newInvoice}>Start a new invoice</button>
        </div>
      </div>
      {toastView}
      {printArea}
    </div>
  );
}
