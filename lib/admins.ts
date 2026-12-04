import 'server-only';
import { adminAccounts, adminEmails, env } from './env';
import { firebaseApp, firebaseConfigured } from './firebase';
import { store } from './db';
import { HttpError } from './http';

/**
 * Who can use the admin.
 * - Owners: emails in ADMIN_EMAILS (set on Hostinger). They can't be removed from the admin, so you never lock yourself out.
 * - Team: people an owner adds in Admin → Team. Kept in Firestore "admins", one doc per Firebase user.
 * Owners add and remove people; admins (team role) use everything else.
 */
export type Role = 'owner' | 'admin';
export type TeamMember = { uid: string; email: string; name: string; role: Role; status: 'invited' | 'active' | 'disabled'; addedBy: string; createdAt: number; lastSignIn?: number; fixed?: boolean };

const cache = new Map<string, { role: Role | null; at: number }>();
const TTL = 30_000; // a removed person is locked out within 30 seconds
export const forgetRole = (email: string) => cache.delete(email.toLowerCase());

/** The person's role right now, or null if they're not allowed in. */
export async function roleOf(emailRaw: string): Promise<Role | null> {
  const email = emailRaw.toLowerCase();
  if (adminEmails().has(email)) return 'owner';
  if (!firebaseConfigured()) return adminAccounts().has(email) ? 'owner' : null; // your computer, no Firebase
  const hit = cache.get(email);
  if (hit && Date.now() - hit.at < TTL) return hit.role;
  const db = await store();
  const [m] = await db.list('admins', { where: [['email', '==', email]], limit: 1 });
  const role = m && m.status !== 'disabled' ? ((m.role === 'owner' ? 'owner' : 'admin') as Role) : null;
  cache.set(email, { role, at: Date.now() });
  return role;
}

export async function markSignedIn(email: string) {
  if (!firebaseConfigured()) return;
  const db = await store();
  const [m] = await db.list('admins', { where: [['email', '==', email.toLowerCase()]], limit: 1 });
  if (m) await db.update('admins', m.id, { lastSignIn: Date.now(), ...(m.status === 'invited' ? { status: 'active' } : {}) });
}

async function auth() {
  if (!firebaseConfigured()) throw new HttpError(503, 'Adding people needs the Firebase settings. On your computer, use ADMIN_EMAIL in .env.local.');
  const { getAuth } = await import('firebase-admin/auth');
  return getAuth(await firebaseApp());
}

/** Everyone with access: owners from ADMIN_EMAILS first, then the team. */
export async function listTeam(): Promise<TeamMember[]> {
  const owners: TeamMember[] = [...adminEmails()].map((email) => ({ uid: 'owner:' + email, email, name: '', role: 'owner', status: 'active', addedBy: 'Hostinger settings', createdAt: 0, fixed: true }));
  if (!firebaseConfigured()) return owners;
  const db = await store();
  const rows = await db.list('admins', { orderBy: ['createdAt', 'asc'], limit: 200 });
  const team = rows
    .filter((r) => !adminEmails().has(String(r.email)))
    .map((r) => ({ uid: r.id, email: String(r.email), name: String(r.name || ''), role: (r.role === 'owner' ? 'owner' : 'admin') as Role, status: (r.status as TeamMember['status']) || 'invited', addedBy: String(r.addedBy || ''), createdAt: Number(r.createdAt) || 0, lastSignIn: Number(r.lastSignIn) || undefined }));
  return [...owners, ...team];
}

/** Sends Firebase's "set your password" email (Firebase's reset email) to the person. */
async function sendSetupEmail(email: string) {
  const key = env().FIREBASE_WEB_API_KEY;
  if (!key) return false;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(key)}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
  }).catch(() => null);
  return !!r?.ok;
}

/**
 * Adds a person: creates their Firebase login (or uses the one they already have), records them as team,
 * then emails them a link to set their own password. The link is also returned so you can send it on WhatsApp.
 * Nobody ever picks or sees someone else's password.
 */
export async function addMember(input: { name: string; email: string; role: Role }, by: string) {
  const a = await auth();
  const email = input.email.toLowerCase();
  if (adminEmails().has(email)) throw new HttpError(409, 'That person is already an owner.');
  const db = await store();
  const [exists] = await db.list('admins', { where: [['email', '==', email]], limit: 1 });
  if (exists) throw new HttpError(409, 'That email already has access. Use Resend link if they need a new one.');

  let user = await a.getUserByEmail(email).catch(() => null);
  if (!user) {
    // a long random password nobody knows; they set their own from the link
    const temp = Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url') + 'Aa1!';
    user = await a.createUser({ email, password: temp, displayName: input.name, emailVerified: false, disabled: false });
  } else if (user.disabled) {
    await a.updateUser(user.uid, { disabled: false });
  }
  await db.set('admins', user.uid, { email, name: input.name, role: input.role, status: 'invited', addedBy: by, createdAt: Date.now() });
  forgetRole(email);
  const link = await a.generatePasswordResetLink(email);
  const emailed = await sendSetupEmail(email);
  return { uid: user.uid, link, emailed };
}

export async function updateMember(uid: string, change: { role?: Role; status?: 'active' | 'disabled'; resend?: boolean }, me: string) {
  const a = await auth();
  const db = await store();
  const m = await db.get('admins', uid);
  if (!m) throw new HttpError(404, 'Not found.');
  const email = String(m.email);
  if (email === me.toLowerCase() && (change.role || change.status)) throw new HttpError(400, 'You can\'t change your own access. Ask another owner.');
  const patch: Record<string, unknown> = { updatedAt: Date.now(), updatedBy: me };
  if (change.role) patch.role = change.role;
  if (change.status) {
    patch.status = change.status === 'disabled' ? 'disabled' : m.lastSignIn ? 'active' : 'invited';
    await a.updateUser(uid, { disabled: change.status === 'disabled' }).catch(() => null);
    if (change.status === 'disabled') await a.revokeRefreshTokens(uid).catch(() => null);
  }
  await db.update('admins', uid, patch);
  forgetRole(email);
  if (change.resend) {
    const link = await a.generatePasswordResetLink(email);
    return { link, emailed: await sendSetupEmail(email) };
  }
  return {};
}

/** Removes the person's access and deletes their Firebase login. */
export async function removeMember(uid: string, me: string) {
  const a = await auth();
  const db = await store();
  const m = await db.get('admins', uid);
  if (!m) throw new HttpError(404, 'Not found.');
  if (String(m.email) === me.toLowerCase()) throw new HttpError(400, 'You can\'t remove yourself.');
  await db.remove('admins', uid);
  forgetRole(String(m.email));
  await a.deleteUser(uid).catch(() => null);
}

/** Changes your own password after checking the current one with Firebase. */
export async function changeOwnPassword(email: string, current: string, next: string) {
  const a = await auth();
  const key = env().FIREBASE_WEB_API_KEY;
  if (!key) throw new HttpError(503, 'Password changes need FIREBASE_WEB_API_KEY.');
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(key)}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ email, password: current, returnSecureToken: false }),
  }).catch(() => null);
  if (!r?.ok) throw new HttpError(400, 'Your current password isn\'t right.');
  const user = await a.getUserByEmail(email);
  await a.updateUser(user.uid, { password: next });
  await a.revokeRefreshTokens(user.uid);
}
