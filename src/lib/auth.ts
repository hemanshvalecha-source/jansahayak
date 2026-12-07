// Authentication. Two providers behind one interface:
//  • Supabase Auth (an established provider) when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set – real accounts, real reset emails.
//  • Device demo accounts otherwise – clearly labelled, password stored only as a salted PBKDF2-SHA256 hash, never plain text.
import type { User } from './store';
const SB_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const authProvider: 'supabase' | 'local' = SB_URL && SB_KEY ? 'supabase' : 'local';

const enc = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)));
async function hash(pw: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 150000, hash: 'SHA-256' }, key, 256));
}
interface LocalAcct { id: string; name: string; email: string; city?: string; lang: 'en' | 'hi'; salt: string; hash: string }
const accts = (): LocalAcct[] => JSON.parse(localStorage.getItem('js.accounts') || '[]');

export function strength(pw: string) {
  let s = 0; if (pw.length >= 8) s++; if (pw.length >= 12) s++; if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++; if (/\d/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s) as 0 | 1 | 2 | 3 | 4;
}
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

async function sb(path: string, body: any, token?: string) {
  const r = await fetch(`${SB_URL}/auth/v1/${path}`, { method: 'POST', headers: { apikey: SB_KEY!, 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.msg || j.error_description || j.message || 'Authentication failed'); return j;
}

export async function signUp(p: { name: string; email: string; password: string; city?: string; lang: 'en' | 'hi' }): Promise<User | 'confirm'> {
  if (!p.name.trim() || p.name.length > 60) throw new Error('Please enter your name.');
  if (!emailOk(p.email)) throw new Error('Please enter a valid email.');
  if (strength(p.password) < 2 || p.password.length < 8) throw new Error('Use at least 8 characters with letters and numbers.');
  if (authProvider === 'supabase') {
    const j = await sb('signup', { email: p.email, password: p.password, data: { name: p.name, city: p.city, lang: p.lang } });
    if (!j.access_token) return 'confirm';
    return { id: j.user.id, name: p.name, email: p.email, city: p.city, lang: p.lang, provider: 'supabase', token: j.access_token };
  }
  const list = accts(); if (list.some((a) => a.email.toLowerCase() === p.email.toLowerCase())) throw new Error('An account with this email already exists on this device.');
  const salt = crypto.getRandomValues(new Uint8Array(16)); const a: LocalAcct = { id: 'u_' + crypto.randomUUID().slice(0, 8), name: p.name.trim(), email: p.email.trim(), city: p.city, lang: p.lang, salt: b64(salt), hash: await hash(p.password, salt) };
  localStorage.setItem('js.accounts', JSON.stringify([...list, a]));
  return { id: a.id, name: a.name, email: a.email, city: a.city, lang: a.lang, provider: 'local' };
}
export async function signIn(email: string, password: string): Promise<User> {
  if (authProvider === 'supabase') {
    const j = await sb('token?grant_type=password', { email, password }); const m = j.user?.user_metadata || {};
    return { id: j.user.id, name: m.name || email.split('@')[0], email, city: m.city, lang: m.lang || 'en', provider: 'supabase', token: j.access_token };
  }
  const a = accts().find((x) => x.email.toLowerCase() === email.toLowerCase().trim());
  await new Promise((r) => setTimeout(r, 300));
  if (!a) throw new Error('Email or password is incorrect.');
  const salt = Uint8Array.from(atob(a.salt), (c) => c.charCodeAt(0));
  if ((await hash(password, salt)) !== a.hash) throw new Error('Email or password is incorrect.');
  return { id: a.id, name: a.name, email: a.email, city: a.city, lang: a.lang, provider: 'local' };
}
export async function resetPassword(email: string): Promise<string> {
  if (!emailOk(email)) throw new Error('Please enter a valid email.');
  if (authProvider === 'supabase') { await sb('recover', { email }); return 'If an account exists, a reset link has been sent by email.'; }
  return 'Demo accounts live only on this device, so no email can be sent. Create a new demo account or use Guest Demo. Real password reset emails work once Supabase Auth is configured.';
}
export function deleteLocalAccount(id: string) { localStorage.setItem('js.accounts', JSON.stringify(accts().filter((a) => a.id !== id))); Object.keys(localStorage).filter((k) => k.endsWith('.' + id)).forEach((k) => localStorage.removeItem(k)); }
export const guestUser = (lang: 'en' | 'hi'): User => ({ id: 'guest', name: lang === 'hi' ? 'अतिथि' : 'Guest', email: 'guest@demo', lang, provider: 'guest' });
