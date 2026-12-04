import { Caveat, Dancing_Script, Homemade_Apple } from 'next/font/google';

// Signature styles for "Sign online". Self-hosted at build time, so visitors' browsers never call Google.
export const caveat = Caveat({ subsets: ['latin'], weight: '600', variable: '--font-caveat', display: 'swap' });
export const dancing = Dancing_Script({ subsets: ['latin'], weight: '600', variable: '--font-dancing', display: 'swap' });
export const homemade = Homemade_Apple({ subsets: ['latin'], weight: '400', variable: '--font-homemade', display: 'swap' });
export const toolFonts = [caveat.variable, dancing.variable, homemade.variable].join(' ');
