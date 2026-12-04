import { NextResponse, type NextRequest } from 'next/server';
import { handle, readJson, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { loginSchema } from '@/lib/validation';
import { login, setSessionCookie } from '@/lib/auth';

export const runtime = 'nodejs';

/** Admin sign in: bcrypt check, lockout after 5 wrong tries, then a JWT in an httpOnly cookie. */
export const POST = handle(async (req: NextRequest) => {
  rateLimit('login:' + clientIp(req), 10, 15 * 60_000);
  const { email, password } = await readJson(req, loginSchema, 2048);
  const session = await login(email, password);
  const res = NextResponse.json({ ok: true });
  await setSessionCookie(res, session);
  return res;
});
