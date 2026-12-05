import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import JsonLd from '@/components/JsonLd';
import { faqSchema, pageSchema, toolSchema } from '@/lib/seo';
import { TOOLS } from '@/lib/tools';

/* One layout for every free tool page: hero, who it's for, why, how it works, the tool itself,
   what it costs, questions, closing call to action. Each tool fills in its own words and pictures. */

export const Dial = ({ sm }: { sm?: boolean }) => (
  <i aria-hidden="true">
    <svg width={sm ? 15 : 20} height={sm ? 15 : 20} viewBox="0 0 24 24"><path d="M21 3 3 10.5l7.6 2.9L13.5 21z" fill="#fff" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" transform="scale(-1,1) translate(-24,0)" /></svg>
  </i>
);
const Arrow = () => <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3l16 7-7 2.5L10.5 20z" fill="currentColor" /></svg>;
const Check = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

type Step = { title: string; text: string; art: React.ReactNode };
export type ToolPageProps = {
  slug: string;
  seo: { path: string; title: string; description: string };
  hero: { title: React.ReactNode; lede: string; cta: string; chips: [string, string, string, string] };
  forList: { label: string; items: string[] };
  why: { title: string; lede: string; cards: React.ReactNode };
  steps: [Step, Step, Step];
  make: { title: string; lede: string; tool: React.ReactNode };
  plan: { title: string; sub: string; points: [string, string, string] };
  faq: [string, string][];
  faqSub: string;
  end: React.ReactNode;
  className?: string;
};

export default function ToolPage(p: ToolPageProps) {
  const tool = TOOLS.find((t) => t.slug === p.slug)!;
  const others = TOOLS.filter((t) => t.slug !== p.slug).slice(0, 3).map((t) => t.name);
  return (
    <SiteShell>
      <JsonLd data={pageSchema({ ...p.seo, crumbs: [['Free tools', '/tools'], [tool.name, p.seo.path]] })} />
      <JsonLd data={toolSchema({ path: p.seo.path, name: tool.name, description: p.seo.description, features: [...new Set([...p.hero.chips, ...p.plan.points])] })} />
      <JsonLd data={faqSchema(p.faq)} />
      <div className={'rg' + (p.className ? ' ' + p.className : '')}>
        <section className="rg-hero">
          <div className="in">
            <h1 className="big hl">{p.hero.title}</h1>
            <p className="rg-lede">{p.hero.lede}</p>
            <div className="rg-hacts">
              <a className="cta-w anim" href="#make"><span>{p.hero.cta}</span><Dial /></a>
              <a className="btn gh" href="#how">See how it works</a>
            </div>
            {p.hero.chips.map((c, i) => <span key={c} className={`rg-chip c${i + 1}`}><Arrow />{c}</span>)}
          </div>
          <div className="in rg-for">
            <p>{p.forList.label}</p>
            <ul>{p.forList.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>

        <section className="rg-why">
          <div className="in">
            <div className="rg-head"><h2 className="big">{p.why.title}</h2><p>{p.why.lede}</p></div>
            <div className="rg-bento">{p.why.cards}</div>
          </div>
        </section>

        <section className="rg-how" id="how">
          <div className="in">
            <h2 className="big rg-center">How it works</h2>
            <div className="rg-steps">
              {p.steps.map((s, i) => {
                const txt = <div className="txt" key="t"><em>Step {i + 1}</em><h3>{s.title}</h3><p>{s.text}</p></div>;
                const art = <div className="art" aria-hidden="true" key="a">{s.art}</div>;
                return <article key={s.title} className={'rg-step' + (i === 1 ? ' flip' : '')}>{i === 1 ? [txt, art] : [art, txt]}</article>;
              })}
            </div>
          </div>
        </section>

        <section className="rg-make" id="make">
          <div className="in">
            <div className="rg-head"><h2 className="big">{p.make.title}</h2><p>{p.make.lede}</p></div>
            <div className="rg-win">
              <div className="rg-winbar" aria-hidden="true"><i /><i /><i /><span>stewardeye.com{p.seo.path}</span></div>
              {p.make.tool}
            </div>
          </div>
        </section>

        <section className="rg-price">
          <div className="in">
            <h2 className="big rg-center">What it costs</h2>
            <div className="rg-plans">
              <article className="rg-plan">
                <h3>{p.plan.title}</h3><p>{p.plan.sub}</p>
                <b className="amt">GH₵ 0</b>
                <ul>{p.plan.points.map((t) => <li key={t}><Check />{t}</li>)}</ul>
                <a className="cta-w sm" href="#make"><span>{p.hero.cta}</span><Dial sm /></a>
              </article>
              <article className="rg-plan on">
                <h3>More free tools</h3><p>Some live, more on the way</p>
                <b className="amt">GH₵ 0</b>
                <ul>{others.map((t) => <li key={t}><Check />{t}</li>)}</ul>
                <Link className="cta-w sm" href="/tools"><span>See the tools</span><Dial sm /></Link>
              </article>
              <article className="rg-plan">
                <h3>Done for you</h3><p>When you want more customers</p>
                <b className="amt sm">Steward Eye</b>
                <ul><li><Check />Social media and ads</li><li><Check />Websites and SEO</li><li><Check />Branding</li></ul>
                <a className="cta-w sm" href="/book-a-call"><span>Book a free call</span><Dial sm /></a>
              </article>
            </div>
          </div>
        </section>

        <section className="rg-faq">
          <div className="in">
            <div className="rg-faqbox">
              <h2 className="big rg-center">Questions people ask</h2>
              <p className="rg-center rg-sub">{p.faqSub}</p>
              <div className="rg-qs">
                {p.faq.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}
              </div>
              <p className="rg-center rg-more">More questions? <a href="/book-a-call">Talk to us</a></p>
            </div>
          </div>
        </section>

        <section className="rg-end">
          <div className="in">
            <h2 className="big">{p.end}</h2>
            <a className="cta-w anim" href="#make"><span>{p.hero.cta}</span><Dial /></a>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
