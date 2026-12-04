'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from './api';

const LINKS = [['/admin', 'Analytics'], ['/admin/bookings', 'Bookings'], ['/admin/blog', 'Blog'], ['/admin/leads', 'Leads'], ['/admin/team', 'Team']] as const;

export default function Nav({ email }: { email: string }) {
  const path = usePathname();
  const current = (href: string) => (href === '/admin' ? path === '/admin' : path.startsWith(href));
  async function logout() {
    await api('/api/auth/logout', { method: 'POST', body: {} }).catch(() => null);
    window.location.assign('/admin/login');
  }
  return (
    <header className="hdr">
      <Link className="logo" href="/admin">steward<span>.</span></Link>
      <nav className="hnav" aria-label="Admin">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={current(href) ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      <div className="hright"><span className="hide-sm">{email}</span><button className="abtn" type="button" onClick={logout}>Sign out</button></div>
    </header>
  );
}
