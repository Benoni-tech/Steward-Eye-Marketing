import { ogSize, ogType, toolOg } from '@/lib/og';

export const alt = 'Free online tools for businesses in Ghana from Steward Eye';
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return toolOg({ lead: 'Free tools for', accent: 'Ghana', tail: 'businesses', chips: ['Invoices', 'Receipts', 'E-signatures', 'No sign up'] });
}
