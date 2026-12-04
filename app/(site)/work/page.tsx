import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { servicesHtml } from '@/content/services';
import { meta, pageSchema } from '@/lib/seo';
import '@/styles/services.css';

const P = { path: '/work', title: 'Our work', description: 'Social media pages, branding and websites we have built for businesses in Ghana and beyond.' };
export const metadata = meta(P);

export default function WorkPage() {
  return (
    <>
      <JsonLd data={pageSchema({ ...P, type: 'CollectionPage', crumbs: [['Our work', P.path]] })} />
      <StaticPage html={servicesHtml} scripts={['/js/services.js']} route="work" />
    </>
  );
}
