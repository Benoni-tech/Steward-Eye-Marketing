import SiteShell from '@/components/SiteShell';
import { LIVE_TOOLS, TOOLS } from '@/lib/tools';
import '@/styles/home.css';

const DIAL = (
  <i aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24"><path d="M21 3 3 10.5l7.6 2.9L13.5 21z" fill="#fff" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" transform="scale(-1,1) translate(-24,0)" /></svg>
  </i>
);
const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
);

/** "Coming soon" for the free tools: a sheet being built line by line, then stamped. */
export default function ComingSoon({ slug }: { slug?: string }) {
  const tool = TOOLS.find((t) => t.slug === slug);
  return (
    <SiteShell>
      <section className="soon-hero">
        <div className="in soon-grid">
          <div className="soon-l">
            <h1 className="big hl">
              {tool ? <>{tool.name} is</> : <>Free tools are</>} <b>almost here.</b>
              <span className="sub">{tool ? tool.desc : 'Invoices, receipts, QR codes and more. Free, no sign up.'}</span>
            </h1>
            <div className="acts">
              <a className="cta-w anim" href="/book-a-call"><span>Book a free call</span>{DIAL}</a>
            </div>
          </div>
          <div className="soon-art" aria-hidden="true">
            <div className="sheet">
              <div className="sh-top"><span className="sh-logo" /><span className="sh-ttl"><Icon d={(tool || TOOLS[0]).icon} /></span></div>
              {[86, 64, 72, 48, 80, 58].map((w, i) => (
                <span key={i} className="sh-line" style={{ '--w': `${w}%`, '--i': i } as React.CSSProperties} />
              ))}
              <div className="sh-tot"><span /><b /></div>
              <div className="stamp"><svg viewBox="0 0 120 120"><defs><path id="stc" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs><circle cx="60" cy="60" r="55" /><circle cx="60" cy="60" r="34" /><text><textPath href="#stc" startOffset="0">COMING SOON · COMING SOON ·</textPath></text></svg></div>
            </div>
            <div className="soon-bar"><i /></div>
          </div>
        </div>
      </section>
      <section className="soon-list">
        <div className="in">
          <div className="soon-tools">
            {TOOLS.map((t) => (
              <a key={t.slug} href={`/tools/${t.slug}`} className={t.slug === slug ? 'on' : ''} aria-current={t.slug === slug ? 'page' : undefined}>
                <Icon d={t.icon} />
                <b>{t.short}</b>
                <small className={LIVE_TOOLS.includes(t.slug) ? 'live' : undefined}>{LIVE_TOOLS.includes(t.slug) ? 'Free · Try it now' : 'Coming soon'}</small>
              </a>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
