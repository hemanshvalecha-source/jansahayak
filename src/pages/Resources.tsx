import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import ResourceCard from '../components/ResourceCard';
import { Photo, Reveal } from '../components/ui';
import { CATS } from '../lib/kb';
import { KIND_LABEL, RESOURCES, type Kind } from '../lib/resources';
import { useStore } from '../lib/store';
import { useL } from '../lib/i18n';

export default function Resources() {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const user = useStore((s) => s.user); const saved = useStore((s) => s.saved);
  const [q, setQ] = useState(''); const [cat, setCat] = useState('all'); const [kind, setKind] = useState('all'); const [st, setSt] = useState('all'); const [onlySaved, setOnlySaved] = useState(false);
  const list = useMemo(() => RESOURCES.filter((r) => (cat === 'all' || r.cats.includes(cat as any)) && (kind === 'all' || r.kind === kind) && (st === 'all' || r.status === st) && (!onlySaved || saved.includes(r.id))
    && (!q || `${r.name} ${r.nameHi} ${r.purpose} ${r.phone?.join(' ')} ${r.coverage}`.toLowerCase().includes(q.toLowerCase()))), [q, cat, kind, st, onlySaved, saved]);
  return <div className={user ? 'page route' : 'route'}>
    {!user && <section className="section phead" style={{ paddingBottom: 30, paddingTop: 120 }}><div className="container grid g2" style={{ alignItems: 'center' }}>
      <Reveal><span className="eyebrow">ResourceConnect</span><h1 style={{ fontSize: 'clamp(2rem,4.5vw,3.4rem)' }}>{L('Only official numbers. ', 'केवल आधिकारिक नंबर। ')}<span className="serif">{L('Every one checked.', 'हर एक जाँचा हुआ।')}</span></h1>
        <p className="lead">{L('Each helpline and portal below was checked on an official or institutional page. The source link and check date sit on every card. The AI can point to these records but can never invent a number.', 'नीचे हर हेल्पलाइन और पोर्टल आधिकारिक पेज पर जाँचा गया है। हर कार्ड पर स्रोत और जाँच तिथि है। AI इन्हीं रिकॉर्ड की ओर इशारा कर सकता है, नया नंबर नहीं बना सकता।')}</p></Reveal>
      <Reveal delay={.15}><Photo k="health" alt="Stethoscope and blood pressure gauge" caption={L('Public services, one search away', 'सरकारी सेवाएँ, एक खोज दूर')} style={{ height: 320 }} /></Reveal>
    </div></section>}
    <div className={user ? '' : 'container'} style={{ paddingBottom: user ? 0 : 80 }}>
      {user && <div className="page-h"><div><span className="eyebrow">ResourceConnect</span><h1>{L('Verified resources', 'सत्यापित संसाधन')}</h1></div></div>}
      <div className="filters">
        <div style={{ position: 'relative', flex: '1 1 260px' }}><span style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }}><Icon n="search" s={18} /></span><input className="input" style={{ paddingLeft: 40 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Search: fraud, scholarship, 1930, Aadhaar…', 'खोजें: ठगी, छात्रवृत्ति, 1930, आधार…')} aria-label={L('Search resources', 'संसाधन खोजें')} /></div>
        <select className="input" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)} aria-label={L('Category', 'श्रेणी')}><option value="all">{L('All categories', 'सभी श्रेणियाँ')}</option>{CATS.map((c) => <option key={c.id} value={c.id}>{L(c.en, c.hi)}</option>)}</select>
        <select className="input" style={{ width: 'auto' }} value={kind} onChange={(e) => setKind(e.target.value)} aria-label={L('Type', 'प्रकार')}><option value="all">{L('All types', 'सभी प्रकार')}</option>{(Object.keys(KIND_LABEL) as Kind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k][lang === 'hi' ? 1 : 0]}</option>)}</select>
        <select className="input" style={{ width: 'auto' }} value={st} onChange={(e) => setSt(e.target.value)} aria-label={L('Verification status', 'सत्यापन स्थिति')}><option value="all">{L('Any status', 'कोई भी स्थिति')}</option><option value="verified">{L('Verified', 'सत्यापित')}</option><option value="unverified">{L('Not verified', 'असत्यापित')}</option><option value="unavailable">{L('Unavailable', 'अनुपलब्ध')}</option></select>
        {user && <button className={`chip ${onlySaved ? 'on' : ''}`} onClick={() => setOnlySaved(!onlySaved)}><Icon n="bookmark" s={15} />{L('Saved', 'सहेजे')} ({saved.length})</button>}
      </div>
      <p className="small muted">{list.length} {L('resources', 'संसाधन')} · {L('Maintained by the JanSahayak admin list (src/lib/resources.ts). Last full check: 7 Dec 2026.', 'JanSahayak एडमिन सूची द्वारा रखरखाव। अंतिम पूरी जाँच: 7 दिसंबर 2026।')}</p>
      <div className="grid g3">{list.map((r, i) => <Reveal key={r.id} delay={Math.min(i, 6) * 0.05}><ResourceCard r={r} /></Reveal>)}</div>
    </div>
  </div>;
}
