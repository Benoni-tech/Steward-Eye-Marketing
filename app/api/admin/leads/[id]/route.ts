import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { leadUpdateSchema } from '@/lib/validation';
import { store } from '@/lib/db';

export const runtime = 'nodejs';
const ID = /^[A-Za-z0-9]{1,40}$/;

export const PATCH = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const me = await requireAdmin();
  const { id } = await params;
  if (!ID.test(id)) return fail('Not found.', 404);
  const u = await readJson(req, leadUpdateSchema);
  const db = await store();
  const done = await db.update('leads', id, { ...u, updatedAt: Date.now(), updatedBy: me.email });
  return done ? ok({ ok: true }) : fail('Not found.', 404);
});
