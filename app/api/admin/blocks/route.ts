import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { blockSchema } from '@/lib/validation';
import { slotId, slotsForDay } from '@/lib/slots';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

/** Block or reopen a call time (for when you're busy). */
export const POST = handle(async (req: NextRequest) => {
  await requireAdmin();
  const { startsAt, blocked } = await readJson(req, blockSchema);
  const d = new Date(startsAt);
  const day = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  if (!slotsForDay(day).some((s) => s.getTime() === d.getTime())) return fail('That is not one of your call times.');
  const db = await store();
  const id = slotId(d);
  if (blocked) {
    if (await db.get('slots', id)) return fail('Someone has booked that time. Cancel the booking first.', 409);
    await db.set('blocks', id, { startsAt: d.getTime(), createdAt: Date.now() });
  } else {
    await db.remove('blocks', id);
  }
  return ok({ ok: true });
});
