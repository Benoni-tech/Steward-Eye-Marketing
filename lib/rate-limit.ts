import 'server-only';
import { HttpError } from './http';

/**
 * Fixed-window rate limiter kept in memory on each server instance.
 * Hostinger runs one instance, so these limits are exact. Logins also have a database lockout.
 * Login attempts are also counted in the database (see lib/auth.ts), which is shared by all instances.
 */
type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
    lastSweep = now;
  }
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  b.count += 1;
  if (b.count > limit) {
    const wait = Math.ceil((b.reset - now) / 60_000);
    throw new HttpError(429, `Too many tries. Please wait ${wait} minute${wait === 1 ? '' : 's'} and try again.`);
  }
}
