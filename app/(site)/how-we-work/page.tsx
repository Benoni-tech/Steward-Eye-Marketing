import SectionPage from '@/components/SectionPage';
import { meta, pageSchema } from '@/lib/seo';

const P = { path: '/how-we-work', title: 'How We Work: Our Marketing Process', description: 'Listen, plan, do, watch. See how Steward Eye gets your marketing running in two weeks, then checks the numbers with you every single week of the year.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['process']} schema={[pageSchema({ ...P, type: 'WebPage', crumbs: [['How we work', P.path] as [string, string]] })]} />;
}
