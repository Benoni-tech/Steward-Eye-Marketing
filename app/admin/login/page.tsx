'use client';
import { useEffect, useState } from 'react';
import { api, ApiError } from '@/components/admin/api';
import { loginSchema } from '@/lib/validation';

/** Wide screens show the homepage hero film beside the form. Phones get a light banner instead, and never download it. */
const WIDE = '(min-width: 900px)';

function useHeroFilm() {
  useEffect(() => {
    const mq = matchMedia(WIDE);
    const v = document.getElementById('heroVid') as HTMLVideoElement | null;
    const load = () => {
      if (!v || !mq.matches || v.getAttribute('src')) return;
      v.src = '/video/hero-home.mp4';
      // with reduced motion, hold the last frame (the king) instead of playing
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        v.addEventListener('loadedmetadata', () => { v.currentTime = Math.max(0, v.duration - 0.05); }, { once: true });
      } else void v.play().catch(() => {});
    };
    load();
    mq.addEventListener('change', load);
    return () => mq.removeEventListener('change', load);
  }, []);
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [trap, setTrap] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useHeroFilm();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (trap) return; // bots fill hidden fields
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) { setErr(parsed.error.issues[0]?.message || 'Check your details.'); return; }
    setBusy(true); setErr(''); setNote('');
    try {
      await api('/api/auth/login', { method: 'POST', body: parsed.data, signIn: true });
      window.location.assign('/admin');
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : 'Could not sign in.');
      setBusy(false);
    }
  }

  async function forgot() {
    const parsed = loginSchema.shape.email.safeParse(email);
    if (!parsed.success) { setNote(''); setErr('Enter your email above, then tap Forgot password.'); return; }
    setErr('');
    try {
      await api('/api/auth/reset', { method: 'POST', body: { email: parsed.data }, signIn: true });
      setNote('If that email belongs to an admin, a reset link is on its way. Check your inbox.');
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : 'Could not send the link.');
    }
  }

  return (
    <main className="lg">
      <div className="lg-card">
        <section className="lg-art" aria-hidden="true">
          <video id="heroVid" poster="/video/hero-home.jpg" muted playsInline preload="auto" />
          <span className="lg-mark">steward<b>.</b></span>
          <p className="lg-tag">Every move,<br /><b>watched.</b></p>
        </section>

        <form className="lg-form" onSubmit={submit} noValidate>
          <span className="lg-logo">steward<b>.</b></span>
          <h1>Welcome back</h1>
          <p className="lg-sub">Sign in to manage bookings, leads and the blog.</p>

          <label className="lg-f">
            <span>Email</span>
            <input type="email" inputMode="email" autoComplete="username" placeholder="you@example.com" maxLength={120}
              value={email} onChange={(e) => setEmail(e.target.value)} required aria-invalid={!!err || undefined} />
          </label>

          <label className="lg-f">
            <span>Password</span>
            <span className="lg-pw">
              <input type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" maxLength={200}
                value={password} onChange={(e) => setPassword(e.target.value)} required aria-invalid={!!err || undefined} />
              <button type="button" className="lg-eye" onClick={() => setShow((v) => !v)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          <div className="lg-row">
            <button className="lg-link" type="button" onClick={forgot}>Forgot password?</button>
          </div>

          <label className="hp" aria-hidden="true">Leave empty<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
          <p className="lg-err" role="alert">{err}</p>
          <p className="lg-ok" role="status">{note}</p>

          <button className="lg-btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>

          <p className="lg-foot">Admin access is by invitation. Ask an owner to add you from Team.</p>
        </form>
      </div>
    </main>
  );
}
