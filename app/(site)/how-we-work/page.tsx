import SectionPage from '@/components/SectionPage';
import { meta, pageSchema } from '@/lib/seo';

const P = { path: '/how-we-work', title: 'How we work', description: 'Listen, plan, do, watch. How Steward Eye gets your marketing running in two weeks and checks the numbers every week.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['process']} schema={[pageSchema({ ...P, type: 'WebPage', crumbs: [['How we work', P.path] as [string, string]] })]} />;
}
