import Script from 'next/script';
import { headers } from 'next/headers';
import { shellTop, shellBottom } from '@/content/shell';
import { asset } from '@/lib/assets';

/** Header, menus and footer from the home page design, around pages built in React (the blog). */
export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: shellTop }} />
      <main id="top" className="blog">{children}</main>
      <div dangerouslySetInnerHTML={{ __html: shellBottom }} />
      <Script src={asset('/js/se.js')} strategy="afterInteractive" nonce={nonce} />
      <Script src={asset('/js/shell.js')} strategy="afterInteractive" nonce={nonce} />
    </>
  );
}
