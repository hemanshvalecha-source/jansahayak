import Icon from './Icon';
import { type Resource, KIND_LABEL } from '../lib/resources';
import { actions, toast, useStore } from '../lib/store';
import { useL, useLang } from '../lib/i18n';
import { useSpotlight } from './ui';

export function StatusBadge({ r }: { r: Resource }) {
  const L = useL();
  if (r.status === 'verified') return <span className="badge ok"><Icon n="check" s={12} w={3} />{L('Verified', 'सत्यापित')} {r.verifiedOn}</span>;
  if (r.status === 'unverified') return <span className="badge warn">{L('Not verified for your area', 'आपके क्षेत्र के लिए असत्यापित')}</span>;
  return <span className="badge bad">{L('Unavailable in this build', 'इस संस्करण में उपलब्ध नहीं')}</span>;
}

export default function ResourceCard({ r, compact }: { r: Resource; compact?: boolean }) {
  const L = useL(); const lang = useLang(); const saved = useStore((s) => s.saved.includes(r.id)); const user = useStore((s) => s.user); const spot = useSpotlight();
  const copy = async () => { const t = `${r.name}\n${r.phone ? 'Phone: ' + r.phone.join(' / ') + '\n' : ''}${r.url ? 'Website: ' + r.url + '\n' : ''}Source: ${r.source.url} (checked ${r.verifiedOn || 'n/a'})`; try { await navigator.clipboard.writeText(t); toast(L('Contact copied', 'संपर्क कॉपी हुआ')); } catch { toast(L('Copy failed', 'कॉपी नहीं हुआ')); } };
  return <article className="card res-card lift spot" {...spot} style={{ opacity: r.status === 'unavailable' ? .75 : 1 }}>
    <div className="row between"><span className="tiny muted" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>{KIND_LABEL[r.kind][lang === 'hi' ? 1 : 0]}</span><StatusBadge r={r} /></div>
    <h3 style={{ margin: 0 }}>{lang === 'hi' ? r.nameHi : r.name}</h3>
    {r.phone && <div className="ph">{r.phone.map((p, i) => <a key={p} href={`tel:${p.replace(/[^\d+]/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>{i ? ' · ' : ''}{p}</a>)}</div>}
    <p className="small" style={{ margin: 0 }}>{lang === 'hi' ? r.purposeHi : r.purpose}</p>
    {!compact && <div className="meta">
      <span>{L('Coverage', 'क्षेत्र')}</span><b>{r.coverage}</b>
      {r.availability && <><span>{L('Availability', 'उपलब्धता')}</span><b>{r.availability}</b></>}
      {r.eligibility && <><span>{L('Eligibility', 'पात्रता')}</span><b>{r.eligibility}</b></>}
      <span>{L('Source', 'स्रोत')}</span><a href={r.source.url} target={r.source.url.startsWith('/') ? undefined : '_blank'} rel="noreferrer">{r.source.label}</a>
    </div>}
    {r.note && <p className="tiny muted" style={{ margin: 0 }}>{r.note}</p>}
    <div className="row" style={{ marginTop: 'auto' }}>
      {r.url && <a className="btn sm" href={r.url} target="_blank" rel="noreferrer"><Icon n="external" s={15} />{L('Visit official website', 'आधिकारिक वेबसाइट')}</a>}
      {r.status !== 'unavailable' && <button className="btn ghost sm" onClick={copy}><Icon n="copy" s={15} />{L('Copy contact', 'संपर्क कॉपी')}</button>}
      {user && r.status !== 'unavailable' && <button className="btn ghost sm" aria-pressed={saved} onClick={() => actions.toggleSaved(r.id)}><Icon n="bookmark" s={15} />{saved ? L('Saved', 'सहेजा') : L('Save', 'सहेजें')}</button>}
    </div>
  </article>;
}
