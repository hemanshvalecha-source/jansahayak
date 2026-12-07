// Site-wide motion layer: scroll reveals with stagger, parallax page headers, cursor glow on cards,
// chart draw-in and a scroll progress bar. Pure progressive enhancement: if anything here fails,
// content simply shows without animation. Turned off by reduced motion.
import { useEffect } from 'react';

const SEL = [
  '.page-h', '.page .card', '.section .card', '.page .photo', '.section .photo',
  '.feat-row', '.section h2', '.rep-row', '.notice', '.maptools', '.map3d', '.tl-item', '.res', '.step-card',
].join(',');
const SKIP = '.reveal, .hero, .story, .modal, .sl, .pnav, .toast, .info, .hud, [data-noanim]';

export function useAutoMotion(key: string) {
  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains('rm') || !('IntersectionObserver' in window)) return;
    const root = document.getElementById('root'); if (!root) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -30px' });
    const scan = () => {
      const counts = new Map<Element, number>();
      root.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
        if (el.dataset.ar) return; el.dataset.ar = '1';
        if (el.closest(SKIP) || el.parentElement?.closest('.ar') || el.style.animation) return;
        const r = el.getBoundingClientRect(); if (r.bottom < 0) return; // already scrolled past: leave it alone
        const p = el.parentElement!; const i = counts.get(p) || 0; counts.set(p, i + 1);
        el.style.setProperty('--ard', `${Math.min(i, 8) * 0.07}s`);
        el.classList.add('ar'); io.observe(el);
        if (el.matches('.card')) el.querySelectorAll('svg path, svg polyline').forEach((g) => g.classList.add('draw'));
      });
    };
    let t = 0; const mo = new MutationObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(scan); });
    scan(); mo.observe(root, { childList: true, subtree: true });
    // Safety net: never leave anything hidden.
    const safety = setTimeout(() => root.querySelectorAll('.ar:not(.in)').forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }), 2500);

    // Parallax on header photos + page progress bar
    const bar = document.createElement('div'); bar.className = 'scrollbar-top'; document.body.appendChild(bar);
    let ticking = false;
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => {
      ticking = false; const y = scrollY; const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      root.querySelectorAll<HTMLElement>('.phead .photo img').forEach((img) => { img.style.transform = `translateY(${Math.min(60, y * 0.12)}px) scale(1.12)`; });
    }); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // Cursor glow on cards
    const onMove = (e: PointerEvent) => { const c = (e.target as HTMLElement)?.closest?.('.card') as HTMLElement | null; if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--gx', `${e.clientX - r.left}px`); c.style.setProperty('--gy', `${e.clientY - r.top}px`); };
    addEventListener('pointermove', onMove, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); clearTimeout(safety); cancelAnimationFrame(t); removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); bar.remove(); };
  }, [key]);
}
