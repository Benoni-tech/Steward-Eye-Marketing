import type { NextRequest } from 'next/server';
import { handle, ok, fail } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { rangeQuery } from '@/lib/validation';
import { readRange, recentActivity } from '@/lib/analytics';

export const runtime = 'nodejs';

export const GET = handle(async (req: NextRequest) => {
  await requireAdmin();
  // ?since=<ms>: just the activity feed's new events (the dashboard checks this every 15 seconds)
  const since = req.nextUrl.searchParams.get('since');
  if (since !== null) {
    const ms = Number(since);
    if (!Number.isSafeInteger(ms) || ms < 0) return fail('Bad since value.');
    return ok({ activity: await recentActivity(40, ms) });
  }
  const { days } = rangeQuery.parse({ days: req.nextUrl.searchParams.get('days') ?? undefined });
  const [range, activity] = await Promise.all([readRange(days), recentActivity(40)]);
  return ok({ ...range, activity });
});
