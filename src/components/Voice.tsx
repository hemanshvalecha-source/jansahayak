// JanVaani: voice input. Mic opens ONLY on button press; nothing is stored as audio.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { createRecognizer, speechSupported, VOICE_LANGS } from '../lib/media';
import { actions, useStore } from '../lib/store';
import { useL } from '../lib/i18n';

export default function VoicePanel({ onDone }: { onDone: (text: string) => void }) {
  const L = useL(); const voiceLang = useStore((s) => s.settings.voiceLang);
  const [state, setState] = useState<'idle' | 'rec' | 'paused' | 'review'>('idle');
  const [fin, setFin] = useState(''); const [interim, setInterim] = useState(''); const [secs, setSecs] = useState(0); const [err, setErr] = useState('');
  const recRef = useRef<any>(null); const streamRef = useRef<MediaStream | null>(null); const ctxRef = useRef<AudioContext | null>(null); const raf = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null); const orb = useRef<HTMLDivElement>(null); const base = useRef(''); const wantOn = useRef(false);
  const supported = speechSupported(); const meta = VOICE_LANGS.find((v) => v.code === voiceLang);

  useEffect(() => { if (state !== 'rec') return; const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, [state]);
  useEffect(() => () => stopAll(), []);

  async function startWave() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }); streamRef.current = s;
      const ctx = new AudioContext(); ctxRef.current = ctx; const an = ctx.createAnalyser(); an.fftSize = 256; ctx.createMediaStreamSource(s).connect(an);
      const data = new Uint8Array(an.frequencyBinCount); const cv = canvas.current!; const g = cv.getContext('2d')!;
      const draw = () => {
        an.getByteTimeDomainData(data); const w = (cv.width = cv.clientWidth * devicePixelRatio), h = (cv.height = cv.clientHeight * devicePixelRatio);
        g.clearRect(0, 0, w, h); const grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#22D3EE'); grad.addColorStop(.5, '#4F46E5'); grad.addColorStop(1, '#0D9488');
        g.lineWidth = 3 * devicePixelRatio; g.strokeStyle = grad; g.beginPath(); let peak = 0;
        for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; peak = Math.max(peak, Math.abs(v)); const x = (i / (data.length - 1)) * w; const y = h / 2 + v * h * 0.9; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke(); orb.current?.style.setProperty('--lvl', String(Math.min(1, peak * 2.2))); raf.current = requestAnimationFrame(draw);
      }; draw();
    } catch { /* waveform optional: speech recognition may still work */ }
  }
  function stopWave() { cancelAnimationFrame(raf.current); streamRef.current?.getTracks().forEach((t) => t.stop()); ctxRef.current?.close().catch(() => {}); streamRef.current = null; orb.current?.style.setProperty('--lvl', '0'); }
  function startRec() {
    const r = createRecognizer(voiceLang, (f, i) => { setFin((base.current + ' ' + f).trim()); setInterim(i); }, () => { if (wantOn.current) { try { base.current = fin; r.start(); } catch { /* */ } } }, (e) => { if (e === 'not-allowed') { setErr(L('Microphone permission was denied. You can allow it in the browser address bar, or type instead.', 'माइक की अनुमति नहीं मिली। ब्राउज़र में अनुमति दें या लिखें।')); stopAll(); setState('review'); } else if (e !== 'no-speech' && e !== 'aborted') setErr(e); });
    if (!r) return; recRef.current = r; wantOn.current = true; try { r.start(); } catch { /* */ }
  }
  function begin() { setErr(''); setFin(''); setInterim(''); base.current = ''; setSecs(0); setState('rec'); startWave(); startRec(); }
  function pause() { wantOn.current = false; base.current = fin; recRef.current?.stop(); stopWave(); setState('paused'); }
  function resume() { setState('rec'); startWave(); startRec(); }
  function stopAll() { wantOn.current = false; try { recRef.current?.stop(); } catch { /* */ } stopWave(); }
  function stop() { stopAll(); setInterim(''); setState('review'); }
  function cancel() { stopAll(); setFin(''); setInterim(''); setSecs(0); setState('idle'); }
  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  return <div className="orb-wrap" aria-live="polite">
    <div className="row" style={{ justifyContent: 'center' }}>
      <label className="small" htmlFor="vl" style={{ opacity: .8 }}>{L('Speaking language', 'बोलने की भाषा')}</label>
      <select id="vl" className="langsel" style={{ background: 'rgb(255 255 255 / .08)', color: '#fff', borderColor: 'rgb(255 255 255 / .2)' }} value={voiceLang} disabled={state === 'rec'} onChange={(e) => actions.setSettings({ voiceLang: e.target.value })}>
        {VOICE_LANGS.map((v) => <option key={v.code} value={v.code}>{v.label}{v.ui === 'speech' ? ' *' : ''}</option>)}
      </select>
    </div>
    {meta?.ui === 'speech' && <p className="tiny" style={{ maxWidth: 520, textAlign: 'center', opacity: .75, margin: 0 }}>* {L('Speech capture depends on your browser. Understanding this language needs Live AI; the offline engine understands Hindi, English and Hinglish only.', 'आवाज़ पहचान ब्राउज़र पर निर्भर है। इस भाषा को समझने के लिए Live AI चाहिए; ऑफ़लाइन इंजन केवल हिन्दी, अंग्रेज़ी व हिंग्लिश समझता है।')}</p>}
    <div ref={orb} className={`orb ${state === 'rec' ? '' : 'idle'}`}><div className="core"><Icon n="mic" s={34} /></div></div>
    {state === 'rec' && <span className="rec"><i />{L('Recording', 'रिकॉर्डिंग')} · {mm}</span>}
    {state === 'paused' && <span className="small">{L('Paused', 'रुका हुआ')} · {mm}</span>}
    <canvas ref={canvas} className="wave" style={{ opacity: state === 'rec' ? 1 : .25 }} aria-hidden="true" />
    {!supported && <p className="small" style={{ textAlign: 'center', maxWidth: 520 }}>{L('Voice typing is not supported in this browser (try Chrome or Edge). You can still type below.', 'इस ब्राउज़र में आवाज़ टाइपिंग नहीं है (Chrome या Edge आज़माएँ)। नीचे लिख सकते हैं।')}</p>}
    {(state === 'rec' || state === 'paused') && <div className="transcript">{fin || (!interim && <span className="interim">{L('Listening… speak naturally, e.g. "हमारी गली में 5 दिन से कचरा नहीं उठा"', 'सुन रहे हैं… सामान्य रूप से बोलिए')}</span>)} <span className="interim">{interim}</span></div>}
    {state === 'review' && <textarea className="input transcript" aria-label={L('Edit transcript', 'ट्रांसक्रिप्ट संपादित करें')} value={fin} onChange={(e) => setFin(e.target.value)} placeholder={L('Nothing heard. Type or try again.', 'कुछ सुनाई नहीं दिया। लिखें या फिर कोशिश करें।')} />}
    {err && <p className="small" style={{ color: '#FCA5A5', margin: 0 }}>{err}</p>}
    <div className="row" style={{ justifyContent: 'center' }}>
      {state === 'idle' && <button className="btn white lg" onClick={begin} disabled={!supported}><Icon n="mic" />{L('Start speaking', 'बोलना शुरू करें')}</button>}
      {state === 'rec' && <><button className="btn glass" onClick={pause}><Icon n="pause" s={16} />{L('Pause', 'रोकें')}</button><button className="btn white" onClick={stop}><Icon n="stop" s={16} />{L('Stop', 'बंद करें')}</button><button className="btn glass" onClick={cancel}><Icon n="x" s={16} />{L('Cancel', 'रद्द')}</button></>}
      {state === 'paused' && <><button className="btn white" onClick={resume}><Icon n="play" s={16} />{L('Resume', 'जारी रखें')}</button><button className="btn glass" onClick={stop}><Icon n="stop" s={16} />{L('Done', 'हो गया')}</button><button className="btn glass" onClick={cancel}>{L('Cancel', 'रद्द')}</button></>}
      {state === 'review' && <><button className="btn white lg" disabled={!fin.trim()} onClick={() => onDone(fin.trim())}><Icon n="sparkle" />{L('Understand my problem', 'मेरी समस्या समझें')}</button><button className="btn glass" onClick={begin}><Icon n="mic" s={16} />{L('Record again', 'फिर रिकॉर्ड करें')}</button></>}
    </div>
    <p className="tiny" style={{ opacity: .6, margin: 0 }}>{L('The microphone is used only while recording. Audio is not saved; only the text you approve is kept.', 'माइक केवल रिकॉर्डिंग के दौरान चलता है। ऑडियो सहेजा नहीं जाता; केवल आपका स्वीकृत टेक्स्ट रहता है।')}</p>
  </div>;
}
