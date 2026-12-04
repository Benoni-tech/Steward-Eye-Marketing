import 'server-only';
import { z } from 'zod';

/** Server settings, checked once. A missing secret stops the server instead of running insecurely. */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
  JWT_SECRET: z.string({ error: 'JWT_SECRET is missing. Add it to .env.local (run: npm run secret).' }).min(32, 'JWT_SECRET must be at least 32 characters. Run: npm run secret'),
  SESSION_VERSION: z.coerce.number().int().min(1).default(1),
  // Who may sign in to /admin: their Firebase Auth email must be in this list (comma separated)
  ADMIN_EMAILS: z.string().optional().default(''),
  // Local only (no Firebase): one admin with a bcrypt hash. Ignored when FIREBASE_WEB_API_KEY is set.
  ADMIN_EMAIL: z.string().email().optional().or(z.literal('')),
  ADMIN_PASSWORD_HASH: z.string().optional().default(''),
  ADMIN_USERS: z.string().optional().default(''),
  FIREBASE_PROJECT_ID: z.string().optional().default(''),
  FIREBASE_CLIENT_EMAIL: z.string().optional().default(''),
  FIREBASE_PRIVATE_KEY: z.string().optional().default(''),
  FIREBASE_STORAGE_BUCKET: z.string().optional().default(''),
  // Web API key from Firebase project settings. Used only by the server to check admin passwords.
  FIREBASE_WEB_API_KEY: z.string().optional().default(''),
  SMS_API_KEY: z.string().optional().default(''),
  SMS_SENDER: z.string().max(11).optional().default('StewardEye'),
  SMS_ADMIN_PHONE: z.string().optional().default(''),
  ANALYTICS_SALT: z.string().optional().default('steward-eye'),
});

let cached: z.infer<typeof schema> | null = null;

/** Emails allowed into the admin when Firebase Auth is used. */
export const adminEmails = () => new Set(env().ADMIN_EMAILS.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));

export function env() {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error('Server settings are not valid:\n' + msg);
  }
  cached = parsed.data;
  return cached;
}

/** Admin accounts from env: ADMIN_EMAIL + ADMIN_PASSWORD_HASH, plus ADMIN_USERS="email:hash,email:hash". Hashes are base64 encoded bcrypt. */
export function adminAccounts(): Map<string, string> {
  const e = env();
  const map = new Map<string, string>();
  const decode = (h: string) => {
    const t = h.trim();
    if (t.startsWith('$2')) return t;
    try { return Buffer.from(t, 'base64').toString('utf8'); } catch { return ''; }
  };
  if (e.ADMIN_EMAIL && e.ADMIN_PASSWORD_HASH) map.set(e.ADMIN_EMAIL.toLowerCase(), decode(e.ADMIN_PASSWORD_HASH));
  for (const pair of e.ADMIN_USERS.split(',').map((s) => s.trim()).filter(Boolean)) {
    const i = pair.indexOf(':');
    if (i > 0) map.set(pair.slice(0, i).toLowerCase(), decode(pair.slice(i + 1)));
  }
  for (const [k, v] of map) if (!v.startsWith('$2')) map.delete(k);
  return map;
}
