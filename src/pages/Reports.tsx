import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { CatBadge, CatIcon, fmtDate, Ring } from '../components/ui';
import { CATS, catById } from '../lib/kb';
import { resById } from '../lib/resources';
import { useStore } from '../lib/store';
import { useL } from '../lib/i18n';

export default function Reports() {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const reports = useStore((s) => s.reports);
  const [q, setQ] = useState(''); const [cat, setCat] = useState<string>('all'); const [sort, setSort] = useState<'new' | 'old'>('new'); const [view, setView] = useState<'grid' | 'list'>('grid');
  const list = useMemo(() => reports.filter((r) => (cat === 'all' || r.cat === cat) && (!q || (r.title + ' ' + r.description + ' ' + r.id).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (sort === 'new' ? 1 : -1) * (b.createdAt.localeCompare(a.createdAt))), [reports, q, cat, sort]);
  return <div className="page route">
    <div className="page-h"><div><span className="eyebrow">{L('Report dashboard', 'रिपोर्ट डैशबोर्ड')}</span><h1>{L('My reports', 'मेरी रिपोर्ट')}</h1></div><Link to="/ask" className="btn"><Icon n="plus" s={18} />{L('New problem', 'नई समस्या')}</Link></div>
    <div className="filters">
      <div style={{ position: 'relative', flex: '1 1 240px' }}><span style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }}><Icon n="search" s={18} /></span><input className="input" style={{ paddingLeft: 40 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Search title, text or ID', 'शीर्षक, विवरण या ID खोजें')} aria-label={L('Search reports', 'रिपोर्ट खोजें')} /></div>
      <select className="input" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)} aria-label={L('Filter by category', 'श्रेणी से छाँटें')}><option value="all">{L('All categories', 'सभी श्रेणियाँ')}</option>{CATS.map((c) => <option key={c.id} value={c.id}>{L(c.en, c.hi)}</option>)}</select>
      <select className="input" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value as any)} aria-label={L('Sort', 'क्रम')}><option value="new">{L('Newest first', 'नई पहले')}</option><option value="old">{L('Oldest first', 'पुरानी पहले')}</option></select>
      <div className="row" style={{ gap: 4 }}><button className={`icon-btn ${view === 'grid' ? 'on' : ''}`} aria-pressed={view === 'grid'} aria-label={L('Grid view', 'ग्रिड')} onClick={() => setView('grid')} style={view === 'grid' ? { background: 'var(--soft)' } : undefined}><Icon n="grid" s={18} /></button><button className="icon-btn" aria-pressed={view === 'list'} aria-label={L('List view', 'सूची')} onClick={() => setView('list')} style={view === 'list' ? { background: 'var(--soft)' } : undefined}><Icon n="list" s={18} /></button></div>
    </div>
    {!list.length && <div className="card" style={{ textAlign: 'center', padding: 50 }}><h3>{reports.length ? L('No reports match', 'कोई रिपोर्ट मेल नहीं खाती') : L('No reports yet', 'अभी कोई रिपोर्ट नहीं')}</h3><Link to="/ask" className="btn">{L('Report your first problem', 'पहली समस्या बताएँ')}</Link></div>}
    {view === 'grid' ? <div className="grid g3">{list.map((r, i) => { const d = r.steps.filter((s) => s.done).length; return <Link key={r.id} to={`/plan/${r.id}`} className="card lift" style={{ ['--cc' as any]: CATS.find((c) => c.id === r.cat)?.color, textDecoration: 'none', color: 'inherit', padding: 0, overflow: 'hidden', animation: `fadeUp .5s ${Math.min(i, 8) * 0.05}s var(--ease) both` }}>
      {r.image ? <img src={r.image} alt="" style={{ height: 150, width: '100%', objectFit: 'cover' }} loading="lazy" /> : <div style={{ height: 8, background: catById(r.cat).color }} />}
      <div style={{ padding: 18 }} className="stack">
        <div className="row between"><CatBadge id={r.cat} lang={lang} />{r.demo && <span className="badge demo">{L('Demo', 'डेमो')}</span>}</div>
        <h3 style={{ margin: 0 }}>{r.title}</h3><p className="small muted" style={{ margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.description}</p>
        <div className="row between"><span className="tiny muted">{r.id} · {fmtDate(r.createdAt, lang)}</span><Ring pct={(d / 3) * 100} size={44} stroke={5} /></div>
      </div></Link>; })}</div>
      : <div className="card" style={{ padding: 6 }}>{list.map((r) => { const d = r.steps.filter((s) => s.done).length; return <Link key={r.id} to={`/plan/${r.id}`} className="rep-row"><CatIcon id={r.cat} /><div style={{ minWidth: 0 }}><b>{r.title}</b>{r.demo && <span className="badge demo" style={{ marginLeft: 6 }}>{L('Demo', 'डेमो')}</span>}<div className="tiny muted">{r.id} · {fmtDate(r.createdAt, lang)} · {L(catById(r.cat).en, catById(r.cat).hi)}</div></div><span className="badge">{d}/3</span></Link>; })}</div>}
  </div>;
}

export function PdfView() {
  const { id } = useParams(); const L = useL(); const lang = useStore((s) => s.settings.lang); const r = useStore((s) => s.reports.find((x) => x.id === id)); const user = useStore((s) => s.user); const doc = useRef<HTMLDivElement>(null); const [busy, setBusy] = useState(false);
  if (!r) return <div className="page"><h1>{L('Report not found', 'रिपोर्ट नहीं मिली')}</h1></div>;
  const res = [...new Set(r.steps.flatMap((s) => s.res))].map(resById).filter(Boolean);
  async function download() {
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
      const canvas = await html2canvas(doc.current!, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' }); const W = 210, H = 297, m = 10; const iw = W - 2 * m; const ih = (canvas.height * iw) / canvas.width;
      const img = canvas.toDataURL('image/jpeg', 0.92); let y = 0;
      while (y < ih) { if (y) pdf.addPage(); pdf.addImage(img, 'JPEG', m, m - y, iw, ih); y += H - 2 * m; }
      pdf.save(`JanSahayak-${r!.id}.pdf`);
    } finally { setBusy(false); }
  }
  // Rendering the document in the browser (then capturing it) keeps Hindi (Devanagari) shaping correct in the PDF.
  return <div className="page route">
    <div className="page-h"><div><Link to={`/plan/${r.id}`} className="small" style={{ color: 'var(--muted)' }}>← {L('Back to plan', 'योजना पर वापस')}</Link><h1>{L('PDF preview', 'PDF पूर्वावलोकन')}</h1></div>
      <div className="row"><button className="btn ghost" onClick={() => print()}><Icon n="printer" s={18} />{L('Print', 'प्रिंट')}</button><button className="btn" onClick={download} disabled={busy}><Icon n="download" s={18} />{busy ? L('Preparing…', 'तैयार हो रहा…') : L('Download PDF', 'PDF डाउनलोड')}</button></div></div>
    <div className="doc" ref={doc} lang={lang}>
      <div className="hd"><img src="/logo.png" alt="JanSahayak AI" style={{ height: 40 }} /><div style={{ textAlign: 'right', fontSize: 12 }}><b>{L('Solution report', 'समाधान रिपोर्ट')}</b><br />ID {r.id}<br />{L('Created', 'बनाई गई')} {fmtDate(r.createdAt, lang)}</div></div>
      <div className="wm">{r.demo ? L('DEMONSTRATION REPORT – fictional data created for the JanSahayak AI demo. Not a real citizen report.', 'डेमो रिपोर्ट – JanSahayak AI डेमो के लिए काल्पनिक डेटा। असली नागरिक रिपोर्ट नहीं।') : L(`Citizen report saved by ${user?.name || 'user'}. Generated by the ${r.engine === 'live' ? 'live AI' : 'rule-based'} engine. Not an official government complaint.`, `${user?.name || 'उपयोगकर्ता'} द्वारा सहेजी रिपोर्ट। ${r.engine === 'live' ? 'लाइव AI' : 'नियम-आधारित'} इंजन से बनी। यह आधिकारिक सरकारी शिकायत नहीं है।`)}</div>
      <h1>{r.title}</h1>
      <table><tbody>
        <tr><td style={{ width: 170, color: '#5B6578' }}>{L('Detected category', 'पहचानी गई श्रेणी')}</td><td><b>{L(catById(r.cat).en, catById(r.cat).hi)}</b></td></tr>
        <tr><td style={{ color: '#5B6578' }}>{L('Input', 'इनपुट')}</td><td>{r.input} · {r.language}</td></tr>
        <tr><td style={{ color: '#5B6578' }}>{L('Progress', 'प्रगति')}</td><td>{r.steps.filter((s) => s.done).length} / 3 {L('steps completed', 'कदम पूरे')} ({r.status.replace('_', ' ')})</td></tr>
      </tbody></table>
      <h2>{L('Problem summary', 'समस्या सारांश')}</h2><p>{r.description}</p>
      <h2>{L('Three practical actions', 'तीन व्यावहारिक कदम')}</h2>
      {r.steps.map((s, i) => <div key={i} className="st"><span className="n" style={{ background: s.done ? '#16A34A' : '#4F46E5' }}>{s.done ? '✓' : i + 1}</span><div><b>{s.title}</b>{s.time && <span style={{ color: '#5B6578' }}> · {s.time}</span>}<div style={{ color: '#5B6578' }}>{s.desc}</div><div>{s.how}</div>{s.note && <div><i>{L('Note', 'नोट')}: {s.note}</i></div>}</div></div>)}
      <h2>{L('Verified resources', 'सत्यापित संसाधन')}</h2>
      <table><tbody>{res.map((x) => <tr key={x!.id}><td style={{ width: '45%' }}><b>{lang === 'hi' ? x!.nameHi : x!.name}</b>{x!.phone && <div>{x!.phone.join(' / ')}</div>}</td><td style={{ fontSize: 12 }}>{x!.url}<div style={{ color: '#5B6578' }}>{L('Source', 'स्रोत')}: {x!.source.url} · {L('checked', 'जाँचा')} {x!.verifiedOn}</div></td></tr>)}</tbody></table>
      <h2>{L('Safety guidance', 'सुरक्षा मार्गदर्शन')}</h2>
      <p style={{ fontSize: 13 }}>{L('In any emergency call 112 (police, fire, health). For mental-health support call Tele-MANAS 14416. This report is general guidance, not medical, legal or official advice, and does not replace professionals or authorities.', 'किसी भी आपातकाल में 112 (पुलिस, अग्निशमन, स्वास्थ्य) पर कॉल करें। मानसिक स्वास्थ्य सहायता: टेली-मानस 14416। यह रिपोर्ट सामान्य मार्गदर्शन है, चिकित्सीय, कानूनी या आधिकारिक सलाह नहीं।')}</p>
      <p style={{ fontSize: 11, color: '#5B6578', marginTop: 24 }}>JanSahayak AI · {L('Every problem deserves a path forward.', 'हर समस्या के लिए एक रास्ता।')} · {new Date().toLocaleString('en-IN')}</p>
    </div>
  </div>;
}
