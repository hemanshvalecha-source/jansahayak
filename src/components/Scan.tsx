// VisionAI: camera/upload → preview → crop / blur / replace → analysis.
import { useEffect, useRef, useState, PointerEvent as RPE } from 'react';
import Icon from './Icon';
import { editImage, fileToDataUrl, processImage, type Rect } from '../lib/media';
import { photo } from '../lib/photos';
import { useL } from '../lib/i18n';

export const SAMPLE_PHOTOS = [
  { key: 'pothole' as const, en: 'Pothole', hi: 'गड्ढा', text: 'Pothole on the road (sample photo)' },
  { key: 'garbage' as const, en: 'Garbage', hi: 'कचरा', text: 'Garbage pile on the street (sample photo)' },
  { key: 'leak' as const, en: 'Water leak', hi: 'पानी रिसाव', text: 'Water leaking from a pipe (sample photo)' },
];

export default function ScanPanel({ onImage, busy }: { onImage: (dataUrl: string, sampleKey: string | null) => void; busy: boolean }) {
  const L = useL(); const [img, setImg] = useState<string | null>(null); const [sample, setSample] = useState<string | null>(null);
  const [cam, setCam] = useState(false); const [tool, setTool] = useState<null | 'crop' | 'blur'>(null); const [sel, setSel] = useState<Rect | null>(null); const [err, setErr] = useState('');
  const video = useRef<HTMLVideoElement>(null); const stream = useRef<MediaStream | null>(null); const box = useRef<HTMLDivElement>(null); const start = useRef<{ x: number; y: number } | null>(null); const file = useRef<HTMLInputElement>(null);
  useEffect(() => () => stopCam(), []);
  async function openCam() {
    setErr('');
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); stream.current = s; setCam(true); setImg(null); setTimeout(() => { if (video.current) { video.current.srcObject = s; video.current.play(); } }, 30); }
    catch { setErr(L('Camera permission denied or no camera found. You can upload a photo instead.', 'कैमरा अनुमति नहीं मिली या कैमरा नहीं है। फ़ोटो अपलोड कर सकते हैं।')); }
  }
  function stopCam() { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false); }
  async function capture() { const v = video.current!; const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d')!.drawImage(v, 0, 0); stopCam(); setSample(null); setImg(await processImage(c.toDataURL('image/jpeg', 0.9))); }
  async function upload(f?: File) {
    if (!f) return; setErr('');
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setErr(L('Please choose a JPG, PNG or WebP image.', 'कृपया JPG, PNG या WebP फ़ोटो चुनें।'));
    if (f.size > 12 * 1024 * 1024) return setErr(L('Image is larger than 12 MB.', 'फ़ोटो 12 MB से बड़ी है।'));
    setSample(null); setImg(await processImage(await fileToDataUrl(f)));
  }
  async function useSample(k: string) { setErr(''); try { setSample(k); setImg(await processImage(photo(k as any, 1000))); } catch { setErr(L('Sample photo could not load (offline?).', 'सैंपल फ़ोटो लोड नहीं हुई।')); } }
  const pt = (e: RPE) => { const r = box.current!.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  const down = (e: RPE) => { if (!tool) return; start.current = pt(e); setSel({ ...start.current, w: 0, h: 0 }); (e.target as Element).setPointerCapture?.(e.pointerId); };
  const move = (e: RPE) => { if (!start.current) return; const p = pt(e); const s = start.current; setSel({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), w: Math.abs(p.x - s.x), h: Math.abs(p.y - s.y) }); };
  const up = () => { start.current = null; };
  async function apply() { if (!img || !sel || sel.w < 0.03 || sel.h < 0.03) return; setImg(await editImage(img, tool === 'crop' ? { crop: sel } : { blur: sel })); setSel(null); setTool(null); }

  return <div className="stack">
    <div className="scan" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ touchAction: tool ? 'none' : 'auto', cursor: tool ? 'crosshair' : 'default' }}>
      {cam && <video ref={video} playsInline muted aria-label={L('Camera preview', 'कैमरा पूर्वावलोकन')} />}
      {img && !cam && <img src={img} alt={L('Your photo preview', 'आपकी फ़ोटो')} />}
      {!img && !cam && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff', textAlign: 'center', padding: 20 }}><div><Icon n="camera" s={42} /><p className="small" style={{ opacity: .8, marginTop: 10 }}>{L('Open the camera or upload a photo of the problem', 'समस्या की फ़ोटो के लिए कैमरा खोलें या अपलोड करें')}</p></div></div>}
      {(cam || img) && <div className="frame"><i /><i /><i /><i /></div>}
      {busy && <div className="beam" />}
      {sel && tool && <div className="sel" style={{ left: `${sel.x * 100}%`, top: `${sel.y * 100}%`, width: `${sel.w * 100}%`, height: `${sel.h * 100}%` }} />}
    </div>
    {err && <p className="err">{err}</p>}
    {tool && <div className="notice info small row between">{tool === 'crop' ? L('Drag on the photo to choose the area to keep.', 'रखने वाला हिस्सा चुनने के लिए फ़ोटो पर खींचें।') : L('Drag over faces, number plates or house numbers to blur them.', 'चेहरे, नंबर प्लेट या मकान नंबर पर खींचकर धुंधला करें।')}<span className="row"><button className="btn sm" onClick={apply} disabled={!sel}>{L('Apply', 'लागू करें')}</button><button className="btn ghost sm" onClick={() => { setTool(null); setSel(null); }}>{L('Cancel', 'रद्द')}</button></span></div>}
    <div className="row">
      {cam ? <><button className="btn" onClick={capture}><Icon n="camera" s={18} />{L('Capture', 'फ़ोटो लें')}</button><button className="btn ghost" onClick={stopCam}>{L('Close camera', 'कैमरा बंद')}</button></>
        : <><button className="btn ghost" onClick={openCam}><Icon n="camera" s={18} />{img ? L('Retake', 'दोबारा लें') : L('Open camera', 'कैमरा खोलें')}</button>
          <button className="btn ghost" onClick={() => file.current?.click()}><Icon n="upload" s={18} />{img ? L('Replace', 'बदलें') : L('Upload photo', 'फ़ोटो अपलोड')}</button>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files?.[0])} /></>}
      {img && !cam && <><button className="btn ghost sm" onClick={() => setTool('crop')}><Icon n="crop" s={16} />{L('Crop', 'काटें')}</button><button className="btn ghost sm" onClick={() => setTool('blur')}><Icon n="blur" s={16} />{L('Blur details', 'धुंधला करें')}</button></>}
    </div>
    {!img && !cam && <div><p className="small muted" style={{ marginBottom: 8 }}>{L('No photo handy? Try a sample (clearly labelled as a demo):', 'फ़ोटो नहीं है? सैंपल आज़माएँ (डेमो के रूप में चिह्नित):')}</p>
      <div className="row">{SAMPLE_PHOTOS.map((s) => <button key={s.key} className="chip" onClick={() => useSample(s.key)}><img src={photo(s.key, 120)} alt="" style={{ width: 28, height: 28, borderRadius: 8, objectFit: 'cover' }} />{L(s.en, s.hi)}</button>)}</div></div>}
    {img && !cam && <button className="btn lg teal" disabled={busy} onClick={() => onImage(img, sample)}><Icon n="sparkle" />{busy ? L('Analysing…', 'विश्लेषण…') : L('Analyse photo', 'फ़ोटो का विश्लेषण करें')}</button>}
    <p className="tiny muted">{L('Photos are resized and re-encoded on your device, which removes location (EXIF/GPS) data. VisionAI never infers health, crime or personal traits from images.', 'फ़ोटो आपके डिवाइस पर छोटी की जाती है जिससे लोकेशन (EXIF/GPS) हट जाती है। VisionAI फ़ोटो से बीमारी, अपराध या व्यक्तिगत गुण नहीं आँकता।')}</p>
  </div>;
}
