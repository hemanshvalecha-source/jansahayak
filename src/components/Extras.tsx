// Small reusable pieces: voice gender toggle, WhatsApp share, QR code.
import { useEffect, useState } from 'react';
import qrcode from 'qrcode-generator';
import Icon from './Icon';
import { actions, useStore } from '../lib/store';
import { pickVoice, ttsSupported, warmVoices, type VoiceGender } from '../lib/media';
import { useL } from '../lib/i18n';

/** Female / male reading voice. Says honestly when this device has no voice of that gender for the language. */
export function VoiceToggle({ compact = false }: { compact?: boolean }) {
  const L = useL(); const g = useStore((s) => s.settings.voiceGender ?? 'female'); const lang = useStore((s) => s.settings.lang);
  const [info, setInfo] = useState<{ name: string; matched: boolean } | null>(null);
  useEffect(() => { let on = true; warmVoices().then(() => { if (!on) return; const { voice, matched } = pickVoice(lang === 'hi' ? 'hi-IN' : 'en-IN', g); setInfo(voice ? { name: voice.name, matched } : null); }); return () => { on = false; }; }, [g, lang]);
  if (!ttsSupported()) return null;
  const set = (x: VoiceGender) => actions.setSettings({ voiceGender: x });
  return <div className="vt" title={info ? `${L('Voice', 'आवाज़')}: ${info.name}` : ''}>
    <div className="seg" role="radiogroup" aria-label={L('Reading voice', 'पढ़ने की आवाज़')}>
      {([['female', L('Female', 'महिला')], ['male', L('Male', 'पुरुष')]] as const).map(([k, t]) => <button key={k} role="radio" aria-checked={g === k} className={g === k ? 'on' : ''} onClick={() => set(k)}><Icon n="volume" s={14} />{t}</button>)}
    </div>
    {!compact && info && !info.matched && <span className="tiny muted">{L(`No ${g} voice is installed on this device for this language, so the pitch is adjusted instead.`, `इस डिवाइस पर इस भाषा की ${g === 'male' ? 'पुरुष' : 'महिला'} आवाज़ नहीं है, इसलिए पिच बदली गई है।`)}</span>}
  </div>;
}

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export function WhatsAppButton({ text, label, className = 'btn ghost' }: { text: string; label?: string; className?: string }) {
  const L = useL();
  return <a className={`${className} wa`} href={whatsappUrl(text)} target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" /></svg>{label || L('Share on WhatsApp', 'व्हाट्सऐप पर भेजें')}</a>;
}

/** QR code as crisp SVG (qrcode-generator, MIT). */
export function QR({ value, size = 240 }: { value: string; size?: number }) {
  const q = qrcode(0, 'M'); q.addData(value); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`;
  return <svg width={size} height={size} viewBox={`0 0 ${n + 4} ${n + 4}`} role="img" aria-label={`QR code for ${value}`} shapeRendering="crispEdges"><rect width="100%" height="100%" fill="#fff" /><path d={d} fill="#081426" /></svg>;
}
