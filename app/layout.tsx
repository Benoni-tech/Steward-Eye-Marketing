import type { Metadata, Viewport } from 'next';
import { Urbanist } from 'next/font/google';

// Self-hosted at build time by next/font, so no request goes to Google from the visitor's browser.
const urbanist = Urbanist({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-urbanist', display: 'swap' });

const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://stewardeye.com';

// Every page is built per request so its scripts carry this request's CSP nonce (middleware.ts).
// A page built ahead of time has no nonce, the browser blocks all its scripts and nothing on it works
// (this is what broke the admin sign in and the 404 page).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Steward Eye | Web Design, Social Media, Branding Agency', template: '%s | Steward Eye' },
  description: 'A digital marketing agency in Ghana that helps businesses get found, get trusted and get paid.',
  openGraph: { type: 'website', siteName: 'Steward Eye', locale: 'en_GH' },
  twitter: { card: 'summary_large_image' },
  // Google Search Console → Add property → HTML tag: paste only the content="..." value into GOOGLE_SITE_VERIFICATION
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#000000' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH" className={urbanist.variable}>
      <body>{children}</body>
    </html>
  );
}
