import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ToolsPage from '../ToolsPage';

const TOOLS: Record<string, { title: string; description: string }> = {
  'content-ideas': { title: 'Content ideas', description: '30 post ideas for your business, where to post them and a weekly plan. Free.' },
  'whatsapp-qr': { title: 'WhatsApp QR code', description: 'A QR code that opens a WhatsApp chat with your business, ready to print. Free.' },
  invoice: { title: 'Invoice generator', description: 'Make a clean invoice in cedis, share it on WhatsApp or save it as a PDF. Free.' },
  receipt: { title: 'Receipt generator', description: 'Make a receipt for cash, MoMo or bank payments and send it on WhatsApp. Free.' },
  sign: { title: 'Sign online', description: 'Draw, type or upload your signature and sign a document online. Free.' },
  'branding-kit': { title: 'Branding kit', description: 'Profile pictures and cover images sized for every platform from one logo. Free.' },
};

export function generateStaticParams() {
  return Object.keys(TOOLS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = TOOLS[(await params).slug];
  return t ? { title: t.title, description: t.description } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!TOOLS[slug]) notFound();
  return <ToolsPage view={slug} />;
}
