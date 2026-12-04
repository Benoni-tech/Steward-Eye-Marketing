import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { servicesHtml } from '@/content/services';
import { meta, pageSchema } from '@/lib/seo';
import '@/styles/services.css';

const P = { path: '/work', title: 'Our Work: Websites, Social Media, Branding', description: 'Websites, social media pages and branding we have built for businesses in Ghana and beyond. See real client work, from online stores to logos.' };
export const metadata = meta(P);

export default function WorkPage() {
  return (
    <>
      <JsonLd data={pageSchema({ ...P, type: 'CollectionPage', crumbs: [['Our work', P.path]] })} />
      <StaticPage html={servicesHtml} scripts={['/js/services.js']} route="work" />
    </>
  );
}
