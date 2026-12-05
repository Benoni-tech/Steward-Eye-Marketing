import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/jwt';

/**
 * Runs before every request.
 * 1. Content-Security-Policy with a fresh nonce: only our own scripts can run.
 * 2. CSRF: every POST/PUT/PATCH/DELETE to /api must come from our own site and carry the token from the se_csrf cookie.
 * 3. Admin gate: /admin and /api/admin need a valid JWT session.
 */
const CSRF_COOKIE = 'se_csrf';
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const randomToken = (n = 32) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join(''); };

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin') || req.headers.get('referer') || '';
  if (!origin) return false;
  try {
    const o = new URL(origin);
    const allowed = new Set([req.nextUrl.host]);
    if (process.env.NEXT_PUBLIC_SITE_URL) allowed.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host);
    return allowed.has(o.host);
  } catch { return false; }
}

/** Compares two strings without leaking where they differ through timing. */
function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith('/api/');

  // ---- CSRF for anything that changes data ----
  if (isApi && MUTATING.has(req.method)) {
    const cookie = req.cookies.get(CSRF_COOKIE)?.value || '';
    const header = req.headers.get('x-se-csrf') || '';
    if (!sameOrigin(req) || !safeEqual(cookie, header)) {
      return NextResponse.json({ error: 'Please refresh the page and try again.' }, { status: 403 });
    }
  }

  // ---- admin gate ----
  const adminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const adminApi = pathname.startsWith('/api/admin/');
  if (adminPage || adminApi) {
    const secret = process.env.JWT_SECRET || '';
    const version = Number(process.env.SESSION_VERSION || '1');
    const session = secret.length >= 32 ? await verifySession(req.cookies.get(SESSION_COOKIE)?.value, secret, version) : null;
    if (!session) {
      if (adminApi) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      return NextResponse.redirect(url);
    }
  }

  if (isApi) return NextResponse.next();

  // ---- pages: CSP with nonce ----
  const nonce = b64(crypto.getRandomValues(new Uint8Array(16)));
  const dev = process.env.NODE_ENV !== 'production';
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https:`,
    `font-src 'self' data:`,
    `connect-src 'self'${dev ? ' ws:' : ''}`,
    // background workers from our own files only (the PDF reader on /tools/sign). Without this, workers fall back to
    // script-src, where 'strict-dynamic' ignores 'self' and blocks them
    `worker-src 'self' blob:`,
    `frame-src 'none'`,
    `frame-ancestors 'none'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    dev ? '' : 'upgrade-insecure-requests',
  ].filter(Boolean).join('; ');

  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('content-security-policy', csp);

  // CSRF token the page scripts send back with forms (readable by our JS on purpose; SameSite=Strict)
  if (!req.cookies.get(CSRF_COOKIE)) {
    res.cookies.set(CSRF_COOKIE, randomToken(), { httpOnly: false, sameSite: 'strict', secure: !dev, path: '/' });
  }
  return res;
}

export const config = {
  matcher: [
    // everything except static files and images
    { source: '/((?!_next/static|_next/image|favicon.ico|img/|js/|video/|robots.txt|sitemap.xml).*)' },
  ],
};
