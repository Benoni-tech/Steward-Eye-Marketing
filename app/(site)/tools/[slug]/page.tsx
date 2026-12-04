import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ComingSoon from '@/components/ComingSoon';
import JsonLd from '@/components/JsonLd';
import { meta, pageSchema } from '@/lib/seo';
import { TOOLS } from '@/lib/tools';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => TOOLS.find((t) => t.slug === slug);

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = find((await params).slug);
  return t ? { ...meta({ path: `/tools/${t.slug}`, title: `${t.name} (coming soon)`, description: `${t.desc} Free, coming soon from Steward Eye.` }), robots: { index: false, follow: true } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const t = find(slug);
  if (!t) notFound();
  return (
    <>
      <JsonLd data={pageSchema({ path: `/tools/${t.slug}`, title: t.name, description: t.desc, crumbs: [['Free tools', '/tools'], [t.name, `/tools/${t.slug}`]] })} />
      <ComingSoon slug={t.slug} />
    </>
  );
}
