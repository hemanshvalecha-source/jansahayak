import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import ResourceCard from '../components/ResourceCard';
import { CatIcon, Counter, fmtDate, Ring } from '../components/ui';
import { Donut } from '../components/Charts';
import { CATS, catById } from '../lib/kb';
import { resById } from '../lib/resources';
import { actions, useStore } from '../lib/store';
import { useL } from '../lib/i18n';

export default function Dashboard() {
  const L = useL(); const s = useStore((x) => x); const lang = s.settings.lang; const nav = useNavigate(); const [q, setQ] = useState('');
  const reps = s.reports; const active = reps.filter((r) => r.status !== 'completed'); const done = reps.filter((r) => r.status === 'completed').length;
  const stepsDone = reps.reduce((a, r) => a + r.steps.filter((x) => x.done).length, 0); const stepPct = reps.length ? (stepsDone / (reps.length * 3)) * 100 : 0;
  const hour = new Date().getHours(); const greet = hour < 12 ? L('Good morning', 'सुप्रभात') : hour < 17 ? L('Good afternoon', 'नमस्कार') : L('Good evening', 'शुभ संध्या');
  const byCat = CATS.map((c) => ({ label: L(c.en, c.hi), value: reps.filter((r) => r.cat === c.id).length, color: c.color })).filter((d) => d.value);
  return <div className="page route">
    {s.user?.provider === 'guest' && <div className="notice info small row between" style={{ marginBottom: 16 }}><span><b>{L('Guest demo.', 'अतिथि डेमो।')}</b> {L('The reports marked "Demo" are fictional examples. Anything you add stays only in this browser.', '"डेमो" वाली रिपोर्ट काल्पनिक उदाहरण हैं। आपका जोड़ा डेटा केवल इसी ब्राउज़र में रहता है।')}</span><button className="btn ghost sm" onClick={() => actions.setSettings({ guideDone: false })}><Icon n="help" s={15} />{L('Replay guide', 'गाइड फिर देखें')}</button></div>}
    <div className="hello">
      <div className="ask-box">
        <span className="eyebrow" style={{ color: 'var(--cyan)' }}>{greet}, {s.user?.name.split(' ')[0]}</span>
        <h2 style={{ color: '#fff', margin: '10px 0 14px', fontSize: 'clamp(1.6rem,3vw,2.3rem)' }}>{L('What problem can we solve today?', 'आज कौन सी समस्या हल करें?')}</h2>
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) nav(`/ask?text=${encodeURIComponent(q)}`); }}>
          <textarea className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Describe your problem in any words…', 'अपनी समस्या किसी भी शब्दों में लिखें…')} aria-label={L('Describe your problem', 'समस्या लिखें')} />
          <div className="row" style={{ marginTop: 12 }}>
            <Link className="btn white" to="/ask?mode=voice"><Icon n="mic" s={18} />{L('Speak', 'बोलें')}</Link>
            <Link className="btn glass" to="/ask?mode=scan"><Icon n="camera" s={18} />{L('Scan', 'स्कैन')}</Link>
            <button className="btn glass" disabled={!q.trim()}><Icon n="sparkle" s={18} />{L('Get my 3 steps', 'मेरे 3 कदम')}</button>
          </div>
        </form>
        <div className="row" style={{ marginTop: 16 }}>{CATS.slice(0, 6).map((c) => <Link key={c.id} className="chip" style={{ background: 'rgb(255 255 255 / .06)', color: '#fff', borderColor: 'rgb(255 255 255 / .15)', textDecoration: 'none' }} to={`/ask?text=${encodeURIComponent(L(c.en, c.hi) + ': ')}`}><i className="dot" style={{ background: c.color }} />{L(c.en, c.hi)}</Link>)}</div>
      </div>
      <div className="grid g2">
        <div className="card stat"><div className="v"><Counter to={reps.length} /></div><div className="l">{L('Reports', 'रिपोर्ट')}</div></div>
        <div className="card stat"><div className="v"><Counter to={active.length} /></div><div className="l">{L('Active action plans', 'सक्रिय योजनाएँ')}</div></div>
        <div className="card stat"><div className="v"><Counter to={done} /></div><div className="l">{L('Plans completed', 'पूरी योजनाएँ')}</div></div>
        <div className="card row" style={{ gap: 14 }}><Ring pct={stepPct} size={64} /><div className="l small muted">{L('Of all steps done', 'सभी कदमों में से पूरे')}</div></div>
      </div>
    </div>
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', marginTop: 20, alignItems: 'start' }}>
      <div className="card">
        <div className="row between"><h3 style={{ margin: 0 }}>{L('Active action plans', 'सक्रिय योजनाएँ')}</h3><Link to="/reports" className="small">{L('All reports', 'सभी रिपोर्ट')} →</Link></div>
        {active.slice(0, 5).map((r) => { const d = r.steps.filter((x) => x.done).length; const next = r.steps.find((x) => !x.done); return <Link key={r.id} to={`/plan/${r.id}`} className="rep-row"><CatIcon id={r.cat} /><div style={{ minWidth: 0 }}><b>{r.title}</b>{r.demo && <span className="badge demo" style={{ marginLeft: 6 }}>{L('Demo', 'डेमो')}</span>}<div className="tiny muted">{L('Next', 'अगला')}: {next?.title} · {fmtDate(r.createdAt, lang)}</div></div><Ring pct={(d / 3) * 100} size={42} stroke={5} /></Link>; })}
        {!active.length && <p className="muted small" style={{ padding: 14 }}>{L('No active plans. Report a problem to get started.', 'कोई सक्रिय योजना नहीं। शुरू करने के लिए समस्या बताएँ।')}</p>}
      </div>
      <div className="stack">
        <div className="card"><h3>{L('Your reports by category', 'श्रेणी अनुसार रिपोर्ट')}</h3>
          {byCat.length ? <><Donut data={byCat} size={190} center={<div><b style={{ fontSize: '1.6rem', fontFamily: 'var(--f-head)' }}>{reps.length}</b><div className="tiny muted">{L('reports', 'रिपोर्ट')}</div></div>} />
            <div className="legend" style={{ marginTop: 12, justifyContent: 'center' }}>{byCat.map((d) => <span key={d.label}><i className="dot" style={{ background: d.color }} />{d.label} <b>{d.value}</b></span>)}</div></> : <p className="small muted">{L('Charts appear after your first report.', 'पहली रिपोर्ट के बाद चार्ट दिखेंगे।')}</p>}
          <Link to="/analytics" className="small">{L('Full analytics', 'पूरा विश्लेषण')} →</Link></div>
        <div className="card"><h3>{L('Saved resources', 'सहेजे संसाधन')}</h3>
          {s.saved.length ? <div className="stack">{s.saved.map(resById).filter(Boolean).slice(0, 3).map((r) => <ResourceCard key={r!.id} r={r!} compact />)}</div> : <p className="small muted">{L('Tap "Save" on any verified resource to keep it here.', 'किसी भी सत्यापित संसाधन पर "सहेजें" दबाएँ।')} <Link to="/resources">{L('Browse resources', 'संसाधन देखें')}</Link></p>}</div>
        <div className="card"><h3>{L('Recent reports', 'हाल की रिपोर्ट')}</h3>{reps.slice(0, 3).map((r) => <Link key={r.id} to={`/plan/${r.id}`} className="rep-row" style={{ padding: 8 }}><span className="dot" style={{ background: catById(r.cat).color }} /><span className="small">{r.title}</span><span className="tiny muted">{fmtDate(r.createdAt, lang)}</span></Link>)}</div>
      </div>
    </div>
    <style>{`@media (max-width: 960px){ .page > .grid{ grid-template-columns: 1fr !important } }`}</style>
  </div>;
}
