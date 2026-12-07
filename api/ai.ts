// JanSahayak AI – server-side AI endpoint (Vercel Serverless Function).
// Provider abstraction: gemini (free tier, picked automatically when GEMINI_API_KEY is set) | anthropic | openai.
// AI_PROVIDER forces one. Keys live ONLY in server env vars, never in the browser bundle.
// GET  -> { configured }   POST { task:'analyze'|'chat', ... } -> validated JSON.
// The model may only reference resource ids from the verified list below; it can never add phone numbers or URLs.

const RESOURCE_IDS = ['erss112', 'cyber1930', 'child1098', 'telemanas', 'nch', 'uidai', 'voter1950', 'cpgrams', 'mpcm181', 'swachhata', 'antiragging', 'nsp', 'swayam', 'pmevidya', 'pmjay', 'cpcb'];
const RESOURCE_HINT = `erss112=112 emergency (police/fire/health); cyber1930=cyber fraud 1930 + cybercrime.gov.in; child1098=child helpline; telemanas=Tele-MANAS 14416 mental health; nch=National Consumer Helpline 1915; uidai=Aadhaar 1947; voter1950=voter helpline; cpgrams=central grievance portal; mpcm181=Madhya Pradesh CM Helpline 181 (MP only); swachhata=Swachhata-MoHUA sanitation app; antiragging=anti-ragging helpline; nsp=National Scholarship Portal; swayam=free online courses; pmevidya=school digital learning; pmjay=Ayushman Bharat PM-JAY; cpcb=pollution board/AQI`;
const CATS = ['education', 'health', 'safety', 'civic', 'environment', 'services', 'other'];
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const lim = Number(process.env.AI_RATE_LIMIT || 20); const now = Date.now(); const h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; } h.n++; return h.n > lim;
}
const provider = () => { const e = process.env; if (e.AI_PROVIDER) return e.AI_PROVIDER; if (e.GEMINI_API_KEY) return 'gemini'; if (e.ANTHROPIC_API_KEY) return 'anthropic'; if (e.OPENAI_API_KEY) return 'openai'; return null; };
const key = () => { const p = provider(); return p === 'gemini' ? process.env.GEMINI_API_KEY : p === 'openai' ? process.env.OPENAI_API_KEY : p === 'anthropic' ? process.env.ANTHROPIC_API_KEY : undefined; };
// Free-tier Gemini models, tried in order (Google AI Studio pricing page lists these as free of charge on 7 Dec 2026).
const GEMINI_MODELS = () => (process.env.AI_MODEL ? [process.env.AI_MODEL] : ['gemini-3.5-flash', 'gemini-3.1-flash-lite']);

const ANALYZE = `You are SmartSense + SolutionAI inside JanSahayak AI, a citizen help platform for India.
The citizen describes an everyday problem (English, Hindi, Hinglish or another Indian language; may be a speech transcript; may include a photo).
Rules: never diagnose, never prescribe medicine, never promise legal outcomes, never encourage dangerous actions, never invent phone numbers, websites, schemes or hours.
If the situation is urgent/dangerous (self-harm, medical emergency, fire, violence) set "urgent" and do NOT give an ordinary plan.
If the problem is too vague to act on, set needsClarification=true and ask followUps, and still give your best 3 steps only if they are genuinely useful.
For photos describe only what is visible; do not infer disease, crime or personal characteristics.
Reply in the citizen's UI language: {LANG}. Respond with ONLY JSON:
{"title":"<=70 chars","language":"detected language name","categories":[ordered subset of ${CATS.join('|')}],"primary":"one category",
"summary":"1-2 sentences","context":["relevant facts stated"],"missing":["important missing info"],"followUps":["up to 3 questions"],
"urgent":null|"selfharm"|"medical"|"fire"|"violence","needsClarification":true|false,
"steps":[exactly 3 of {"title":"action","explanation":"why, simple","instructions":"how to do it, concrete","timeframe":"optional","resources":[ids from: ${RESOURCE_IDS.join(',')}]}]}
Resource ids mean: ${RESOURCE_HINT}. Only use an id if it is genuinely relevant.`;

const CHAT = `You are Sahayak Live, the assistant inside JanSahayak AI (India). Be brief (max 90 words), warm and practical.
You can: explain recommendations, ask follow-up questions, guide to verified resources (ONLY these ids: ${RESOURCE_HINT}), help navigate the app (pages: /app dashboard, /ask new problem, /reports, /resources, /impact-map, /analytics, /settings), explain the user's saved report progress given in context.
Never invent phone numbers/URLs. Never diagnose or prescribe. For danger say: call 112. Reply in {LANG}.
Respond ONLY JSON: {"reply":"text","navigate":null|"/path","createReport":null|"problem text to pre-fill"}`;

async function callModel(system: string, user: any[], maxTokens: number): Promise<string> {
  if (provider() === 'gemini') {
    const parts = user.map((c) => (c.type === 'text' ? { text: c.text } : { inline_data: { mime_type: c.source.media_type, data: c.source.data } }));
    let last = 0;
    for (const model of GEMINI_MODELS()) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
        body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: Math.max(maxTokens * 4, 8192), temperature: 0.4, responseMimeType: 'application/json' } }) });
      if (r.ok) { const j: any = await r.json(); return (j.candidates?.[0]?.content?.parts || []).map((p: any) => (p.thought ? '' : p.text || '')).join(''); }
      last = r.status; if (![404, 429, 403, 503].includes(r.status)) break; // try the next free model on not-found / quota / overload
    }
    throw new Error(`provider ${last}`);
  }
  if (provider() === 'openai') {
    const content = user.map((c) => (c.type === 'text' ? { type: 'text', text: c.text } : { type: 'image_url', image_url: { url: `data:${c.source.media_type};base64,${c.source.data}` } }));
    const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'gpt-4o-mini', max_tokens: maxTokens, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content }] }) });
    if (!r.ok) throw new Error(`provider ${r.status}`); const j: any = await r.json(); return j.choices?.[0]?.message?.content || '';
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY!, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-sonnet-5-5', max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }) });
  if (!r.ok) throw new Error(`provider ${r.status}`); const j: any = await r.json(); return (j.content || []).map((c: any) => c.text || '').join('');
}
const parse = (raw: string) => JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
const str = (v: any, n: number) => String(v ?? '').slice(0, n);

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ configured: Boolean(key()), provider: key() ? provider() : null });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!key()) return res.status(503).json({ error: 'AI not configured' });
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0];
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
  const b = req.body || {}; const lang = b.lang === 'hi' ? 'Hindi' : 'English';
  try {
    if (b.task === 'chat') {
      const msgs = Array.isArray(b.messages) ? b.messages.slice(-8) : [];
      const convo = msgs.map((m: any) => `${m.role === 'user' ? 'Citizen' : 'Sahayak'}: ${str(m.text, 600)}`).join('\n');
      const raw = await callModel(CHAT.replace('{LANG}', lang), [{ type: 'text', text: `Saved reports (owned by this user): ${str(JSON.stringify(b.context || []), 2500)}\n\nConversation:\n${convo}` }], 500);
      const j = parse(raw); const nav = typeof j.navigate === 'string' && /^\/[a-z-]*$/.test(j.navigate) ? j.navigate : null;
      return res.status(200).json({ reply: str(j.reply, 900), navigate: nav, createReport: j.createReport ? str(j.createReport, 500) : null });
    }
    const text = b.text; const image = b.image;
    if (!text && !image) return res.status(400).json({ error: 'Send text or an image.' });
    if (text && (typeof text !== 'string' || text.length > 3000)) return res.status(400).json({ error: 'Text too long.' });
    const content: any[] = [];
    if (image) {
      const m = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
      if (!m) return res.status(400).json({ error: 'Unsupported image.' }); if (m[3].length > 3_500_000) return res.status(413).json({ error: 'Image too large.' });
      content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[3] } });
    }
    content.push({ type: 'text', text: `Citizen input: ${text ? JSON.stringify(text) : '(photo only)'}` });
    const j = parse(await callModel(ANALYZE.replace('{LANG}', lang), content, 1400));
    const steps = Array.isArray(j.steps) ? j.steps.slice(0, 3).map((s: any) => ({ title: str(s.title, 90), explanation: str(s.explanation, 300), instructions: str(s.instructions, 500), timeframe: s.timeframe ? str(s.timeframe, 40) : null,
      resources: (Array.isArray(s.resources) ? s.resources : []).filter((x: any) => RESOURCE_IDS.includes(x)) })) : [];
    return res.status(200).json({
      title: str(j.title, 90), language: str(j.language, 40), categories: (j.categories || []).filter((c: any) => CATS.includes(c)), primary: CATS.includes(j.primary) ? j.primary : null,
      summary: str(j.summary, 400), context: (j.context || []).slice(0, 5).map((x: any) => str(x, 140)), missing: (j.missing || []).slice(0, 4).map((x: any) => str(x, 140)),
      followUps: (j.followUps || []).slice(0, 3).map((x: any) => str(x, 160)), urgent: ['selfharm', 'medical', 'fire', 'violence'].includes(j.urgent) ? j.urgent : null,
      needsClarification: Boolean(j.needsClarification), steps: steps.length === 3 ? steps : [],
    });
  } catch (e: any) {
    return res.status(502).json({ error: 'AI request failed. The app will use its rule-based engine.' });
  }
}
