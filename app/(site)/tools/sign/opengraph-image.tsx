import { ogSize, ogType, toolOg } from '@/lib/og';

export const alt = 'Free e-signature tool: draw, type or upload your signature';
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return toolOg({ lead: 'Sign anything', accent: 'online', tail: 'for free', chips: ['Draw, type, upload', 'Transparent PNG', 'Signed PDF'] });
}
