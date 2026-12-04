'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, fmt, when } from './api';
import { LEAD_STAGES } from '@/lib/validation';

type Lead = {
  id: string; name: string; phone: string; business: string; topic: string; source: string; stage: string; note: string; value: number; createdAt: number;
  health: { score: number; firstLeak: string } | null;
  report?: { plan?: { goal?: string; budget?: string; when?: string } };
};
const LABEL: Record<string, string> = { new: 'New', contacted: 'Contacted', 'call-done': 'Call done', proposal: 'Proposal sent', won: 'Won', lost: 'Lost' };

/** 024 123 4567 → 233241234567, the format wa.me links need. */
const waNumber = (phone: string) => { const d = phone.replace(/\D/g, ''); return d.startsWith('0') ? '233' + d.slice(1) : d; };

/** A first message written from what the lead told us. It is only a starting point: it can be edited before sending. */
function firstMessage(l: Lead): string {
  const first = l.name.trim().split(/\s+/)[0] || 'there';
  const biz = l.business ? ` for ${l.business}` : '';
  if (l.source === 'Health check' && l.health) {
    const goal = l.report?.plan?.goal;
    return [
      `Hi ${first}, this is Ben-oni from Steward Eye. Thanks for doing our business health check${biz}.`,
      `You scored ${l.health.score}/100.` + (l.health.firstLeak ? ` The biggest thing costing you customers right now is "${l.health.firstLeak}".` : ' Your basics look strong, so your plan is about where to grow next.'),
      goal ? `You said your main goal is ${goal.charAt(0).toLowerCase() + goal.slice(1)}, so I'm building your plan around that.` : `I'm putting your plan together now.`,
      `I'll send it here today. If you have any questions before then, just reply to this message.`,
    ].join('\n\n');
  }
  if (l.source === 'Booking') {
    return `Hi ${first}, this is Ben-oni from Steward Eye. Thanks for booking a free call${biz}. Is there anything you'd like me to look at before we talk? Just reply here.`;
  }
  return `Hi ${first}, this is Ben-oni from Steward Eye. Thanks for getting in touch${biz}. How can we help? Just reply here.`;
}

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [view, setView] = useState<'board' | 'all'>('board');
  const [open, setOpen] = useState<Lead | null>(null);
  const [note, setNote] = useState('');
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => setLeads((await api<{ leads: Lead[] }>('/api/admin/leads')).leads), []);
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, [load]);

  async function save(body: { stage?: string; note?: string; value?: number }) {
    if (!open) return;
    try { await api(`/api/admin/leads/${open.id}`, { method: 'PATCH', body }); await load(); setOpen(null); setMsg('Saved'); setTimeout(() => setMsg(''), 2000); } catch (e) { setMsg((e as Error).message); }
  }
  const pick = (l: Lead) => { setOpen(l); setNote(l.note || ''); setValue(l.value ? String(l.value) : ''); setWa(firstMessage(l)); };

  // WhatsApp: opens a chat with the message already typed; a new lead moves to Contacted
  const [wa, setWa] = useState('');
  async function whatsapp() {
    if (!open) return;
    window.open(`https://wa.me/${waNumber(open.phone)}?text=${encodeURIComponent(wa.trim())}`, '_blank', 'noopener');
    if (open.stage !== 'new') return;
    try {
      await api(`/api/admin/leads/${open.id}`, { method: 'PATCH', body: { stage: 'contacted' } });
      setOpen({ ...open, stage: 'contacted' });
      await load();
      setMsg('Moved to Contacted'); setTimeout(() => setMsg(''), 2000);
    } catch (e) { setMsg((e as Error).message); }
  }
  const won = leads.filter((l) => l.stage === 'won');

  return (
    <main>
      {/* A file download from an API route, not page navigation, so a plain <a> is correct. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <div className="rbar"><span className="sp" /><a className="abtn" href="/api/admin/leads/export">Export CSV</a></div>
      <section className="panel"><div className="kpis">
        <div className="k"><span>All leads</span><b className="num">{leads.length}</b></div>
        <div className="k"><span>New</span><b className="num">{leads.filter((l) => l.stage === 'new').length}</b></div>
        <div className="k"><span>Won</span><b className="num">{won.length}</b></div>
        <div className="k"><span>Won value</span><b className="num">GH₵{fmt(won.reduce((a, l) => a + (l.value || 0), 0))}</b></div>
      </div></section>
      <div className="tabs" role="tablist">
        <button role="tab" type="button" aria-selected={view === 'board'} onClick={() => setView('board')}>Pipeline</button>
        <button role="tab" type="button" aria-selected={view === 'all'} onClick={() => setView('all')}>All leads</button>
      </div>
      <div className="tcard">
        {view === 'board' ? (
          <div className="board">
            {LEAD_STAGES.map((s) => {
              const col = leads.filter((l) => l.stage === s);
              return (
                <div className="bcol" key={s}>
                  <h4>{LABEL[s]}<span>{col.length}</span></h4>
                  {col.map((l) => (
                    <button key={l.id} type="button" className="lc" onClick={() => pick(l)}>
                      <b>{l.name}</b><span>{l.business} · {l.topic}</span>{l.health && <em>Health {l.health.score}/100</em>}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        ) : leads.length ? (
          <div className="tblwrap"><table>
            <thead><tr><th>Name</th><th className="hide-sm">Business</th><th>Stage</th><th className="hide-sm">Source</th><th className="r">Added</th></tr></thead>
            <tbody>{leads.map((l) => (
              <tr key={l.id} className="click" onClick={() => pick(l)}><td><b>{l.name}</b><br /><span className="mut">{l.phone}</span></td><td className="hide-sm">{l.business}</td><td>{LABEL[l.stage] || l.stage}</td><td className="hide-sm">{l.source}</td><td className="r num">{new Date(l.createdAt).toLocaleDateString('en-GB')}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <div className="empty">No leads yet. They appear here when someone books a call.</div>}
      </div>

      {open && (
        <>
          <div className="scrim" onClick={() => setOpen(null)} />
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Lead">
            <button className="dx" type="button" aria-label="Close" onClick={() => setOpen(null)}>×</button>
            <h3>{open.name}</h3>
            <dl className="dl">
              <dt>Phone</dt><dd><a href={`tel:${open.phone}`}>{open.phone}</a></dd>
              <dt>Business</dt><dd>{open.business}</dd>
              <dt>Topic</dt><dd>{open.topic}</dd>
              <dt>Source</dt><dd>{open.source}</dd>
              <dt>Added</dt><dd>{when(open.createdAt)}</dd>
              {open.health && <><dt>Health check</dt><dd>{open.health.score}/100{open.health.firstLeak ? `, first leak: ${open.health.firstLeak}` : ''}</dd></>}
            </dl>
            <section className="wa-box" aria-label="WhatsApp">
              <label className="lbl">WhatsApp message<textarea className="din" rows={7} maxLength={1000} value={wa} onChange={(e) => setWa(e.target.value)} /></label>
              <div className="wa-acts">
                <button className="wa-btn" type="button" onClick={whatsapp} disabled={!wa.trim()}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 19z" /></svg>
                  Open in WhatsApp
                </button>
                <button className="tbtn" type="button" onClick={() => setWa(firstMessage(open))}>Reset message</button>
              </div>
              <small className="mut">{open.stage === 'new' ? 'Opens WhatsApp with this message typed. The lead moves to Contacted.' : 'Opens WhatsApp with this message typed. Check it, then press send.'}</small>
            </section>
            <div className="seg" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
              {LEAD_STAGES.map((s) => <button key={s} type="button" aria-pressed={open.stage === s} onClick={() => save({ stage: s })}>{LABEL[s]}</button>)}
            </div>
            <label className="lbl">Deal value (GH₵)<input className="din" inputMode="numeric" maxLength={9} value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ''))} /></label>
            <label className="lbl">Notes<textarea className="din" rows={5} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="obtn" type="button" onClick={() => save({ note, value: value ? Math.min(10_000_000, Number(value)) : 0 })}>Save</button>
          </aside>
        </>
      )}
      {msg && <div className="toast" role="status">{msg}</div>}
    </main>
  );
}
