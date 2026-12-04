import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { servicesHtml } from '@/content/services';
import { meta, pageSchema } from '@/lib/seo';
import '@/styles/services.css';

const P = {
  path: '/services',
  title: 'Services',
  description: 'Beat your competitors with the right package: websites, social media, ads, branding, SMS and email, or build your own bundle.',
};
export const metadata = meta(P);

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={pageSchema({ ...P, type: 'CollectionPage', crumbs: [['Services', P.path]] })} />
      <StaticPage html={servicesHtml} scripts={['/js/services.js']} route="all" />
    </>
  );
}
