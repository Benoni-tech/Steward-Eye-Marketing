import type { NextRequest } from 'next/server';
import { handle, ok, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { slotsQuery } from '@/lib/validation';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

/** Public: which times on a day are already taken or blocked. Returns times only, never who booked them. */
export const GET = handle(async (req: NextRequest) => {
  rateLimit('slots:' + clientIp(req), 120, 60_000);
  const { date } = slotsQuery.parse({ date: req.nextUrl.searchParams.get('date') });
  const from = Date.parse(date + 'T00:00:00Z'), to = from + 86_400_000;
  const db = await store();
  const [booked, blocked] = await Promise.all([
    db.list('slots', { where: [['startsAt', '>=', from], ['startsAt', '<', to]] }),
    db.list('blocks', { where: [['startsAt', '>=', from], ['startsAt', '<', to]] }),
  ]);
  const taken = [...booked, ...blocked].map((d) => new Date(Number(d.startsAt)).toISOString());
  return ok({ taken });
});
