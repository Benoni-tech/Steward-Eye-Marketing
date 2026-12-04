import SectionPage from '@/components/SectionPage';
import { meta, pageSchema } from '@/lib/seo';

const P = { path: '/book-a-call', title: 'Book a Free 15-Minute Marketing Call', description: 'Book a free 15-minute marketing call by phone. We find the one leak costing you sales and show you how to fix it. Ghana time, and no sales pitch.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['book']} schema={[pageSchema({ ...P, type: 'ContactPage', crumbs: [['Book a call', P.path] as [string, string]] })]} />;
}
