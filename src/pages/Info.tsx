import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { Footer } from '../components/Shell';
import { Photo, Reveal } from '../components/ui';
import { GuestButton } from './Auth';
import { useL } from '../lib/i18n';
import type { PhotoKey } from '../lib/photos';

function Head({ eyebrow, title, serif, lead, k }: { eyebrow: string; title: string; serif: string; lead: string; k: PhotoKey }) {
  return <section className="section phead" style={{ paddingTop: 120, paddingBottom: 40 }}><div className="container grid g2" style={{ alignItems: 'center', gap: 40 }}>
    <Reveal><span className="eyebrow">{eyebrow}</span><h1 style={{ fontSize: 'clamp(2rem,4.5vw,3.4rem)' }}>{title} <span className="serif">{serif}</span></h1><p className="lead">{lead}</p></Reveal>
    <Reveal delay={.15}><Photo k={k} alt="" style={{ height: 340 }} /></Reveal></div></section>;
}

export function How() {
  const L = useL();
  const steps: [string, string, string, PhotoKey][] = [
    ['mic', L('1. Tell us your problem', '1. अपनी समस्या बताइए'), L('Press Speak, Scan or Describe. JanVaani records only while you hold the session open and shows a live transcript you can edit. VisionAI lets you crop or blur private details before analysis.', 'बोलें, स्कैन या लिखें दबाएँ। JanVaani केवल रिकॉर्डिंग के दौरान सुनता है और संपादन योग्य ट्रांसक्रिप्ट दिखाता है। VisionAI में विश्लेषण से पहले निजी विवरण काट या धुंधला कर सकते हैं।'), 'phone2'],
    ['sparkle', L('2. SmartSense understands it', '2. SmartSense समझता है'), L('It detects the language, the category (Education, Health Awareness, Public Safety, Civic Issues, Environment, Public Services or Other), what information is missing and which follow-up questions to ask. If several categories fit, you choose the main one.', 'यह भाषा, श्रेणी, कमी वाली जानकारी और सवाल पहचानता है। कई श्रेणियाँ हों तो आप मुख्य चुनते हैं।'), 'street'],
    ['list', L('3. SolutionAI plans three steps', '3. SolutionAI तीन कदम बनाता है'), L('Each step has a title, a simple reason, instructions, an optional timeframe and verified resources. Vague problems get clarifying questions first. Emergencies get safety guidance first.', 'हर कदम में शीर्षक, कारण, निर्देश, समय-सीमा और सत्यापित संसाधन। अस्पष्ट समस्या पर पहले सवाल। आपात स्थिति में पहले सुरक्षा।'), 'classroom'],
    ['map', L('4. ActionMap and ConnectNow', '4. ActionMap और ConnectNow'), L('Save the plan, tick steps, add notes and calendar reminders, edit the complaint draft, open the verified portal, and download a PDF report.', 'योजना सहेजें, कदम टिक करें, नोट व रिमाइंडर जोड़ें, शिकायत ड्राफ़्ट संपादित करें, सत्यापित पोर्टल खोलें, PDF डाउनलोड करें।'), 'volunteers'],
  ];
  return <div className="route"><Head eyebrow={L('How it works', 'कैसे काम करता है')} title={L('From "I don\'t know who to ask"', '"किससे पूछूँ" से')} serif={L('to a plan in a minute.', 'एक मिनट में योजना तक।')} lead={L('One simple loop, built so that someone who has never used an app like this can finish it without typing.', 'एक सरल चक्र, ताकि कोई भी बिना टाइप किए पूरा कर सके।')} k="phone" />
    <section className="section" style={{ paddingTop: 20 }}><div className="container stack" style={{ ['--x' as any]: 0 }}>
      {steps.map(([ic, t, d, k], i) => <Reveal key={i} className="grid g2" style={{ alignItems: 'center', gap: 40, padding: '30px 0', borderTop: '1px solid var(--line)' }}>
        <div style={{ order: i % 2 }}><span className="cat-ico" style={{ background: 'var(--indigo)', width: 48, height: 48 }}><Icon n={ic} /></span><h2 style={{ marginTop: 16 }}>{t}</h2><p className="lead">{d}</p></div>
        <Photo k={k} alt="" style={{ height: 280 }} /></Reveal>)}
      <div className="card pad-lg" id="integrations"><h3>{L('Engines and integrations', 'इंजन और इंटीग्रेशन')}</h3>
        <ul className="muted" style={{ paddingLeft: 18 }}>
          <li>{L('Live AI: a server function (/api/ai) calls Anthropic or OpenAI when the key is set in Vercel environment variables. Keys never reach the browser.', 'लाइव AI: सर्वर फ़ंक्शन (/api/ai) Vercel env में key होने पर Anthropic या OpenAI को कॉल करता है। Key ब्राउज़र तक नहीं जाती।')}</li>
          <li>{L('Without a key: a transparent rule-based engine (Hindi, English, Hinglish keywords) and CLIP image model running on your device. Results are labelled.', 'बिना key: पारदर्शी नियम-आधारित इंजन और डिवाइस पर CLIP इमेज मॉडल। परिणाम चिह्नित होते हैं।')}</li>
          <li>{L('Accounts: Supabase Auth when configured; otherwise demo accounts stored only on this device with hashed passwords.', 'खाते: Supabase Auth; अन्यथा इसी डिवाइस पर हैश पासवर्ड वाले डेमो खाते।')}</li>
          <li>{L('Government APIs: ConnectNow has an integration slot for authorised APIs, but none is connected. Nothing is sent externally without your action.', 'सरकारी API: ConnectNow में अधिकृत API के लिए जगह है, पर कोई जुड़ी नहीं है। आपकी अनुमति बिना कुछ बाहर नहीं जाता।')}</li>
        </ul><div style={{ maxWidth: 380 }}><GuestButton /></div></div>
    </div></section><Footer /></div>;
}

export function Features() {
  const L = useL();
  const f: [string, string, string, PhotoKey, string][] = [
    ['SmartSense AI', L('Category detection with reasons and corrections', 'कारण और सुधार के साथ श्रेणी पहचान'), L('Seven categories, multi-category confirmation, missing info and follow-up questions.', 'सात श्रेणियाँ, बहु-श्रेणी पुष्टि, कमी वाली जानकारी और सवाल।'), 'street', '/ask'],
    ['SolutionAI', L('Exactly three practical steps', 'ठीक तीन व्यावहारिक कदम'), L('Specific to the problem, with timeframes and verified resources. Safety first in emergencies.', 'समस्या के अनुसार, समय-सीमा व सत्यापित संसाधन। आपात में सुरक्षा पहले।'), 'classroom', '/ask'],
    ['ResourceConnect', L('Verified helplines and portals', 'सत्यापित हेल्पलाइन व पोर्टल'), L('Source link and check date on every card; verified, unverified and unavailable clearly separated.', 'हर कार्ड पर स्रोत और तिथि; सत्यापित, असत्यापित व अनुपलब्ध अलग।'), 'health', '/resources'],
    ['JanVaani AI', L('Voice in Hindi, English and 11 more', 'हिन्दी, अंग्रेज़ी व 11 और भाषाओं में आवाज़'), L('Audio orb, waveform, timer, pause/stop/cancel/edit, read-aloud answers.', 'ऑर्ब, वेवफ़ॉर्म, टाइमर, रोकें/बंद/रद्द/संपादन, उत्तर बोलकर।'), 'phone2', '/ask?mode=voice'],
    ['VisionAI', L('Scan a problem with your camera', 'कैमरे से समस्या स्कैन करें'), L('Scanning beam, focus frame, crop, privacy blur and honest analysis labels.', 'स्कैनिंग बीम, फ़ोकस फ़्रेम, काटें, धुंधला करें और ईमानदार लेबल।'), 'pothole', '/ask?mode=scan'],
    ['ActionMap', L('A roadmap that remembers', 'याद रखने वाला रोडमैप'), L('Progress rings, timeline, notes, editing, calendar reminders and PDF.', 'प्रगति रिंग, टाइमलाइन, नोट, संपादन, रिमाइंडर और PDF।'), 'volunteers', '/reports'],
    ['ConnectNow', L('Your complaint, drafted', 'आपकी शिकायत, तैयार'), L('Editable request in English or Hindi, copied straight into the verified official portal.', 'अंग्रेज़ी या हिन्दी में संपादन योग्य अनुरोध, सत्यापित पोर्टल में।'), 'sweeper', '/reports'],
    ['ImpactMap 3D', L('A miniature city you can explore', 'घूमने लायक लघु शहर'), L('Orbit, zoom, bird\'s-eye, street and isometric views, category filters, 2D fallback.', 'घुमाएँ, ज़ूम, ऊपर से, सड़क व आइसोमेट्रिक दृश्य, फ़िल्टर, 2D विकल्प।'), 'aerial', '/impact-map'],
    ['Sahayak Live', L('A helpful assistant, not decoration', 'सजावट नहीं, सहायक'), L('Voice or text, follow-up questions, progress checks, page navigation, report creation.', 'आवाज़ या टेक्स्ट, सवाल, प्रगति, नेविगेशन, रिपोर्ट बनाना।'), 'phone', '/assistant'],
  ];
  return <div className="route"><Head eyebrow={L('Features', 'विशेषताएँ')} title={L('Nine features.', 'नौ विशेषताएँ।')} serif={L('One problem-solving loop.', 'एक समाधान चक्र।')} lead={L('Each one is working in the demo. Where an external service is needed, the app says so.', 'हर एक डेमो में काम करता है। जहाँ बाहरी सेवा चाहिए, ऐप बताता है।')} k="community" />
    <section className="section" style={{ paddingTop: 10 }}><div className="container grid g3">{f.map(([n, t, d, k, to], i) => <Reveal key={n} delay={(i % 3) * .08}><Link to={`/login?guest=1&next=${encodeURIComponent(to)}`} className="card lift" style={{ display: 'block', padding: 0, overflow: 'hidden', textDecoration: 'none', color: 'inherit', height: '100%' }}>
      <Photo k={k} alt="" style={{ height: 180, borderRadius: 0 }} /><div style={{ padding: 20 }}><span className="eyebrow">{String(i + 1).padStart(2, '0')}</span><h3 style={{ marginTop: 8 }}>{n}</h3><b className="small">{t}</b><p className="small muted">{d}</p><span className="small" style={{ color: 'var(--accent)' }}>{L('Try it', 'आज़माएँ')} →</span></div></Link></Reveal>)}</div></section><Footer /></div>;
}

export function Privacy() {
  const L = useL();
  return <div className="route"><Head eyebrow={L('Privacy, safety & credits', 'गोपनीयता, सुरक्षा व श्रेय')} title={L('Trust is a feature.', 'भरोसा भी एक फ़ीचर है।')} serif={L('Here is how we earn it.', 'ऐसे कमाते हैं।')} lead={L('Plain-language rules the app follows.', 'ऐप जिन नियमों का पालन करता है।')} k="cleanAlley" />
    <section className="section" style={{ paddingTop: 10 }}><div className="container grid g2" style={{ alignItems: 'start' }}>
      <div className="card pad-lg"><h3>{L('Privacy', 'गोपनीयता')}</h3><ul className="muted" style={{ paddingLeft: 18 }}>
        <li>{L('We ask only for name, email and password. City is optional.', 'केवल नाम, ईमेल और पासवर्ड। शहर वैकल्पिक।')}</li>
        <li>{L('Camera and microphone open only after you press a button and the browser asks permission. Audio is never stored.', 'कैमरा व माइक बटन दबाने और ब्राउज़र अनुमति के बाद ही खुलते हैं। ऑडियो सहेजा नहीं जाता।')}</li>
        <li>{L('Photos are re-encoded on your device, which strips location (EXIF/GPS). You can blur faces and number plates.', 'फ़ोटो डिवाइस पर दोबारा बनती है, लोकेशन हटती है। चेहरे व नंबर प्लेट धुंधला कर सकते हैं।')}</li>
        <li>{L('Reports are private to your account; ImpactMap shows only anonymised category counts, never locations.', 'रिपोर्ट आपके खाते तक निजी; इम्पैक्टमैप केवल गुमनाम गिनती दिखाता है।')}</li>
        <li>{L('In this demo build, data is kept in your browser. Please do not enter real sensitive health or safety details in a public demo.', 'इस डेमो में डेटा आपके ब्राउज़र में है। सार्वजनिक डेमो में असली संवेदनशील जानकारी न डालें।')}</li>
        <li>{L('Export or delete everything any time from Settings.', 'सेटिंग्स से कभी भी सब निर्यात या हटाएँ।')}</li></ul>
        <h3>{L('Safety', 'सुरक्षा')}</h3><ul className="muted" style={{ paddingLeft: 18 }}>
        <li>{L('No diagnoses, prescriptions, legal promises or dangerous advice.', 'कोई निदान, दवा, कानूनी वादा या खतरनाक सलाह नहीं।')}</li>
        <li>{L('Urgent words (self-harm, fire, violence, medical emergency) switch the app to safety guidance with 112.', 'आपात शब्द ऐप को 112 वाले सुरक्षा मार्गदर्शन पर ले जाते हैं।')}</li>
        <li>{L('JanSahayak does not replace professionals, police or government authorities.', 'JanSahayak विशेषज्ञों, पुलिस या अधिकारियों का विकल्प नहीं।')}</li></ul></div>
      <div className="card pad-lg" id="credits"><h3>{L('Credits & licences', 'श्रेय व लाइसेंस')}</h3><ul className="muted" style={{ paddingLeft: 18 }}>
        <li>{L('Design system: ', 'डिज़ाइन सिस्टम: ')}<a href="https://ui.shadcn.com" target="_blank" rel="noreferrer">shadcn/ui</a> (MIT) {L('tokens and component anatomy, re-implemented in CSS.', 'टोकन व कंपोनेंट संरचना, CSS में।')}</li>
        <li>{L('Icons adapted from ', 'आइकन ')}<a href="https://lucide.dev" target="_blank" rel="noreferrer">Lucide</a> (ISC).</li>
        <li>{L('Home page drone video: ', 'होम पेज ड्रोन वीडियो: ')}<a href="https://www.pexels.com/video/aerial-view-of-urban-landscape-in-new-delhi-31948241/" target="_blank" rel="noreferrer">Shantanu Kumar / Pexels</a> (<a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels License</a>)</li>
        <li>{L('Photos: ', 'फ़ोटो: ')}<a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License</a>{L(' (free to use). All photos are illustrative, not citizen evidence.', ' (मुफ़्त उपयोग)। सभी फ़ोटो उदाहरण हैं, नागरिक सबूत नहीं।')}</li>
        <li>{L('Fonts: Plus Jakarta Sans, Inter, Instrument Serif, Noto Sans Devanagari (SIL Open Font License, via Google Fonts).', 'फ़ॉन्ट: Plus Jakarta Sans, Inter, Instrument Serif, Noto Sans Devanagari (SIL OFL)।')}</li>
        <li>{L('Libraries: React, React Router, GSAP + ScrollTrigger, three.js, transformers.js (CLIP model by OpenAI, MIT), jsPDF, html2canvas.', 'लाइब्रेरी: React, React Router, GSAP, three.js, transformers.js (CLIP), jsPDF, html2canvas।')}</li>
        <li>{L('Helpline data: each resource links to the official page it was checked on (7 Dec 2026).', 'हेल्पलाइन डेटा: हर संसाधन उस आधिकारिक पेज से जुड़ा है जहाँ जाँचा गया (7 दिसंबर 2026)।')}</li>
        <li>{L('Logo: the JanSahayak AI mark supplied by the team.', 'लोगो: टीम द्वारा दिया गया JanSahayak AI चिह्न।')}</li></ul></div>
    </div></section><Footer /></div>;
}
