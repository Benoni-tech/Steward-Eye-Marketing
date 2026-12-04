import type { NextRequest } from 'next/server';
import { handle, ok } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

/** Bookings from 30 days ago up to 60 days ahead, plus blocked times. */
export const GET = handle(async (_req: NextRequest) => {
  await requireAdmin();
  const db = await store();
  const from = Date.now() - 30 * 86_400_000, to = Date.now() + 60 * 86_400_000;
  const [bookings, blocks] = await Promise.all([
    db.list('bookings', { where: [['startsAt', '>=', from], ['startsAt', '<=', to]], orderBy: ['startsAt', 'asc'], limit: 500 }),
    db.list('blocks', { where: [['startsAt', '>=', from]], limit: 500 }),
  ]);
  return ok({ bookings, blocks: blocks.map((b) => Number(b.startsAt)) });
});
