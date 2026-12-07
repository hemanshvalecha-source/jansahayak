// Hand-built SVG charts: thin marks, recessive grid, hover tooltips, direct labels, legends + table views.
import { useState, ReactNode } from 'react';

function Tip({ t }: { t: { x: number; y: number; html: ReactNode } | null }) { return t ? <div className="tip" style={{ left: t.x, top: t.y }}>{t.html}</div> : null; }

export function Donut({ data, size = 220, center }: { data: { label: string; value: number; color: string }[]; size?: number; center?: ReactNode }) {
  const total = data.reduce((a, b) => a + b.value, 0) || 1; const r = size / 2 - 16, sw = 26, C = 2 * Math.PI * r; let acc = 0; const [tip, setTip] = useState<any>(null); const [hi, setHi] = useState<number | null>(null);
  return <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
    <svg width={size} height={size} role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(', ')}>
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {data.filter((d) => d.value > 0).map((d, i) => { const len = (d.value / total) * C; const gap = data.length > 1 ? 3 : 0; const el = <circle key={d.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={d.color} strokeWidth={hi === i ? sw + 6 : sw} strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-acc} style={{ transition: 'stroke-width .2s, stroke-dasharray 1s var(--ease)', cursor: 'pointer' }}
          onMouseMove={(e) => { setHi(i); setTip({ x: e.clientX, y: e.clientY, html: <><b>{d.label}</b> · {d.value} ({Math.round((d.value / total) * 100)}%)</> }); }} onMouseLeave={() => { setHi(null); setTip(null); }} />; acc += len; return el; })}
      </g>
    </svg>
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', pointerEvents: 'none' }}>{center}</div>
    <Tip t={tip} />
  </div>;
}

export function LineChart({ points, color = '#4F46E5', h = 200, label }: { points: { x: string; y: number }[]; color?: string; h?: number; label: string }) {
  const W = 640, P = { l: 30, r: 12, t: 14, b: 26 }; const max = Math.max(1, ...points.map((p) => p.y)); const [hov, setHov] = useState<number | null>(null);
  const X = (i: number) => P.l + (i / Math.max(1, points.length - 1)) * (W - P.l - P.r); const Y = (v: number) => P.t + (1 - v / max) * (h - P.t - P.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(i)},${Y(p.y)}`).join(' ');
  const ticks = [0, Math.round(max / 2), max];
  return <svg className="chart" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={label} onMouseLeave={() => setHov(null)}>
    <g className="grid">{ticks.map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={Y(t)} y2={Y(t)} /><text x={P.l - 6} y={Y(t) + 4} textAnchor="end">{t}</text></g>)}</g>
    <path d={`${d} L${X(points.length - 1)},${h - P.b} L${X(0)},${h - P.b} Z`} fill={color} opacity=".08" />
    <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 0, animation: 'drawLine 1.4s var(--ease)' }} />
    {points.map((p, i) => (i % Math.ceil(points.length / 7) === 0 || i === points.length - 1) && <text key={i} x={X(i)} y={h - 6} textAnchor="middle">{p.x}</text>)}
    {hov !== null && <g><line x1={X(hov)} x2={X(hov)} y1={P.t} y2={h - P.b} stroke="var(--muted)" strokeDasharray="3 3" /><circle cx={X(hov)} cy={Y(points[hov].y)} r="5" fill={color} stroke="var(--card)" strokeWidth="2" />
      <g transform={`translate(${Math.min(W - 110, Math.max(P.l, X(hov) - 50))},${P.t})`}><rect width="100" height="36" rx="8" fill="var(--navy)" /><text x="10" y="15" style={{ fill: '#fff', fontWeight: 700 }}>{points[hov].y} {points[hov].y === 1 ? 'report' : 'reports'}</text><text x="10" y="29" style={{ fill: '#cbd5e1' }}>{points[hov].x}</text></g></g>}
    {points.map((_, i) => <rect key={i} className="hit" x={X(i) - (W / points.length) / 2} y={0} width={W / points.length} height={h} onMouseEnter={() => setHov(i)} />)}
    <style>{`@keyframes drawLine{from{stroke-dashoffset:1}}`}</style>
  </svg>;
}

export function Bars({ data, label, unit = '' }: { data: { label: string; value: number; color: string }[]; label: string; unit?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value)); const [tip, setTip] = useState<any>(null);
  return <div role="img" aria-label={label} className="stack" style={{ ['--gap' as any]: '8px' }}>
    {data.map((d) => <div key={d.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 140px) 1fr 44px', gap: 10, alignItems: 'center' }} onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, html: <><b>{d.label}</b> · {d.value}{unit}</> })} onMouseLeave={() => setTip(null)}>
      <span className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.label}</span>
      <div style={{ height: 14, background: 'var(--soft)', borderRadius: 4 }}><div style={{ height: '100%', width: `${(d.value / max) * 100}%`, background: d.color, borderRadius: '0 4px 4px 0', transition: 'width 1s var(--ease)', minWidth: d.value ? 4 : 0 }} /></div>
      <b className="small" style={{ textAlign: 'right' }}>{d.value}{unit}</b>
    </div>)}
    <Tip t={tip} />
  </div>;
}

export function Legend({ items }: { items: { label: string; color: string; value?: number }[] }) {
  return <div className="legend">{items.map((i) => <span key={i.label}><i className="dot" style={{ background: i.color }} />{i.label}{i.value !== undefined && <b> {i.value}</b>}</span>)}</div>;
}
