import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import ResourceCard from '../components/ResourceCard';
import { CatBadge, confetti, fmtDate, Modal, Ring, TabPanel, Tabs } from '../components/ui';
import { VoiceToggle, WhatsAppButton } from '../components/Extras';
import { catById } from '../lib/kb';
import { resById, RESOURCES } from '../lib/resources';
import { actions, toast, useStore, type Report } from '../lib/store';
import { speak } from '../lib/media';
import { useL } from '../lib/i18n';

function draftFor(r: Report, lang: 'en' | 'hi', name: string, city?: string) {
  const d = new Date(r.createdAt).toLocaleDateString('en-IN');
  if (lang === 'hi') return `विषय: ${r.title} – शीघ्र कार्रवाई हेतु अनुरोध\n\nमहोदय/महोदया,\n\nमैं ${city ? city + ' की ' : ''}निवासी/निवासी ${name} निम्न समस्या की ओर आपका ध्यान दिलाना चाहता/चाहती हूँ:\n\n${r.description}\n\nश्रेणी: ${catById(r.cat).hi}\nपहली बार दर्ज: ${d}\nस्थान: [सटीक पता / निकट का निशान लिखें]\n\nकृपया इस समस्या का निरीक्षण कर उचित कार्रवाई करें और शिकायत संख्या प्रदान करें।\n\nधन्यवाद,\n${name}\n[मोबाइल नंबर – वैकल्पिक]`;
  return `Subject: ${r.title} – request for action\n\nDear Sir/Madam,\n\nI, ${name}${city ? ', a resident of ' + city : ''}, would like to bring the following problem to your attention:\n\n${r.description}\n\nCategory: ${catById(r.cat).en}\nFirst noted: ${d}\nLocation: [add exact address / nearest landmark]\n\nI request you to kindly inspect the issue, take the necessary action and share a complaint / reference number.\n\nThank you,\n${name}\n[Phone – optional]`;
}
function ics(r: Report, i: number, when: string) {
  const dt = new Date(when); const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JanSahayak AI//EN', 'BEGIN:VEVENT', `UID:${r.id}-${i}@jansahayak`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(dt)}`, `DTEND:${f(new Date(dt.getTime() + 1800000))}`, `SUMMARY:${r.steps[i].title.replace(/[,;]/g, ' ')}`, `DESCRIPTION:${(r.title + ' – ' + r.steps[i].how).replace(/[,;\n]/g, ' ')}`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `jansahayak-${r.id}-step${i + 1}.ics`; a.click();
}

export default function Plan() {
  const { id } = useParams(); const L = useL(); const lang = useStore((s) => s.settings.lang); const user = useStore((s) => s.user)!; const r = useStore((s) => s.reports.find((x) => x.id === id)); const nav = useNavigate();
  const [edit, setEdit] = useState<number | null>(null); const [ed, setEd] = useState({ title: '', how: '', note: '' }); const [rem, setRem] = useState<number | null>(null); const [when, setWhen] = useState('');
  const [tab, setTab] = useState(() => (location.hash === '#connect' ? 'request' : 'steps'));
  const [draft, setDraft] = useState<string>(''); const [portal, setPortal] = useState('');
  const portals = useMemo(() => r ? RESOURCES.filter((x) => x.status === 'verified' && x.url && (x.kind === 'municipal' || x.kind === 'government' || x.id === 'cyber1930' || x.id === 'nch') && (x.cats.includes(r.cat) || r.steps.some((s) => s.res.includes(x.id)))) : [], [r]);
  if (!r) return <div className="page"><h1>{L('Report not found', 'रिपोर्ट नहीं मिली')}</h1><Link to="/reports">{L('Back to reports', 'रिपोर्ट पर वापस')}</Link></div>;
  const done = r.steps.filter((s) => s.done).length; const pct = (done / 3) * 100;
  const text = draft || r.draft || draftFor(r, lang, user.name, user.city);
  const res = [...new Set(r.steps.flatMap((s) => s.res))].map(resById).filter(Boolean);
  const toggle = (i: number) => { const wasLast = !r.steps[i].done && done === 2; actions.toggleStep(r.id, i); if (wasLast) { confetti(); toast(L('All three steps done. Well done!', 'तीनों कदम पूरे। शाबाश!')); } };
  const copy = async () => { try { await navigator.clipboard.writeText(text); toast(L('Draft copied', 'ड्राफ़्ट कॉपी हुआ')); } catch { toast(L('Copy failed', 'कॉपी नहीं हुआ')); } };

  return <div className="page route">
    <Link to="/reports" className="small row" style={{ textDecoration: 'none', marginBottom: 12, color: 'var(--muted)' }}><Icon n="back" s={16} />{L('All reports', 'सभी रिपोर्ट')}</Link>
    <div className="page-h">
      <div><div className="row" style={{ marginBottom: 8 }}><CatBadge id={r.cat} lang={lang} />{r.demo && <span className="badge demo">{L('Fictional demo data', 'काल्पनिक डेमो डेटा')}</span>}<span className="badge">{r.id}</span><span className="badge">{r.engine === 'live' ? 'Live AI' : r.engine === 'semantic' ? L('On-device AI', 'डिवाइस AI') : L('Rule-based', 'नियम-आधारित')}</span></div>
        <h1>{r.title}</h1><p className="muted" style={{ margin: 0 }}>{fmtDate(r.createdAt, lang)} · {L({ text: 'Typed', voice: 'Voice', image: 'Photo' }[r.input], { text: 'लिखित', voice: 'आवाज़', image: 'फ़ोटो' }[r.input])} · {r.language}</p></div>
      <div className="row"><VoiceToggle compact /><WhatsAppButton text={`${r.title}\n${r.steps.map((s, i) => `${s.done ? '✓' : i + 1 + '.'} ${s.title}: ${s.how}`).join('\n')}\n\n${L('Plan made with JanSahayak AI', 'JanSahayak AI से बनी योजना')}: ${location.origin}`} label={L('Share', 'भेजें')} /><button className="btn ghost" onClick={() => speak(`${r.title}. ${r.steps.map((s, i) => `${i + 1}. ${s.title}. ${s.how}`).join(' ')}`, lang)}><Icon n="volume" s={18} />{L('Read aloud', 'सुनें')}</button><Link className="btn" to={`/reports/${r.id}/pdf`}><Icon n="download" s={18} />{L('PDF report', 'PDF रिपोर्ट')}</Link></div>
    </div>
    <Tabs label={L('Plan sections', 'योजना के भाग')} value={tab} onChange={setTab} tabs={[
      { id: 'steps', label: L('Action steps', 'कार्य कदम'), icon: 'list', count: `${done}/3` },
      { id: 'request', label: L('Send request', 'अनुरोध भेजें'), icon: 'send' },
      { id: 'resources', label: L('Verified help', 'सत्यापित मदद'), icon: 'shield', count: res.length },
      { id: 'details', label: L('Details', 'विवरण'), icon: 'edit' },
    ]} />
    {tab === 'steps' && <TabPanel id="steps"><div className="stack">
      <div className="card row" style={{ gap: 20 }}>
          <Ring pct={pct} size={86} label={L(`${done} of 3 steps done`, `3 में से ${done} कदम पूरे`)} />
          <div className="grow"><span className="eyebrow">ActionMap</span><h3 style={{ margin: '6px 0' }}>{done === 3 ? L('Plan completed', 'योजना पूरी') : L(`${done} of 3 steps completed`, `3 में से ${done} कदम पूरे`)}</h3>
            <div className="small muted">{L('Status', 'स्थिति')}: <b>{L({ open: 'Open', in_progress: 'In progress', completed: 'Completed' }[r.status], { open: 'खुला', in_progress: 'जारी', completed: 'पूरा' }[r.status])}</b> · {L('updated', 'अपडेट')} {fmtDate(r.updatedAt, lang)}</div></div>
        </div>
      <div className="tl">
          {r.steps.map((s, i) => <div key={i} className={`tl-item ${s.done ? 'done' : ''}`}>
            <button className="tick" onClick={() => toggle(i)} aria-pressed={s.done} aria-label={L(`Mark step ${i + 1} ${s.done ? 'not done' : 'done'}`, `कदम ${i + 1} ${s.done ? 'अधूरा' : 'पूरा'} करें`)}>
              {s.done ? <svg className="chk" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : i + 1}</button>
            <div className="card tl-card stack">
              <div className="row between"><h3 style={{ margin: 0 }}>{s.title}</h3>{s.time && <span className="badge">{s.time}</span>}</div>
              <p className="small muted" style={{ margin: 0 }}>{s.desc}</p>
              <p style={{ margin: 0 }}>{s.how}</p>
              {s.res.map((id) => { const x = resById(id); return x && <div key={id} className="res-mini"><Icon n="check" s={14} /><b>{lang === 'hi' ? x.nameHi : x.name}</b>{x.phone && <a href={`tel:${x.phone[0].replace(/[^\d]/g, '')}`}>{x.phone[0]}</a>}{x.url && <a href={x.url} target="_blank" rel="noreferrer">{L('Official site', 'आधिकारिक साइट')}</a>}</div>; })}
              {s.note && <div className="notice small"><b>{L('My note', 'मेरा नोट')}:</b> {s.note}</div>}
              {s.done && s.doneAt && <span className="tiny muted">{L('Completed', 'पूरा')} {fmtDate(s.doneAt, lang)}</span>}
              <div className="row"><button className="btn ghost sm" onClick={() => { setEdit(i); setEd({ title: s.title, how: s.how, note: s.note || '' }); }}><Icon n="edit" s={15} />{L('Edit / note', 'संपादित / नोट')}</button><button className="btn ghost sm" onClick={() => { setRem(i); setWhen(new Date(Date.now() + 86400000).toISOString().slice(0, 16)); }}><Icon n="bell" s={15} />{L('Reminder', 'रिमाइंडर')}</button></div>
            </div>
          </div>)}
        </div>
      <div className="actionbar"><span className="small muted">{L('Next: send your request to the right office.', 'आगे: सही कार्यालय को अनुरोध भेजें।')}</span><button className="btn" onClick={() => setTab('request')}><Icon n="send" s={16} />{L('Prepare request', 'अनुरोध तैयार करें')}</button></div>
    </div></TabPanel>}
    {tab === 'request' && <TabPanel id="request"><div><div className="card stack" id="connect">
          <div className="row between"><div><span className="eyebrow">ConnectNow</span><h3 style={{ margin: '6px 0 0' }}>{L('Ready-to-send request', 'भेजने के लिए तैयार अनुरोध')}</h3></div><span className="badge warn">{L('Not sent – you stay in control', 'भेजा नहीं गया – नियंत्रण आपका')}</span></div>
          <textarea className="input" style={{ minHeight: 260, fontFamily: 'var(--f-body)', fontSize: '.92rem' }} value={text} onChange={(e) => setDraft(e.target.value)} aria-label={L('Editable complaint draft', 'संपादन योग्य शिकायत ड्राफ़्ट')} />
          <div className="row">
            <button className="btn ghost" onClick={copy}><Icon n="copy" s={16} />{L('Copy', 'कॉपी')}</button>
            <button className="btn ghost" onClick={() => { actions.updateReport(r.id, { draft: text }); toast(L('Draft saved', 'ड्राफ़्ट सहेजा')); }}><Icon n="bookmark" s={16} />{L('Save draft', 'ड्राफ़्ट सहेजें')}</button>
            <select className="input" style={{ width: 'auto', minHeight: 44 }} value={portal} onChange={(e) => setPortal(e.target.value)} aria-label={L('Choose official portal', 'आधिकारिक पोर्टल चुनें')}><option value="">{L('Choose verified portal…', 'सत्यापित पोर्टल चुनें…')}</option>{portals.map((p) => <option key={p.id} value={p.url}>{lang === 'hi' ? p.nameHi : p.name} ({p.coverage})</option>)}</select>
            <a className={`btn ${portal ? '' : 'soft'}`} href={portal || undefined} target="_blank" rel="noreferrer" aria-disabled={!portal} onClick={(e) => { if (!portal) e.preventDefault(); else copy(); }}><Icon n="external" s={16} />{L('Copy & open portal', 'कॉपी करें व पोर्टल खोलें')}</a>
          </div>
          <p className="tiny muted" style={{ margin: 0 }}>{L('JanSahayak never submits complaints for you and will not claim one was filed. Paste the draft on the official portal and save the acknowledgement number you receive in your notes.', 'JanSahayak आपकी ओर से शिकायत नहीं भेजता और न ही दावा करता है कि शिकायत दर्ज हुई। ड्राफ़्ट आधिकारिक पोर्टल पर चिपकाएँ और मिली पावती संख्या नोट में सहेजें।')}</p>
        </div></div></TabPanel>}
    {tab === 'resources' && <TabPanel id="resources"><div className="stack">
      <p className="muted" style={{ margin: 0 }}>{L('Official helplines and portals used in this plan. Each one shows its source and check date.', 'इस योजना में प्रयुक्त आधिकारिक हेल्पलाइन और पोर्टल। हर एक पर स्रोत और जाँच तिथि।')}</p>
      <div className="grid g2">{res.map((x) => <ResourceCard key={x!.id} r={x!} />)}</div>
    </div></TabPanel>}
    {tab === 'details' && <TabPanel id="details"><div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="stack"><div className="card"><b>{L('Original description', 'मूल विवरण')}</b><p className="small" style={{ marginTop: 6 }}>{r.description}</p></div>
        <div className="card kv" style={{ padding: 16 }}>
          <div><div className="k">{L('Category', 'श्रेणी')}</div><CatBadge id={r.cat} lang={lang} /></div>
          <div><div className="k">{L('Language', 'भाषा')}</div><b>{r.language}</b></div>
          <div><div className="k">{L('Created', 'बनाया')}</div><b>{fmtDate(r.createdAt, lang)}</b></div>
          <div><div className="k">{L('Engine', 'इंजन')}</div><b>{r.engine === 'live' ? 'Live AI' : r.engine === 'semantic' ? L('On-device AI', 'डिवाइस AI') : L('Rule-based', 'नियम-आधारित')}</b></div>
        </div>
        <div className="row"><Link className="btn" to={`/reports/${r.id}/pdf`}><Icon n="download" s={18} />{L('Download PDF report', 'PDF रिपोर्ट डाउनलोड')}</Link><button className="btn ghost danger" style={{ color: '#DC2626' }} onClick={() => { if (confirm(L('Delete this report permanently?', 'यह रिपोर्ट स्थायी रूप से हटाएँ?'))) { actions.deleteReport(r.id); nav('/reports'); } }}><Icon n="trash" s={16} />{L('Delete report', 'रिपोर्ट हटाएँ')}</button></div>
      </div>
      <div>{r.image && <figure className="photo" style={{ margin: 0 }}><img src={r.image} alt="" /><figcaption><span className="badge">{r.demo ? L('Illustrative photo', 'उदाहरण फ़ोटो') : L('Citizen evidence', 'नागरिक साक्ष्य')}</span></figcaption></figure>}</div>
    </div></TabPanel>}
    {edit !== null && <Modal label="Edit step" onClose={() => setEdit(null)}>
      <h3>{L('Edit step', 'कदम संपादित करें')} {edit + 1}</h3>
      <div className="field"><label className="lbl">{L('Title', 'शीर्षक')}</label><input className="input" value={ed.title} onChange={(e) => setEd({ ...ed, title: e.target.value })} /></div>
      <div className="field"><label className="lbl">{L('How to do it', 'कैसे करें')}</label><textarea className="input" value={ed.how} onChange={(e) => setEd({ ...ed, how: e.target.value })} /></div>
      <div className="field"><label className="lbl">{L('Personal note (e.g. complaint number)', 'निजी नोट (जैसे शिकायत संख्या)')}</label><textarea className="input" style={{ minHeight: 80 }} value={ed.note} onChange={(e) => setEd({ ...ed, note: e.target.value })} /></div>
      <div className="row"><button className="btn" onClick={() => { actions.updateReport(r.id, { steps: r.steps.map((s, j) => (j === edit ? { ...s, title: ed.title, how: ed.how, note: ed.note } : s)) }); setEdit(null); toast(L('Step updated', 'कदम अपडेट हुआ')); }}>{L('Save', 'सहेजें')}</button><button className="btn ghost" onClick={() => setEdit(null)}>{L('Cancel', 'रद्द')}</button></div>
    </Modal>}
    {rem !== null && <Modal label="Reminder" onClose={() => setRem(null)}>
      <h3>{L('Add a reminder to your calendar', 'कैलेंडर में रिमाइंडर जोड़ें')}</h3>
      <p className="small muted">{L('Downloads a calendar file (.ics) with a 15-minute alert that works in Google Calendar, Outlook and phone calendars. No server or tracking.', 'एक कैलेंडर फ़ाइल (.ics) डाउनलोड होगी जिसमें 15 मिनट पहले अलर्ट है। कोई सर्वर या ट्रैकिंग नहीं।')}</p>
      <input type="datetime-local" className="input" value={when} onChange={(e) => setWhen(e.target.value)} />
      <div className="row" style={{ marginTop: 14 }}><button className="btn" disabled={!when} onClick={() => { ics(r, rem, when); setRem(null); }}><Icon n="download" s={16} />{L('Download reminder', 'रिमाइंडर डाउनलोड')}</button><button className="btn ghost" onClick={() => setRem(null)}>{L('Cancel', 'रद्द')}</button></div>
    </Modal>}
    <style>{`@media (max-width: 960px){ .page > .grid{ grid-template-columns: 1fr !important } }`}</style>
  </div>;
}
