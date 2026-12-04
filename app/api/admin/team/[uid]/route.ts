import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail, clientIp } from '@/lib/http';
import { requireOwner } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { teamUpdateSchema } from '@/lib/validation';
import { removeMember, updateMember } from '@/lib/admins';

export const runtime = 'nodejs';
const UID = /^[A-Za-z0-9]{1,128}$/; // Firebase user ids
type Ctx = { params: Promise<{ uid: string }> };

/** Owner changes a person's role, turns their access off or on, or sends a new set-password link. */
export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  const me = await requireOwner();
  rateLimit('team-edit:' + clientIp(req), 60, 60 * 60_000);
  const { uid } = await params;
  if (!UID.test(uid)) return fail('Not found.', 404);
  const change = await readJson(req, teamUpdateSchema, 1024);
  return ok({ ok: true, ...(await updateMember(uid, change, me.email)) });
});

/** Owner removes a person completely. */
export const DELETE = handle(async (_req: NextRequest, { params }: Ctx) => {
  const me = await requireOwner();
  const { uid } = await params;
  if (!UID.test(uid)) return fail('Not found.', 404);
  await removeMember(uid, me.email);
  return ok({ ok: true });
});
