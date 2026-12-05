import { ogSize, ogType, toolOg } from '@/lib/og';

export const alt = 'Free receipt generator for businesses in Ghana';
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return toolOg({ lead: 'Free', accent: 'receipt', tail: 'generator', chips: ['MoMo, cash, bank', 'Amount in words', 'WhatsApp and PDF'] });
}
