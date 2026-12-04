import type { Metadata } from 'next';
import ToolsPage from './ToolsPage';

export const metadata: Metadata = {
  title: 'Free tools for Ghana businesses',
  description: 'Free content ideas, WhatsApp QR codes, invoices, receipts, online signatures and a branding kit. No sign up.',
};

export default function Page() {
  return <ToolsPage view="tools" />;
}
