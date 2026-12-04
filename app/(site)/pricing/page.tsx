import SectionPage from '@/components/SectionPage';
import { meta, pageSchema, offerCatalogSchema } from '@/lib/seo';

const P = { path: '/pricing', title: 'Website, Social Media and Ads Prices in Ghana', description: 'Social media, ads and website prices in cedis. Starter from GH₵1,800 a month, websites from GH₵1,500. Month to month after three months.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['plans']} schema={[pageSchema({ ...P, type: 'WebPage', crumbs: [['Pricing', P.path] as [string, string]] }), offerCatalogSchema()]} />;
}
