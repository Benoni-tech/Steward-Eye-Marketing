import Script from 'next/script';
import { headers } from 'next/headers';

/**
 * Renders a page designed as static markup (our own trusted content, never user input)
 * and loads its behaviour scripts with this request's CSP nonce.
 */
export default async function StaticPage({ html, scripts, route, className }: { html: string; scripts: string[]; route?: string; className?: string }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <>
      <div id="svc-root" className={className} data-route={route} dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/js/se.js" strategy="afterInteractive" nonce={nonce} />
      {scripts.map((s) => (
        <Script key={s} src={s} strategy="afterInteractive" nonce={nonce} />
      ))}
    </>
  );
}
