import { handle } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

/** CSV download. Cells that start with = + - @ are prefixed so Excel can't run them as formulas. */
const cell = (v: unknown) => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};

export const GET = handle(async () => {
  await requireAdmin();
  const db = await store();
  const leads = await db.list('leads', { orderBy: ['createdAt', 'desc'], limit: 5000 });
  const head = ['Name', 'Phone', 'Business', 'Topic', 'Stage', 'Value (GHS)', 'Source', 'Health score', 'First leak', 'Note', 'Created'];
  const rows = leads.map((l) => {
    const h = (l.health as { score?: number; firstLeak?: string } | null) || null;
    return [l.name, l.phone, l.business, l.topic, l.stage, l.value, l.source, h?.score ?? '', h?.firstLeak ?? '', l.note, new Date(Number(l.createdAt)).toISOString()];
  });
  const csv = [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  return new Response('﻿' + csv, {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="steward-leads-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
});
