import { ImageResponse } from 'next/og';

/* Share cards (WhatsApp, Facebook, X) for the free tool pages: black, white and one orange word.
   Rendered at build time, so nothing is fetched when someone shares a link. */

export const ogSize = { width: 1200, height: 630 };
export const ogType = 'image/png';

export function toolOg({ lead, accent, tail, chips }: { lead: string; accent: string; tail?: string; chips: string[] }) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', background: '#000', color: '#fff', position: 'relative', fontFamily: 'sans-serif' }}>
        {/* solid rings, not a radial gradient: the image renderer draws soft radial glows as a hard-edged donut */}
        <div style={{ position: 'absolute', right: -220, bottom: -300, width: 720, height: 720, borderRadius: 720, background: '#E4572E', opacity: 0.16, display: 'flex' }} />
        <div style={{ position: 'absolute', right: -120, bottom: -200, width: 520, height: 520, borderRadius: 520, background: '#E4572E', opacity: 0.22, display: 'flex' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, background: '#E4572E', display: 'flex' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>
          <div style={{ width: 22, height: 22, borderRadius: 22, background: '#E4572E', display: 'flex' }} />
          Steward Eye
          <span style={{ color: '#8a8a8a', fontWeight: 600, marginLeft: 6 }}>· Free tools</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1.04, maxWidth: 980 }}>
          <span style={{ marginRight: 22 }}>{lead}</span>
          <span style={{ color: '#E4572E', marginRight: 22 }}>{accent}</span>
          {tail && <span>{tail}</span>}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {chips.map((c) => (
            <div key={c} style={{ display: 'flex', padding: '12px 22px', borderRadius: 999, border: '2px solid rgba(255,255,255,.18)', fontSize: 26, fontWeight: 600, color: '#d6d6d6' }}>{c}</div>
          ))}
        </div>
      </div>
    ),
    ogSize,
  );
}
