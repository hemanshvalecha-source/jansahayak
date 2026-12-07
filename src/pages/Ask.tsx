import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import VoicePanel from '../components/Voice';
import ScanPanel, { SAMPLE_PHOTOS } from '../components/Scan';
import ResourceCard from '../components/ResourceCard';
import { CatIcon, confetti, TabPanel, Tabs } from '../components/ui';
import { VoiceToggle, WhatsAppButton } from '../components/Extras';
import { analyse, analyseLive, analyseRules, detectLanguage, liveAvailable, planFor, type Analysis, type PlanStep } from '../lib/engine';
import { CATS, catById } from '../lib/kb';
import { resById, type CatId } from '../lib/resources';
import { actions, useStore } from '../lib/store';
import { speak, stopSpeaking } from '../lib/media';
import { useL } from '../lib/i18n';

type Mode = 'voice' | 'scan' | 'text';
const STAGES: [string, string][] = [['Understanding the problem', 'समस्या को समझना'], ['Identifying its category', 'श्रेणी पहचानना'], ['Generating practical solutions', 'व्यावहारिक समाधान बनाना'], ['Finding verified resources', 'सत्यापित संसाधन खोजना'], ['Preparing the action plan', 'कार्य योजना तैयार करना']];
const URGENT_TXT: Record<string, [string, string]> = {
  selfharm: ['You matter. Please talk to someone right now: call Tele-MANAS 14416 (free, 24x7) or 112 if you are in immediate danger. Stay with someone you trust.', 'आप महत्वपूर्ण हैं। अभी किसी से बात करें: टेली-मानस 14416 (मुफ़्त, 24x7) या तुरंत खतरे में 112। किसी भरोसेमंद व्यक्ति के साथ रहें।'],
  medical: ['This may be a medical emergency. Call 112 now and follow the operator\'s instructions. Do not wait for an online plan.', 'यह मेडिकल आपातकाल हो सकता है। अभी 112 पर कॉल करें और ऑपरेटर के निर्देश मानें।'],
  fire: ['Move everyone to safety first, then call 112. Do not go back inside. For a gas leak, do not switch on lights or flames.', 'पहले सबको सुरक्षित जगह ले जाएँ, फिर 112 पर कॉल करें। अंदर वापस न जाएँ। गैस लीक में बिजली/आग न जलाएँ।'],
  violence: ['Get to a safe place and call 112 immediately. Your safety comes before any report.', 'सुरक्षित जगह जाएँ और तुरंत 112 पर कॉल करें। किसी भी रिपोर्ट से पहले आपकी सुरक्षा।'],
};

export default function Ask() {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const low = useStore((s) => s.settings.lowData); const nav = useNavigate(); const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>((params.get('mode') as Mode) || 'text'); const [text, setText] = useState(params.get('text') || '');
  const [tab, setTab] = useState('steps');
  const [stage, setStage] = useState(-1); const [res, setRes] = useState<Analysis | null>(null); const [input, setInput] = useState<'text' | 'voice' | 'image'>('text');
  const [image, setImage] = useState<string | null>(null); const [visionNote, setVisionNote] = useState<string>(''); const [visionScores, setVisionScores] = useState<{ issue: string | null; score: number }[] | null>(null);
  const [primary, setPrimary] = useState<CatId | null>(null); const [title, setTitle] = useState(''); const [steps, setSteps] = useState<PlanStep[] | null>(null); const [extra, setExtra] = useState(''); const [live, setLive] = useState(false); const [dlPct, setDlPct] = useState<number | null>(null); const [dlKind, setDlKind] = useState<'image' | 'text'>('image');
  const [overrideUrgent, setOverrideUrgent] = useState(false);
  useEffect(() => { liveAvailable().then((ok) => { setLive(ok); if (!ok && !low) { const go = () => import('../lib/semantic').then((m) => m.loadSemantic()).catch(() => {}); (window as any).requestIdleCallback ? (window as any).requestIdleCallback(go) : setTimeout(go, 1500); } }); }, []); // eslint-disable-line
  useEffect(() => { const m = params.get('mode') as Mode; if (m) setMode(m); if (params.get('text')) { setText(params.get('text')!); } }, [params]);
  const tick = async (i: number) => { setStage(i); await new Promise((r) => setTimeout(r, 220)); };

  async function run(t: string, src: 'text' | 'voice' | 'image', img?: string | null, sampleKey?: string | null) {
    stopSpeaking(); setRes(null); setSteps(null); setInput(src); setImage(img || null); setVisionNote(''); setVisionScores(null); setOverrideUrgent(false);
    await tick(0);
    let desc = t.trim();
    if (src === 'image' && img) {
      if (live) setVisionNote(L('Live AI vision is analysing the photo.', 'लाइव AI फ़ोटो का विश्लेषण कर रहा है।'));
      else if (sampleKey) { const s = SAMPLE_PHOTOS.find((x) => x.key === sampleKey)!; setVisionNote(L('Demonstration: this sample photo carries a pre-written label. Configure an AI key on the server for genuine image recognition.', 'डेमो: इस सैंपल फ़ोटो का लेबल पहले से लिखा है। असली पहचान के लिए सर्वर पर AI key जोड़ें।')); desc = `${s.text}. ${desc}`; }
      else if (!low) {
        try {
          const { classifyImage } = await import('../lib/clip');
          setDlKind('image'); const r = await classifyImage(img, (p) => setDlPct(p)); setDlPct(null); setVisionScores(r.top);
          if (r.best.issue && r.best.score >= 0.35) { desc = `${r.best.issue}. ${desc}`; setVisionNote(L(`On-device AI (CLIP, runs in your browser) sees something most similar to: ${r.best.issue}. Please confirm or correct.`, `डिवाइस पर AI (CLIP) को यह सबसे ज़्यादा इससे मिलता लगता है: ${r.best.issue}। कृपया पुष्टि करें या सुधारें।`)); }
          else setVisionNote(L('On-device AI is not sure what this photo shows, so it will not guess. Please describe it in a few words.', 'डिवाइस AI को फ़ोटो साफ़ समझ नहीं आई, इसलिए अनुमान नहीं लगाएगा। कृपया कुछ शब्दों में बताएँ।'));
        } catch { setDlPct(null); setVisionNote(L('The on-device image model could not load (offline or unsupported). Please describe the photo in words.', 'डिवाइस इमेज मॉडल लोड नहीं हुआ। कृपया फ़ोटो को शब्दों में बताएँ।')); }
      } else setVisionNote(L('Low-data mode is on, so the image model was not downloaded. Please describe the photo.', 'लो-डेटा मोड चालू है, इसलिए इमेज मॉडल डाउनलोड नहीं हुआ। कृपया फ़ोटो बताएँ।'));
    }
    await tick(1);
    let a: Analysis;
    const onModel = low ? undefined : (p: number) => { setDlKind('text'); setDlPct(p); };
    try { a = src === 'image' && live && img ? await analyseLive(desc || 'Photo of a problem', lang, img) : low ? analyseRules(desc || '', lang) : await analyse(desc || '', lang, null, onModel); }
    catch { a = analyseRules(desc, lang); }
    setDlPct(null);
    if (!t.trim() && src === 'image') a.summary = L('Photo report', 'फ़ोटो रिपोर्ट');
    await tick(2); await tick(3); await tick(4);
    setRes(a); setPrimary(a.primary); setTitle(a.title); setSteps(a.steps); setText(t); setStage(5);
  }
  const allRes = useMemo(() => [...new Set((steps || []).flatMap((s) => s.res))].map(resById).filter(Boolean), [steps]);
  useEffect(() => { setTab(steps ? 'steps' : 'summary'); }, [res, !!steps]); // eslint-disable-line

  function choosePrimary(c: CatId) {
    setPrimary(c); if (!res) return;
    if (res.engine === 'live' && res.steps) return; // live plan already considers all categories
    if (c === res.primary && res.steps) setSteps(res.steps);
    else if (c === res.primary && res.intentId) setSteps(planFor(res.intentId, c, lang));
    else if (steps || !res.needsClarification) setSteps(planFor(null, c, lang));
  }
  async function clarify() { const t = `${text} ${extra}`.trim(); setExtra(''); await run(t, input, image); }
  function save() {
    if (!res || !primary || !steps) return;
    const rep = actions.addReport({ title: title || res.title, description: text || res.summary, cat: primary, cats: [...new Set([primary, ...res.cats.map((c) => c.id)])], input, language: res.language || detectLanguage(text), engine: res.engine, steps, demo: false, image: image || undefined, imageNote: image ? L('Citizen-submitted photo (metadata removed).', 'नागरिक द्वारा भेजी फ़ोटो (मेटाडेटा हटाया गया)।') : undefined, urgent: res.urgent, followUps: res.followUps });
    confetti(); nav(`/plan/${rep.id}`);
  }
  const readAloud = () => { if (!res || !steps) return; speak(`${title}. ${steps.map((s, i) => `${L('Step', 'कदम')} ${i + 1}: ${s.title}. ${s.how}`).join(' ')}`, lang); };
  const demoRef = useRef(false);
  const liveDemo = async () => {
    setMode('text'); setStage(-1); demoRef.current = true;
    const ex = L('Garbage has not been picked up from our street for 5 days and it smells. Where do I complain?', 'हमारी गली से 5 दिन से कचरा नहीं उठा, बदबू आ रही है। शिकायत कहाँ करूँ?');
    for (let i = 2; i <= ex.length; i += 3) { setText(ex.slice(0, i)); await new Promise((r) => setTimeout(r, 16)); }
    setText(ex); await run(ex, 'text');
  };
  useEffect(() => { if (stage === 5 && demoRef.current && steps) { demoRef.current = false; setTimeout(readAloud, 600); } }, [stage, steps]); // eslint-disable-line
  useEffect(() => { if (params.get('demo')) liveDemo(); }, []); // eslint-disable-line
  const shareText = () => `${title}\n${(steps || []).map((s, i) => `${i + 1}. ${s.title}: ${s.how}`).join('\n')}\n\n${L('Plan made with JanSahayak AI', 'JanSahayak AI से बनी योजना')}: ${location.origin}`;

  return <div className="page route">
    <div className="page-h"><div><span className="eyebrow">SmartSense · SolutionAI</span><h1>{L('What problem are you facing?', 'आप किस समस्या का सामना कर रहे हैं?')}</h1></div>
      <span className={`badge ${live ? 'ok' : 'demo'}`}>{live ? L('Live AI connected', 'लाइव AI जुड़ा है') : L('On-device AI (no AI key on server)', 'डिवाइस पर AI (सर्वर पर AI key नहीं)')}</span></div>

    {stage === -1 && <>
      <div className="row between" style={{ marginBottom: 14 }}><span className="small muted">{L('New here? Watch it solve a real example in 10 seconds.', 'नए हैं? 10 सेकंड में एक असली उदाहरण देखें।')}</span><button className="btn demo-btn" onClick={liveDemo} disabled={stage >= 0 && stage < 5}><Icon n="play" s={16} />{L('Live demo', 'लाइव डेमो')}</button></div>
      <div className="modes" role="tablist">
        {([['voice', 'mic', L('Speak your problem', 'अपनी समस्या बोलें'), L('Hindi, English & more', 'हिन्दी, अंग्रेज़ी व अन्य')], ['scan', 'camera', L('Scan your problem', 'समस्या स्कैन करें'), L('Camera or upload', 'कैमरा या अपलोड')], ['text', 'pen', L('Describe your problem', 'समस्या लिखें'), L('In your own words', 'अपने शब्दों में')]] as const).map(([m, ic, t, s]) =>
          <button key={m} role="tab" aria-selected={mode === m} className={`mode ${mode === m ? 'on' : ''}`} onClick={() => setMode(m)}><span className="ic"><Icon n={ic} /></span><span><b>{t}</b><div className="tiny muted">{s}</div></span></button>)}
      </div>
      <div style={{ marginTop: 18 }} key={mode} className="route">
        {mode === 'voice' && <VoicePanel onDone={(t) => run(t, 'voice')} />}
        {mode === 'scan' && <div className="card"><ScanPanel busy={false} onImage={(img, k) => run(text, 'image', img, k)} /><div className="field" style={{ marginTop: 14 }}><label className="lbl" htmlFor="ctx">{L('Add context (optional)', 'संदर्भ जोड़ें (वैकल्पिक)')}</label><input id="ctx" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={L('e.g. near the bus stop, since last week', 'जैसे बस स्टॉप के पास, पिछले सप्ताह से')} /></div></div>}
        {mode === 'text' && <div className="card">
          <label className="lbl" htmlFor="desc">{L('Describe it in English, Hindi or Hinglish', 'अंग्रेज़ी, हिन्दी या हिंग्लिश में बताइए')}</label>
          <textarea id="desc" className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={L('e.g. Garbage has not been collected in our lane for 5 days and it smells.', 'जैसे: हमारी गली में 5 दिन से कचरा नहीं उठा और बदबू आ रही है।')} />
          <div className="row between" style={{ marginTop: 12 }}>
            <div className="row">{[L('Pothole near school since a week', 'स्कूल के पास एक हफ़्ते से गड्ढा'), L('I lost money in a UPI scam', 'UPI ठगी में पैसे गए'), 'Exam ka bahut tension hai', L('Need scholarship for class 11', 'कक्षा 11 के लिए छात्रवृत्ति चाहिए')].map((x) => <button key={x} className="chip small" onClick={() => setText(x)}>{x}</button>)}</div>
            <button className="btn lg" disabled={text.trim().length < 3} onClick={() => run(text, 'text')}><Icon n="sparkle" />{L('Understand & plan', 'समझें और योजना बनाएँ')}</button>
          </div>
        </div>}
      </div>
    </>}

    {stage >= 0 && stage < 5 && <div className="card pad-lg" style={{ maxWidth: 640, margin: '0 auto' }} aria-live="polite">
      <h3>{L('Working on it', 'काम चल रहा है')}</h3>
      {image && <div className="scan" style={{ marginBottom: 16, maxHeight: 260 }}><img src={image} alt="" /><div className="frame"><i /><i /><i /><i /></div><div className="beam" /></div>}
      <div className="stages">{STAGES.map(([en, hi], i) => <div key={i} className={`stg ${i < stage ? 'done' : i === stage ? 'on' : ''}`}><span className="s-ic">{i < stage && <Icon n="check" s={16} w={3} />}</span><span>{L(en, hi)}</span>{i === (dlKind === 'text' ? 1 : 0) && dlPct !== null && <span className="tiny muted">{dlKind === 'text' ? L('downloading the language model (first time only)', 'भाषा मॉडल डाउनलोड (केवल पहली बार)') : L('downloading image model', 'इमेज मॉडल डाउनलोड')} {dlPct}%</span>}</div>)}</div>
      <p className="tiny muted" style={{ marginTop: 12 }}>{L('Each stage completes when its real processing finishes.', 'हर चरण असली प्रोसेसिंग पूरी होने पर पूरा होता है।')}</p>
    </div>}

    {stage === 5 && res && <div style={{ maxWidth: 1040, margin: '0 auto' }}>
      {res.note && <div className="notice" style={{ marginBottom: 16 }}>{res.note}</div>}
      {res.urgent && !overrideUrgent && <div className="notice urgent stack" role="alert">
          <h2 style={{ fontSize: '1.6rem', margin: 0 }}>{L('Safety first', 'पहले सुरक्षा')}</h2>
          <p style={{ fontSize: '1.1rem', margin: 0 }}>{L(...URGENT_TXT[res.urgent])}</p>
          <div className="row"><a className="btn danger lg" href="tel:112"><Icon n="phone" />{L('Call 112', '112 पर कॉल करें')}</a>{res.urgent === 'selfharm' && <a className="btn lg" href="tel:14416"><Icon n="phone" />{L('Call Tele-MANAS 14416', 'टेली-मानस 14416')}</a>}</div>
          <button className="btn ghost sm" onClick={() => { setOverrideUrgent(true); setSteps(planFor(null, res.primary || 'safety', lang)); }}>{L('I am safe now, continue to a normal plan', 'मैं अब सुरक्षित हूँ, सामान्य योजना दिखाएँ')}</button>
        </div>}
      {!(res.urgent && !overrideUrgent) && <>
        <div style={{ marginBottom: 18 }}>{primary && <div className="cat-reveal" style={{ background: `linear-gradient(120deg, ${catById(primary).color}, var(--navy))` }}><CatIcon id={primary} s={54} /><div><div className="tiny" style={{ opacity: .8, letterSpacing: '.1em', textTransform: 'uppercase' }}>{L('Detected category', 'पहचानी गई श्रेणी')}</div><div style={{ fontFamily: 'var(--f-head)', fontWeight: 800, fontSize: '1.6rem' }}>{L(catById(primary).en, catById(primary).hi)}</div></div></div>}</div>
        <Tabs label={L('Your result', 'आपका परिणाम')} value={tab} onChange={setTab} tabs={[
          ...(steps ? [{ id: 'steps', label: L('3 Steps', '3 कदम'), icon: 'list', count: 3 }] : []),
          { id: 'summary', label: L('Summary', 'सारांश'), icon: 'sparkle' },
          { id: 'resources', label: L('Verified help', 'सत्यापित मदद'), icon: 'shield', count: allRes.length },
          ...(image || visionNote ? [{ id: 'photo', label: L('Photo', 'फ़ोटो'), icon: 'camera' }] : []),
        ]} />
        {tab === 'steps' && steps && <TabPanel id="steps"><div className="stack">
          <div className="row between"><div><h2 style={{ margin: 0, fontSize: '1.6rem' }}>{L('Your three steps', 'आपके तीन कदम')}</h2><p className="muted small" style={{ margin: '4px 0 0' }}>{L('Do them in order. Save the plan to tick them off later.', 'क्रम से करें। बाद में टिक करने के लिए योजना सहेजें।')}</p></div><div className="row"><VoiceToggle compact /><button className="btn ghost" onClick={readAloud}><Icon n="volume" s={16} />{L('Read aloud', 'सुनें')}</button></div></div>
          {steps.map((s, i) => <div key={i} className="step-big" style={{ animationDelay: `${i * 0.1}s` }}><span className="num">{i + 1}</span><div>
            <div className="row" style={{ gap: 8 }}><h3>{s.title}</h3>{s.time && <span className="badge">{s.time}</span>}</div>
            <p className="why">{s.desc}</p><p className="how">{s.how}</p>
            {s.res.length > 0 && <div className="row" style={{ marginTop: 10, gap: 6 }}>{s.res.map((id) => { const x = resById(id); return x && <button key={id} className="chip" onClick={() => setTab('resources')}><Icon n="shield" s={13} />{lang === 'hi' ? x.nameHi : x.name}</button>; })}</div>}
          </div></div>)}
          <p className="tiny muted" style={{ margin: 0 }}>{L('General guidance only. Not a medical diagnosis, legal advice or an official complaint.', 'केवल सामान्य मार्गदर्शन। यह चिकित्सीय निदान, कानूनी सलाह या आधिकारिक शिकायत नहीं है।')}</p>
        </div></TabPanel>}
        {tab === 'summary' && <TabPanel id="summary"><div className="stack">
          <div className="card pad-lg stack" style={{ gap: 18 }}>
            <div className="row between"><b>{L('Structured summary', 'संरचित सारांश')}</b><span className={`badge ${res.engine === 'rules' ? 'demo' : 'ok'}`}>{res.engine === 'live' ? L('Live AI', 'लाइव AI') : res.engine === 'semantic' ? L('On-device AI · meaning match', 'डिवाइस पर AI · अर्थ मिलान') : L('Keyword rules (demo)', 'कीवर्ड नियम (डेमो)')}</span></div>
            <div className="field" style={{ margin: 0 }}><label className="lbl" htmlFor="ttl">{L('Problem title (you can edit)', 'समस्या शीर्षक (बदल सकते हैं)')}</label><input id="ttl" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={90} /></div>
            <div className="field" style={{ margin: 0 }}><label className="lbl" htmlFor="d2">{L('Your description', 'आपका विवरण')}</label><textarea id="d2" className="input" style={{ minHeight: 80 }} value={text} onChange={(e) => setText(e.target.value)} /></div>
            <div className="kv">
              <div><div className="k">{L('Detected language', 'पहचानी गई भाषा')}</div><div><b>{res.language}</b>{input === 'voice' && <span className="muted"> · {L('speech transcript', 'आवाज़ से')}</span>}</div></div>
              <div><div className="k">{L('Why this category', 'यह श्रेणी क्यों')}</div><div>{res.engine !== 'live' ? (res.context.length ? res.context.map((c) => <span key={c} className="badge" style={{ margin: 2 }}>{c}</span>) : L('No keywords matched', 'कोई शब्द नहीं मिला')) : res.summary}</div></div>
              {res.missing.length > 0 && <div><div className="k">{L('Missing information', 'कमी वाली जानकारी')}</div><ul style={{ margin: '4px 0', paddingLeft: 18 }}>{res.missing.map((m) => <li key={m}>{m}</li>)}</ul></div>}
              {res.followUps.length > 0 && <div><div className="k">{L('Suggested follow-up questions', 'सुझाए गए सवाल')}</div><ul style={{ margin: '4px 0', paddingLeft: 18 }}>{res.followUps.map((m) => <li key={m}>{m}</li>)}</ul></div>}
            </div>
            
            <div><span className="small muted">{res.cats.length > 1 ? L('Several categories fit. Confirm the main one:', 'कई श्रेणियाँ मेल खाती हैं। मुख्य श्रेणी चुनें:') : L('Category correct? Change it if not:', 'श्रेणी सही है? नहीं तो बदलें:')}</span>
              <div className="row" style={{ marginTop: 8 }}>{CATS.map((c) => <button key={c.id} className={`chip ${primary === c.id ? 'on' : ''}`} onClick={() => choosePrimary(c.id)}><i className="dot" style={{ background: c.color }} />{L(c.en, c.hi)}{res.cats.some((x) => x.id === c.id) && primary !== c.id && <span className="tiny muted">· {L('suggested', 'सुझाया')}</span>}</button>)}</div></div>
          </div>
          {res.needsClarification && <div className="card stack" style={{ borderColor: 'var(--accent)' }}>
            <b>{L('A little more detail will give you a better plan', 'थोड़ी और जानकारी से बेहतर योजना बनेगी')}</b>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{res.followUps.map((f) => <li key={f}>{f}</li>)}</ul>
            <div className="row"><input className="input grow" value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={L('Add details…', 'विवरण जोड़ें…')} /><button className="btn" disabled={!extra.trim()} onClick={clarify}>{L('Update', 'अपडेट')}</button></div>
            {!steps && primary && <button className="btn ghost sm" onClick={() => setSteps(planFor(null, primary, lang))}>{L('Show a general plan for this category anyway', 'फिर भी इस श्रेणी की सामान्य योजना दिखाएँ')}</button>}
            {!primary && <p className="small muted" style={{ margin: 0 }}>{L('Or pick a category above to get a general plan.', 'या ऊपर श्रेणी चुनकर सामान्य योजना पाएँ।')}</p>}
          </div>}
        </div></TabPanel>}
        {tab === 'resources' && <TabPanel id="resources"><div className="stack">
          <p className="muted" style={{ margin: 0 }}>{L('Official helplines and portals linked to your steps. Each one shows its source and the date we checked it.', 'आपके कदमों से जुड़ी आधिकारिक हेल्पलाइन और पोर्टल। हर एक पर स्रोत और जाँच तिथि है।')}</p>
          {allRes.length ? <div className="grid g2">{allRes.map((r) => <ResourceCard key={r!.id} r={r!} />)}</div> : <p className="small muted">{L('Resources appear once the plan is ready.', 'योजना बनने पर संसाधन दिखेंगे।')}</p>}
        </div></TabPanel>}
        {tab === 'photo' && <TabPanel id="photo"><div className="grid g2" style={{ alignItems: 'start' }}>
          {image && <figure className="photo" style={{ margin: 0 }}><img src={image} alt={L('Submitted photo', 'भेजी गई फ़ोटो')} /><figcaption><span className="badge">{L('Your photo', 'आपकी फ़ोटो')}</span></figcaption></figure>}
          <div>{visionNote && <div className="notice info small"><b>VisionAI:</b> {visionNote}{visionScores && <div className="tiny muted" style={{ marginTop: 6 }}>{L('Model scores', 'मॉडल स्कोर')}: {visionScores.map((s) => `${s.issue || L('no civic issue', 'कोई समस्या नहीं')} ${Math.round(s.score * 100)}%`).join(' · ')}</div>}</div>}</div>
        </div></TabPanel>}
        <div className="actionbar">
          <span className="small muted">{steps ? L('Happy with the plan? Save it to track your progress.', 'योजना ठीक है? प्रगति के लिए सहेजें।') : L('Add details or pick a category to get your steps.', 'कदम पाने के लिए विवरण जोड़ें या श्रेणी चुनें।')}</span>
          <div className="row">{steps && <WhatsAppButton text={shareText()} label={L('Share', 'भेजें')} />}<button className="btn ghost" onClick={() => { setStage(-1); setRes(null); }}>{L('Start over', 'फिर से शुरू')}</button>{steps && <button className="btn lg teal" onClick={save}><Icon n="check" />{L('Save to my ActionMap', 'मेरे ActionMap में सहेजें')}</button>}</div>
        </div>
      </>}
    </div>}
    <style>{`@media (max-width: 960px){ .page > .grid{ grid-template-columns: 1fr !important } }`}</style>
  </div>;
}
