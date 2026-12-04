'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, when } from './api';
import { slotsForDay } from '@/lib/slots';
import { BOOKING_STATUS } from '@/lib/validation';

type Booking = { id: string; name: string; phone: string; business: string; topic: string; startsAt: number; status: string; note: string; health: { score: number; firstLeak: string } | null };

const DAY = 86_400_000;
const day0 = (t: number) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };

export default function Bookings() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [blocks, setBlocks] = useState<Set<number>>(new Set());
  const [week, setWeek] = useState(0);
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [open, setOpen] = useState<Booking | null>(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const d = await api<{ bookings: Booking[]; blocks: number[] }>('/api/admin/bookings');
    setRows(d.bookings); setBlocks(new Set(d.blocks));
  }, []);
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, [load]);
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 2200); };

  const start = useMemo(() => { const t = day0(Date.now()); const wd = (new Date(t).getUTCDay() + 6) % 7; return t - wd * DAY + week * 7 * DAY; }, [week]);
  const byTime = useMemo(() => new Map(rows.filter((r) => r.status !== 'cancelled').map((r) => [r.startsAt, r])), [rows]);
  const now = Date.now();
  const list = rows.filter((r) => (filter === 'all' ? true : filter === 'upcoming' ? r.startsAt >= now - 3600_000 : r.startsAt < now)).sort((a, b) => (filter === 'past' ? b.startsAt - a.startsAt : a.startsAt - b.startsAt));
  const upcoming = rows.filter((r) => r.startsAt >= now && r.status === 'booked').length;

  async function toggleBlock(t: number) {
    const blocked = !blocks.has(t);
    try { await api('/api/admin/blocks', { method: 'POST', body: { startsAt: new Date(t).toISOString(), blocked } }); await load(); flash(blocked ? 'Time blocked' : 'Time reopened'); } catch (e) { flash((e as Error).message); }
  }
  async function save(id: string, body: { status?: string; note?: string }) {
    try { await api(`/api/admin/bookings/${id}`, { method: 'PATCH', body }); await load(); flash('Saved'); setOpen(null); } catch (e) { flash((e as Error).message); }
  }

  const days = Array.from({ length: 7 }, (_, i) => start + i * DAY);
  const hours = Array.from(new Set(days.flatMap((d) => slotsForDay(new Date(d)).map((s) => s.getUTCHours())))).sort((a, b) => a - b);

  return (
    <main>
      <div className="rbar">
        <button type="button" aria-pressed={week === 0} onClick={() => setWeek(0)}>THIS WEEK</button>
        <button type="button" aria-pressed={week === 1} onClick={() => setWeek(1)}>NEXT WEEK</button>
        <button type="button" aria-pressed={week === 2} onClick={() => setWeek(2)}>IN 2 WEEKS</button>
      </div>
      <section className="panel">
        <div className="kpis"><div className="k"><span>Upcoming calls</span><b className="num">{upcoming}</b></div><div className="k"><span>Blocked times</span><b className="num">{blocks.size}</b></div></div>
        <div style={{ overflowX: 'auto' }}>
          <div className="wk">
            <span />
            {days.map((d) => <div className="dh" key={d}>{new Date(d).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}<b>{new Date(d).getUTCDate()}</b></div>)}
            {hours.map((h) => (
              <Row key={h} h={h} days={days} byTime={byTime} blocks={blocks} onBook={(b) => { setOpen(b); setNote(b.note || ''); }} onBlock={toggleBlock} />
            ))}
          </div>
        </div>
        <div className="legend"><span><i style={{ background: '#E4572E' }} />Booked</span><span><i style={{ background: '#3a3a3a' }} />Free, click to block</span><span><i style={{ background: '#555' }} />Blocked, click to reopen</span></div>
      </section>

      <div className="tabs" role="tablist">
        {(['upcoming', 'past', 'all'] as const).map((f) => <button key={f} role="tab" type="button" aria-selected={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <div className="tcard">
        {list.length ? (
          <div className="tblwrap"><table>
            <thead><tr><th>When (Ghana time)</th><th>Name</th><th className="hide-sm">Business</th><th className="hide-sm">Topic</th><th>Status</th></tr></thead>
            <tbody>{list.map((b) => (
              <tr key={b.id} className="click" onClick={() => { setOpen(b); setNote(b.note || ''); }}>
                <td className="num">{when(b.startsAt)}</td><td><b>{b.name}</b><br /><span className="mut">{b.phone}</span></td><td className="hide-sm">{b.business}</td><td className="hide-sm">{b.topic}</td><td><span className={`tag s-${b.status}`}>{b.status}</span></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <div className="empty">No calls here yet.</div>}
      </div>

      {open && (
        <>
          <div className="scrim" onClick={() => setOpen(null)} />
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Booking">
            <button className="dx" type="button" aria-label="Close" onClick={() => setOpen(null)}>×</button>
            <h3>{open.name}</h3>
            <dl className="dl">
              <dt>When</dt><dd>{when(open.startsAt)}</dd>
              <dt>Phone</dt><dd><a href={`tel:${open.phone}`}>{open.phone}</a> · <a href={`https://wa.me/233${open.phone.slice(1)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></dd>
              <dt>Business</dt><dd>{open.business}</dd>
              <dt>Topic</dt><dd>{open.topic}</dd>
              {open.health && <><dt>Health check</dt><dd>{open.health.score}/100{open.health.firstLeak ? `, first leak: ${open.health.firstLeak}` : ''}</dd></>}
            </dl>
            <div className="seg" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
              {BOOKING_STATUS.map((s) => <button key={s} type="button" aria-pressed={open.status === s} onClick={() => save(open.id, { status: s })}>{s}</button>)}
            </div>
            <label className="lbl">Notes<textarea className="din" rows={5} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="obtn" type="button" onClick={() => save(open.id, { note })}>Save notes</button>
          </aside>
        </>
      )}
      {msg && <div className="toast" role="status">{msg}</div>}
    </main>
  );
}

function Row({ h, days, byTime, blocks, onBook, onBlock }: { h: number; days: number[]; byTime: Map<number, Booking>; blocks: Set<number>; onBook: (b: Booking) => void; onBlock: (t: number) => void }) {
  const now = Date.now();
  return (
    <>
      <span className="hl">{String(h).padStart(2, '0')}:00</span>
      {days.map((d) => {
        const slots = slotsForDay(new Date(d)).filter((s) => s.getUTCHours() === h);
        if (!slots.length) return <div key={d} className="cell" />;
        return (
          <div key={d} className="cell">
            {slots.map((s) => {
              const t = s.getTime(), b = byTime.get(t), x = blocks.has(t), past = t < now;
              const label = `${s.toISOString().slice(11, 16)} ${b ? b.name : x ? 'blocked' : 'free'}`;
              return <button key={t} type="button" title={label} aria-label={label} className={`sl${b ? ' b' : x ? ' x' : ''}${past ? ' past' : ''}`} disabled={past && !b} onClick={() => (b ? onBook(b) : onBlock(t))} />;
            })}
          </div>
        );
      })}
    </>
  );
}
