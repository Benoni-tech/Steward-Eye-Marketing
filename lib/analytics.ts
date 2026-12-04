import 'server-only';
import { createHash } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { store } from './db';
import { env } from './env';
import type { TrackInput } from './validation';

/**
 * First-party analytics. No cookies for tracking, no IP addresses or names stored.
 * Each day has one stats document with counters, so the dashboard reads a handful of documents, not thousands of events.
 */
export const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
const hourKey = (d = new Date()) => String(d.getUTCHours()).padStart(2, '0');

/** Map keys can't contain dots in Firestore field paths; this keeps keys safe and short. */
export const enc = (s: string) => s.slice(0, 80).replace(/%/g, '%25').replace(/\./g, '%2E').replace(/[`[\]*~]/g, '_') || '_';
export const dec = (s: string) => s.replace(/%2E/g, '.').replace(/%25/g, '%');

export function sourceOf(ref: string, utmSource: string, siteHost: string): string {
  const u = utmSource.toLowerCase();
  const pick = (h: string) =>
    /google\./.test(h) ? 'Google' : /(facebook|fb)\./.test(h) || h === 'l.facebook.com' ? 'Facebook' : /instagram\./.test(h) ? 'Instagram'
      : /tiktok\./.test(h) ? 'TikTok' : /(whatsapp|wa\.me)/.test(h) ? 'WhatsApp' : /(t\.co|twitter|x\.com)/.test(h) ? 'X'
      : /bing\./.test(h) ? 'Bing' : /youtube\./.test(h) ? 'YouTube' : /linkedin\./.test(h) ? 'LinkedIn' : '';
  if (u) return pick(u + '.') || u.slice(0, 20).replace(/^./, (c) => c.toUpperCase());
  if (!ref) return 'Direct';
  try {
    const h = new URL(ref).hostname.toLowerCase();
    if (h === siteHost) return 'Internal';
    return pick(h) || 'Other sites';
  } catch { return 'Direct'; }
}

export function deviceOf(ua: string): string {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'Tablet';
  if (/Mobi|iPhone|Android|Opera Mini|IEMobile/i.test(ua)) return 'Phone';
  return 'Computer';
}

/**
 * City or country. Uses location headers when the host or a CDN (e.g. Cloudflare) adds them.
 * Otherwise the visitor's time zone tells Ghana apart from elsewhere (Africa/Accra = Ghana).
 */
export function placeOf(req: NextRequest, tz = ''): string {
  const h = req.headers;
  const city = h.get('x-client-geo-city') || h.get('x-appengine-city') || h.get('cf-ipcity') || '';
  const country = h.get('x-client-geo-country') || h.get('x-appengine-country') || h.get('cf-ipcountry') || '';
  const c = city && city !== '?' ? city.replace(/[^\p{L} .'-]/gu, '').slice(0, 40) : '';
  if (c) return c.replace(/\b\w/g, (x) => x.toUpperCase());
  if (country && country !== 'ZZ' && country !== 'XX') return country.toUpperCase() === 'GH' ? 'Ghana' : 'Outside Ghana';
  // newer phones may report Ghana as Africa/Abidjan, the same GMT zone shared with nearby countries
  if (tz) return tz === 'Africa/Accra' ? 'Ghana' : tz === 'Africa/Abidjan' ? 'Ghana or nearby' : 'Outside Ghana';
  return 'Unknown';
}

const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|preview|lighthouse|headless|curl|wget|python|axios/i.test(ua);

export async function record(req: NextRequest, e: TrackInput) {
  const ua = req.headers.get('user-agent') || '';
  if (isBot(ua)) return;
  const db = await store();
  const now = new Date(), day = dayKey(now), hour = hourKey(now);
  const site = new URL(env().NEXT_PUBLIC_SITE_URL).hostname;
  const page = enc(e.path);
  const inc: Record<string, number> = {};

  if (e.t === 'pv') {
    inc.pv = 1;
    inc[`hours.${hour}`] = 1;
    inc[`pages.${page}`] = 1;
    inc[`sources.${enc(sourceOf(e.ref, e.utm?.source || '', site))}`] = 1;
    inc[`devices.${deviceOf(ua)}`] = 1;
    inc[`places.${enc(placeOf(req, e.tz))}`] = 1;
    if (e.utm?.campaign) inc[`campaigns.${enc(e.utm.campaign)}`] = 1;
    if (e.vid) {
      // unique visitors: one tiny doc per visitor per day, id is a salted hash (not reversible to the browser id)
      const v = createHash('sha256').update(env().ANALYTICS_SALT + day + e.vid).digest('hex').slice(0, 32);
      if (await db.createOnce('visitors', `${day}_${v}`, { day, expireAt: new Date(now.getTime() + 35 * 86_400_000) })) {
        inc.visitors = 1;
        inc[`hoursV.${hour}`] = 1;
      }
    }
  } else if (e.t === 'leave') {
    if (e.ms && e.ms > 1000) { inc.timeMs = e.ms; inc.timeN = 1; inc[`pageTime.${page}`] = e.ms; inc[`pageTimeN.${page}`] = 1; }
    if (typeof e.scroll === 'number') { inc.scrollSum = Math.round(e.scroll * 100); inc.scrollN = 1; inc[`pageScroll.${page}`] = Math.round(e.scroll * 100); inc[`pageScrollN.${page}`] = 1; }
  } else if (e.t === 'cta' && e.label) {
    inc[`cta.${enc(e.label)}`] = 1;
  } else if (e.t === 'health') {
    inc.health = 1;
    inc.healthScore = e.score || 0;
    if (e.label) inc[`leaks.${enc(e.label)}`] = 1;
  } else if (e.t === 'tool' && e.tool) {
    inc[`tools.${enc(e.tool)}`] = 1;
  }
  if (!Object.keys(inc).length) return;
  await db.increment('stats', day, inc, { day });

  if (e.t !== 'leave') {
    await db.add('events', {
      t: e.t, path: e.path, label: e.label || e.tool || '', score: e.score ?? null,
      device: deviceOf(ua), place: placeOf(req, e.tz), source: e.t === 'pv' ? sourceOf(e.ref, e.utm?.source || '', site) : '',
      at: now.getTime(), expireAt: new Date(now.getTime() + 30 * 86_400_000),
    });
  }
}

/** Booking counts are written by the server itself, never trusted from the browser. */
export async function countBooking(topic: string) {
  const db = await store();
  await db.increment('stats', dayKey(), { bookings: 1, [`topics.${enc(topic)}`]: 1 }, { day: dayKey() });
}

// ---------------- reading for the dashboard ----------------
type Stats = Record<string, unknown>;
const num = (v: unknown) => (typeof v === 'number' ? v : 0);
const mapOf = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, number>) : {});

function sumMaps(docs: Stats[], field: string) {
  const out: Record<string, number> = {};
  for (const d of docs) for (const [k, v] of Object.entries(mapOf(d[field]))) out[dec(k)] = (out[dec(k)] || 0) + num(v);
  return out;
}
const top = (m: Record<string, number>, n = 50) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, value]) => ({ name, value }));

export async function readRange(days: number) {
  const db = await store();
  const today = new Date();
  const keys = (offset: number) => Array.from({ length: days }, (_, i) => dayKey(new Date(today.getTime() - (offset + days - 1 - i) * 86_400_000)));
  const curKeys = keys(0), prevKeys = keys(days);
  const load = async (ks: string[]) => (await Promise.all(ks.map((k) => db.get('stats', k)))).map((d, i) => (d || { day: ks[i] }) as Stats);
  const [cur, prev] = await Promise.all([load(curKeys), load(prevKeys)]);

  const total = (docs: Stats[]) => {
    const t = { pv: 0, visitors: 0, bookings: 0, health: 0, healthScore: 0, timeMs: 0, timeN: 0, scrollSum: 0, scrollN: 0 };
    for (const d of docs) for (const k of Object.keys(t) as (keyof typeof t)[]) t[k] += num(d[k]);
    return t;
  };
  const series =
    days === 1
      ? Array.from({ length: 24 }, (_, h) => {
          const hh = String(h).padStart(2, '0');
          return { label: `${hh}:00`, pv: num(mapOf(cur[0].hours)[hh]), visitors: num(mapOf(cur[0].hoursV)[hh]), prev: num(mapOf(prev[0].hours)[hh]) };
        })
      : cur.map((d, i) => ({ label: String(d.day), pv: num(d.pv), visitors: num(d.visitors), prev: num(prev[i]?.pv) }));

  const pages = sumMaps(cur, 'pages'), pTime = sumMaps(cur, 'pageTime'), pTimeN = sumMaps(cur, 'pageTimeN'), pScroll = sumMaps(cur, 'pageScroll'), pScrollN = sumMaps(cur, 'pageScrollN');
  const prevPages = sumMaps(prev, 'pages');
  return {
    days,
    series,
    totals: total(cur),
    prevTotals: total(prev),
    pages: top(pages).map((p) => ({
      ...p,
      prev: prevPages[p.name] || 0,
      avgMs: pTimeN[p.name] ? Math.round(pTime[p.name] / pTimeN[p.name]) : 0,
      scroll: pScrollN[p.name] ? Math.round(pScroll[p.name] / pScrollN[p.name]) : 0,
    })),
    sources: top(sumMaps(cur, 'sources')),
    devices: top(sumMaps(cur, 'devices')),
    places: top(sumMaps(cur, 'places')),
    campaigns: top(sumMaps(cur, 'campaigns')),
    buttons: top(sumMaps(cur, 'cta')),
    tools: top(sumMaps(cur, 'tools')),
    leaks: top(sumMaps(cur, 'leaks')),
    topics: top(sumMaps(cur, 'topics')),
  };
}

/** Newest events first. With `since` (ms), only events after that time: one read when nothing is new. */
export async function recentActivity(limit = 40, since?: number) {
  const db = await store();
  return db.list('events', { ...(since ? { where: [['at', '>', since]] } : {}), orderBy: ['at', 'desc'], limit });
}
