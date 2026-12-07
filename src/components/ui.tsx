import { ReactNode, useEffect, useRef, useState, MouseEvent as RME } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { catById } from '../lib/kb';
import type { CatId } from '../lib/resources';
import { photo, srcSet, type PhotoKey } from '../lib/photos';
import { getState } from '../lib/store';

export function Logo({ to = '/' }: { to?: string }) {
  return <Link to={to} className="logo" aria-label="JanSahayak AI home"><img src="/mark.png" alt="" width={36} height={36} /><span>JanSahayak <b>AI</b></span></Link>;
}

/** Scroll reveal with stagger via --d */
export function Reveal({ children, delay = 0, as: Tag = 'div', className = '', ...rest }: { children: ReactNode; delay?: number; as?: any; className?: string; [k: string]: any }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} style={{ ['--d' as any]: `${delay}s` }} {...rest}>{children}</Tag>;
}

export function Counter({ to, dur = 1400, suffix = '' }: { to: number; dur?: number; suffix?: string }) {
  const [v, setV] = useState(0); const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return; let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (getState().settings.reducedMotion) { setV(to); return; }
      const t0 = performance.now(); const tick = (t: number) => { const p = Math.min(1, (t - t0) / dur); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    }); io.observe(el); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, dur]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/** Magnetic hover (desktop pointer only) + click ripple */
export function Magnetic({ children, className = 'btn', onClick, to, href, ...rest }: any) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: RME) => { const el = ref.current; if (!el || !matchMedia('(pointer:fine)').matches || getState().settings.reducedMotion) return; const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`; };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  const click = (e: RME) => { const el = ref.current; if (el) { const r = el.getBoundingClientRect(); const s = document.createElement('span'); s.className = 'ripple'; const d = Math.max(r.width, r.height); Object.assign(s.style, { width: d + 'px', height: d + 'px', left: e.clientX - r.left - d / 2 + 'px', top: e.clientY - r.top - d / 2 + 'px' }); el.appendChild(s); setTimeout(() => s.remove(), 600); } onClick?.(e); };
  const props = { ref, className, onMouseMove: move, onMouseLeave: leave, onClick: click, ...rest };
  if (to) return <Link to={to} {...props}>{children}</Link>;
  if (href) return <a href={href} {...props}>{children}</a>;
  return <button type="button" {...props}>{children}</button>;
}

/** Cursor-following light on cards */
export function useSpotlight() {
  return { onMouseMove: (e: RME<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', e.clientX - r.left + 'px'); e.currentTarget.style.setProperty('--my', e.clientY - r.top + 'px'); } };
}

export function Photo({ k, alt, caption, className = '', style, eager }: { k: PhotoKey; alt: string; caption?: string; className?: string; style?: any; eager?: boolean }) {
  const low = getState().settings.lowData;
  return <figure className={`photo ${className}`} style={{ margin: 0, ...style }}>
    <img src={photo(k, low ? 600 : 1200)} srcSet={low ? undefined : srcSet(k)} sizes="(max-width: 700px) 100vw, 50vw" alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    <figcaption><span className="badge">Illustrative photo</span>{caption && <span>{caption}</span>}</figcaption>
  </figure>;
}

export function CatIcon({ id, s = 40 }: { id: CatId; s?: number }) { const c = catById(id); return <span className="cat-ico" style={{ background: c.color, width: s, height: s }}><Icon n={c.icon} s={s * 0.48} /></span>; }
export function CatBadge({ id, lang }: { id: CatId; lang: 'en' | 'hi' }) { const c = catById(id); return <span className="badge"><i className="dot" style={{ background: c.color }} />{lang === 'hi' ? c.hi : c.en}</span>; }

export function Modal({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return <div className="modal-bg" onClick={onClose}><div className="modal" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>{children}</div></div>;
}

export function Toasts() {
  const [list, setList] = useState<{ id: number; text: string }[]>([]);
  useEffect(() => {
    const on = (e: any) => { const id = Math.random(); setList((l) => [...l.slice(-2), { id, text: e.detail }]); setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3800); };
    addEventListener('js-toast', on); return () => removeEventListener('js-toast', on);
  }, []);
  return <div className="toasts" role="status" aria-live="polite">{list.map((t) => <div key={t.id} className="toast"><Icon n="check" s={18} />{t.text}</div>)}</div>;
}

export function Ring({ pct, size = 64, stroke = 7, color = 'var(--green)', label }: { pct: number; size?: number; stroke?: number; color?: string; label?: string }) {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r; const [p, setP] = useState(0);
  useEffect(() => { const t = setTimeout(() => setP(pct), 60); return () => clearTimeout(t); }, [pct]);
  return <div style={{ position: 'relative', width: size, height: size }} role="img" aria-label={label || `${Math.round(pct)}%`}>
    <svg className="ring" width={size} height={size}><circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} /><circle className="val" cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} /></svg>
    <b style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: size * 0.24, fontFamily: 'var(--f-head)' }}>{Math.round(pct)}%</b>
  </div>;
}

export function confetti() {
  if (getState().settings.reducedMotion) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const g = c.getContext('2d')!; const cols = ['#4F46E5', '#22D3EE', '#0D9488', '#22C55E', '#F8FAFC'];
  const ps = Array.from({ length: 90 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.55, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 3, c: cols[(Math.random() * 5) | 0], a: Math.random() * 6 }));
  let f = 0; const tick = () => { g.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.38; p.a += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); }); if (++f < 110) requestAnimationFrame(tick); else c.remove(); }; tick();
}

export function Skeleton({ h = 20, w = '100%' }: { h?: number; w?: string | number }) { return <div className="skel" style={{ height: h, width: w }} />; }
export const fmtDate = (iso: string, lang: 'en' | 'hi') => new Date(iso).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Accessible tab bar with a sliding indicator. Panels are rendered by the caller with <TabPanel>. */
export function Tabs({ tabs, value, onChange, label }: { tabs: { id: string; label: string; icon?: string; count?: number | string }[]; value: string; onChange: (id: string) => void; label: string }) {
  const bar = useRef<HTMLDivElement>(null); const [ind, setInd] = useState({ left: 0, width: 0 });
  useEffect(() => {
    const place = () => { const b = bar.current?.querySelector<HTMLElement>(`[data-tab="${value}"]`); if (b) setInd({ left: b.offsetLeft, width: b.offsetWidth }); };
    place(); addEventListener('resize', place); const t = setTimeout(place, 300); return () => { removeEventListener('resize', place); clearTimeout(t); };
  }, [value, tabs.length]);
  const key = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null; if (n === null) return;
    const t = tabs[(n + tabs.length) % tabs.length]; onChange(t.id); bar.current?.querySelector<HTMLElement>(`[data-tab="${t.id}"]`)?.focus();
  };
  return <div className="tabs" role="tablist" aria-label={label} ref={bar}>
    <span className="tabs-ind" style={{ transform: `translateX(${ind.left}px)`, width: ind.width }} />
    {tabs.map((t, i) => <button key={t.id} data-tab={t.id} role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`} aria-selected={value === t.id} tabIndex={value === t.id ? 0 : -1}
      className={`tab ${value === t.id ? 'on' : ''}`} onClick={() => onChange(t.id)} onKeyDown={(e) => key(e, i)}>
      {t.icon && <Icon n={t.icon} s={17} />}<span>{t.label}</span>{t.count !== undefined && <span className="tab-count">{t.count}</span>}</button>)}
  </div>;
}
export function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  return <div key={id} className="tab-panel" role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`}>{children}</div>;
}
