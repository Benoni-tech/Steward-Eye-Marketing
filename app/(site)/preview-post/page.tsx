import SiteShell from '@/components/SiteShell';
import PostPreview from '@/components/admin/PostPreview';
import '@/styles/home.css';
import '@/styles/blog.css';

// Preview of the post open in the editor. It reads the post from this browser only and is never indexed.
export const metadata = { title: 'Preview', robots: { index: false, follow: false } };

export default function PreviewPage() {
  return (
    <SiteShell>
      <PostPreview />
    </SiteShell>
  );
}
