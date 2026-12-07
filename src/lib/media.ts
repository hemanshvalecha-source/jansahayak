// Image privacy helpers + speech (Web Speech API). Nothing here records without an explicit user action.
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error('Image could not be loaded')); i.src = src; });
}
/** Re-encode on a canvas: strips EXIF/GPS metadata, resizes and compresses. */
export async function processImage(src: string, maxSide = 1280, quality = 0.8): Promise<string> {
  const img = await loadImage(src); const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', quality);
}
export const fileToDataUrl = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });
export interface Rect { x: number; y: number; w: number; h: number }
export async function editImage(src: string, op: { crop?: Rect; blur?: Rect; rotate?: boolean }): Promise<string> {
  const img = await loadImage(src); const c = document.createElement('canvas'); const g = c.getContext('2d')!; const W = img.naturalWidth, H = img.naturalHeight;
  if (op.rotate) { c.width = H; c.height = W; g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(img, 0, 0); }
  else if (op.crop) { const r = op.crop; c.width = Math.max(20, r.w * W); c.height = Math.max(20, r.h * H); g.drawImage(img, r.x * W, r.y * H, r.w * W, r.h * H, 0, 0, c.width, c.height); }
  else if (op.blur) {
    c.width = W; c.height = H; g.drawImage(img, 0, 0); const r = op.blur; const x = r.x * W, y = r.y * H, w = r.w * W, h = r.h * H;
    const s = document.createElement('canvas'); s.width = Math.max(1, w / 18); s.height = Math.max(1, h / 18); s.getContext('2d')!.drawImage(c, x, y, w, h, 0, 0, s.width, s.height);
    g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, s.width, s.height, x, y, w, h);
  }
  return c.toDataURL('image/jpeg', 0.85);
}

// ---------- Speech ----------
export const VOICE_LANGS: { code: string; label: string; ui: 'full' | 'speech' }[] = [
  { code: 'hi-IN', label: 'हिन्दी · Hindi', ui: 'full' }, { code: 'en-IN', label: 'English (India)', ui: 'full' },
  { code: 'mr-IN', label: 'मराठी · Marathi', ui: 'speech' }, { code: 'gu-IN', label: 'ગુજરાતી · Gujarati', ui: 'speech' }, { code: 'bn-IN', label: 'বাংলা · Bengali', ui: 'speech' },
  { code: 'ta-IN', label: 'தமிழ் · Tamil', ui: 'speech' }, { code: 'te-IN', label: 'తెలుగు · Telugu', ui: 'speech' }, { code: 'pa-IN', label: 'ਪੰਜਾਬੀ · Punjabi', ui: 'speech' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ · Kannada', ui: 'speech' }, { code: 'ml-IN', label: 'മലയാളം · Malayalam', ui: 'speech' }, { code: 'or-IN', label: 'ଓଡ଼ିଆ · Odia', ui: 'speech' },
  { code: 'ur-IN', label: 'اردو · Urdu', ui: 'speech' }, { code: 'as-IN', label: 'অসমীয়া · Assamese', ui: 'speech' },
];
export const speechSupported = () => Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
export const ttsSupported = () => 'speechSynthesis' in window;
export function speak(text: string, lang: string, on?: { start?: () => void; end?: () => void }) {
  if (!ttsSupported()) return false;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const code = lang.length === 2 ? (lang === 'hi' ? 'hi-IN' : 'en-IN') : lang;
  u.lang = code; u.rate = 0.95; const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-') === code) || speechSynthesis.getVoices().find((x) => x.lang.startsWith(code.slice(0, 2)));
  if (v) u.voice = v; u.onstart = () => on?.start?.(); u.onend = () => on?.end?.(); u.onerror = () => on?.end?.(); speechSynthesis.speak(u); return true;
}
export const stopSpeaking = () => { if (ttsSupported()) speechSynthesis.cancel(); };
export function createRecognizer(lang: string, onText: (finalText: string, interim: string) => void, onEnd: () => void, onError: (e: string) => void) {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!SR) return null;
  const r = new SR(); r.lang = lang; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
  r.onresult = (e: any) => { let interim = '', fin = ''; for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t + ' '; else interim += t; } onText(fin.trim(), interim); };
  r.onend = onEnd; r.onerror = (e: any) => onError(e.error || 'speech-error'); return r;
}
