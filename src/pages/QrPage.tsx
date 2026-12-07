// /qr – a printable "scan to try" card for judges and posters.
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { QR } from '../components/Extras';
import { Logo } from '../components/ui';
import { useL } from '../lib/i18n';

export default function QrPage() {
  const L = useL(); const url = `${location.origin}/login?guest=1&next=${encodeURIComponent("/ask?demo=1")}`;
  return <section className="section phead" style={{ paddingTop: 120, minHeight: '100vh' }}><div className="container" style={{ display: 'grid', placeItems: 'center', gap: 22 }}>
    <div className="qr-card">
      <Logo />
      <h2 style={{ margin: 0, color: '#081426' }}>{L('Scan to try JanSahayak AI', 'JanSahayak AI आज़माने के लिए स्कैन करें')}</h2>
      <QR value={url} size={280} />
      <p className="small" style={{ margin: 0, color: '#475569' }}>{L('Opens a live demo right away. No sign-up needed.', 'तुरंत लाइव डेमो खुलेगा। साइन-अप ज़रूरी नहीं।')}</p>
      <code className="small" style={{ color: '#475569' }}>{location.host}</code>
    </div>
    <div className="row noprint"><button className="btn" onClick={() => print()}><Icon n="printer" s={16} />{L('Print this card', 'यह कार्ड प्रिंट करें')}</button><Link className="btn ghost" to="/">{L('Back home', 'होम पर वापस')}</Link></div>
  </div></section>;
}
