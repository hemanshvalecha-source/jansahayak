// Sahayak Live: conversational assistant. Live LLM when configured on the server, otherwise a transparent rule-based helper.
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { analyseRules, liveAvailable } from '../lib/engine';
import { catById } from '../lib/kb';
import { RESOURCES } from '../lib/resources';
import { getState, useStore } from '../lib/store';
import { createRecognizer, speak, speechSupported, stopSpeaking } from '../lib/media';
import { useL } from '../lib/i18n';
import { VoiceToggle } from './Extras';

interface Msg { role: 'user' | 'a'; text: string; action?: { label: string; to: string } }

function ruleReply(q: string, lang: 'en' | 'hi'): Msg {
  const hi = lang === 'hi'; const t = q.toLowerCase(); const s = getState(); const reps = s.reports;
  const go = (to: string, en: string, h: string): Msg => ({ role: 'a', text: hi ? h : en, action: { label: hi ? 'खोलें' : 'Open', to } });
  if (/^(hi|hello|namaste|नमस्ते|hey)\b/.test(t) || /help|madad|मदद|what can you/.test(t)) return { role: 'a', text: hi ? 'नमस्ते! मैं आपकी समस्या समझकर तीन कदम, सत्यापित हेल्पलाइन और आपकी रिपोर्ट की प्रगति बता सकता हूँ। अपनी समस्या लिखें या बोलें।' : 'Namaste! I can understand your problem, suggest three steps, point you to verified helplines, and explain progress on your saved reports. Type or speak your problem.' };
  if (/progress|status|my report|meri report|मेरी रिपोर्ट|प्रगति/.test(t)) {
    if (!reps.length) return go('/ask', 'You have no saved reports yet. Want to report a problem?', 'अभी कोई रिपोर्ट नहीं है। समस्या बताना चाहेंगे?');
    const done = reps.filter((r) => r.status === 'completed').length; const open = reps.filter((r) => r.status !== 'completed');
    const next = open[0]; const nextStep = next?.steps.find((x) => !x.done);
    return go(next ? `/plan/${next.id}` : '/reports', `You have ${reps.length} reports: ${done} completed, ${open.length} in progress.${next ? ` Next up on "${next.title}": ${nextStep?.title}.` : ''}`, `आपकी ${reps.length} रिपोर्ट हैं: ${done} पूरी, ${open.length} जारी।${next ? ` "${next.title}" का अगला कदम: ${nextStep?.title}।` : ''}`);
  }
  const pages: [RegExp, string, string, string][] = [[/3d|map|impact|नक्शा/, '/impact-map', 'Opening the 3D ImpactMap.', '3D इम्पैक्टमैप खोल रहे हैं।'], [/chart|analytic|graph|विश्लेषण/, '/analytics', 'Here are your analytics charts.', 'आपके विश्लेषण चार्ट।'], [/setting|font|contrast|theme|सेटिंग/, '/settings', 'Accessibility and profile settings are here.', 'पहुँच व प्रोफ़ाइल सेटिंग्स यहाँ हैं।'], [/pdf|download/, '/reports', 'Open any report and press "PDF report".', 'कोई भी रिपोर्ट खोलें और "PDF रिपोर्ट" दबाएँ।']];
  for (const [re, to, en, h] of pages) if (re.test(t)) return go(to, en, h);
  if (/helpline|number|contact|हेल्पलाइन|नंबर|resource/.test(t)) {
    const a = analyseRules(q, lang); const ids = new Set(a.primary ? RESOURCES.filter((r) => r.cats.includes(a.primary!) && r.status === 'verified').slice(0, 3).map((r) => r.id) : ['erss112', 'cpgrams']);
    const list = RESOURCES.filter((r) => ids.has(r.id)).map((r) => `• ${hi ? r.nameHi : r.name}${r.phone ? ' — ' + r.phone[0] : ''}`).join('\n');
    return go('/resources', (hi ? 'सत्यापित संसाधन:\n' : 'Verified resources:\n') + list, (hi ? 'सत्यापित संसाधन:\n' : 'Verified resources:\n') + list);
  }
  const a = analyseRules(q, lang);
  if (a.urgent) return go('/resources', hi ? 'यह आपात स्थिति लगती है। अभी 112 पर कॉल करें।' + (a.urgent === 'selfharm' ? ' आप अकेले नहीं हैं — टेली-मानस 14416 पर 24x7 बात कर सकते हैं।' : '') : 'This sounds urgent. Please call 112 now.' + (a.urgent === 'selfharm' ? ' You are not alone: Tele-MANAS 14416 is free and available 24x7.' : ''), '');
  if (a.steps && a.primary) {
    const c = catById(a.primary);
    return { role: 'a', text: hi ? `यह "${c.hi}" श्रेणी लगती है (${a.title})। पहला कदम: ${a.steps[0].title} — ${a.steps[0].how}` : `This looks like ${c.en} (${a.title}). First step: ${a.steps[0].title}. ${a.steps[0].how}`, action: { label: hi ? 'पूरी योजना बनाएँ' : 'Create full plan', to: `/ask?text=${encodeURIComponent(q)}` } };
  }
  return { role: 'a', text: (hi ? 'थोड़ा और बताइए: ' : 'Tell me a little more: ') + a.followUps.join(' ') };
}

export default function Sahayak({ full }: { full?: boolean }) {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const user = useStore((s) => s.user); const nav = useNavigate(); const loc = useLocation();
  const [open, setOpen] = useState(!!full); const [msgs, setMsgs] = useState<Msg[]>([]); const [q, setQ] = useState(''); const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'idle' | 'listen' | 'think' | 'speak'>('idle'); const [voiceOut, setVoiceOut] = useState(false); const [live, setLive] = useState(false); const [err, setErr] = useState('');
  const body = useRef<HTMLDivElement>(null); const rec = useRef<any>(null);
  useEffect(() => { liveAvailable().then(setLive); }, []);
  useEffect(() => { body.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs, busy]);
  useEffect(() => { if (!msgs.length) setMsgs([{ role: 'a', text: L('Namaste! I am Sahayak. Describe a problem, ask for a helpline, or ask "what is my progress?"', 'नमस्ते! मैं सहायक हूँ। समस्या बताइए, हेल्पलाइन पूछिए, या पूछिए "मेरी प्रगति क्या है?"') }]); }, [lang]); // eslint-disable-line
  if (!full && (loc.pathname === '/assistant' || !user)) return null;

  async function send(text: string) {
    if (!text.trim() || busy) return; setErr(''); const next = [...msgs, { role: 'user' as const, text: text.trim() }]; setMsgs(next); setQ(''); setBusy(true); setMode('think');
    let reply: Msg;
    try {
      if (live) {
        const ctx = getState().reports.slice(0, 8).map((r) => ({ id: r.id, title: r.title, category: r.cat, status: r.status, steps: r.steps.map((s) => ({ t: s.title, done: s.done })) }));
        const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task: 'chat', lang, context: ctx, messages: next.map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text })) }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error);
        reply = { role: 'a', text: j.reply, action: j.createReport ? { label: L('Create report', 'रिपोर्ट बनाएँ'), to: `/ask?text=${encodeURIComponent(j.createReport)}` } : j.navigate ? { label: L('Open', 'खोलें'), to: j.navigate } : undefined };
      } else { await new Promise((r) => setTimeout(r, 450)); reply = ruleReply(text, lang); }
    } catch { reply = ruleReply(text, lang); setErr(L('Live AI is unavailable right now; answered with the rule-based helper.', 'लाइव AI अभी उपलब्ध नहीं; नियम-आधारित सहायक ने उत्तर दिया।')); }
    setMsgs((m) => [...m, reply]); setBusy(false);
    if (voiceOut && speak(reply.text, lang, { start: () => setMode('speak'), end: () => setMode('idle') })) return; setMode('idle');
  }
  function listen() {
    if (mode === 'listen') { rec.current?.stop(); return; }
    stopSpeaking(); let finalText = '';
    const r = createRecognizer(lang === 'hi' ? 'hi-IN' : 'en-IN', (f, i) => { finalText = f; setQ(f + (i ? ' ' + i : '')); }, () => { setMode('idle'); if (finalText) send(finalText); }, (e) => { setMode('idle'); if (e === 'not-allowed') setErr(L('Microphone permission denied.', 'माइक अनुमति नहीं मिली।')); });
    if (!r) return; r.continuous = false; rec.current = r; setMode('listen'); setVoiceOut(true); r.start();
  }
  const sugg = [L('What is my progress?', 'मेरी प्रगति क्या है?'), L('Garbage not collected for 5 days', '5 दिन से कचरा नहीं उठा'), L('Helpline for online fraud', 'ऑनलाइन ठगी की हेल्पलाइन'), L('Open the 3D map', '3D नक्शा खोलें')];

  const panel = <section className={`sl ${full ? 'full' : ''}`} aria-label="Sahayak Live">
    <div className="sl-head">
      <div className={`orb ${mode === 'think' ? 'think' : mode === 'speak' ? 'speak' : mode === 'idle' ? 'idle' : ''}`}><div className="core" /></div>
      <div className="grow"><b>Sahayak Live</b><div className="tiny" style={{ opacity: .75 }}>{mode === 'listen' ? L('Listening…', 'सुन रहा है…') : mode === 'think' ? L('Thinking…', 'सोच रहा है…') : mode === 'speak' ? L('Speaking…', 'बोल रहा है…') : live ? L('Live AI', 'लाइव AI') : L('Rule-based helper (demo mode)', 'नियम-आधारित सहायक (डेमो)')}</div></div>
      <button className="icon-btn" style={{ background: 'transparent', color: '#fff', borderColor: 'rgb(255 255 255 / .2)' }} aria-pressed={voiceOut} aria-label={L('Read replies aloud', 'उत्तर बोलकर सुनाएँ')} onClick={() => { setVoiceOut(!voiceOut); stopSpeaking(); }}><Icon n="volume" s={18} /></button>
      <button className="icon-btn" style={{ background: 'transparent', color: '#fff', borderColor: 'rgb(255 255 255 / .2)' }} aria-label={L('Clear conversation', 'बातचीत साफ़ करें')} onClick={() => setMsgs([])}><Icon n="trash" s={18} /></button>
      {!full && <button className="icon-btn" style={{ background: 'transparent', color: '#fff', borderColor: 'rgb(255 255 255 / .2)' }} aria-label={L('Close', 'बंद')} onClick={() => setOpen(false)}><Icon n="x" s={18} /></button>}
    </div>
    {voiceOut && <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--line)' }}><VoiceToggle compact /></div>}
    <div className="sl-body" ref={body} aria-live="polite">
      {msgs.map((m, i) => <div key={i} className={`msg ${m.role === 'user' ? 'u' : 'a'}`} style={{ whiteSpace: 'pre-line' }}>{m.text}
        {m.action && <div style={{ marginTop: 8 }}><button className="btn sm" onClick={() => { nav(m.action!.to); if (!full) setOpen(false); }}>{m.action.label}<Icon n="arrow" s={14} /></button></div>}</div>)}
      {busy && <div className="msg a"><span className="typing"><i /><i /><i /></span></div>}
      {err && <p className="tiny muted">{err}</p>}
      {msgs.length <= 1 && <div className="sugg">{sugg.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>}
    </div>
    <form className="sl-foot" onSubmit={(e) => { e.preventDefault(); send(q); }}>
      {speechSupported() && <button type="button" className="icon-btn" onClick={listen} aria-label={L('Speak', 'बोलें')} style={mode === 'listen' ? { background: '#EF4444', color: '#fff' } : undefined}><Icon n="mic" s={18} /></button>}
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Ask anything…', 'कुछ भी पूछें…')} aria-label={L('Message', 'संदेश')} maxLength={600} />
      <button className="btn" disabled={!q.trim() || busy} aria-label={L('Send', 'भेजें')}><Icon n="send" s={18} /></button>
    </form>
  </section>;
  if (full) return panel;
  return <>{open && panel}<button className="sl-fab" aria-label={L('Open Sahayak Live assistant', 'सहायक लाइव खोलें')} aria-expanded={open} onClick={() => setOpen(!open)}><span className="mini-orb" /></button></>;
}
