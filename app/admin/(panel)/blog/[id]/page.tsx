import { notFound } from 'next/navigation';
import PostEditor from '@/components/admin/PostEditor';

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== 'new' && !/^[A-Za-z0-9]{1,40}$/.test(id)) notFound();
  return <PostEditor id={id} />;
}
