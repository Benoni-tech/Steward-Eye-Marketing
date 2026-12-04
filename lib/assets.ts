import 'server-only';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const seen = new Map<string, string>();

/**
 * "/js/se.js" -> "/js/se.js?v=1a2b3c4d5e". The address changes whenever the file does, so a phone that cached
 * last week's script (Hostinger serves /js/ with a 7 day cache) gets the new one straight after a deploy.
 */
export function asset(path: string): string {
  let v = seen.get(path);
  if (v === undefined) {
    try {
      v = createHash('sha1').update(readFileSync(join(process.cwd(), 'public', path))).digest('hex').slice(0, 10);
    } catch {
      v = '';
    }
    if (process.env.NODE_ENV === 'production') seen.set(path, v); // files only change on deploy
  }
  return v ? `${path}?v=${v}` : path;
}
