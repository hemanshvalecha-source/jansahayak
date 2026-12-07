import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { Footer } from '../components/Shell';
import { Counter, Magnetic, Photo, Reveal, useSpotlight } from '../components/ui';
import { Donut } from '../components/Charts';
import { analyseRules } from '../lib/engine';
import { CATS, catById } from '../lib/kb';
import { demoReports } from '../lib/demo';
import { RESOURCES } from '../lib/resources';
import { photo, srcSet } from '../lib/photos';
import { useStore } from '../lib/store';
import { useL } from '../lib/i18n';

function Particles() {
  const ref = useRef<HTMLCanvasElement>(null); const rm = useStore((s) => s.settings.reducedMotion || s.settings.lowData);
  useEffect(() => {
    if (rm) return; const c = ref.current!; const g = c.getContext('2d')!; let raf = 0, vis = true;
    const ps = Array.from({ length: 55 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .0004, vy: (Math.random() - .5) * .0004, r: Math.random() * 1.6 + .4 }));
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) loop(); }); io.observe(c);
    function loop() {
      if (!vis) return; const w = (c.width = c.clientWidth), h = (c.height = c.clientHeight); g.clearRect(0, 0, w, h);
      ps.forEach((p, i) => { p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1; g.fillStyle = 'rgba(165,243,252,.8)'; g.beginPath(); g.arc(p.x * w, p.y * h, p.r, 0, 7); g.fill();
        for (let j = i + 1; j < ps.length; j++) { const q = ps[j]; const d = Math.hypot((p.x - q.x) * w, (p.y - q.y) * h); if (d < 120) { g.strokeStyle = `rgba(99,102,241,${(1 - d / 120) * .35})`; g.beginPath(); g.moveTo(p.x * w, p.y * h); g.lineTo(q.x * w, q.y * h); g.stroke(); } } });
      raf = requestAnimationFrame(loop);
    }
    loop(); return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [rm]);
  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}

const EXAMPLES = { en: ['Garbage has not been collected in our lane for 5 days and it smells.', 'I lost 4,000 rupees in a fake KYC call, they took my OTP.', 'Board exam stress, I cannot sleep properly.'], hi: ['हमारी गली में 5 दिन से कचरा नहीं उठा, बदबू आ रही है।', 'फ़र्ज़ी KYC कॉल में OTP बताया और 4,000 रुपये कट गए।', 'बोर्ड परीक्षा का बहुत तनाव है, नींद नहीं आती।'] };
function DemoPreview() {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const [n, setN] = useState(0); const [typed, setTyped] = useState(''); const [stage, setStage] = useState(0);
  const text = EXAMPLES[lang][n % 3]; const a = analyseRules(text, lang);
  useEffect(() => {
    let i = 0; setTyped(''); setStage(0); const timers: any[] = [];
    const t = setInterval(() => { i++; setTyped(text.slice(0, i)); if (i >= text.length) { clearInterval(t); [1, 2, 3].forEach((s) => timers.push(setTimeout(() => setStage(s), s * 650))); timers.push(setTimeout(() => setN((x) => x + 1), 9000)); } }, 32);
    return () => { clearInterval(t); timers.forEach(clearTimeout); };
  }, [text]);
  const c = a.primary ? catById(a.primary) : null;
  return <div className="demo-preview" aria-label={L('Live demonstration of the rule-based engine', 'नियम-आधारित इंजन का लाइव प्रदर्शन')}>
    <div className="row between" style={{ marginBottom: 10 }}><span className="small" style={{ opacity: .8 }}><Icon n="sparkle" s={14} /> {L('Live preview', 'लाइव प्रीव्यू')}</span><span className="badge" style={{ background: 'rgb(255 255 255 / .1)', color: '#fff', borderColor: 'rgb(255 255 255 / .2)' }}>{L('Real on-device engine', 'असली ऑन-डिवाइस इंजन')}</span></div>
    <div className={`bubble ${stage === 0 ? 'caret' : ''}`}>{typed}</div>
    <div style={{ marginTop: 10 }}>
      <div className={`stage ${stage >= 1 ? 'done' : 'on'}`}><Icon n={stage >= 1 ? 'check' : 'dots'} s={16} />{L('Category', 'श्रेणी')}: {stage >= 1 && c ? <b style={{ color: '#A5F3FC' }}>{L(c.en, c.hi)}</b> : '…'}</div>
      <div className={`stage ${stage >= 2 ? 'done' : stage === 1 ? 'on' : ''}`}><Icon n={stage >= 2 ? 'check' : 'dots'} s={16} />{L('Three practical steps', 'तीन व्यावहारिक कदम')}</div>
    </div>
    {stage >= 2 && a.steps?.map((s, i) => <div key={i} className="stp" style={{ animationDelay: `${i * .12}s` }}><span className="num">{i + 1}</span><span>{s.title}</span></div>)}
    {stage >= 3 && a.steps && <div className="stp"><span className="num" style={{ background: 'var(--green)' }}><Icon n="phone" s={13} /></span><span className="small">{RESOURCES.filter((r) => a.steps!.some((s) => s.res.includes(r.id))).slice(0, 2).map((r) => r.phone?.[0] ? `${r.name.split(' (')[0].split(' –')[0]} ${r.phone[0]}` : r.name.split(' (')[0]).join(' · ')}</span></div>}
  </div>;
}

function Hero() {
  const L = useL(); const user = useStore((s) => s.user); const low = useStore((s) => s.settings.lowData);
  const to = (m: string) => (user ? `/ask?mode=${m}` : `/login?guest=1&next=${encodeURIComponent('/ask?mode=' + m)}`);
  const words = L('One problem. Three actions.', 'एक समस्या। तीन कदम।').split(' ');
  return <section className="hero">
    <div className="bg" style={{ backgroundImage: `url(${photo('aerial', low ? 900 : 2000)})` }} role="img" aria-label={L('Aerial view of a dense Indian city (illustrative photo)', 'घने भारतीय शहर का हवाई दृश्य (उदाहरण फ़ोटो)')} />
    <div className="shade" /><Particles />
    <div className="container content">
      <div>
        <span className="eyebrow" style={{ color: 'var(--cyan)' }}>{L('JanSahayak AI · for every citizen', 'JanSahayak AI · हर नागरिक के लिए')}</span>
        <h1 style={{ marginTop: 16 }}>{words.map((w, i) => <span key={i} className="split-word"><span style={{ animationDelay: `${0.08 * i}s` }}>{w}&nbsp;</span></span>)}<br /><span className="split-word"><span className="serif" style={{ animationDelay: '.45s' }}>{L('A better tomorrow.', 'एक बेहतर कल।')}</span></span></h1>
        <p className="lead" style={{ animation: 'fadeUp .9s .6s var(--ease) both' }}>{L('Describe your problem in your own language. Our intelligent platform helps you understand it, discover practical solutions and connect with trusted resources.', 'अपनी समस्या अपनी भाषा में बताइए। हमारा प्लेटफ़ॉर्म उसे समझने, व्यावहारिक समाधान खोजने और भरोसेमंद संसाधनों से जुड़ने में मदद करता है।')}</p>
        <div className="hero-actions" style={{ animation: 'fadeUp .9s .8s var(--ease) both' }}>
          <Magnetic to={to('voice')} className="btn white"><Icon n="mic" />{L('Speak Your Problem', 'अपनी समस्या बोलें')}</Magnetic>
          <Magnetic to={to('scan')} className="btn glass"><Icon n="camera" />{L('Scan Your Problem', 'समस्या स्कैन करें')}</Magnetic>
          <Magnetic to={to('text')} className="btn glass"><Icon n="pen" />{L('Describe Your Problem', 'समस्या लिखें')}</Magnetic>
        </div>
        <p className="small" style={{ marginTop: 18, opacity: .7 }}>{L('No sign-up needed for the demo · Emergency? Call', 'डेमो के लिए साइन-अप नहीं · आपातकाल? कॉल करें')} <a href="tel:112" style={{ color: '#fff' }}><b>112</b></a></p>
      </div>
      <div style={{ animation: 'fadeUp 1s 1s var(--ease) both' }}><DemoPreview /></div>
    </div>
    <div className="scroll-cue"><i />{L('Scroll', 'स्क्रॉल')}</div>
  </section>;
}

/* ---------- From World to You (scroll-driven, scrubbed, reversible, skippable) ---------- */
function ZoomStory() {
  const L = useL(); const rm = useStore((s) => s.settings.reducedMotion || s.settings.lowData); const root = useRef<HTMLDivElement>(null);
  const [lite] = useState(() => rm || innerWidth < 760 || (navigator as any).hardwareConcurrency < 4);
  const scenes = [
    { k: 'aerial2' as const, e: L('Scene 1 · The city', 'दृश्य 1 · शहर'), h: L('From the whole city…', 'पूरे शहर से…'), p: L('Millions of people, thousands of streets, schools and clinics.', 'लाखों लोग, हज़ारों गलियाँ, स्कूल और क्लिनिक।') },
    { k: 'community' as const, e: L('Scene 2 · The community', 'दृश्य 2 · समुदाय'), h: L('…to one neighbourhood…', '…एक मोहल्ले तक…'), p: L('Roads, schools, public spaces and health centres people rely on every day.', 'सड़कें, स्कूल, सार्वजनिक जगहें और स्वास्थ्य केंद्र।') },
    { k: 'pothole' as const, e: L('Scene 3 · Everyday problems', 'दृश्य 3 · रोज़ की समस्याएँ'), h: L('…to the problems in it…', '…उसकी समस्याओं तक…'), p: L('A pothole, uncollected garbage, a leaking pipe, a student without support.', 'गड्ढा, न उठा कचरा, रिसता पाइप, बिना सहारे का छात्र।') },
    { k: 'phone' as const, e: L('Scene 4 · You', 'दृश्य 4 · आप'), h: L('…to you, and one clear path.', '…आप तक, और एक साफ़ रास्ता।'), p: L('Speak, scan or type. Get three steps and the right official contact.', 'बोलिए, स्कैन या लिखिए। तीन कदम और सही आधिकारिक संपर्क पाइए।') },
  ];
  useLayoutEffect(() => {
    if (lite || !root.current) return; let ctx: any; let alive = true; let raf = 0; let stop = () => {};
    (async () => {
      const { gsap } = await import('gsap'); if (!alive) return;
      ctx = gsap.context(() => {
        const q = gsap.utils.selector(root.current);
        const tl = gsap.timeline({ paused: true });
        gsap.set(q('.s1'), { scale: 1 }); gsap.set([q('.s2'), q('.s3'), q('.s4')], { opacity: 0 }); gsap.set(q('.cap'), { opacity: 0, y: 40 }); gsap.set(q('.cap')[0], { opacity: 1, y: 0 });
        gsap.set(q('.panel'), { opacity: 0, y: 80, rotate: (i: number) => (i - 1) * 4 }); gsap.set(q('.phone'), { opacity: 0, y: 120, scale: .85 });
        tl.to(q('.s1'), { scale: 2.4, transformOrigin: '50% 60%', ease: 'none', duration: 2 }, 0)
          .to(q('.cap')[0], { opacity: 0, y: -40, duration: .5 }, .9)
          .to(q('.s2'), { opacity: 1, duration: .8 }, 1.2).fromTo(q('.s2 img'), { scale: 1.35 }, { scale: 1.05, ease: 'none', duration: 2 }, 1.2)
          .to(q('.cap')[1], { opacity: 1, y: 0, duration: .5 }, 1.6).to(q('.cap')[1], { opacity: 0, y: -40, duration: .5 }, 2.8)
          .to(q('.s3'), { opacity: 1, duration: .6 }, 3).to(q('.panel'), { opacity: 1, y: 0, rotate: 0, stagger: .2, duration: .8 }, 3.1)
          .to(q('.cap')[2], { opacity: 1, y: 0, duration: .5 }, 3.3).to(q('.cap')[2], { opacity: 0, y: -40, duration: .5 }, 4.6)
          .to(q('.panel'), { scale: .6, opacity: 0, y: -60, stagger: .08, duration: .6 }, 4.7)
          .to(q('.s4'), { opacity: 1, duration: .6 }, 4.8).fromTo(q('.s4 img'), { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'none' }, 4.8)
          .to(q('.phone'), { opacity: 1, y: 0, scale: 1, duration: .8 }, 5.3).to(q('.cap')[3], { opacity: 1, y: 0, duration: .5 }, 5.4)
          .to({}, { duration: .6 });
        // Progress comes straight from the section's live position (CSS sticky does the pinning),
        // so late-loading images, fonts or page transitions can never desync the story.
        const bar = q('.progress')[0] as HTMLElement; let cur = 0, target = 0;
        const measure = () => { const r = root.current!.getBoundingClientRect(); const span = r.height - innerHeight; target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0; };
        const loop = () => { cur += (target - cur) * 0.18; if (Math.abs(target - cur) < 0.0005) cur = target; tl.progress(cur); bar.style.width = `${cur * 100}%`; raf = requestAnimationFrame(loop); };
        measure(); cur = target; addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure); raf = requestAnimationFrame(loop);
        stop = () => { cancelAnimationFrame(raf); removeEventListener('scroll', measure); removeEventListener('resize', measure); };
      }, root);
    })();
    return () => { alive = false; stop(); ctx?.revert(); };
  }, [lite]);
  const skip = () => document.getElementById('mission')?.scrollIntoView({ behavior: rm ? 'auto' : 'smooth' });

  if (lite) return <section className="story" aria-label="From World to You"><div className="container story-lite">
    <span className="eyebrow" style={{ color: 'var(--cyan)' }}>From World to You</span>
    {scenes.map((s, i) => <Reveal key={i} className="scn"><img src={photo(s.k, 900)} alt="" loading="lazy" /><div><span className="eyebrow" style={{ color: 'var(--cyan)' }}>{s.e}</span><h2 style={{ color: '#fff' }}>{s.h}</h2><p style={{ color: 'rgb(255 255 255 / .8)' }}>{s.p}</p></div></Reveal>)}
  </div></section>;
  return <section className="story pinned" ref={root} aria-label="From World to You – scroll story">
    <div className="pin">
      <div className="scene s1"><img src={photo('aerial2', 2000)} srcSet={srcSet('aerial2')} sizes="100vw" alt={L('Aerial view of an Indian city roundabout', 'भारतीय शहर का हवाई दृश्य')} /><div className="tint" /></div>
      <div className="scene s2"><img src={photo('community', 2000)} alt={L('People in a busy neighbourhood', 'व्यस्त मोहल्ले में लोग')} /><div className="tint" /></div>
      <div className="scene s3" style={{ background: 'var(--navy)' }}><div className="panels">
        {([['pothole', L('Pothole', 'गड्ढा')], ['garbage', L('Garbage', 'कचरा')], ['leak', L('Water leakage', 'पानी रिसाव')], ['classroom', L('Education', 'शिक्षा')], ['doctor', L('Health awareness', 'स्वास्थ्य')], ['nightroad', L('Public safety', 'सुरक्षा')]] as const).map(([k, t]) => <div key={k} className="panel"><img src={photo(k, 700)} alt="" /><span>{t}</span></div>)}
      </div></div>
      <div className="scene s4"><img src={photo('phone', 2000)} alt={L('Hands holding a smartphone', 'स्मार्टफ़ोन पकड़े हाथ')} /><div className="tint" style={{ background: 'linear-gradient(90deg, rgb(8 20 38 / .85), rgb(8 20 38 / .2))' }} />
        <div className="phone"><div className="scr"><img src="/logo.png" alt="" style={{ height: 22, width: 'auto' }} /><b style={{ fontSize: '1rem' }}>{L('What problem are you facing?', 'आप किस समस्या का सामना कर रहे हैं?')}</b>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 10, minHeight: 70 }}>{L('Kachra 5 din se nahi utha…', 'कचरा 5 दिन से नहीं उठा…')}</div>
          {[['mic', L('Speak', 'बोलें')], ['camera', L('Scan', 'स्कैन')], ['pen', L('Describe', 'लिखें')]].map(([i, t]) => <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: i === 'mic' ? '#4F46E5' : '#EEF2F7', color: i === 'mic' ? '#fff' : '#081426', borderRadius: 12, padding: '10px 12px', fontWeight: 600 }}><Icon n={i} s={16} />{t}</div>)}
          <div style={{ background: '#DC2626', color: '#fff', borderRadius: 12, padding: 10, fontWeight: 700 }}>{L('Civic Issues', 'नागरिक समस्याएँ')} ✓</div>
        </div></div></div>
      {scenes.map((s, i) => <div key={i} className={`cap${i ? ' later' : ''}`}><span className="eyebrow">{s.e}</span><h2>{s.h}</h2><p>{s.p}</p></div>)}
      <button className="btn glass sm skip" onClick={skip}>{L('Skip intro', 'इंट्रो छोड़ें')}<Icon n="arrow" s={14} /></button>
      <div className="progress" />
    </div>
  </section>;
}

export default function Landing() {
  const L = useL(); const lang = useStore((s) => s.settings.lang); const user = useStore((s) => s.user); const spot = useSpotlight();
  const demo = demoReports('x', lang); const byCat = CATS.map((c) => ({ label: L(c.en, c.hi), value: demo.filter((r) => r.cat === c.id).length, color: c.color })).filter((d) => d.value);
  const feats: [string, string, string, string][] = [
    ['SmartSense AI', L('Automatic category detection', 'स्वचालित श्रेणी पहचान'), L('Understands English, Hindi, Hinglish and speech transcripts; shows why it chose a category and lets you correct it.', 'अंग्रेज़ी, हिन्दी, हिंग्लिश व आवाज़ समझता है; बताता है कि श्रेणी क्यों चुनी और आप सुधार सकते हैं।'), 'sparkle'],
    ['SolutionAI', L('Exactly three practical steps', 'ठीक तीन व्यावहारिक कदम'), L('Specific actions with how-to, a timeframe and verified contacts. Urgent situations get safety guidance first.', 'कैसे करें, समय-सीमा और सत्यापित संपर्क के साथ। आपात स्थिति में पहले सुरक्षा।'), 'list'],
    ['ResourceConnect', L('Verified resource finder', 'सत्यापित संसाधन खोज'), L('Every number and portal carries its official source and check date. Unverified items are clearly marked.', 'हर नंबर और पोर्टल का आधिकारिक स्रोत और जाँच तिथि। असत्यापित साफ़ चिह्नित।'), 'shield'],
    ['JanVaani AI', L('Voice in 13 Indian languages', '13 भारतीय भाषाओं में आवाज़'), L('Animated voice orb, live waveform and transcript you can edit. Read-aloud answers. Hindi and English fully supported.', 'एनिमेटेड ऑर्ब, लाइव वेवफ़ॉर्म और संपादन योग्य ट्रांसक्रिप्ट। उत्तर बोलकर।'), 'mic'],
    ['VisionAI', L('Photo-based reporting', 'फ़ोटो से रिपोर्ट'), L('Capture, crop and blur private details. On-device AI or live AI analysis, never fake detection boxes.', 'फ़ोटो लें, काटें, निजी विवरण धुंधला करें। ऑन-डिवाइस या लाइव AI, कोई नकली डिटेक्शन नहीं।'), 'camera'],
    ['ActionMap + ConnectNow', L('From plan to action', 'योजना से कार्रवाई तक'), L('Timeline with progress rings, notes and calendar reminders. An editable complaint draft and the verified portal to send it.', 'प्रगति रिंग, नोट और कैलेंडर रिमाइंडर। संपादन योग्य शिकायत ड्राफ़्ट और सत्यापित पोर्टल।'), 'map'],
    ['ImpactMap 3D', L('Your community in 3D', '3D में आपका समुदाय'), L('A miniature city with schools, hospitals and parks, and anonymised issue markers by category.', 'स्कूल, अस्पताल व पार्क वाला लघु शहर, और श्रेणी अनुसार गुमनाम मार्कर।'), 'cube'],
    ['Sahayak Live', L('An assistant that actually helps', 'सच में मदद करने वाला सहायक'), L('Ask by voice or text, get follow-up questions, check your progress, jump to the right page.', 'आवाज़ या टेक्स्ट से पूछें, प्रगति जानें, सही पेज पर जाएँ।'), 'help'],
  ];
  const faq: [string, string][] = [
    [L('Is this an official government service?', 'क्या यह आधिकारिक सरकारी सेवा है?'), L('No. JanSahayak AI guides you to official services and drafts your request, but it never files a complaint for you or claims one was filed.', 'नहीं। JanSahayak आपको आधिकारिक सेवाओं तक ले जाता है और अनुरोध का ड्राफ़्ट बनाता है, पर खुद शिकायत दर्ज नहीं करता।')],
    [L('Where do the helpline numbers come from?', 'हेल्पलाइन नंबर कहाँ से आते हैं?'), L('Only from official or institutional web pages. Each card links to its source and shows the date we checked it. The AI cannot add new numbers.', 'केवल आधिकारिक वेब पेजों से। हर कार्ड पर स्रोत लिंक और जाँच तिथि है। AI नए नंबर नहीं जोड़ सकता।')],
    [L('Is it real AI?', 'क्या यह असली AI है?'), L('When an AI key is configured on the server, a large language model analyses your problem and photos. Without it, a transparent rule-based engine and an on-device image model are used, and every result says which one produced it.', 'सर्वर पर AI key होने पर बड़ा भाषा मॉडल विश्लेषण करता है। बिना key, पारदर्शी नियम-आधारित इंजन और ऑन-डिवाइस इमेज मॉडल, और हर परिणाम बताता है कि किसने बनाया।')],
    [L('Can it give medical or legal advice?', 'क्या यह चिकित्सीय या कानूनी सलाह देता है?'), L('No. It never diagnoses, prescribes or promises legal outcomes. For emergencies it tells you to call 112 first.', 'नहीं। यह निदान, दवा या कानूनी परिणाम का वादा नहीं करता। आपात स्थिति में पहले 112।')],
    [L('What happens to my data?', 'मेरे डेटा का क्या होता है?'), L('Reports stay private to your account. Photos are re-encoded to remove location data. You can export or delete everything from Settings.', 'रिपोर्ट आपके खाते तक निजी रहती हैं। फ़ोटो से लोकेशन डेटा हटता है। सेटिंग्स से सब निर्यात या हटा सकते हैं।')],
    [L('Do I need to type?', 'क्या टाइप करना ज़रूरी है?'), L('No. You can speak or take a photo, confirm with a tap, tick steps and listen to the plan read aloud.', 'नहीं। बोलें या फ़ोटो लें, टैप से पुष्टि करें, कदम टिक करें और योजना सुनें।')],
  ];
  return <div>
    <Hero />
    <ZoomStory />
    <section className="section" id="mission"><div className="container grid g2" style={{ alignItems: 'center', gap: 50 }}>
      <Reveal><span className="eyebrow">{L('Our mission', 'हमारा मिशन')}</span><h2>{L('Help is out there. ', 'मदद मौजूद है। ')}<span className="serif">{L('Finding it shouldn\'t be the hard part.', 'उसे ढूँढना मुश्किल नहीं होना चाहिए।')}</span></h2>
        <p className="lead">{L('India has helplines for fraud, portals for grievances and free courses for students. But when a pipe bursts or an exam feels impossible, most people don\'t know which door to knock on. JanSahayak listens in your language and shows the next three doors.', 'भारत में ठगी की हेल्पलाइन, शिकायत पोर्टल और मुफ़्त कोर्स हैं। पर जब पाइप फटे या परीक्षा कठिन लगे, तो लोग नहीं जानते किस दरवाज़े पर जाएँ। JanSahayak आपकी भाषा में सुनता है और अगले तीन दरवाज़े दिखाता है।')}</p>
        <div className="grid g3" style={{ marginTop: 24 }}>{[[CATS.length, L('problem categories', 'समस्या श्रेणियाँ')], [RESOURCES.filter((r) => r.status === 'verified').length, L('verified resources', 'सत्यापित संसाधन')], [13, L('voice languages', 'आवाज़ भाषाएँ')]].map(([n, l]) => <div key={l as string}><div style={{ fontFamily: 'var(--f-head)', fontWeight: 800, fontSize: '2.4rem' }}><Counter to={n as number} /></div><div className="small muted">{l}</div></div>)}</div>
        <p className="tiny muted">{L('These are counts of what the app contains, not impact claims.', 'ये ऐप की सामग्री की गिनती हैं, प्रभाव के दावे नहीं।')}</p></Reveal>
      <Reveal delay={.15} className="mosaic"><Photo k="kids" alt={L('Children in a classroom', 'कक्षा में बच्चे')} caption={L('Education', 'शिक्षा')} /><Photo k="doctor" alt={L('Health worker with a stethoscope', 'स्टेथोस्कोप के साथ स्वास्थ्यकर्मी')} caption={L('Health awareness', 'स्वास्थ्य जागरूकता')} /><Photo k="sweeper" alt={L('Sanitation worker with a cart', 'सफ़ाई कर्मी')} caption={L('Civic services', 'नागरिक सेवाएँ')} /></Reveal>
    </div></section>

    <section className="section" style={{ background: 'var(--card)', borderBlock: '1px solid var(--line)' }}><div className="container">
      <Reveal><span className="eyebrow">{L('How it works', 'कैसे काम करता है')}</span><h2>{L('Three moments, ', 'तीन पल, ')}<span className="serif">{L('one path forward', 'एक रास्ता')}</span></h2></Reveal>
      <div className="steps3" style={{ marginTop: 30 }}>{[[L('Tell', 'बताइए'), L('Speak in Hindi or English, snap a photo, or type a sentence. No forms.', 'हिन्दी या अंग्रेज़ी में बोलिए, फ़ोटो लीजिए या एक वाक्य लिखिए।')], [L('Understand', 'समझिए'), L('SmartSense names the category and what is missing. You confirm or correct it.', 'SmartSense श्रेणी और कमी बताता है। आप पुष्टि करते हैं।')], [L('Act', 'कदम उठाइए'), L('Three steps, verified contacts, a complaint draft and a PDF. Tick them off as you go.', 'तीन कदम, सत्यापित संपर्क, शिकायत ड्राफ़्ट और PDF।')]].map(([t, d], i) => <Reveal key={i} delay={i * .12}><div className="k">0{i + 1}</div><h3 style={{ fontSize: '1.4rem' }}>{t}</h3><p className="muted">{d}</p></Reveal>)}</div>
      <div className="row" style={{ marginTop: 20 }}><Link to="/how" className="btn ghost">{L('See the full walkthrough', 'पूरा विवरण देखें')}<Icon n="arrow" s={16} /></Link></div>
    </div></section>

    <section className="section"><div className="container">
      <div className="grid g2" style={{ alignItems: 'end', marginBottom: 20 }}><Reveal><span className="eyebrow">{L('Features', 'विशेषताएँ')}</span><h2>{L('Built for real problems, ', 'असली समस्याओं के लिए, ')}<span className="serif">{L('not for show', 'दिखावे के लिए नहीं')}</span></h2></Reveal>
        <Reveal delay={.1}><p className="lead">{L('Every feature feeds the same loop: understand the problem, act on three steps, reach the right service.', 'हर फ़ीचर एक ही चक्र में: समस्या समझें, तीन कदम उठाएँ, सही सेवा तक पहुँचें।')}</p></Reveal></div>
      {feats.map(([n, t, d, ic], i) => <Reveal key={n} className="feat-row" delay={Math.min(i, 3) * .05}><span className="n">{String(i + 1).padStart(2, '0')}</span><div className="row" style={{ alignItems: 'start' }}><span className="cat-ico" style={{ background: 'var(--navy)' }}><Icon n={ic} s={20} /></span><div><h3 style={{ margin: 0 }}>{n}</h3><span className="small muted">{t}</span></div></div><p className="muted" style={{ margin: 0 }}>{d}</p></Reveal>)}
    </div></section>

    <section className="section band"><div className="container grid g2" style={{ alignItems: 'center', gap: 50 }}>
      <Reveal><span className="eyebrow" style={{ color: 'var(--cyan)' }}>{L('Community impact', 'सामुदायिक प्रभाव')}</span><h2>{L('Every report adds to a ', 'हर रिपोर्ट जुड़ती है ')}<span className="serif">{L('shared picture', 'साझा तस्वीर में')}</span></h2>
        <p className="lead">{L('Anonymised categories show where help is needed most. Below is the dashboard working on 12 fictional demo reports, computed live in your browser.', 'गुमनाम श्रेणियाँ दिखाती हैं कि मदद कहाँ सबसे ज़्यादा चाहिए। नीचे 12 काल्पनिक डेमो रिपोर्ट पर डैशबोर्ड चल रहा है।')}</p>
        <div className="row"><Link className="btn white" to="/impact">{L('Explore community impact', 'सामुदायिक प्रभाव देखें')}</Link><span className="badge" style={{ background: 'rgb(255 255 255 / .1)', color: '#fff' }}>{L('Demonstration data', 'डेमो डेटा')}</span></div></Reveal>
      <Reveal delay={.15}><div className="card spot" {...spot} style={{ background: '#0E1A2E', borderColor: '#1F2F47', color: '#E8EEF7' }}>
        <Donut data={byCat} size={230} center={<div><b style={{ fontSize: '2rem', fontFamily: 'var(--f-head)' }}>{demo.length}</b><div className="tiny" style={{ opacity: .7 }}>{L('demo reports', 'डेमो रिपोर्ट')}</div></div>} />
        <div className="legend" style={{ justifyContent: 'center', marginTop: 16, color: '#E8EEF7' }}>{byCat.map((d) => <span key={d.label}><i className="dot" style={{ background: d.color }} />{d.label} <b>{d.value}</b></span>)}</div>
      </div></Reveal>
    </div></section>

    <section className="section"><div className="container">
      <Reveal><span className="eyebrow">{L('What change looks like', 'बदलाव कैसा दिखता है')}</span><h2>{L('Small steps, ', 'छोटे कदम, ')}<span className="serif">{L('visible results', 'दिखते नतीजे')}</span></h2></Reveal>
      <div className="grid g3" style={{ marginTop: 24 }}>
        <Reveal><Photo k="garbage2" alt={L('Garbage on a street', 'सड़क पर कचरा')} caption={L('A problem gets reported', 'समस्या बताई गई')} style={{ height: 300 }} /></Reveal>
        <Reveal delay={.1}><Photo k="villagers" alt={L('People sitting together outdoors', 'साथ बैठे लोग')} caption={L('Neighbours act together', 'पड़ोसी साथ आए')} style={{ height: 300 }} /></Reveal>
        <Reveal delay={.2}><Photo k="cleanAlley" alt={L('A clean lane', 'साफ़ गली')} caption={L('A well-kept public space', 'साफ़ सार्वजनिक जगह')} style={{ height: 300 }} /></Reveal>
      </div>
      <p className="tiny muted" style={{ marginTop: 10 }}>{L('Illustrative stock photos (Unsplash), not before/after evidence of a real case.', 'उदाहरण स्टॉक फ़ोटो (Unsplash), किसी असली मामले के पहले/बाद के सबूत नहीं।')}</p>
    </div></section>

    <section className="section" style={{ background: 'var(--card)', borderTop: '1px solid var(--line)' }}><div className="container grid g2" style={{ gap: 50 }}>
      <Reveal><span className="eyebrow">FAQ</span><h2>{L('Honest answers', 'सीधे जवाब')}</h2><p className="lead">{L('What JanSahayak does, and just as importantly, what it does not do.', 'JanSahayak क्या करता है, और क्या नहीं करता।')}</p></Reveal>
      <div className="faq">{faq.map(([q, a], i) => <details key={i} open={i === 0}><summary>{q}</summary><div>{a}</div></details>)}</div>
    </div></section>

    <section className="section band" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      <img src={photo('cityGreen', 1600)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: .18 }} loading="lazy" />
      <div className="container" style={{ position: 'relative' }}><Reveal><h2 style={{ fontSize: 'clamp(2rem,5vw,3.6rem)' }}>{L('Every problem deserves ', 'हर समस्या के लिए ')}<span className="serif" style={{ color: '#A5F3FC' }}>{L('a path forward.', 'एक रास्ता।')}</span></h2>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}><Magnetic to={user ? '/ask' : '/login?guest=1&next=/ask'} className="btn white lg"><Icon n="sparkle" />{L('Try it now, free', 'अभी आज़माएँ, मुफ़्त')}</Magnetic><Link to="/signup" className="btn glass lg">{L('Create an account', 'खाता बनाएँ')}</Link></div></Reveal></div>
    </section>
    <Footer />
  </div>;
}
