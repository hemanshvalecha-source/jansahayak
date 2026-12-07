// SmartSense (category detection) + SolutionAI (exactly three steps).
// Two engines behind one interface:
//   live  – server-side LLM via /api/ai (only when an AI key is configured on the server)
//   semantic – on-device multilingual meaning model (src/lib/semantic.ts) + keywords, no key needed
//   rules – transparent on-device keyword engine (labelled "rule-based demo" in the UI)
import { CATS, INTENTS, Intent, Step, URGENT } from './kb';
import { RESOURCES, type CatId } from './resources';

export type Lang = 'en' | 'hi';
export interface CatHit { id: CatId; terms: string[] }
export interface PlanStep { title: string; desc: string; how: string; time?: string; res: string[]; done: boolean; note?: string; doneAt?: string }
export interface Analysis {
  engine: 'live' | 'rules' | 'semantic'; title: string; language: string; summary: string; context: string[]; missing: string[]; followUps: string[];
  cats: CatHit[]; primary: CatId | null; intentId: string | null; urgent: null | 'selfharm' | 'medical' | 'fire' | 'violence';
  steps: PlanStep[] | null; needsClarification: boolean; note?: string;
}

const SCRIPTS: [RegExp, string][] = [
  [/[ऀ-ॿ]/, 'Hindi (Devanagari)'], [/[ঀ-৿]/, 'Bengali / Assamese'], [/[਀-੿]/, 'Punjabi (Gurmukhi)'], [/[઀-૿]/, 'Gujarati'],
  [/[଀-୿]/, 'Odia'], [/[஀-௿]/, 'Tamil'], [/[ఀ-౿]/, 'Telugu'], [/[ಀ-೿]/, 'Kannada'], [/[ഀ-ൿ]/, 'Malayalam'], [/[؀-ۿ]/, 'Urdu (Arabic script)'],
];
const HINGLISH = /\b(hai|hain|nahi|nahin|mera|meri|mere|hamare|kya|kaise|bahut|wala|wali|raha|rahi|ho gaya|kar|ke paas|mein|se|ka|ki|ko|bhai|yaar|aur|lekin|kab)\b/i;

export function detectLanguage(text: string): string {
  for (const [re, name] of SCRIPTS) if (re.test(text)) return name;
  const hits = (text.match(new RegExp(HINGLISH.source, 'gi')) || []).length;
  return hits >= 2 ? 'Hinglish' : 'English';
}
const norm = (s: string) => ' ' + s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ') + ' ';
const has = (t: string, k: string) => (/^[a-z ]+$/.test(k) ? t.includes(' ' + k + ' ') || t.includes(' ' + k + 's ') : t.includes(k));

export function localise(intent: Intent, lang: Lang): PlanStep[] {
  return intent.steps.map((s: Step) => ({ title: lang === 'hi' ? s.th : s.t, desc: lang === 'hi' ? s.dh : s.d, how: lang === 'hi' ? s.howh : s.how, time: lang === 'hi' ? s.timeh : s.time, res: s.res, done: false }));
}

/** Generic, still-practical plans when the user confirms a category but no specific problem type matched. */
export function genericPlan(cat: CatId, lang: Lang): PlanStep[] {
  const hi = lang === 'hi';
  const res: Record<CatId, string[]> = { education: ['pmevidya', 'nsp'], health: ['telemanas', 'pmjay'], safety: ['erss112', 'cyber1930'], civic: ['mpcm181', 'swachhata'], environment: ['cpcb', 'swachhata'], services: ['cpgrams', 'nch'], other: ['cpgrams'] };
  return [
    { title: hi ? 'समस्या को एक वाक्य में लिखें' : 'Write the problem in one sentence', desc: hi ? 'क्या, कहाँ, कब से — यह साफ़ हो।' : 'Make clear what, where and since when.', how: hi ? 'नीचे दिए सवालों के जवाब जोड़ें ताकि योजना और सटीक बने।' : 'Answer the follow-up questions below so the plan can become more specific.', time: hi ? 'अभी' : 'Now', res: [], done: false },
    { title: hi ? 'सही आधिकारिक संसाधन देखें' : 'Check the right official resource', desc: hi ? 'नीचे दिए सत्यापित संसाधन इस श्रेणी के लिए हैं।' : 'The verified resources listed are matched to this category.', how: hi ? 'आधिकारिक वेबसाइट खोलें या हेल्पलाइन पर कॉल करें; सिर्फ़ आधिकारिक नंबर इस्तेमाल करें।' : 'Open the official website or call the helpline; use only the official numbers shown.', time: hi ? 'आज' : 'Today', res: res[cat], done: false },
    { title: hi ? 'लिखित शिकायत/आवेदन दर्ज करें' : 'Submit a written request', desc: hi ? 'लिखित रिकॉर्ड से फ़ॉलो-अप आसान होता है।' : 'A written record makes follow-up easier.', how: hi ? 'ConnectNow से ड्राफ़्ट बनाएँ, आधिकारिक पोर्टल पर जमा करें, पावती नंबर सँभालें।' : 'Create a draft in ConnectNow, submit it on the official portal and keep the acknowledgement number.', time: hi ? 'इस सप्ताह' : 'This week', res: ['cpgrams'], done: false },
  ];
}

export function analyseRules(text: string, lang: Lang): Analysis {
  const t = norm(text);
  const language = detectLanguage(text);
  for (const u of URGENT) if (u.kw.some((k) => has(t, k.toLowerCase()))) {
    return { engine: 'rules', title: lang === 'hi' ? 'तुरंत सुरक्षा ज़रूरी' : 'Urgent: safety first', language, summary: text.slice(0, 220), context: [], missing: [], followUps: [], cats: [{ id: u.kind === 'selfharm' || u.kind === 'medical' ? 'health' : 'safety', terms: u.kw.filter((k) => has(t, k.toLowerCase())) }], primary: u.kind === 'selfharm' || u.kind === 'medical' ? 'health' : 'safety', intentId: null, urgent: u.kind, steps: null, needsClarification: false };
  }
  const scored = INTENTS.map((i) => ({ i, terms: i.kw.filter((k) => has(t, k.toLowerCase())) })).filter((x) => x.terms.length).sort((a, b) => b.terms.length - a.terms.length);
  const catMap = new Map<CatId, Set<string>>();
  scored.forEach(({ i, terms }) => { [i.cat].forEach((c) => { if (!catMap.has(c)) catMap.set(c, new Set()); terms.forEach((x) => catMap.get(c)!.add(x)); }); });
  scored.forEach(({ i, terms }) => (i.also || []).forEach((c) => { if (!catMap.has(c)) catMap.set(c, new Set(terms.map((x) => x + ' (related)'))); }));
  const cats = [...catMap.entries()].map(([id, s]) => ({ id, terms: [...s] })).sort((a, b) => b.terms.filter((x) => !x.endsWith('(related)')).length - a.terms.filter((x) => !x.endsWith('(related)')).length);
  const top = scored[0]?.i || null;
  const words = text.trim().split(/\s+/).length;
  const tooShort = words < 3;
  const ambiguous = !top || tooShort || (scored[1] && scored[1].terms.length === scored[0].terms.length && scored[1].i.cat !== scored[0].i.cat);
  const missing: string[] = [];
  if (!/\b(near|at|in|ward|colony|road|nagar|chowk|market|school)\b|के पास|में/.test(t)) missing.push(lang === 'hi' ? 'जगह (मोहल्ला / निशान)' : 'Location (area / landmark)');
  if (!/\b(day|days|week|weeks|month|since|yesterday|today|kal|aaj|din)\b|दिन|सप्ताह|महीने|कल|आज|से/.test(t)) missing.push(lang === 'hi' ? 'कब से हो रहा है' : 'How long it has been happening');
  return {
    engine: 'rules', language, summary: text.trim().slice(0, 260), context: scored.slice(0, 3).flatMap((x) => x.terms).slice(0, 6), missing,
    title: top ? (lang === 'hi' ? top.titleh : top.title) : (lang === 'hi' ? 'आपकी समस्या' : 'Your problem'),
    followUps: top ? (lang === 'hi' ? top.askh : top.ask) : [lang === 'hi' ? 'समस्या क्या है, कहाँ है और कब से है?' : 'What exactly is the problem, where, and since when?', lang === 'hi' ? 'यह किससे जुड़ा है: पढ़ाई, स्वास्थ्य, सुरक्षा, सड़क/पानी/कचरा, या सरकारी सेवा?' : 'Is it about studies, health, safety, roads/water/garbage, or a government service?'],
    cats, primary: top?.cat || null, intentId: top?.id || null, urgent: null,
    steps: top && !ambiguous ? localise(top, lang) : null, needsClarification: Boolean(ambiguous),
  };
}

// ---------- live provider (server) ----------
let configured: boolean | null = null;
export async function liveAvailable(): Promise<boolean> {
  if (configured !== null) return configured;
  try { const r = await fetch('/api/ai'); const j = await r.json(); configured = Boolean(j.configured); } catch { configured = false; }
  return configured;
}
const validCats = CATS.map((c) => c.id);
const validRes = new Set(RESOURCES.filter((r) => r.status === 'verified').map((r) => r.id));

export async function analyseLive(text: string, lang: Lang, image?: string | null): Promise<Analysis> {
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task: 'analyze', text, lang, image: image || undefined }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'AI error');
  const cats: CatHit[] = (Array.isArray(j.categories) ? j.categories : []).filter((c: string) => validCats.includes(c as CatId)).map((c: CatId) => ({ id: c, terms: [] }));
  const steps: PlanStep[] | null = Array.isArray(j.steps) && j.steps.length === 3
    ? j.steps.map((s: any) => ({ title: String(s.title || '').slice(0, 90), desc: String(s.explanation || '').slice(0, 300), how: String(s.instructions || '').slice(0, 500), time: s.timeframe ? String(s.timeframe).slice(0, 40) : undefined, res: (Array.isArray(s.resources) ? s.resources : []).filter((x: string) => validRes.has(x)), done: false }))
    : null;
  const urgent = ['selfharm', 'medical', 'fire', 'violence'].includes(j.urgent) ? j.urgent : null;
  return {
    engine: 'live', title: String(j.title || 'Your problem').slice(0, 90), language: String(j.language || detectLanguage(text)), summary: String(j.summary || '').slice(0, 400),
    context: (j.context || []).slice(0, 5).map(String), missing: (j.missing || []).slice(0, 4).map(String), followUps: (j.followUps || []).slice(0, 3).map(String),
    cats, primary: validCats.includes(j.primary) ? j.primary : cats[0]?.id || null, intentId: null, urgent,
    steps: urgent ? null : steps, needsClarification: !urgent && (!steps || Boolean(j.needsClarification)),
  };
}

/** Pick the best available engine. Live failures fall back to rules and say so. */
export async function analyse(text: string, lang: Lang, image?: string | null, onModel?: (pct: number) => void): Promise<Analysis> {
  if (await liveAvailable()) {
    try { return await analyseLive(text, lang, image); } catch (e: any) { const a = await analyseOnDevice(text, lang, onModel); a.note = `Live AI failed (${e.message}); showing the on-device result instead.`; return a; }
  }
  return analyseOnDevice(text, lang, onModel);
}

/** Keywords first, then the on-device meaning model decides when keywords are weak or missing. */
export async function analyseOnDevice(text: string, lang: Lang, onModel?: (pct: number) => void): Promise<Analysis> {
  const a = analyseRules(text, lang);
  if (a.urgent || !text.trim()) return a;
  let m: import('./semantic').MeaningResult;
  try { const sem = await import('./semantic'); await sem.loadSemantic(onModel); m = await sem.meaningMatch(text); }
  catch { return a; } // model could not load (offline): keyword result stands
  const hi = lang === 'hi'; const words = text.trim().split(/\s+/).length;
  if (m.urgent) {
    const k = m.urgent.id;
    return { ...a, engine: 'semantic', title: hi ? 'तुरंत सुरक्षा ज़रूरी' : 'Urgent: safety first', cats: [{ id: 'health', terms: [] }], primary: 'health', intentId: null, urgent: k, steps: null, needsClarification: false };
  }
  const [s1, s2] = m.intents; const semOk = s1 && s1.score >= 0.5 && (s1.score >= 0.62 || s1.score - (s2?.score || 0) >= 0.04);
  const ruleStrong = a.intentId && a.context.length >= 2 && !a.needsClarification;
  const why = (ex: string, sc: number) => (hi ? `अर्थ में सबसे नज़दीक: "${ex}" (${Math.round(sc * 100)}% समानता)` : `Closest in meaning: "${ex}" (${Math.round(sc * 100)}% similar)`);
  if (ruleStrong && (!semOk || s1.id === a.intentId)) return { ...a, engine: 'semantic', context: [...a.context, ...(s1.id === a.intentId ? [why(s1.example, s1.score)] : [])] };
  if (semOk) {
    const it = INTENTS.find((x) => x.id === s1.id)!;
    return { ...a, engine: 'semantic', title: hi ? it.titleh : it.title, cats: [it.cat, ...(it.also || [])].map((id) => ({ id, terms: [] })), primary: it.cat, intentId: it.id,
      context: [why(s1.example, s1.score)], followUps: hi ? it.askh : it.ask, steps: localise(it, lang), needsClarification: words < 3 };
  }
  if (a.intentId) return a;
  const c = m.cats[0];
  if (c && c.score >= 0.3) {
    return { ...a, engine: 'semantic', cats: m.cats.slice(0, 2).map((x) => ({ id: x.id, terms: [] })), primary: c.id, intentId: null,
      context: [hi ? `श्रेणी अर्थ के आधार पर चुनी गई (${Math.round(c.score * 100)}% समानता)` : `Category chosen by meaning (${Math.round(c.score * 100)}% similar)`],
      steps: genericPlan(c.id, lang), needsClarification: true };
  }
  return a;
}
export function planFor(intentId: string | null, cat: CatId, lang: Lang): PlanStep[] {
  const i = INTENTS.find((x) => x.id === intentId) || INTENTS.find((x) => x.cat === cat && false);
  return i ? localise(i, lang) : genericPlan(cat, lang);
}
