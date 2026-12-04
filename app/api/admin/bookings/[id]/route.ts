import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { bookingUpdateSchema } from '@/lib/validation';
import { store } from '@/lib/db';

export const runtime = 'nodejs';
const ID = /^[A-Za-z0-9]{1,40}$/;

export const PATCH = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const me = await requireAdmin();
  const { id } = await params;
  if (!ID.test(id)) return fail('Not found.', 404);
  const u = await readJson(req, bookingUpdateSchema);
  const db = await store();
  const b = await db.get('bookings', id);
  if (!b) return fail('Not found.', 404);
  const patch: Record<string, unknown> = { updatedAt: Date.now(), updatedBy: me.email };
  if (u.note !== undefined) patch.note = u.note;
  if (u.status) {
    patch.status = u.status;
    // a cancelled call frees its time for someone else
    if (u.status === 'cancelled' && typeof b.slot === 'string') await db.remove('slots', b.slot);
  }
  await db.update('bookings', id, patch);
  return ok({ ok: true });
});
