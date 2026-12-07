import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell, Guide, PublicNav } from './components/Shell';
import { Skeleton, Toasts } from './components/ui';
import Sahayak from './components/Sahayak';
import Landing from './pages/Landing';
import { Forgot, Login, Settings, Signup } from './pages/Auth';
import { Features, How, Privacy } from './pages/Info';
import Dashboard from './pages/Dashboard';
import Ask from './pages/Ask';
import Plan from './pages/Plan';
import Reports, { PdfView } from './pages/Reports';
import Resources from './pages/Resources';
import { useStore } from './lib/store';
const ImpactMap = lazy(() => import('./pages/ImpactMap'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Impact = lazy(() => import('./pages/Analytics').then((m) => ({ default: m.Impact })));

function Need({ children }: { children: JSX.Element }) { const u = useStore((s) => s.user); const loc = useLocation(); return u ? children : <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />; }
const Loading = () => <div className="page"><Skeleton h={36} w="40%" /><br /><Skeleton h={320} /></div>;
const APP = ['/app', '/ask', '/plan', '/reports', '/assistant', '/impact-map', '/analytics', '/settings'];
const AUTH = ['/login', '/signup', '/forgot'];

export default function App() {
  const s = useStore((x) => x.settings); const user = useStore((x) => x.user); const loc = useLocation();
  useEffect(() => { const h = document.documentElement; h.dataset.theme = s.theme; h.lang = s.lang; h.classList.toggle('hc', s.contrast); h.classList.toggle('rm', s.reducedMotion); h.classList.toggle('lowdata', s.lowData); h.classList.toggle('f1', s.font === 1); h.classList.toggle('f2', s.font === 2); }, [s]);
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0); }, [loc.pathname]); // eslint-disable-line
  const inApp = !!user && (APP.some((p) => loc.pathname.startsWith(p)) || loc.pathname === '/resources');
  const routes = <Suspense fallback={<Loading />}><div key={loc.pathname} className={inApp ? '' : 'route'}><Routes location={loc}>
    <Route path="/" element={<Landing />} /><Route path="/how" element={<How />} /><Route path="/features" element={<Features />} /><Route path="/resources" element={<Resources />} /><Route path="/impact" element={<Impact />} /><Route path="/privacy" element={<Privacy />} />
    <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} /><Route path="/forgot" element={<Forgot />} />
    <Route path="/app" element={<Need><Dashboard /></Need>} /><Route path="/ask" element={<Need><Ask /></Need>} /><Route path="/plan/:id" element={<Need><Plan /></Need>} />
    <Route path="/reports" element={<Need><Reports /></Need>} /><Route path="/reports/:id/pdf" element={<Need><PdfView /></Need>} />
    <Route path="/assistant" element={<Need><div className="page route"><div className="page-h"><div><span className="eyebrow">Sahayak Live</span><h1>Sahayak Live</h1></div></div><Sahayak full /></div></Need>} />
    <Route path="/impact-map" element={<Need><ImpactMap /></Need>} /><Route path="/analytics" element={<Need><Analytics /></Need>} /><Route path="/settings" element={<Need><Settings /></Need>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></div></Suspense>;
  return <>
    <a href="#main" className="skip">Skip to content</a>
    {inApp ? <AppShell>{routes}</AppShell> : <>{!AUTH.includes(loc.pathname) && <PublicNav />}<main id="main">{routes}</main></>}
    {user && <Sahayak />}{user && inApp && <Guide />}<Toasts />
  </>;
}
