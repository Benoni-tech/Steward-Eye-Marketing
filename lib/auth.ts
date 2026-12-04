import 'server-only';
import bcrypt from 'bcryptjs';
import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { env, adminAccounts } from './env';
import { roleOf, markSignedIn } from './admins';
import { firebaseApp } from './firebase';
import { HttpError } from './http';
import { SESSION_COOKIE, SESSION_HOURS, signSession, verifySession, type Session } from './jwt';
import { store } from './db';

// A bcrypt hash of a random string: comparing against it when the email is unknown
// takes the same time as a real check, so attackers can't tell which emails exist.
let dummyHash: string | null = null;
const dummy = () => (dummyHash ||= bcrypt.hashSync(crypto.randomUUID(), 12));
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

const emailKey = (email: string) => createHash('sha256').update('login:' + email).digest('hex').slice(0, 40);

/**
 * Firebase Auth checks the password (users are managed in Firebase console → Authentication).
 * The server asks Firebase with the password, then verifies the token it gets back with the Admin SDK
 * and only lets in owners (ADMIN_EMAILS) and people added in Admin → Team. The password never touches our database.
 */
async function firebasePasswordOk(email: string, password: string): Promise<boolean> {
  if (!(await roleOf(email))) {
    await bcrypt.compare(password, dummy()); // same timing for unknown emails
    return false;
  }
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(env().FIREBASE_WEB_API_KEY)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res) throw new HttpError(503, 'Sign in is not reachable right now. Try again in a minute.');
  const data = (await res.json().catch(() => ({}))) as { idToken?: string; error?: { message?: string } };
  if (!res.ok || !data.idToken) {
    if (String(data.error?.message || '').startsWith('TOO_MANY_ATTEMPTS')) throw new HttpError(429, 'Too many tries. Wait a few minutes and try again.');
    return false;
  }
  const { getAuth } = await import('firebase-admin/auth');
  const t = await getAuth(await firebaseApp()).verifyIdToken(data.idToken, true).catch(() => null);
  return !!t && (t.email || '').toLowerCase() === email && !t.firebase?.sign_in_provider?.startsWith('anonymous');
}

/** On your computer without Firebase: bcrypt hash from .env.local. */
async function localPasswordOk(email: string, password: string): Promise<boolean> {
  const hash = adminAccounts().get(email);
  const good = await bcrypt.compare(password, hash || dummy());
  return !!hash && good;
}

/** Sends a Firebase password reset email, only to admin emails. Always looks the same from outside. */
export async function sendPasswordReset(email: string): Promise<void> {
  const key = env().FIREBASE_WEB_API_KEY;
  if (!key || !(await roleOf(email))) return;
  await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
}

/** Checks the password and a shared lockout (5 wrong tries = 15 minutes). Returns the session or throws. */
export async function login(email: string, password: string): Promise<Session> {
  const db = await store();
  const key = emailKey(email);
  const rec = await db.get('login_attempts', key);
  const until = Number(rec?.lockedUntil || 0);
  if (until > Date.now()) {
    const mins = Math.ceil((until - Date.now()) / 60_000);
    throw new HttpError(429, `Too many wrong tries. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`);
  }

  const ok = env().FIREBASE_WEB_API_KEY ? await firebasePasswordOk(email, password) : await localPasswordOk(email, password);
  if (!ok) {
    const fails = Number(rec?.fails || 0) + 1;
    await db.set('login_attempts', key, {
      fails: fails >= MAX_FAILS ? 0 : fails,
      lockedUntil: fails >= MAX_FAILS ? Date.now() + LOCK_MINUTES * 60_000 : 0,
      at: Date.now(),
    });
    throw new HttpError(401, 'That email and password don\'t match.');
  }
  if (rec) await db.remove('login_attempts', key);
  const role = await roleOf(email);
  if (!role) throw new HttpError(401, 'That email and password don\'t match.');
  await markSignedIn(email).catch(() => null);
  return { email, role, v: env().SESSION_VERSION };
}

export async function setSessionCookie(res: NextResponse, s: Session) {
  const token = await signSession(s, env().JWT_SECRET);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env().NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, secure: env().NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 });
}

/** For server components and route handlers. Middleware already blocks strangers; this is the second lock on the door. */
export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const s = await verifySession(jar.get(SESSION_COOKIE)?.value, env().JWT_SECRET, env().SESSION_VERSION);
  if (!s) return null;
  // checked again on every request, so someone removed or disabled in Team loses access straight away
  const role = await roleOf(s.email);
  return role ? { ...s, role } : null;
}

export async function requireAdmin(): Promise<Session> {
  const s = await getSession();
  if (!s) throw new HttpError(401, 'Please sign in again.');
  return s;
}

/** Only owners can add, change or remove people. */
export async function requireOwner(): Promise<Session> {
  const s = await requireAdmin();
  if (s.role !== 'owner') throw new HttpError(403, 'Only an owner can do that.');
  return s;
}
