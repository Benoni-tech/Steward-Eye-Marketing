import { ogSize, ogType, toolOg } from '@/lib/og';

export const alt = 'Free invoice generator for businesses in Ghana';
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return toolOg({ lead: 'Free', accent: 'invoice', tail: 'generator', chips: ['MoMo details', 'Discounts and taxes', 'WhatsApp and PDF'] });
}
