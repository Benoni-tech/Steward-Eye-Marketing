import { redirect } from 'next/navigation';
import Nav from '@/components/admin/Nav';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/** Middleware already checks the JWT; this checks it again on the server before anything renders. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect('/admin/login');
  return (
    <div className="wrap">
      <Nav email={s.email} />
      {children}
    </div>
  );
}
