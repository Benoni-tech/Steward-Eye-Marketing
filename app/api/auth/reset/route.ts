import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { handle, readJson, ok, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { sendPasswordReset } from '@/lib/auth';

export const runtime = 'nodejs';
const schema = z.object({ email: z.string().max(120).email('Enter a valid email.').transform((s) => s.toLowerCase().trim()) });

/** "Forgot password": Firebase emails a reset link to admin emails. The answer is the same for any email. */
export const POST = handle(async (req: NextRequest) => {
  rateLimit('reset:' + clientIp(req), 3, 60 * 60_000);
  const { email } = await readJson(req, schema, 1024);
  await sendPasswordReset(email);
  return ok({ ok: true });
});
