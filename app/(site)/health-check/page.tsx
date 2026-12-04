import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { healthHtml } from '@/content/health';
import { meta, pageSchema } from '@/lib/seo';
import '@/styles/health.css';

const P = {
  path: '/health-check',
  title: 'Free business health check',
  description: 'How healthy is your business online? Answer a few quick questions in 3 levels, see where you are losing customers and get a plan. Free.',
};
export const metadata = meta(P);

/** The full health check: welcome, Level 1, report, Level 2, report, your plan, then "Send my plan". */
export default function Page() {
  return (
    <>
      <JsonLd data={pageSchema({ ...P, crumbs: [['Free health check', P.path]] })} />
      <StaticPage html={healthHtml} scripts={['/js/health.js']} />
    </>
  );
}
