import { useSyncExternalStore } from 'react';
import type { CatId } from './resources';
import type { PlanStep } from './engine';

export interface User { id: string; name: string; email: string; city?: string; lang: 'en' | 'hi'; provider: 'guest' | 'local' | 'supabase'; token?: string }
export interface Report {
  id: string; owner: string; title: string; description: string; cat: CatId; cats: CatId[]; createdAt: string; updatedAt: string;
  input: 'text' | 'voice' | 'image'; language: string; engine: 'live' | 'rules' | 'semantic'; steps: PlanStep[]; status: 'open' | 'in_progress' | 'completed';
  demo: boolean; image?: string; imageNote?: string; draft?: string; urgent?: string | null; followUps?: string[];
}
export interface Note { id: string; at: string; text: string; read: boolean }
export interface Settings { lang: 'en' | 'hi'; theme: 'light' | 'dark'; font: 0 | 1 | 2; contrast: boolean; reducedMotion: boolean; lowData: boolean; voiceLang: string; voiceGender: 'female' | 'male'; guideDone: boolean; introSkipped: boolean }
interface State { user: User | null; settings: Settings; reports: Report[]; saved: string[]; notes: Note[] }

const prefersRM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const defaults: Settings = { lang: 'en', theme: 'light', font: 0, contrast: false, reducedMotion: prefersRM, lowData: false, voiceLang: 'hi-IN', voiceGender: 'female', guideDone: false, introSkipped: false };
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? { ...(d as any), ...JSON.parse(v) } : d; } catch { return d; } };
const readArr = <T,>(k: string): T[] => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };

let state: State = { user: null, settings: read('js.settings', defaults), reports: [], saved: [], notes: [] };
const userJson = localStorage.getItem('js.session'); if (userJson) try { state.user = JSON.parse(userJson); } catch { /* ignore */ }
const k = (name: string) => `js.${name}.${state.user?.id || 'anon'}`;
function loadUserData() { state = { ...state, reports: readArr(k('reports')), saved: readArr(k('saved')), notes: readArr(k('notes')) }; }
loadUserData();

const subs = new Set<() => void>();
function persist() {
  localStorage.setItem('js.settings', JSON.stringify(state.settings));
  if (state.user) { localStorage.setItem(k('reports'), JSON.stringify(state.reports)); localStorage.setItem(k('saved'), JSON.stringify(state.saved)); localStorage.setItem(k('notes'), JSON.stringify(state.notes)); }
}
function set(p: Partial<State>) { state = { ...state, ...p }; try { persist(); } catch { /* storage full: keep in memory */ } subs.forEach((f) => f()); }
export function useStore<T>(sel: (s: State) => T): T { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => sel(state)); }
export const getState = () => state;

export const uid = (p = 'JS') => `${p}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
export const actions = {
  setSettings(p: Partial<Settings>) {
    const relang = p.lang && p.lang !== state.settings.lang && state.reports.some((r) => r.demo);
    set({ settings: { ...state.settings, ...p } });
    if (relang) import('./demo').then((m) => { const fresh = m.demoReports(state.user?.id || 'guest', p.lang!); set({ reports: state.reports.map((r) => { const f = r.demo && fresh.find((x) => x.id === r.id); return f ? { ...f, steps: f.steps.map((st, i) => ({ ...st, done: r.steps[i]?.done ?? st.done, doneAt: r.steps[i]?.doneAt, note: r.steps[i]?.note })), status: r.status, createdAt: r.createdAt } : r; }) }); });
  },
  login(u: User) { localStorage.setItem('js.session', JSON.stringify(u)); state.user = u; loadUserData(); set({ settings: { ...state.settings, lang: u.lang || state.settings.lang } }); if (u.provider === 'guest' && !state.reports.length) actions.seedDemo(); },
  logout() { localStorage.removeItem('js.session'); state.user = null; loadUserData(); set({}); },
  updateUser(p: Partial<User>) { if (!state.user) return; const u = { ...state.user, ...p }; localStorage.setItem('js.session', JSON.stringify(u)); set({ user: u }); },
  addReport(r: Omit<Report, 'id' | 'owner' | 'createdAt' | 'updatedAt' | 'status'>) {
    const now = new Date().toISOString(); const rep: Report = { ...r, id: uid('JS'), owner: state.user?.id || 'anon', createdAt: now, updatedAt: now, status: 'open' };
    set({ reports: [rep, ...state.reports] }); actions.notify(`Action plan ready: ${rep.title}`); return rep;
  },
  updateReport(id: string, p: Partial<Report>) {
    set({ reports: state.reports.map((r) => { if (r.id !== id) return r; const n = { ...r, ...p, updatedAt: new Date().toISOString() }; const d = n.steps.filter((s) => s.done).length; n.status = d === 3 ? 'completed' : d > 0 ? 'in_progress' : 'open'; return n; }) });
  },
  toggleStep(id: string, i: number) {
    const r = state.reports.find((x) => x.id === id); if (!r) return;
    const steps = r.steps.map((s, j) => (j === i ? { ...s, done: !s.done, doneAt: !s.done ? new Date().toISOString() : undefined } : s));
    actions.updateReport(id, { steps }); if (steps.every((s) => s.done)) actions.notify(`Plan completed: ${r.title}`);
  },
  deleteReport(id: string) { set({ reports: state.reports.filter((r) => r.id !== id) }); },
  toggleSaved(id: string) { set({ saved: state.saved.includes(id) ? state.saved.filter((x) => x !== id) : [...state.saved, id] }); },
  notify(text: string) { set({ notes: [{ id: uid('N'), at: new Date().toISOString(), text, read: false }, ...state.notes].slice(0, 30) }); window.dispatchEvent(new CustomEvent('js-toast', { detail: text })); },
  readNotes() { set({ notes: state.notes.map((n) => ({ ...n, read: true })) }); },
  deleteAllMyData() { set({ reports: [], saved: [], notes: [] }); },
  seedDemo() { import('./demo').then((m) => set({ reports: [...m.demoReports(state.user?.id || 'guest', state.settings.lang), ...state.reports.filter((r) => !r.demo)] })); },
  resetDemo() { set({ reports: state.reports.filter((r) => !r.demo), notes: [] }); actions.seedDemo(); },
};
export const toast = (text: string) => window.dispatchEvent(new CustomEvent('js-toast', { detail: text }));
