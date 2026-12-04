import type { NextRequest } from 'next/server';
import { handle, readJson, ok, clientIp } from '@/lib/http';
import { requireAdmin, requireOwner } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { teamAddSchema } from '@/lib/validation';
import { addMember, listTeam } from '@/lib/admins';
import { firebaseConfigured } from '@/lib/firebase';

export const runtime = 'nodejs';

/** Everyone with admin access. Any admin can see the list; only owners can change it. */
export const GET = handle(async () => {
  const me = await requireAdmin();
  return ok({ team: await listTeam(), me: { email: me.email, role: me.role }, firebase: firebaseConfigured() });
});

/** Owner adds a person. They get an email (and you get a link) to set their own password. */
export const POST = handle(async (req: NextRequest) => {
  const me = await requireOwner();
  rateLimit('team-add:' + clientIp(req), 20, 60 * 60_000);
  const input = await readJson(req, teamAddSchema, 2048);
  const r = await addMember(input, me.email);
  return ok({ ok: true, ...r }, 201);
});
