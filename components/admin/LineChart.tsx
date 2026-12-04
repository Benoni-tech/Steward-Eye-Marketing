'use client';
import { useState } from 'react';

type Point = { label: string; value: number; prev?: number };

/** Pageviews line with the previous period dashed behind it. Hover or tap for numbers. */
export default function LineChart({ points, unit = 'pageviews' }: { points: Point[]; unit?: string }) {
  const [hi, setHi] = useState<number | null>(null);
  const W = 1000, H = 240, pt = 12, pb = 28;
  const n = points.length;
  const max = Math.max(1, ...points.map((p) => Math.max(p.value, p.prev || 0))) * 1.12;
  const x = (i: number) => (n <= 1 ? W / 2 : 10 + (i * (W - 20)) / (n - 1));
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / max);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const cur = points.map((p) => p.value), prev = points.map((p) => p.prev || 0);
  const every = Math.max(1, Math.ceil(n / 10));
  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHi(Math.max(0, Math.min(n - 1, Math.round(((px - 10) / (W - 20)) * Math.max(1, n - 1)))));
  };
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${unit} over time`}>
        <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E4572E" stopOpacity=".34" /><stop offset="1" stopColor="#E4572E" stopOpacity="0" /></linearGradient></defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={pt + (H - pt - pb) * f} y2={pt + (H - pt - pb) * f} stroke="#1E1E1E" />)}
        {n > 0 && <path d={`${path(cur)}L${x(n - 1)} ${H - pb}L${x(0)} ${H - pb}Z`} fill="url(#ga)" />}
        {n > 0 && <path d={path(prev)} fill="none" stroke="#6A6A6A" strokeWidth="2" strokeDasharray="5 5" />}
        {n > 0 && <path d={path(cur)} fill="none" stroke="#E4572E" strokeWidth="2.6" strokeLinejoin="round" />}
        {points.map((p, i) => (i % every === 0 || i === n - 1 ? <text key={i} x={Math.min(W - 30, Math.max(30, x(i)))} y={H - 8} textAnchor="middle" fill="#6E6E6E" fontSize="12">{p.label.length === 10 ? p.label.slice(5) : p.label}</text> : null))}
        {hi !== null && n > 0 && (
          <g>
            <line x1={x(hi)} x2={x(hi)} y1={pt} y2={H - pb} stroke="#fff" strokeOpacity=".35" strokeDasharray="3 3" />
            <circle cx={x(hi)} cy={y(cur[hi])} r="5" fill="#0B0B0B" stroke="#E4572E" strokeWidth="2.5" />
            <g transform={`translate(${Math.min(W - 170, Math.max(10, x(hi) - 80))},${Math.max(4, y(cur[hi]) - 62)})`}>
              <rect width="160" height="50" rx="9" fill="#fff" />
              <text x="12" y="20" fontSize="12" fill="#555">{points[hi].label}</text>
              <text x="12" y="40" fontSize="15" fontWeight="700" fill="#111">{Math.round(cur[hi]).toLocaleString('en-GB')} {unit}</text>
            </g>
          </g>
        )}
        <rect x="0" y="0" width={W} height={H} fill="transparent" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHi(null)} />
      </svg>
      <div className="legend"><span><i style={{ background: '#E4572E' }} />This period</span><span><i style={{ background: '#6A6A6A' }} />Period before</span></div>
    </div>
  );
}
