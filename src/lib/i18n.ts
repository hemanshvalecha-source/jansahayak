import { useStore } from './store';
/** Inline bilingual strings: L('English', 'हिन्दी'). Every UI string in the app passes through this. */
export function useL() { const lang = useStore((s) => s.settings.lang); return (en: string, hi: string) => (lang === 'hi' ? hi : en); }
export function useLang() { return useStore((s) => s.settings.lang); }
