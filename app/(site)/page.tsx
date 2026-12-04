import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { homeHtml } from '@/content/home';
import { meta, pageSchema } from '@/lib/seo';
import { livePosts } from '@/lib/posts';
import { withLatestPosts } from '@/lib/home-posts';
import '@/styles/home.css';

export const dynamic = 'force-dynamic';

const P = {
  path: '/',
  title: 'Steward Eye · Your competitors are winning your customers. Let\'s fix that.',
  description: 'Websites, social media, ads and branding for Ghanaian businesses. Take the free 1-minute health check and see where competitors are beating you.',
};
export const metadata = meta({ ...P, absoluteTitle: true });

export default async function HomePage() {
  // If the database is down, the home page still loads, just without the latest posts
  const posts = await livePosts(3).catch(() => []);
  return (
    <>
      <JsonLd data={pageSchema({ ...P, title: 'Steward Eye' })} />
      <StaticPage html={withLatestPosts(homeHtml, posts)} scripts={['/js/home.js', '/js/chess.js']} />
    </>
  );
}
