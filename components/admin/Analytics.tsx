'use client';
import { useCallback, useEffect, useState } from 'react';
import LineChart from './LineChart';
import { api, fmt } from './api';

type Row = { name: string; value: number; prev?: number; avgMs?: number; scroll?: number };
type Totals = { pv: number; visitors: number; bookings: number; health: number; healthScore: number; timeMs: number; timeN: number; scrollSum: number; scrollN: number };
type Event = { id: string; t: string; path: string; label: string; score: number | null; device: string; place: string; source: string; at: number };
type Data = {
  days: number; series: { label: string; pv: number; visitors: number; prev: number }[]; totals: Totals; prevTotals: Totals;
  pages: Row[]; sources: Row[]; devices: Row[]; places: Row[]; campaigns: Row[]; buttons: Row[]; tools: Row[]; leaks: Row[]; topics: Row[]; activity: Event[];
};

const RANGES = [[1, 'TODAY'], [7, '7D'], [30, '30D'], [90, '90D']] as const;
const TABS = [['pages', 'Pages'], ['sources', 'Sources'], ['places', 'Locations'], ['devices', 'Devices'], ['buttons', 'Buttons'], ['leaks', 'Health check'], ['tools', 'Tools'], ['activity', 'Activity']] as const;
type Tab = (typeof TABS)[number][0];

const mmss = (ms: number) => { const s = Math.round(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const delta = (c: number, p: number) => (!p ? null : (c - p) / p);

function Kpi({ label, value, cur, prev }: { label: string; value: string; cur?: number; prev?: number }) {
  const d = cur !== undefined && prev !== undefined ? delta(cur, prev) : null;
  return (
    <div className="k">
      <span>{label}</span>
      <b className="num">{value}</b>
      {d !== null && <em className={d >= 0 ? 'up' : 'down'}>{d >= 0 ? '+' : '−'}{Math.abs(d * 100).toFixed(0)}%</em>}
    </div>
  );
}

function Table({ rows, label, extra }: { rows: Row[]; label: string; extra?: boolean }) {
  if (!rows.length) return <div className="empty">No data for this period yet.</div>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="tblwrap">
      <table>
        <thead><tr><th>#</th><th>{label}</th><th className="r">Count</th><th className="hide-sm">Share</th>{extra && <><th className="r hide-sm">Avg. time</th><th className="r hide-sm">Scroll</th></>}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name}>
              <td className="mut">{i + 1}</td>
              <td><b>{r.name}</b></td>
              <td className="r num">{fmt(r.value)}{r.prev !== undefined && r.prev > 0 && <small className="mut"> / {fmt(r.prev)}</small>}</td>
              <td className="hide-sm"><span className="bar"><i style={{ width: `${(r.value / max) * 100}%` }} /></span></td>
              {extra && <><td className="r num hide-sm">{r.avgMs ? mmss(r.avgMs) : '–'}</td><td className="r num hide-sm">{r.scroll ? `${r.scroll}%` : '–'}</td></>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Analytics() {
  const [days, setDays] = useState<number>(7);
  const [tab, setTab] = useState<Tab>('pages');
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try { setData(await api<Data>(`/api/admin/analytics?days=${days}`)); setErr(''); } catch (e) { setErr((e as Error).message); }
  }, [days]);
  // refresh every minute while the tab is open on screen; a hidden tab costs no Firestore reads, and catches up when shown
  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 60_000);
    const onShow = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onShow); };
  }, [load]);

  // activity feed: every 15 seconds, fetch only events newer than the newest one shown
  const newest = data?.activity[0]?.at ?? 0, ready = !!data;
  useEffect(() => {
    if (!ready) return;
    const t = setInterval(async () => {
      if (document.hidden) return;
      try {
        const { activity } = await api<{ activity: Event[] }>(`/api/admin/analytics?since=${newest}`);
        if (!activity.length) return;
        setData((d) => {
          if (!d) return d;
          const seen = new Set(activity.map((e) => e.id));
          return { ...d, activity: [...activity, ...d.activity.filter((e) => !seen.has(e.id))].slice(0, 40) };
        });
      } catch { /* the minute refresh will show any error */ }
    }, 15_000);
    return () => clearInterval(t);
  }, [ready, newest]);

  const t = data?.totals, p = data?.prevTotals;
  return (
    <main>
      <div className="rbar" role="group" aria-label="Time range">
        {RANGES.map(([d, l]) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{l}</button>)}
        <span className="sp" />
        <button type="button" onClick={load}>REFRESH</button>
      </div>
      {err && <p className="err">{err}</p>}
      <section className="panel" aria-label="Traffic">
        <div className="kpis">
          <Kpi label="Pageviews" value={fmt(t?.pv || 0)} cur={t?.pv} prev={p?.pv} />
          <Kpi label="Visitors" value={fmt(t?.visitors || 0)} cur={t?.visitors} prev={p?.visitors} />
          <Kpi label="Calls booked" value={fmt(t?.bookings || 0)} cur={t?.bookings} prev={p?.bookings} />
          <Kpi label="Health checks" value={fmt(t?.health || 0)} cur={t?.health} prev={p?.health} />
          <Kpi label="Avg. time" value={t && t.timeN ? mmss(t.timeMs / t.timeN) : '00:00'} />
          <Kpi label="Avg. scroll" value={t && t.scrollN ? `${Math.round(t.scrollSum / t.scrollN)}%` : '0%'} />
          <Kpi label="Visitor to booking" value={t && t.visitors ? `${((t.bookings / t.visitors) * 100).toFixed(2)}%` : '0%'} />
          <Kpi label="Avg. health score" value={t && t.health ? `${Math.round(t.healthScore / t.health)}` : '–'} />
        </div>
        <LineChart points={(data?.series || []).map((s) => ({ label: s.label, value: s.pv, prev: s.prev }))} />
      </section>

      <div className="tabs" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <div className="tcard" role="tabpanel">
        {!data ? <div className="empty">Loading…</div>
          : tab === 'activity' ? (
            <div className="feed">
              {data.activity.length ? data.activity.map((e) => (
                <div className="ev" key={e.id}>
                  <time>{new Date(e.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })}</time>
                  <div><b>{e.t === 'pv' ? 'Viewed ' + e.path : e.t === 'cta' ? 'Clicked “' + e.label + '”' : e.t === 'health' ? `Health check: ${e.score ?? '–'}/100` : e.t === 'tool' ? 'Used ' + e.label : e.t}</b><small>{[e.place, e.device, e.source].filter(Boolean).join(' · ')}</small></div>
                  <span className="k2">{e.t === 'health' && e.label ? 'Leak: ' + e.label : ''}</span>
                </div>
              )) : <div className="empty">No activity yet.</div>}
            </div>
          )
          : tab === 'pages' ? <Table rows={data.pages} label="Page" extra />
          : tab === 'sources' ? <Table rows={data.sources} label="Source" />
          : tab === 'places' ? <Table rows={data.places} label="Location" />
          : tab === 'devices' ? <Table rows={data.devices} label="Device" />
          : tab === 'buttons' ? <Table rows={data.buttons} label="Button" />
          : tab === 'leaks' ? <Table rows={data.leaks} label="First leak found" />
          : <Table rows={data.tools} label="Tool" />}
      </div>
    </main>
  );
}
