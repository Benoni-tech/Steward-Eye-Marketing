import JsonLd from '@/components/JsonLd';
import { organizationSchema } from '@/lib/seo';
import '@/styles/site.css';

/** Every public page: who you are (for Google) and the small shared styles. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={organizationSchema()} />
      {children}
    </>
  );
}
