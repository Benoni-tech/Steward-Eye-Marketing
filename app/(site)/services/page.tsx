import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { servicesHtml } from '@/content/services';
import { meta, pageSchema } from '@/lib/seo';
import '@/styles/services.css';

const P = {
  path: '/services',
  title: 'Digital Marketing Services in Ghana',
  description: 'Websites, social media, ads, SEO and branding for businesses in Ghana. Compare packages and prices side by side, or build your own bundle and save.',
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
