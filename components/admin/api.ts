'use client';

/** Browser helper for the admin: sends the CSRF header, and sends you to sign in if the session ran out. */
const csrf = () => {
  const m = document.cookie.match(/(?:^|; )se_csrf=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : '';
};

export class ApiError extends Error {
  constructor(public status: number, message: string, public field?: string) { super(message); }
}

/** signIn: the sign-in page's own calls, where a 401 means wrong details, not an expired session. */
export async function api<T = unknown>(url: string, init: { method?: string; body?: unknown; signIn?: boolean } = {}): Promise<T> {
  const res = await fetch(url, {
    method: init.method || 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: init.body !== undefined ? { 'content-type': 'application/json', 'x-se-csrf': csrf() } : { 'x-se-csrf': csrf() },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  if (res.status === 401 && !init.signIn) {
    window.location.assign('/admin/login');
    throw new ApiError(401, 'Please sign in again.');
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; field?: string };
  if (!res.ok) throw new ApiError(res.status, data.error || 'Something went wrong.', data.field);
  return data as T;
}

/** Uploads one image (checked here for quick feedback, and again on the server). Returns its link. */
export async function uploadImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new ApiError(415, 'Use a JPG, PNG or WebP image.');
  if (file.size > 5 * 1024 * 1024) throw new ApiError(413, 'Images must be 5 MB or smaller.');
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', credentials: 'same-origin', headers: { 'x-se-csrf': csrf() }, body });
  if (res.status === 401) { window.location.assign('/admin/login'); throw new ApiError(401, 'Please sign in again.'); }
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new ApiError(res.status, data.error || 'Upload failed.');
  return data.url;
}

export const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
export const when = (t: number) => new Date(t).toLocaleString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
