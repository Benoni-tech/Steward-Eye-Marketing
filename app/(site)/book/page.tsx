import SectionPage from '@/components/SectionPage';
import { meta, pageSchema } from '@/lib/seo';

const P = { path: '/book', title: 'Book a free 15-minute call', description: 'Pick a time for a free 15-minute call by phone. We find the one leak costing you sales. Ghana time, no sales pitch.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['book']} schema={[pageSchema({ ...P, type: 'ContactPage', crumbs: [['Book a call', P.path] as [string, string]] })]} />;
}
