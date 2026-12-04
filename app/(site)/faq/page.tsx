import SectionPage from '@/components/SectionPage';
import { meta, pageSchema, faqSchema } from '@/lib/seo';
import { homeFaqs } from '@/lib/home-sections';
const P = { path: '/faq', title: 'Digital Marketing Questions Answered', description: 'Straight answers to common digital marketing questions: how soon you see results, ad spend, content, contracts and where our numbers come from.' };
export const metadata = meta(P);

export default function Page() {
  return <SectionPage sections={['faq']} schema={[pageSchema({ ...P, type: 'WebPage', crumbs: [['FAQ', P.path] as [string, string]] }), faqSchema(homeFaqs())]} />;
}
