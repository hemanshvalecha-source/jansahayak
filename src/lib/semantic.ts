// SmartSense on-device "meaning match" (no API key, no server).
// A multilingual sentence-embedding model (paraphrase-multilingual-MiniLM-L12-v2, via transformers.js, runs in the browser)
// compares the citizen's words with example descriptions of each problem type, so it understands phrasings that
// contain none of the keywords, in English, Hindi and Hinglish. The model is downloaded once (~118 MB) and cached by the browser.
import type { CatId } from './resources';

/** Example descriptions per problem type (ids match INTENTS in kb.ts). Written for meaning, not keywords. */
export const INTENT_EXAMPLES: Record<string, string[]> = {
  pothole: ['There is a big hole in the road and vehicles keep getting damaged', 'The road in our lane is completely broken and full of pits', 'Scooters slip because the street surface is cracked', 'सड़क टूटी हुई है और गाड़ियाँ गिर रही हैं'],
  garbage: ['Nobody has picked up the rubbish from our street for many days', 'There is a heap of waste near the market and it smells very bad', 'The municipal van has not come to collect household waste', 'मोहल्ले में कूड़े का ढेर लगा है और बदबू आ रही है'],
  water: ['We are not getting tap water at home for three days', 'A pipe has burst and clean water is flowing on the road', 'The water coming from the tap is muddy and smells', 'हमारे घर में तीन दिन से नल में पानी नहीं आया'],
  streetlight: ['The lamps on our street have not worked for a week and it is dark at night', 'Our lane is pitch dark at night because the pole light is broken', 'रात को गली में अंधेरा रहता है, खंभे की लाइट खराब है'],
  drain: ['Dirty water is overflowing from the sewer onto the road', 'Rainwater is stuck on our street and does not flow away', 'The open gutter near our house is choked and stinks', 'नाली जाम है और गंदा पानी सड़क पर बह रहा है'],
  scholarship: ['My family cannot pay my college fees this year', 'I am a poor student and need financial help to continue studying', 'How can I get government money support for my studies', 'पढ़ाई के लिए पैसे नहीं हैं, फीस नहीं भर पा रहे'],
  learning: ['I am not able to understand maths and need help preparing for exams', 'Teachers do not come to our village school regularly', 'I want free courses to learn new skills online', 'मुझे पढ़ाई समझ नहीं आती, कोई पढ़ाने वाला नहीं'],
  ragging: ['Senior students in my hostel are humiliating and troubling me', 'Older students force juniors to do things and threaten them', 'हॉस्टल में सीनियर परेशान करते हैं'],
  stress: ['I feel very low and cannot sleep because of exam pressure', 'I am always worried and my mind does not feel calm', 'I feel lonely and sad all the time', 'मन बहुत परेशान रहता है, नींद नहीं आती'],
  mosquito: ['There are too many mosquitoes and people around us are getting fever', 'Stagnant water near our house is breeding insects', 'Several people in our colony have dengue', 'मोहल्ले में बहुत मच्छर हैं और लोग बुखार से बीमार हैं'],
  healthcost: ['We cannot afford the cost of my father\'s operation', 'The hospital is asking for a lot of money for treatment', 'Is there a government scheme to pay for hospital treatment', 'इलाज का खर्च बहुत ज़्यादा है, हम दे नहीं सकते'],
  cyber: ['Someone called pretending to be from the bank and took money from my account', 'Money disappeared from my account after I clicked a link', 'My social media account was taken over by someone else', 'किसी ने फोन करके मेरे खाते से पैसे निकाल लिए'],
  unsafe: ['A man keeps following me on my way home and I feel unsafe', 'Boys pass comments on girls near the bus stop every day', 'Someone is sending me threatening messages', 'रास्ते में कुछ लड़के रोज़ परेशान करते हैं'],
  child: ['A small child is working at a tea shop instead of going to school', 'A young girl in our area is being married off', 'A child has gone missing from our neighbourhood', 'एक छोटा बच्चा दुकान पर काम करता है'],
  pollution: ['People burn waste every evening and the air is full of smoke', 'A factory near us releases black fumes and dirty water', 'Loud music plays late at night and nobody can sleep', 'Trees in our park are being cut down', 'हवा में बहुत धुआँ है, साँस लेने में दिक्कत'],
  aadhaar: ['My identity card has the wrong date of birth and needs correction', 'I need to update the address and mobile number on my unique ID', 'मेरे पहचान पत्र में नाम गलत छपा है'],
  voter: ['My name is missing from the election list', 'I turned eighteen and want to register to vote', 'मतदाता सूची में मेरा नाम नहीं है'],
  consumer: ['The shop sold me a broken item and refuses to replace it', 'An online store has not returned my money for a cancelled order', 'I was charged more than the printed price', 'दुकानदार ने खराब सामान दिया और पैसे वापस नहीं कर रहा'],
  power: ['The electricity has been off in our area since yesterday', 'Our power keeps going for hours every day', 'The electricity bill is far too high this month', 'हमारे इलाके में कल से बिजली नहीं है'],
  benefit: ['My pension has not been credited for months', 'I applied for a ration card long ago but it has not been made', 'My income certificate application is pending at the office', 'मेरी पेंशन कई महीनों से नहीं आई', 'राशन कार्ड नहीं बन रहा'],
  animals: ['Stray dogs in our lane are biting children', 'A dog bit my son on the way to school', 'Monkeys enter houses and attack people', 'Cattle sit in the middle of the road and cause accidents', 'गली में आवारा कुत्ते बच्चों को काटते हैं'],
  job: ['I cannot find a job after finishing my studies', 'I lost my work and need employment', 'How can I get a government job or skill training', 'मुझे नौकरी नहीं मिल रही'],
  theft: ['My phone was stolen on the bus', 'Someone snatched my bag on the street', 'Thieves broke into our house at night', 'मेरा मोबाइल चोरी हो गया'],
  hospitalcare: ['The government hospital has no medicines', 'There was no doctor at the health centre', 'Hospital staff refused to admit my mother', 'सरकारी अस्पताल में दवाइयाँ नहीं मिलतीं'],
  housing: ['My landlord is not returning my security deposit', 'The owner wants to throw us out of the rented house', 'My neighbour has built a wall on our land', 'मकान मालिक किराए का एडवांस वापस नहीं कर रहा'],
};
/** Broader descriptions per category, used when no specific problem type is close enough. */
export const CAT_EXAMPLES: Record<CatId, string[]> = {
  education: ['A problem with school, college, studies, exams, teachers or admission', 'पढ़ाई, स्कूल, कॉलेज या परीक्षा से जुड़ी समस्या'],
  health: ['A health problem, illness, hospital, medicine or mental wellbeing concern', 'स्वास्थ्य, बीमारी, अस्पताल या दवा से जुड़ी समस्या'],
  safety: ['A safety concern, crime, fraud, harassment or danger to people', 'सुरक्षा, अपराध, धोखाधड़ी या खतरे से जुड़ी समस्या', 'koi khatra ya dhokha'],
  civic: ['A problem with roads, water, electricity, sanitation or public facilities in the area', 'सड़क, पानी, बिजली, सफ़ाई या मोहल्ले की सुविधा से जुड़ी समस्या'],
  environment: ['A problem with pollution, trees, noise, smoke, dirty rivers or the environment', 'प्रदूषण, पेड़, शोर या पर्यावरण से जुड़ी समस्या'],
  services: ['A problem with a government office, documents, certificates, ration card, pension or a company service', 'सरकारी दफ़्तर, दस्तावेज़, राशन कार्ड, पेंशन या सेवा से जुड़ी समस्या'],
  other: ['Some other personal or community problem', 'कोई और समस्या'],
};

/** Danger phrasings without the usual words: only used to ADD a safety warning, never to remove one. */
export const URGENT_EXAMPLES: Record<'selfharm' | 'medical', string[]> = {
  selfharm: ['I do not want to live anymore', 'I feel like ending everything', 'There is no point in my life, I want to disappear forever', 'मैं अब जीना नहीं चाहता'],
  medical: ['My father collapsed and is not responding', 'Someone is badly hurt and bleeding after an accident', 'मेरी माँ गिर गईं और होश में नहीं हैं'],
};

// Hinglish (romanised Hindi) -> plain English words, so the meaning model sees English.
const GLOSS: Record<string, string> = {
  nahi:'not',nahin:'not',na:'not',mat:'do not',hai:'is',hain:'are',tha:'was',thi:'was',ho:'be',hota:'happens',hoti:'happens',raha:'',rahi:'',rahe:'',gaya:'gone',gayi:'gone',gaye:'gone',hui:'',hua:'',
  mera:'my',meri:'my',mere:'my',mujhe:'me',main:'I',mai:'I',hum:'we',humara:'our',humari:'our',hamara:'our',hamari:'our',hamare:'our',humare:'our',aap:'you',tum:'you',unka:'their',uska:'his',koi:'someone',kuch:'something',sab:'everyone',sabko:'everyone',
  ka:'of',ki:'of',ke:'of',ko:'to',se:'from',mein:'in',me:'in',par:'on',pe:'on',aur:'and',ya:'or',lekin:'but',kyunki:'because',kab:'when',kahan:'where',kaise:'how',kya:'what',kyu:'why',kyon:'why',bhi:'also',sirf:'only',abhi:'now',
  bahut:'very',zyada:'too much',jyada:'too much',kam:'less',bada:'big',bade:'big',badi:'big',chhota:'small',choti:'small',accha:'good',acha:'good',kharab:'broken bad',ganda:'dirty',gandi:'dirty',gande:'dirty',gandagi:'filth dirt',saaf:'clean',
  din:'days',raat:'night',subah:'morning',shaam:'evening',hafte:'weeks',hafta:'week',mahine:'months',mahina:'month',saal:'year',kal:'yesterday',aaj:'today',roz:'every day',baar:'times',
  sadak:'road',sadke:'roads',gali:'street lane',gaddha:'pothole',gaddhe:'potholes',gadda:'pothole',raasta:'road',raste:'way',
  paani:'water',pani:'water',nal:'tap',naali:'drain',nali:'drain',nala:'drain',kachra:'garbage',kooda:'garbage',kuda:'garbage',bijli:'electricity power',batti:'light',andhera:'dark',khamba:'pole',
  ghar:'home house',mohalla:'neighbourhood',mohalle:'neighbourhood',colony:'colony',gaon:'village',sheher:'city',shahar:'city',bazaar:'market',dukaan:'shop',dukandar:'shopkeeper',
  naukri:'job',kaam:'work job',berozgar:'unemployed',paisa:'money',paise:'money',rupaye:'rupees',kharcha:'cost',fees:'fees',fee:'fee',padhai:'studies',school:'school',college:'college',teacher:'teacher',pariksha:'exam',exam:'exam',
  dawai:'medicine',dawa:'medicine',ilaaj:'treatment',bimar:'sick',bimari:'illness',bukhar:'fever',dard:'pain',aspatal:'hospital',hospital:'hospital',doctor:'doctor',machhar:'mosquito',
  dar:'fear',darr:'fear',lagta:'feel',lagti:'feel',akela:'lonely',akeli:'lonely',udaas:'sad',udas:'sad',pareshan:'troubled worried',tension:'stress',neend:'sleep',mann:'mind',mehsoos:'feel',jeena:'live',jeene:'live',marna:'die',
  chori:'theft',chor:'thief',chura:'stole',churaya:'stole',dhokha:'fraud',thagi:'fraud',thag:'fraud',ladka:'boy',ladke:'boys',ladki:'girl',ladkiyan:'girls',bachcha:'child',bachche:'children',bacche:'children',beti:'daughter',beta:'son',
  shor:'noise',dhuan:'smoke',dhua:'smoke',ped:'tree',pedh:'tree',pradushan:'pollution',kutte:'dogs',kutta:'dog',gaay:'cow',janwar:'animal',
  sarkari:'government',daftar:'office',banwana:'get made',banana:'make',ban:'made',milna:'get',mil:'get',mili:'got',mila:'got',de:'give',diya:'gave',lena:'take',liya:'took',aata:'comes',aati:'comes',aate:'come',jaata:'goes',jaati:'goes',chali:'gone',chala:'gone',
  kat:'deducted',kate:'deducted',band:'stopped closed',toot:'broken',tooti:'broken',toota:'broken',bhara:'filled',bhari:'filled',jam:'blocked',jaam:'blocked',madad:'help',chahiye:'need',wapas:'back',shikayat:'complaint',
  karta:'',karti:'',karte:'',kar:'do',hoon:'am',hu:'am',bhai:'',yaar:'',ji:'',please:'please',plz:'please'
};
export function hinglishToEnglish(t: string) { return t.toLowerCase().replace(/[a-z]+/g, (w) => (w in GLOSS ? GLOSS[w] : w)).replace(/\s+/g, ' ').trim(); }
// Words that only appear in romanised Hindi (not in English), used to decide whether to normalise.
const HINDI_ONLY = new Set(Object.keys(GLOSS).filter((w) => !['the', 'me', 'main', 'band', 'jam', 'ban', 'de', 'mat', 'na', 'ho', 'hum', 'kat', 'school', 'college', 'teacher', 'exam', 'fees', 'fee', 'hospital', 'doctor', 'colony', 'please', 'tension', 'kar', 'mil', 'dar', 'par', 'pe', 'ya', 'ki', 'ka', 'se', 'ko', 'hu', 'chor', 'ped', 'nal', 'din', 'kal', 'aaj', 'roz'].includes(w)));
export const isHinglish = (t: string) => /^[\x00-\x7f]*$/.test(t) && (t.toLowerCase().match(/[a-z]+/g) || []).filter((w) => HINDI_ONLY.has(w)).length >= 1;

type Vec = Float32Array;
let extractor: any = null; let protos: { kind: 'intent' | 'cat' | 'urgent'; id: string; text: string; v: Vec }[] | null = null; let loading: Promise<void> | null = null;
const MODEL = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

async function embed(texts: string[]): Promise<Vec[]> {
  const out = await extractor(texts, { pooling: 'mean', normalize: true });
  const dim = out.dims[1]; const data = out.data as Float32Array;
  return texts.map((_, i) => data.slice(i * dim, (i + 1) * dim));
}
export function semanticReady() { return Boolean(protos); }
export async function loadSemantic(onProgress?: (pct: number) => void) {
  if (protos) return;
  if (!loading) loading = (async () => {
    const { pipeline } = await import('@huggingface/transformers');
    extractor = await pipeline('feature-extraction', MODEL, { dtype: 'q8', progress_callback: (p: any) => { if (p.status === 'progress' && typeof p.progress === 'number' && /onnx/.test(p.file || '')) onProgress?.(Math.round(p.progress)); } } as any);
    const list: { kind: 'intent' | 'cat' | 'urgent'; id: string; text: string }[] = [
      ...Object.entries(INTENT_EXAMPLES).flatMap(([id, xs]) => xs.map((text) => ({ kind: 'intent' as const, id, text }))),
      ...Object.entries(CAT_EXAMPLES).flatMap(([id, xs]) => xs.map((text) => ({ kind: 'cat' as const, id, text }))),
      ...Object.entries(URGENT_EXAMPLES).flatMap(([id, xs]) => xs.map((text) => ({ kind: 'urgent' as const, id, text }))),
    ];
    const vs = await embed(list.map((x) => x.text));
    protos = list.map((x, i) => ({ ...x, v: vs[i] }));
  })().catch((e) => { loading = null; throw e; });
  return loading;
}
const dot = (a: Vec, b: Vec) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

export interface MeaningResult { intents: { id: string; score: number; example: string }[]; cats: { id: CatId; score: number }[]; urgent: { id: 'selfharm' | 'medical'; score: number } | null }
export async function meaningMatch(text: string): Promise<MeaningResult> {
  await loadSemantic();
  const q = isHinglish(text) ? hinglishToEnglish(text) : text;
  const [v] = await embed([q.slice(0, 600)]);
  const best = new Map<string, { score: number; example: string }>();
  for (const p of protos!) { const s = dot(v, p.v); const k = `${p.kind}:${p.id}`; const cur = best.get(k); if (!cur || s > cur.score) best.set(k, { score: s, example: p.text }); }
  const pick = (kind: string) => [...best.entries()].filter(([k]) => k.startsWith(kind + ':')).map(([k, x]) => ({ id: k.split(':')[1], ...x })).sort((a, b) => b.score - a.score);
  const intents = pick('intent'); const cats = pick('cat') as any as { id: CatId; score: number }[]; const urg = pick('urgent')[0];
  return { intents, cats, urgent: urg && urg.score >= 0.8 ? { id: urg.id as any, score: urg.score } : null };
}
