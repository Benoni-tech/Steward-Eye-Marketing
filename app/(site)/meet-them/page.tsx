import SectionPage from '@/components/SectionPage';
import { meta, pageSchema } from '@/lib/seo';

const P = { path: '/meet-them', title: 'Where your competitors are winning your customers', description: 'Ghana is online and paying by MoMo. See where buyers look before they buy, and where your competitors are already waiting for them.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['waiting', 'meet']} schema={[pageSchema({ ...P, type: 'WebPage', crumbs: [['Meet them', P.path] as [string, string]] })]} />;
}
