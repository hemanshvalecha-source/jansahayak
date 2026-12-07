import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { Logo, Magnetic, Modal } from './ui';
import { actions, useStore } from '../lib/store';
import { useL } from '../lib/i18n';
import { photo, type PhotoKey } from '../lib/photos';

export function LangSelect() {
  const lang = useStore((s) => s.settings.lang);
  return <select className="langsel" aria-label="Language / भाषा" value={lang} onChange={(e) => actions.setSettings({ lang: e.target.value as any })}><option value="en">English</option><option value="hi">हिन्दी</option></select>;
}
export function ThemeToggle() {
  const t = useStore((s) => s.settings.theme); const L = useL();
  return <button className="icon-btn" onClick={() => actions.setSettings({ theme: t === 'dark' ? 'light' : 'dark' })} aria-label={L('Switch theme', 'थीम बदलें')}><Icon n={t === 'dark' ? 'sun' : 'moon'} s={18} /></button>;
}

function NavIndicator({ navRef }: { navRef: React.RefObject<HTMLElement> }) {
  const loc = useLocation(); const [st, setSt] = useState({ left: 0, width: 0, o: 0 });
  useLayoutEffect(() => { const a = navRef.current?.querySelector('a.active') as HTMLElement | null; if (a) setSt({ left: a.offsetLeft + 12, width: a.offsetWidth - 24, o: 1 }); else setSt((s) => ({ ...s, o: 0 })); }, [loc.pathname, navRef]);
  return <span className="nav-ind" style={{ left: st.left, width: st.width, opacity: st.o }} />;
}

export function PublicNav() {
  const L = useL(); const loc = useLocation(); const [solid, setSolid] = useState(false); const [open, setOpen] = useState(false); const user = useStore((s) => s.user); const navRef = useRef<HTMLElement>(null);
  const darkHero = loc.pathname === '/';
  useEffect(() => { const on = () => setSolid(!darkHero || scrollY > 40); on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on); }, [darkHero]);
  useEffect(() => setOpen(false), [loc.pathname]);
  const links: [string, string][] = [['/', L('Home', 'होम')], ['/how', L('How It Works', 'यह कैसे काम करता है')], ['/features', L('Features', 'विशेषताएँ')], ['/resources', L('Resources', 'संसाधन')], ['/impact', L('Community Impact', 'सामुदायिक प्रभाव')]];
  return <>
    <header className={`pnav ${solid || open ? 'solid' : ''}`}>
      <div className="container inner">
        <Logo />
        <nav ref={navRef} aria-label="Main">{links.map(([to, t]) => <NavLink key={to} to={to} end>{t}</NavLink>)}<NavIndicator navRef={navRef} /></nav>
        <div className="actions">
          <span className="hide-m"><LangSelect /></span>
          {user ? <Magnetic to="/app" className="btn">{L('Open dashboard', 'डैशबोर्ड खोलें')}</Magnetic> : <>
            <Link to="/login" className="btn ghost hide-m">{L('Login', 'लॉग इन')}</Link>
            <Magnetic to="/signup" className="btn hide-m">{L('Get Started', 'शुरू करें')}</Magnetic></>}
          <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon n={open ? 'x' : 'menu'} /></button>
        </div>
      </div>
    </header>
    {open && <div className="mnav">{links.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}<Link to="/login">{L('Login', 'लॉग इन')}</Link><Link to="/signup">{L('Get Started', 'शुरू करें')}</Link><div style={{ padding: 8 }}><LangSelect /></div></div>}
  </>;
}

export function Footer() {
  const L = useL();
  return <footer className="foot on-dark">
    <div className="container">
      <div className="foot-grid">
        <div><Logo /><p style={{ marginTop: 14, maxWidth: 360 }}>{L('Every problem deserves a path forward. A student project that turns everyday problems into three clear steps and verified public resources.', 'हर समस्या के लिए एक रास्ता। रोज़मर्रा की समस्याओं को तीन साफ़ कदमों और सत्यापित सरकारी संसाधनों में बदलने वाला छात्र प्रोजेक्ट।')}</p>
          <p className="small">{L('In an emergency, call', 'आपातकाल में कॉल करें')} <a href="tel:112"><b>112</b></a>.</p></div>
        <div><h4>{L('Product', 'उत्पाद')}</h4><div className="stack small"><Link to="/how">{L('How it works', 'कैसे काम करता है')}</Link><Link to="/features">{L('Features', 'विशेषताएँ')}</Link><Link to="/resources">{L('Verified resources', 'सत्यापित संसाधन')}</Link><Link to="/impact">{L('Community impact', 'सामुदायिक प्रभाव')}</Link></div></div>
        <div><h4>{L('Try it', 'आज़माएँ')}</h4><div className="stack small"><Link to="/login?guest=1">{L('Guest demo', 'अतिथि डेमो')}</Link><Link to="/qr">{L('QR code to share', 'शेयर करने का QR कोड')}</Link><Link to="/signup">{L('Create account', 'खाता बनाएँ')}</Link><Link to="/privacy">{L('Privacy & safety', 'गोपनीयता व सुरक्षा')}</Link></div></div>
        <div><h4>{L('Credits', 'श्रेय')}</h4><div className="stack small"><a href="https://ui.shadcn.com" target="_blank" rel="noreferrer">shadcn/ui (MIT)</a><a href="https://lucide.dev" target="_blank" rel="noreferrer">Lucide icons (ISC)</a><a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash photos</a><Link to="/privacy#credits">{L('All credits', 'सभी श्रेय')}</Link></div></div>
      </div>
      <hr className="sep" style={{ borderColor: 'rgb(255 255 255 / .12)' }} />
      <p className="tiny" style={{ margin: 0 }}>{L('Not a government service. JanSahayak AI does not replace professionals, police or authorities. Helplines are taken only from official sources, with the source and check date on each.', 'यह सरकारी सेवा नहीं है। JanSahayak AI विशेषज्ञों, पुलिस या अधिकारियों का विकल्प नहीं है। हेल्पलाइन केवल आधिकारिक स्रोतों से, स्रोत व जाँच तिथि के साथ।')}</p>
    </div>
  </footer>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const L = useL(); const user = useStore((s) => s.user)!; const notes = useStore((s) => s.notes); const nav = useNavigate(); const [bell, setBell] = useState(false);
  const unread = notes.filter((n) => !n.read).length;
  const items: [string, string, string][] = [['/app', 'home', L('Dashboard', 'डैशबोर्ड')], ['/ask', 'sparkle', L('New problem', 'नई समस्या')], ['/reports', 'list', L('My reports', 'मेरी रिपोर्ट')], ['/resources', 'bookmark', L('Resources', 'संसाधन')], ['/assistant', 'mic', L('Sahayak Live', 'सहायक लाइव')]];
  const items2: [string, string, string][] = [['/impact-map', 'cube', L('ImpactMap 3D', 'इम्पैक्टमैप 3D')], ['/analytics', 'chart', L('Analytics', 'विश्लेषण')], ['/settings', 'settings', L('Settings & profile', 'सेटिंग्स व प्रोफ़ाइल')]];
  return <div className="app">
    <aside className="side" aria-label="App navigation">
      <Logo to="/app" />
      {items.map(([to, ic, t]) => <NavLink key={to} to={to} className="it"><Icon n={ic} s={18} />{t}</NavLink>)}
      <div className="grp">{L('Explore', 'देखें')}</div>
      {items2.map(([to, ic, t]) => <NavLink key={to} to={to} className="it"><Icon n={ic} s={18} />{t}</NavLink>)}
      <div className="grp">{L('Public site', 'सार्वजनिक साइट')}</div>
      <NavLink to="/" end className="it"><Icon n="globe" s={18} />{L('Home page', 'होम पेज')}</NavLink>
      <div style={{ marginTop: 'auto' }} className="card flat small">
        <b>{user.name}</b><div className="muted tiny">{user.provider === 'guest' ? L('Guest demo · data stays on this device', 'अतिथि डेमो · डेटा इसी डिवाइस पर') : user.email}</div>
        <button className="btn ghost sm" style={{ marginTop: 10, width: '100%' }} onClick={() => { actions.logout(); nav('/'); }}><Icon n="logout" s={16} />{L('Logout', 'लॉग आउट')}</button>
      </div>
    </aside>
    <div className="main">
      <div className="top">
        <span className="mlogo"><Logo to="/app" /></span>
        <div className="grow" />
        {user.provider === 'guest' && <button className="btn soft sm" onClick={() => { actions.resetDemo(); }} title={L('Restore the fictional demo reports', 'काल्पनिक डेमो रिपोर्ट फिर से लोड करें')}><Icon n="refresh" s={16} /><span className="lbl-rd">{L('Reset demo', 'डेमो रीसेट')}</span></button>}
        <LangSelect /><ThemeToggle />
        <div style={{ position: 'relative' }}>
          <button className="icon-btn" aria-label={L('Notifications', 'सूचनाएँ')} onClick={() => { setBell(!bell); actions.readNotes(); }}><Icon n="bell" s={18} />{unread > 0 && <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, background: '#EF4444' }} />}</button>
          {bell && <div className="card" style={{ position: 'absolute', right: 0, top: 50, width: 320, zIndex: 60, padding: 12, animation: 'fadeUp .3s var(--ease)' }}>
            <b className="small">{L('Notifications', 'सूचनाएँ')}</b>
            {notes.length ? notes.slice(0, 8).map((n) => <div key={n.id} className="small" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>{n.text}<div className="tiny muted">{new Date(n.at).toLocaleString()}</div></div>) : <p className="small muted">{L('Nothing yet. Updates about your action plans appear here.', 'अभी कुछ नहीं। आपकी योजनाओं की सूचनाएँ यहाँ दिखेंगी।')}</p>}
          </div>}
        </div>
        <Link to="/settings" className="icon-btn" aria-label={L('Profile', 'प्रोफ़ाइल')}><Icon n="user" s={18} /></Link>
      </div>
      <main id="main">{children}</main>
    </div>
    <nav className="bnav" aria-label="Mobile navigation">
      <NavLink to="/app"><Icon n="home" />{L('Home', 'होम')}</NavLink>
      <NavLink to="/reports"><Icon n="list" />{L('Reports', 'रिपोर्ट')}</NavLink>
      <NavLink to="/ask" aria-label={L('Report a problem', 'समस्या बताएँ')}><span className="fab"><Icon n="plus" s={26} /></span></NavLink>
      <NavLink to="/impact-map"><Icon n="cube" />3D</NavLink>
      <NavLink to="/settings"><Icon n="user" />{L('Me', 'मैं')}</NavLink>
    </nav>
  </div>;
}

/** First-visit onboarding walkthrough introducing the flagship features. */
export function Guide() {
  const done = useStore((s) => s.settings.guideDone); const L = useL(); const [i, setI] = useState(0); const nav = useNavigate();
  if (done) return null;
  const slides: [PhotoKey, string, string][] = [
    ['phone', L('Tell us in your own words', 'अपने शब्दों में बताइए'), L('Speak in Hindi or English, take a photo, or type. JanVaani and VisionAI turn it into a clear problem.', 'हिन्दी या अंग्रेज़ी में बोलिए, फ़ोटो लीजिए या लिखिए। JanVaani और VisionAI उसे साफ़ समस्या में बदलते हैं।')],
    ['community', L('Get exactly three steps', 'ठीक तीन कदम पाइए'), L('SmartSense finds the category, SolutionAI gives three practical actions, and ResourceConnect shows only verified helplines and portals.', 'SmartSense श्रेणी पहचानता है, SolutionAI तीन व्यावहारिक कदम देता है, ResourceConnect केवल सत्यापित हेल्पलाइन दिखाता है।')],
    ['volunteers', L('Track it to the end', 'अंत तक ट्रैक कीजिए'), L('ActionMap keeps your progress, ConnectNow drafts the complaint, and you can download a PDF. Sahayak Live is always one tap away.', 'ActionMap प्रगति रखता है, ConnectNow शिकायत का ड्राफ़्ट बनाता है, PDF डाउनलोड करें। सहायक लाइव हमेशा पास है।')],
  ];
  const close = (go?: string) => { actions.setSettings({ guideDone: true }); if (go) nav(go); };
  const s = slides[i];
  return <Modal onClose={() => close()} label={L('Welcome guide', 'स्वागत गाइड')}>
    <img className="guide-photo" src={photo(s[0], 900)} alt="" />
    <span className="eyebrow">{L('How it works', 'कैसे काम करता है')} · {i + 1}/3</span>
    <h2 style={{ fontSize: '1.6rem', marginTop: 8 }}>{s[1]}</h2><p className="muted">{s[2]}</p>
    <div className="row between" style={{ marginTop: 18 }}>
      <div className="dots">{slides.map((_, j) => <i key={j} className={j === i ? 'on' : ''} />)}</div>
      <div className="row"><button className="btn ghost sm" onClick={() => close()}>{L('Skip', 'छोड़ें')}</button>
        {i < 2 ? <button className="btn sm" onClick={() => setI(i + 1)}>{L('Next', 'आगे')}<Icon n="arrow" s={16} /></button> : <button className="btn sm teal" onClick={() => close('/ask')}>{L('Report my first problem', 'पहली समस्या बताएँ')}</button>}</div>
    </div>
  </Modal>;
}
