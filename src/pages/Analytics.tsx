import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bars, Donut, LineChart } from '../components/Charts';
import { Counter, Photo, Reveal, Ring } from '../components/ui';
import { CATS, catById } from '../lib/kb';
import { demoReports } from '../lib/demo';
import { useStore, type Report } from '../lib/store';
import { useL } from '../lib/i18n';
import type { CatId } from '../lib/resources';

export function AnalyticsView({ reports, demo }: { reports: Report[]; demo: boolean }) {
  const L = useL(); const [days, setDays] = useState(30); const [off, setOff] = useState<CatId[]>([]); const [table, setTable] = useState(false);
  const rs = useMemo(() => reports.filter((r) => (days === 0 || Date.now() - +new Date(r.createdAt) < days * 86400000) && !off.includes(r.cat)), [reports, days, off]);
  const span = days || Math.max(7, Math.ceil((Date.now() - Math.min(...reports.map((r) => +new Date(r.createdAt)), Date.now())) / 86400000) + 1);
  const bucket = span > 14 ? 7 : 1; const nB = Math.ceil(span / bucket);
  const series = Array.from({ length: nB }, (_, i) => { const end = Date.now() - (nB - 1 - i) * bucket * 86400000; const start = end - bucket * 86400000; const d = new Date(end); return { x: (bucket > 1 ? L('wk to ', 'सप्ताह ') : '') + d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), y: rs.filter((r) => { const t = +new Date(r.createdAt); return t > start && t <= end; }).length }; });
  const byCat = CATS.map((c) => ({ id: c.id, label: L(c.en, c.hi), value: rs.filter((r) => r.cat === c.id).length, color: c.color }));
  const completed = rs.filter((r) => r.status === 'completed').length; const steps = rs.reduce((a, r) => a + r.steps.filter((s) => s.done).length, 0); const stepPct = rs.length ? (steps / (rs.length * 3)) * 100 : 0;
  const inputs = [['text', L('Typed', 'लिखित')], ['voice', L('Voice', 'आवाज़')], ['image', L('Photo', 'फ़ोटो')]].map(([k, l]) => ({ label: l, value: rs.filter((r) => r.input === k).length, color: '#4F46E5' }));
  const common = Object.entries(rs.reduce((m: Record<string, number>, r) => ((m[r.title] = (m[r.title] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value, color: catById(rs.find((r) => r.title === label)!.cat).color }));
  return <div className="stack">
    <div className="filters" style={{ marginBottom: 0 }}>
      {[[7, L('7 days', '7 दिन')], [30, L('30 days', '30 दिन')], [90, L('90 days', '90 दिन')], [0, L('All time', 'सभी')]].map(([d, l]) => <button key={d} className={`chip ${days === d ? 'on' : ''}`} onClick={() => setDays(d as number)}>{l}</button>)}
      <span className="grow" /><button className="btn ghost sm" onClick={() => setTable(!table)} aria-pressed={table}>{table ? L('Show charts', 'चार्ट दिखाएँ') : L('Table view (accessible)', 'तालिका दृश्य')}</button>
      {demo && <span className="badge demo">{L('Demonstration data – fictional', 'डेमो डेटा – काल्पनिक')}</span>}
    </div>
    <div className="legend" aria-label={L('Toggle categories', 'श्रेणियाँ चालू/बंद')}>{CATS.map((c) => <button key={c.id} className={off.includes(c.id) ? 'off' : ''} aria-pressed={!off.includes(c.id)} onClick={() => setOff(off.includes(c.id) ? off.filter((x) => x !== c.id) : [...off, c.id])}><i className="dot" style={{ background: c.color }} />{L(c.en, c.hi)}</button>)}</div>
    <div className="grid g4">
      <div className="card stat"><div className="v"><Counter to={rs.length} /></div><div className="l">{L('Total reports', 'कुल रिपोर्ट')}</div></div>
      <div className="card stat"><div className="v"><Counter to={completed} /></div><div className="l">{L('Completed action plans', 'पूरी कार्य योजनाएँ')}</div></div>
      <div className="card stat"><div className="v"><Counter to={steps} /></div><div className="l">{L('Steps completed', 'पूरे कदम')}</div></div>
      <div className="card row" style={{ gap: 12 }}><Ring pct={stepPct} size={62} /><span className="small muted">{L('Action completion', 'कदम पूरे होने की दर')}</span></div>
    </div>
    {table ? <div className="card" style={{ overflowX: 'auto' }}><table className="tbl"><caption className="sr">{L('Reports by category', 'श्रेणी अनुसार रिपोर्ट')}</caption><thead><tr><th>{L('Category', 'श्रेणी')}</th><th>{L('Reports', 'रिपोर्ट')}</th><th>{L('Completed', 'पूरी')}</th><th>{L('Voice', 'आवाज़')}</th><th>{L('Photo', 'फ़ोटो')}</th></tr></thead>
      <tbody>{byCat.map((c) => <tr key={c.id}><td><i className="dot" style={{ background: c.color }} /> {c.label}</td><td>{c.value}</td><td>{rs.filter((r) => r.cat === c.id && r.status === 'completed').length}</td><td>{rs.filter((r) => r.cat === c.id && r.input === 'voice').length}</td><td>{rs.filter((r) => r.cat === c.id && r.input === 'image').length}</td></tr>)}</tbody></table></div>
      : <>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)' }}>
          <div className="card"><h3>{L('Reports over time', 'समय के साथ रिपोर्ट')} <span className="tiny muted">{bucket > 1 ? L('(per week)', '(प्रति सप्ताह)') : L('(per day)', '(प्रति दिन)')}</span></h3><LineChart points={series} label={L('Reports over time', 'समय के साथ रिपोर्ट')} /></div>
          <div className="card"><h3>{L('Category distribution', 'श्रेणी वितरण')}</h3><Donut data={byCat} size={200} center={<div><b style={{ fontSize: '1.7rem', fontFamily: 'var(--f-head)' }}>{rs.length}</b><div className="tiny muted">{L('reports', 'रिपोर्ट')}</div></div>} />
            <div className="legend" style={{ marginTop: 12, justifyContent: 'center' }}>{byCat.filter((d) => d.value).map((d) => <span key={d.id}><i className="dot" style={{ background: d.color }} />{d.label} <b>{d.value}</b></span>)}</div></div>
        </div>
        <div className="grid g2">
          <div className="card"><h3>{L('Most common issues', 'सबसे आम समस्याएँ')}</h3><Bars data={common} label={L('Most common issues', 'आम समस्याएँ')} /></div>
          <div className="card"><h3>{L('How problems were reported', 'समस्या कैसे बताई गई')}</h3><Bars data={inputs} label={L('Input method usage', 'इनपुट तरीका')} />
            <h3 style={{ marginTop: 22 }}>{L('Completion by category', 'श्रेणी अनुसार पूर्णता')}</h3>
            <div className="row" style={{ gap: 18 }}>{byCat.filter((c) => c.value).map((c) => { const rr = rs.filter((r) => r.cat === c.id); const p = (rr.reduce((a, r) => a + r.steps.filter((s) => s.done).length, 0) / (rr.length * 3)) * 100; return <div key={c.id} style={{ textAlign: 'center' }}><Ring pct={p} size={58} stroke={6} color={c.color} label={`${c.label} ${Math.round(p)}%`} /><div className="tiny muted" style={{ marginTop: 4 }}>{c.label}</div></div>; })}</div></div>
        </div>
      </>}
    <p className="tiny muted">{demo ? L('All figures are computed live from fictional demonstration reports. JanSahayak does not publish real-world impact statistics.', 'सभी आँकड़े काल्पनिक डेमो रिपोर्ट से गणना किए गए हैं। JanSahayak असली प्रभाव आँकड़े प्रकाशित नहीं करता।') : L('All figures are computed from your stored reports.', 'सभी आँकड़े आपकी सहेजी रिपोर्ट से गणना किए गए हैं।')}</p>
    <style>{`@media (max-width: 900px){ .stack > .grid[style]{ grid-template-columns: 1fr !important } }`}</style>
  </div>;
}

export default function Analytics() {
  const L = useL(); const reports = useStore((s) => s.reports);
  return <div className="page route"><div className="page-h"><div><span className="eyebrow">{L('Interactive dashboard', 'इंटरैक्टिव डैशबोर्ड')}</span><h1>{L('Analytics', 'विश्लेषण')}</h1></div></div><AnalyticsView reports={reports} demo={reports.length > 0 && reports.every((r) => r.demo)} /></div>;
}

export function Impact() {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const data = useMemo(() => demoReports('public', lang), [lang]);
  return <div className="route">
    <section className="section phead" style={{ paddingTop: 120, paddingBottom: 30 }}><div className="container grid g2" style={{ alignItems: 'center' }}>
      <Reveal><span className="eyebrow">{L('Community impact', 'सामुदायिक प्रभाव')}</span><h1 style={{ fontSize: 'clamp(2rem,4.5vw,3.4rem)' }}>{L('See problems as a ', 'समस्याओं को ')}<span className="serif">{L('community', 'समुदाय')}</span>{L(', not alone.', ' की नज़र से देखें।')}</h1>
        <p className="lead">{L('When many people report, patterns appear: which streets need repair, where students need support. This page shows how that view works using clearly labelled fictional data. We never show invented real-world numbers.', 'जब कई लोग बताते हैं, तो पैटर्न दिखते हैं। यह पेज काल्पनिक डेटा से दिखाता है कि यह कैसे काम करता है। हम कभी नकली असली आँकड़े नहीं दिखाते।')}</p>
        <div className="row"><Link className="btn" to="/login?guest=1&next=/impact-map">{L('Open the 3D ImpactMap', '3D इम्पैक्टमैप खोलें')}</Link><Link className="btn ghost" to="/login?guest=1">{L('Try the guest demo', 'अतिथि डेमो')}</Link></div></Reveal>
      <Reveal delay={.15}><Photo k="volunteers" alt="Community volunteers" caption={L('Neighbours working together', 'साथ काम करते पड़ोसी')} style={{ height: 360 }} /></Reveal>
    </div></section>
    <div className="container" style={{ paddingBottom: 90 }}><AnalyticsView reports={data} demo /></div>
  </div>;
}
