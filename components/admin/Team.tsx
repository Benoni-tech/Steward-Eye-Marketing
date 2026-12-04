'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './api';
import { teamAddSchema, passwordChangeSchema } from '@/lib/validation';

type Member = { uid: string; email: string; name: string; role: 'owner' | 'admin'; status: 'invited' | 'active' | 'disabled'; addedBy: string; createdAt: number; lastSignIn?: number; fixed?: boolean };
type Data = { team: Member[]; me: { email: string; role: 'owner' | 'admin' }; firebase: boolean };
const STATUS: Record<Member['status'], string> = { invited: 'Invited', active: 'Active', disabled: 'Turned off' };
const ROLE: Record<Member['role'], string> = { owner: 'Owner', admin: 'Admin' };
const day = (t?: number) => (t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** Admin → Team: add people, change their role, turn access off, and change your own password. */
export default function Team() {
  const [d, setD] = useState<Data | null>(null);
  const [msg, setMsg] = useState('');
  const [link, setLink] = useState<{ email: string; url: string; emailed: boolean } | null>(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'admin' as Member['role'] });
  const [ferr, setFerr] = useState<{ msg: string; field?: string }>({ msg: '' });
  const [busy, setBusy] = useState('');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState<{ ok?: string; err?: string; field?: string }>({});

  const load = useCallback(async () => setD(await api<Data>('/api/admin/team')), []);
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, [load]);
  const owner = d?.me.role === 'owner';
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const parsed = teamAddSchema.safeParse(form); // same rules as the server
    if (!parsed.success) { const i = parsed.error.issues[0]; setFerr({ msg: i?.message || 'Check the details.', field: String(i?.path[0] || '') }); return; }
    setBusy('add'); setFerr({ msg: '' });
    try {
      const r = await api<{ link: string; emailed: boolean }>('/api/admin/team', { method: 'POST', body: parsed.data });
      setLink({ email: parsed.data.email, url: r.link, emailed: r.emailed });
      setForm({ name: '', email: '', role: 'admin' });
      await load();
    } catch (x) {
      setFerr(x instanceof ApiError ? { msg: x.message, field: x.field } : { msg: 'Could not add them.' });
    } finally { setBusy(''); }
  }

  async function change(m: Member, body: { role?: Member['role']; status?: 'active' | 'disabled'; resend?: true }) {
    setBusy(m.uid);
    try {
      const r = await api<{ link?: string; emailed?: boolean }>(`/api/admin/team/${m.uid}`, { method: 'PATCH', body });
      if (r.link) setLink({ email: m.email, url: r.link, emailed: !!r.emailed });
      else flash('Saved');
      await load();
    } catch (x) { flash((x as Error).message); } finally { setBusy(''); }
  }

  async function remove(m: Member) {
    if (!window.confirm(`Remove ${m.name || m.email}? They lose access straight away.`)) return;
    setBusy(m.uid);
    try { await api(`/api/admin/team/${m.uid}`, { method: 'DELETE' }); flash('Removed'); await load(); }
    catch (x) { flash((x as Error).message); } finally { setBusy(''); }
  }

  async function changePw(e: React.FormEvent) {
    e.preventDefault();
    const parsed = passwordChangeSchema.safeParse(pw);
    if (!parsed.success) { const i = parsed.error.issues[0]; setPwMsg({ err: i?.message, field: String(i?.path[0] || '') }); return; }
    setBusy('pw'); setPwMsg({});
    try {
      await api('/api/admin/password', { method: 'POST', body: parsed.data });
      setPw({ current: '', next: '', confirm: '' });
      setPwMsg({ ok: 'Password changed. Use the new one next time you sign in.' });
    } catch (x) { setPwMsg({ err: x instanceof ApiError ? x.message : 'Could not change it.' }); } finally { setBusy(''); }
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); flash('Link copied'); } catch { flash('Select the link and copy it'); }
  }

  // live checklist for the new password, matching the Firebase password policy
  const rules = [
    ['8 or more characters', pw.next.length >= 8],
    ['A capital letter', /[A-Z]/.test(pw.next)],
    ['A small letter', /[a-z]/.test(pw.next)],
    ['A number', /[0-9]/.test(pw.next)],
    ['A symbol, like ! or #', /[^A-Za-z0-9]/.test(pw.next)],
  ] as const;

  return (
    <main>
      {msg && <p className="toastline" role="status">{msg}</p>}
      {d && !d.firebase && <p className="err">Adding people needs the Firebase settings. On your computer you sign in with ADMIN_EMAIL from .env.local.</p>}

      {owner && d?.firebase && (
        <section className="sc team-add">
          <h4>Add a person</h4>
          <form onSubmit={add} noValidate className="team-form">
            <label className="lbl">Name<input className="din" maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={ferr.field === 'name'} autoComplete="off" /></label>
            <label className="lbl">Email<input className="din" type="email" maxLength={120} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={ferr.field === 'email'} autoComplete="off" /></label>
            <label className="lbl">Role
              <select className="din" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Member['role'] })}>
                <option value="admin">Admin: uses everything, can&apos;t add people</option>
                <option value="owner">Owner: can also add and remove people</option>
              </select>
            </label>
            <button className="obtn" type="submit" disabled={busy === 'add'}>{busy === 'add' ? 'Adding…' : 'Add person'}</button>
          </form>
          <p className="err" role="alert">{ferr.msg}</p>
          {link && (
            <div className="team-link">
              <p>{link.emailed ? <>We emailed <b>{link.email}</b> a link to set their password.</> : <>Send <b>{link.email}</b> this link to set their password.</>} You can also send it on WhatsApp. It works once and expires in about an hour.</p>
              <div className="team-copy"><input className="din" readOnly value={link.url} onFocus={(e) => e.target.select()} /><button className="abtn" type="button" onClick={() => copy(link.url)}>Copy link</button></div>
            </div>
          )}
        </section>
      )}

      <div className="tcard solo">
        <div className="tblwrap"><table>
          <thead><tr><th>Person</th><th>Role</th><th className="hide-sm">Status</th><th className="hide-sm">Last sign in</th>{owner && <th className="r">Actions</th>}</tr></thead>
          <tbody>{(d?.team || []).map((m) => {
            const self = m.email === d?.me.email;
            return (
              <tr key={m.uid}>
                <td><b>{m.name || m.email}</b>{m.name && <><br /><span className="mut">{m.email}</span></>}{self && <span className="mut"> (you)</span>}</td>
                <td>{ROLE[m.role]}{m.fixed && <><br /><span className="mut">Set on Hostinger</span></>}</td>
                <td className="hide-sm">{STATUS[m.status]}</td>
                <td className="hide-sm num">{day(m.lastSignIn)}</td>
                {owner && (
                  <td className="r">
                    {!m.fixed && !self && (
                      <div className="team-acts">
                        <button className="abtn light" type="button" disabled={busy === m.uid} onClick={() => change(m, { role: m.role === 'owner' ? 'admin' : 'owner' })}>{m.role === 'owner' ? 'Make admin' : 'Make owner'}</button>
                        {m.status !== 'disabled' && <button className="abtn light" type="button" disabled={busy === m.uid} onClick={() => change(m, { resend: true })}>New link</button>}
                        <button className="abtn light" type="button" disabled={busy === m.uid} onClick={() => change(m, { status: m.status === 'disabled' ? 'active' : 'disabled' })}>{m.status === 'disabled' ? 'Turn on' : 'Turn off'}</button>
                        <button className="abtn light danger" type="button" disabled={busy === m.uid} onClick={() => remove(m)}>Remove</button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            );
          })}</tbody>
        </table></div>
      </div>

      {d?.firebase && (
        <section className="sc team-pw">
          <h4>Change my password</h4>
          <form onSubmit={changePw} noValidate className="team-form">
            <label className="lbl">Current password<input className="din" type="password" autoComplete="current-password" maxLength={200} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} aria-invalid={pwMsg.field === 'current'} /></label>
            <label className="lbl">New password<input className="din" type="password" autoComplete="new-password" maxLength={128} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} aria-invalid={pwMsg.field === 'next'} /></label>
            <label className="lbl">New password again<input className="din" type="password" autoComplete="new-password" maxLength={128} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} aria-invalid={pwMsg.field === 'confirm'} /></label>
            <button className="obtn" type="submit" disabled={busy === 'pw'}>{busy === 'pw' ? 'Saving…' : 'Change password'}</button>
          </form>
          <ul className="chk">{rules.map(([t, ok]) => <li key={t} className={ok ? 'ok' : 'no'}>{t}</li>)}</ul>
          {pwMsg.err && <p className="err" role="alert">{pwMsg.err}</p>}
          {pwMsg.ok && <p className="okline" role="status">{pwMsg.ok}</p>}
        </section>
      )}
    </main>
  );
}
