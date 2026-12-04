import type { NextRequest } from 'next/server';
import { handle, readJson, ok, clientIp } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { passwordChangeSchema } from '@/lib/validation';
import { changeOwnPassword } from '@/lib/admins';

export const runtime = 'nodejs';

/** Any admin changes their own password. The new one must meet the same rules as Firebase's password policy. */
export const POST = handle(async (req: NextRequest) => {
  const me = await requireAdmin();
  rateLimit('pw:' + clientIp(req), 5, 15 * 60_000);
  const { current, next } = await readJson(req, passwordChangeSchema, 1024);
  await changeOwnPassword(me.email, current, next);
  return ok({ ok: true });
});
