import ComingSoon from '@/components/ComingSoon';
import JsonLd from '@/components/JsonLd';
import { meta, pageSchema } from '@/lib/seo';

const P = { path: '/tools', title: 'Free Business Tools for Ghana', description: 'Free invoice, receipt, WhatsApp QR, content ideas, online signature and branding kit tools for businesses in Ghana. Coming soon from Steward Eye.' };
export const metadata = { ...meta(P), robots: { index: false, follow: true } };

export default function Page() {
  return (
    <>
      <JsonLd data={pageSchema({ ...P, crumbs: [['Free tools', P.path]] })} />
      <ComingSoon />
    </>
  );
}
