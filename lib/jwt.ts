import { SignJWT, jwtVerify } from 'jose';

/**
 * Admin sessions are short-lived JWTs (HS256) kept in an httpOnly, Secure, SameSite=Strict cookie.
 * This file has no Node-only imports so middleware (Edge runtime) can verify tokens too.
 */
export const SESSION_COOKIE = 'se_session';
export const SESSION_HOURS = 8;
const ISSUER = 'stewardeye.com';
const AUDIENCE = 'stewardeye-admin';

export type Session = { email: string; role: 'owner' | 'admin'; v: number };

function key(secret: string) {
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET is missing or too short');
  return new TextEncoder().encode(secret);
}

export async function signSession(s: Session, secret: string): Promise<string> {
  return new SignJWT({ role: s.role, v: s.v })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(s.email)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setNotBefore('0s')
    .setExpirationTime(`${SESSION_HOURS}h`)
    .setJti(crypto.randomUUID())
    .sign(key(secret));
}

/** Returns the session, or null for anything missing, expired, tampered with or from an old session version. */
export async function verifySession(token: string | undefined, secret: string, version: number): Promise<Session | null> {
  if (!token || token.length > 2048) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret), { issuer: ISSUER, audience: AUDIENCE, algorithms: ['HS256'] });
    if ((payload.role !== 'admin' && payload.role !== 'owner') || typeof payload.sub !== 'string' || payload.v !== version) return null;
    return { email: payload.sub, role: payload.role, v: version };
  } catch {
    return null;
  }
}
