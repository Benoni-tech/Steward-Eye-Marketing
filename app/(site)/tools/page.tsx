import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import { Dial } from '@/components/tools/ToolPage';
import { faqSchema, meta, pageSchema, toolListSchema } from '@/lib/seo';
import { LIVE_TOOLS, TOOLS } from '@/lib/tools';
import '@/styles/home.css';
import '@/styles/tool-page.css';

const P = {
  path: '/tools',
  title: 'Free Online Tools For Businesses in Ghana',
  description: 'Free invoice generator, receipt generator and e-signature tool for businesses in Ghana, with more on the way. Cedis, MoMo and WhatsApp built in. No sign up.',
};
export const metadata = meta(P);

const FAQ: [string, string][] = [
  ['Are the tools really free?', 'Yes. Every tool here is free with no sign up, no trial and no limit. We build them to help Ghana businesses look professional, and some of the people who use them later hire us for marketing.'],
  ['Do I need to create an account?', 'No. Open a tool and start. Your business details are remembered in your own browser, so the next time is quicker.'],
  ['Where does my information go?', 'Nowhere. Everything you type, upload or sign stays in the browser on your device. Nothing is sent to us.'],
  ['Do they work on my phone?', 'Yes. Every tool is made for phones first, and sending to WhatsApp works straight from your phone.'],
  ['When are the other tools coming?', 'We are launching them one at a time. The WhatsApp QR code, content ideas and branding kit are next.'],
];

const Icon = ({ d }: { d: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
);
const Arrow = () => <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3l16 7-7 2.5L10.5 20z" fill="currentColor" /></svg>;

export default function Page() {
  const live = TOOLS.filter((t) => LIVE_TOOLS.includes(t.slug));
  const soon = TOOLS.filter((t) => !LIVE_TOOLS.includes(t.slug));
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ ...P, type: 'CollectionPage', crumbs: [['Free tools', P.path]] })} />
      <JsonLd data={toolListSchema(live.map((t) => ({ name: t.name, path: `/tools/${t.slug}` })))} />
      <JsonLd data={faqSchema(FAQ)} />
      <div className="rg">
        <section className="rg-hero">
          <div className="in">
            <h1 className="big hl">Free tools for <b>businesses in Ghana</b></h1>
            <p className="rg-lede">Invoices, receipts and signatures in a minute, with cedis, MoMo and WhatsApp built in. No sign up, and nothing leaves your phone.</p>
            <div className="rg-hacts">
              <a className="cta-w anim" href="#tools"><span>See the tools</span><Dial /></a>
              <Link className="btn gh" href="/book-a-call">Talk to us</Link>
            </div>
            {['Free', 'No sign up', 'Works on phones', 'Private'].map((c, i) => <span key={c} className={`rg-chip c${i + 1}`}><Arrow />{c}</span>)}
          </div>
          <div className="in rg-for">
            <p>Live now</p>
            <ul>{live.map((t) => <li key={t.slug}>{t.name}</li>)}</ul>
          </div>
        </section>

        <section className="rg-tools" id="tools">
          <div className="in">
            <div className="rg-head">
              <h2 className="big">Pick a tool</h2>
              <p>Each one does a single job well. Open it, fill it in, and send the result on WhatsApp or save it as a PDF.</p>
            </div>
            <div className="rg-tgrid">
              {live.map((t) => (
                <Link key={t.slug} href={`/tools/${t.slug}`} className="rg-tcard live">
                  <span className="ic"><Icon d={t.icon} /></span>
                  <em>Free · Live</em>
                  <h3>{t.name}</h3>
                  <p>{t.desc}</p>
                  <span className="cta-w sm" aria-hidden="true"><span>Open</span><Dial sm /></span>
                </Link>
              ))}
              {soon.map((t) => (
                <Link key={t.slug} href={`/tools/${t.slug}`} className="rg-tcard soon">
                  <span className="ic"><Icon d={t.icon} /></span>
                  <em>Coming soon</em>
                  <h3>{t.name}</h3>
                  <p>{t.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="rg-why rg-flat">
          <div className="in">
            <div className="rg-bento three">
              <article className="rg-card tile or"><b className="num">GH₵ 0</b><h3>Free, always</h3><p>No account, no trial, no limit.</p></article>
              <article className="rg-card tile"><b className="num">0 kb</b><h3>Nothing uploaded</h3><p>What you type stays in your browser.</p></article>
              <article className="rg-card tile"><b className="num">GH</b><h3>Made for Ghana</h3><p>Cedis, MoMo and WhatsApp, the way you already work.</p></article>
            </div>
          </div>
        </section>

        <section className="rg-faq">
          <div className="in">
            <div className="rg-faqbox">
              <h2 className="big rg-center">Questions people ask</h2>
              <p className="rg-center rg-sub">About the free tools from Steward Eye.</p>
              <div className="rg-qs">
                {FAQ.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}
              </div>
            </div>
          </div>
        </section>

        <section className="rg-end">
          <div className="in">
            <h2 className="big">Want more customers, <b>not just paperwork?</b></h2>
            <a className="cta-w anim" href="/book-a-call"><span>Book a free call</span><Dial /></a>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
