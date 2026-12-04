import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { ZodError, type ZodType } from 'zod';

/** Small helpers so every route answers the same way and never leaks internals. */
export const ok = (data: unknown = { ok: true }, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error, ...extra }, { status });

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const MAX_BODY = 32 * 1024; // forms are tiny; anything bigger is refused

/** Reads JSON with a size cap, then validates it with zod. Unknown fields are dropped by the schemas. */
export async function readJson<T>(req: NextRequest, schema: ZodType<T, unknown>, maxBytes = MAX_BODY): Promise<T> {
  const type = req.headers.get('content-type') || '';
  if (!type.toLowerCase().startsWith('application/json')) throw new HttpError(415, 'Send JSON.');
  const len = Number(req.headers.get('content-length') || '0');
  if (len > maxBytes) throw new HttpError(413, 'That request is too large.');
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, 'That request is too large.');
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new HttpError(400, 'That request could not be read.'); }
  return schema.parse(raw);
}

/** Wraps a route handler: validation errors become friendly 400s, everything unexpected a plain 500. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      if (e instanceof ZodError) {
        const first = e.issues[0];
        return fail(first?.message || 'Some details are not valid.', 400, { field: first?.path.join('.') });
      }
      console.error('[api] unexpected error', e);
      return fail('Something went wrong on our side. Please try again.', 500);
    }
  };
}

/** Best guess at the visitor's IP for rate limiting (never stored). Hostinger passes it in x-forwarded-for. */
export function clientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for') || '';
  const first = xff.split(',')[0]?.trim();
  return first || req.headers.get('x-real-ip') || 'unknown';
}
