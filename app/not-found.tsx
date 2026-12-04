import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#000', color: '#fff', fontFamily: 'var(--font-urbanist), Arial, sans-serif', textAlign: 'center', padding: 20 }}>
      <div>
        <h1 style={{ fontSize: 'clamp(40px,6vw,72px)', margin: 0, letterSpacing: '-.04em' }}>This page moved <span style={{ color: '#E4572E' }}>or never was.</span></h1>
        <p style={{ color: '#8E8E8E', fontSize: 18 }}>Your customers are still waiting though.</p>
        <Link href="/" style={{ color: '#E4572E', fontWeight: 700 }}>Back to the home page →</Link>
      </div>
    </main>
  );
}
