import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Logo } from '../components/ui';
import { authProvider, deleteLocalAccount, guestUser, resetPassword, signIn, signUp, strength } from '../lib/auth';
import { actions, getState, toast, useStore } from '../lib/store';
import { photo } from '../lib/photos';
import { speak } from '../lib/media';
import { useL } from '../lib/i18n';
import { VoiceToggle } from '../components/Extras';

function AuthLayout({ children, title, sub }: { children: React.ReactNode; title: string; sub: string }) {
  const L = useL();
  return <div className="route" style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }} id="authgrid">
    <div style={{ padding: 'clamp(24px,5vw,60px)', display: 'grid', alignContent: 'center' }}><div style={{ maxWidth: 440, width: '100%', margin: '0 auto' }}>
      <Logo /><h1 style={{ fontSize: '2rem', marginTop: 30 }}>{title}</h1><p className="muted">{sub}</p>{children}</div></div>
    <div className="hide-auth" style={{ position: 'relative', background: `url(${photo('phone', 1400)}) center/cover`, minHeight: 300 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgb(8 20 38 / .9))' }} />
      <div style={{ position: 'absolute', left: 40, right: 40, bottom: 40, color: '#fff' }}><p className="serif" style={{ fontSize: '2rem', lineHeight: 1.2, margin: 0 }}>{L('"Every problem deserves a path forward."', '"हर समस्या के लिए एक रास्ता।"')}</p><span className="badge" style={{ marginTop: 14, background: 'rgb(8 20 38 / .6)', color: '#fff' }}>{L('Illustrative photo', 'उदाहरण फ़ोटो')}</span></div>
    </div>
    <style>{`@media (max-width: 860px){ #authgrid{ grid-template-columns: 1fr !important } .hide-auth{ display:none } }`}</style>
  </div>;
}
const ProviderNote = () => { const L = useL(); return <p className="tiny muted" style={{ marginTop: 14 }}>{authProvider === 'supabase' ? L('Accounts are secured by Supabase Auth.', 'खाते Supabase Auth से सुरक्षित हैं।') : L('Demo mode: accounts are stored only in this browser, with passwords saved as salted PBKDF2 hashes (never plain text). Connect Supabase Auth for real accounts.', 'डेमो मोड: खाते केवल इस ब्राउज़र में, पासवर्ड salted PBKDF2 हैश के रूप में (कभी सादा टेक्स्ट नहीं)। असली खातों के लिए Supabase Auth जोड़ें।')}</p>; };

function PwInput({ value, onChange, id, auto }: { value: string; onChange: (v: string) => void; id: string; auto: string }) {
  const [show, setShow] = useState(false); const L = useL();
  return <div style={{ position: 'relative' }}><input id={id} className="input" type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={auto} required style={{ paddingRight: 48 }} />
    <button type="button" className="icon-btn" style={{ position: 'absolute', right: 3, top: 2, border: 0, background: 'transparent' }} onClick={() => setShow(!show)} aria-label={show ? L('Hide password', 'पासवर्ड छिपाएँ') : L('Show password', 'पासवर्ड दिखाएँ')}><Icon n={show ? 'eyeoff' : 'eye'} s={18} /></button></div>;
}

export function GuestButton({ big }: { big?: boolean }) {
  const L = useL(); const nav = useNavigate(); const lang = useStore((s) => s.settings.lang); const [p] = useSearchParams();
  return <button type="button" className={`btn teal ${big ? 'lg' : ''}`} style={{ width: '100%' }} onClick={() => { actions.login(guestUser(lang)); nav(p.get('next') || '/app'); }}><Icon n="play" s={18} />{L('One-click Guest Demo (no sign-up)', 'वन-क्लिक अतिथि डेमो (बिना साइन-अप)')}</button>;
}

export function Login() {
  const L = useL(); const nav = useNavigate(); const [p] = useSearchParams(); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const lang = useStore((s) => s.settings.lang);
  useEffect(() => { if (p.get('guest')) { actions.login(guestUser(lang)); nav(p.get('next') || '/app', { replace: true }); } }, []); // eslint-disable-line
  return <AuthLayout title={L('Welcome back', 'फिर से स्वागत है')} sub={L('Sign in to see your reports and action plans.', 'अपनी रिपोर्ट और योजनाएँ देखने के लिए साइन इन करें।')}>
    <GuestButton big />
    <div className="row" style={{ margin: '18px 0', color: 'var(--muted)' }}><hr className="sep grow" style={{ margin: 0 }} /><span className="tiny">{L('or with email', 'या ईमेल से')}</span><hr className="sep grow" style={{ margin: 0 }} /></div>
    <form onSubmit={async (e) => { e.preventDefault(); setErr(''); setBusy(true); try { actions.login(await signIn(email, pw)); nav(p.get('next') || '/app'); } catch (x: any) { setErr(x.message); } finally { setBusy(false); } }}>
      <div className="field"><label className="lbl" htmlFor="em">{L('Email', 'ईमेल')}</label><input id="em" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
      <div className="field"><label className="lbl" htmlFor="pw">{L('Password', 'पासवर्ड')}</label><PwInput id="pw" value={pw} onChange={setPw} auto="current-password" /></div>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn lg" style={{ width: '100%' }} disabled={busy}>{busy ? L('Signing in…', 'साइन इन…') : L('Sign in', 'साइन इन')}</button>
      <div className="row between small" style={{ marginTop: 14 }}><Link to="/forgot">{L('Forgot password?', 'पासवर्ड भूल गए?')}</Link><Link to="/signup">{L('Create account', 'खाता बनाएँ')}</Link></div>
    </form><ProviderNote />
  </AuthLayout>;
}

export function Signup() {
  const L = useL(); const nav = useNavigate(); const lang0 = useStore((s) => s.settings.lang);
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', city: '', lang: lang0 as 'en' | 'hi', agree: false }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const s = strength(f.password); const sLabel = [L('Too weak', 'बहुत कमज़ोर'), L('Weak', 'कमज़ोर'), L('Fair', 'ठीक'), L('Strong', 'मज़बूत'), L('Very strong', 'बहुत मज़बूत')][s]; const sCol = ['#DC2626', '#F97316', '#F59E0B', '#16A34A', '#0D9488'][s];
  const up = (k: string, v: any) => setF({ ...f, [k]: v });
  return <AuthLayout title={L('Create your account', 'अपना खाता बनाएँ')} sub={L('Only what is needed: name, email and a password. City is optional.', 'केवल ज़रूरी जानकारी: नाम, ईमेल और पासवर्ड। शहर वैकल्पिक।')}>
    <form onSubmit={async (e) => { e.preventDefault(); setErr(''); if (f.password !== f.confirm) return setErr(L('Passwords do not match.', 'पासवर्ड मेल नहीं खाते।')); if (!f.agree) return setErr(L('Please accept the privacy note.', 'कृपया गोपनीयता नोट स्वीकार करें।'));
      setBusy(true); try { const u = await signUp(f); if (u === 'confirm') setMsg(L('Check your email to confirm your account, then sign in.', 'खाता पुष्टि के लिए ईमेल देखें, फिर साइन इन करें।')); else { actions.login(u); actions.setSettings({ guideDone: false }); nav('/app'); } } catch (x: any) { setErr(x.message); } finally { setBusy(false); } }}>
      <div className="field"><label className="lbl" htmlFor="nm">{L('Name', 'नाम')}</label><input id="nm" className="input" value={f.name} onChange={(e) => up('name', e.target.value)} autoComplete="name" required maxLength={60} /></div>
      <div className="field"><label className="lbl" htmlFor="em2">{L('Email', 'ईमेल')}</label><input id="em2" className="input" type="email" value={f.email} onChange={(e) => up('email', e.target.value)} autoComplete="email" required /></div>
      <div className="field"><label className="lbl" htmlFor="pw2">{L('Create password', 'पासवर्ड बनाएँ')}</label><PwInput id="pw2" value={f.password} onChange={(v) => up('password', v)} auto="new-password" />
        {f.password && <div style={{ marginTop: 8 }} aria-live="polite"><div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 4 }}>{[1, 2, 3, 4].map((i) => <i key={i} style={{ height: 5, borderRadius: 3, background: i <= s ? sCol : 'var(--line)', transition: 'background .3s' }} />)}</div><span className="tiny" style={{ color: sCol }}>{sLabel}</span></div>}</div>
      <div className="field"><label className="lbl" htmlFor="pw3">{L('Confirm password', 'पासवर्ड की पुष्टि')}</label><PwInput id="pw3" value={f.confirm} onChange={(v) => up('confirm', v)} auto="new-password" /></div>
      <div className="grid g2" style={{ gap: 12 }}>
        <div className="field"><label className="lbl" htmlFor="lg">{L('Preferred language', 'पसंदीदा भाषा')}</label><select id="lg" className="input" value={f.lang} onChange={(e) => up('lang', e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></div>
        <div className="field"><label className="lbl" htmlFor="ct">{L('City / district (optional)', 'शहर / ज़िला (वैकल्पिक)')}</label><input id="ct" className="input" value={f.city} onChange={(e) => up('city', e.target.value)} maxLength={60} /></div>
      </div>
      <label className="row small" style={{ alignItems: 'start', gap: 10, marginBottom: 16, flexWrap: 'nowrap' }}><input type="checkbox" checked={f.agree} onChange={(e) => up('agree', e.target.checked)} style={{ marginTop: 4, width: 18, height: 18 }} /><span>{L('I understand JanSahayak gives general guidance, not professional or official advice, and I have read the ', 'मैं समझता/समझती हूँ कि JanSahayak सामान्य मार्गदर्शन देता है, पेशेवर या आधिकारिक सलाह नहीं, और मैंने ')}<Link to="/privacy">{L('privacy note', 'गोपनीयता नोट')}</Link>{L('.', ' पढ़ा है।')}</span></label>
      {err && <p className="err" role="alert">{err}</p>}{msg && <p className="notice info small">{msg}</p>}
      <button className="btn lg" style={{ width: '100%' }} disabled={busy}>{busy ? L('Creating…', 'बना रहे हैं…') : L('Create account', 'खाता बनाएँ')}</button>
      <p className="small" style={{ marginTop: 14 }}>{L('Already have an account?', 'पहले से खाता है?')} <Link to="/login">{L('Sign in', 'साइन इन')}</Link></p>
    </form>
    <GuestButton /><ProviderNote />
  </AuthLayout>;
}

export function Forgot() {
  const L = useL(); const [email, setEmail] = useState(''); const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  return <AuthLayout title={L('Reset your password', 'पासवर्ड रीसेट करें')} sub={L('Enter the email you signed up with.', 'साइन-अप वाला ईमेल डालें।')}>
    <form onSubmit={async (e) => { e.preventDefault(); setErr(''); try { setMsg(await resetPassword(email)); } catch (x: any) { setErr(x.message); } }}>
      <div className="field"><label className="lbl" htmlFor="fe">{L('Email', 'ईमेल')}</label><input id="fe" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      {err && <p className="err">{err}</p>}{msg && <p className="notice info small">{msg}</p>}
      <button className="btn lg" style={{ width: '100%' }}>{L('Send reset link', 'रीसेट लिंक भेजें')}</button>
      <p className="small" style={{ marginTop: 14 }}><Link to="/login">← {L('Back to sign in', 'साइन इन पर वापस')}</Link></p>
    </form>
  </AuthLayout>;
}

export function Settings() {
  const L = useL(); const s = useStore((x) => x.settings); const user = useStore((x) => x.user)!; const nav = useNavigate(); const [name, setName] = useState(user.name); const [city, setCity] = useState(user.city || '');
  const Toggle = ({ k, label, desc }: { k: 'contrast' | 'reducedMotion' | 'lowData'; label: string; desc: string }) => <label className="row between" style={{ padding: '12px 0', borderBottom: '1px solid var(--line)', flexWrap: 'nowrap' }}><span><b className="small">{label}</b><div className="tiny muted">{desc}</div></span><input type="checkbox" role="switch" checked={s[k]} onChange={(e) => actions.setSettings({ [k]: e.target.checked })} style={{ width: 22, height: 22 }} /></label>;
  return <div className="page route"><div className="page-h"><div><span className="eyebrow">{L('Profile & accessibility', 'प्रोफ़ाइल व पहुँच')}</span><h1>{L('Settings', 'सेटिंग्स')}</h1></div></div>
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack"><h3>{L('Profile', 'प्रोफ़ाइल')}</h3>
        <div className="field"><label className="lbl" htmlFor="pn">{L('Name', 'नाम')}</label><input id="pn" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="field"><label className="lbl" htmlFor="pc">{L('City / district', 'शहर / ज़िला')}</label><input id="pc" className="input" value={city} onChange={(e) => setCity(e.target.value)} /></div>
        <p className="small muted" style={{ margin: 0 }}>{L('Email', 'ईमेल')}: {user.email} · {L('Account type', 'खाता प्रकार')}: {user.provider}</p>
        <div className="row"><button className="btn" onClick={() => { actions.updateUser({ name: name.trim() || user.name, city }); toast(L('Profile saved', 'प्रोफ़ाइल सहेजी')); }}>{L('Save profile', 'प्रोफ़ाइल सहेजें')}</button><button className="btn ghost" onClick={() => { actions.logout(); nav('/'); }}><Icon n="logout" s={16} />{L('Logout', 'लॉग आउट')}</button></div>
        <hr className="sep" /><h3>{L('Your data', 'आपका डेटा')}</h3>
        <p className="small muted">{L('Reports are private to your account and stored on this device. You can delete them at any time.', 'रिपोर्ट आपके खाते तक निजी हैं और इस डिवाइस पर हैं। कभी भी हटा सकते हैं।')}</p>
        <div className="row"><button className="btn ghost" onClick={() => { const b = new Blob([JSON.stringify(getState().reports.map(({ image, ...r }) => r), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-jansahayak-reports.json'; a.click(); }}><Icon n="download" s={16} />{L('Export my reports', 'मेरी रिपोर्ट निर्यात')}</button>
          <button className="btn ghost" style={{ color: '#DC2626' }} onClick={() => { if (confirm(L('Delete all your reports, saved resources and notifications? This cannot be undone.', 'सभी रिपोर्ट, सहेजे संसाधन और सूचनाएँ हटाएँ? यह वापस नहीं होगा।'))) { actions.deleteAllMyData(); toast(L('All your data was deleted', 'आपका सारा डेटा हटाया गया')); } }}><Icon n="trash" s={16} />{L('Delete all my data', 'मेरा सारा डेटा हटाएँ')}</button>
          {user.provider === 'local' && <button className="btn danger" onClick={() => { if (confirm(L('Delete your account and all its data from this device?', 'इस डिवाइस से खाता और उसका सारा डेटा हटाएँ?'))) { deleteLocalAccount(user.id); actions.logout(); nav('/'); } }}>{L('Delete account', 'खाता हटाएँ')}</button>}</div>
      </div>
      <div className="card"><h3>{L('Accessibility', 'पहुँच (एक्सेसिबिलिटी)')}</h3>
        <div className="field"><span className="lbl">{L('Language', 'भाषा')}</span><div className="row">{(['en', 'hi'] as const).map((l) => <button key={l} className={`chip ${s.lang === l ? 'on' : ''}`} onClick={() => actions.setSettings({ lang: l })}>{l === 'en' ? 'English' : 'हिन्दी'}</button>)}</div></div>
        <div className="field"><span className="lbl">{L('Theme', 'थीम')}</span><div className="row">{(['light', 'dark'] as const).map((t) => <button key={t} className={`chip ${s.theme === t ? 'on' : ''}`} onClick={() => actions.setSettings({ theme: t })}><Icon n={t === 'light' ? 'sun' : 'moon'} s={15} />{t === 'light' ? L('Light', 'हल्की') : L('Dark', 'गहरी')}</button>)}</div></div>
        <div className="field"><span className="lbl">{L('Text size', 'अक्षर आकार')}</span><div className="row">{([0, 1, 2] as const).map((f) => <button key={f} className={`chip ${s.font === f ? 'on' : ''}`} onClick={() => actions.setSettings({ font: f })} style={{ fontSize: 14 + f * 2 }}>A{['', '+', '++'][f]}</button>)}</div></div>
        <Toggle k="contrast" label={L('High contrast', 'उच्च कंट्रास्ट')} desc={L('Stronger text and borders', 'गहरे अक्षर और किनारे')} />
        <Toggle k="reducedMotion" label={L('Reduce motion', 'कम एनिमेशन')} desc={L('Turns off cinematic and decorative animation', 'सिनेमैटिक व सजावटी एनिमेशन बंद')} />
        <Toggle k="lowData" label={L('Low-bandwidth mode', 'कम डेटा मोड')} desc={L('Smaller photos, no on-device image model download', 'छोटी फ़ोटो, इमेज मॉडल डाउनलोड नहीं')} />
        <div className="field" style={{ marginTop: 14 }}><span className="lbl">{L('Reading voice', 'पढ़ने की आवाज़')}</span><VoiceToggle /></div>
        <button className="btn ghost" style={{ marginTop: 14 }} onClick={() => speak(L('To report a problem, press the plus button or New problem. Choose Speak, Scan or Describe. You will get three steps and verified helplines. Tick each step when done.', 'समस्या बताने के लिए प्लस बटन या नई समस्या दबाएँ। बोलें, स्कैन या लिखें चुनें। आपको तीन कदम और सत्यापित हेल्पलाइन मिलेंगी। हर कदम पूरा होने पर टिक करें।'), s.lang)}><Icon n="volume" s={16} />{L('Read instructions aloud', 'निर्देश सुनें')}</button>
        <button className="btn ghost" style={{ marginTop: 10, marginLeft: 8 }} onClick={() => { actions.setSettings({ guideDone: false }); nav('/app'); }}><Icon n="help" s={16} />{L('Replay welcome guide', 'स्वागत गाइड फिर देखें')}</button>
      </div>
    </div>
  </div>;
}
