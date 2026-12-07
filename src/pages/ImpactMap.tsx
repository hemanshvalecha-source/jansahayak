// ImpactMap: procedural 3D miniature city (three.js). Markers = anonymised category counts per ward zone (no real locations).
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Icon from '../components/Icon';
import { CATS, catById } from '../lib/kb';
import { useStore } from '../lib/store';
import { useL } from '../lib/i18n';
import type { CatId } from '../lib/resources';

const ZONES = [{ id: 'A', en: 'Ward A · Old market', hi: 'वार्ड A · पुराना बाज़ार', x: -26, z: -26 }, { id: 'B', en: 'Ward B · School district', hi: 'वार्ड B · स्कूल क्षेत्र', x: 26, z: -26 }, { id: 'C', en: 'Ward C · Hospital road', hi: 'वार्ड C · अस्पताल रोड', x: -26, z: 26 }, { id: 'D', en: 'Ward D · New colony', hi: 'वार्ड D · नई कॉलोनी', x: 26, z: 26 }];
// Deterministic, anonymised zone assignment from the report id (no addresses are collected).
const zoneOf = (id: string) => ZONES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 4];
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

function windowTex(base: string, lit = '#fde68a') {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d')!; g.fillStyle = base; g.fillRect(0, 0, 64, 128);
  for (let y = 6; y < 124; y += 12) for (let x = 5; x < 60; x += 14) { g.fillStyle = Math.random() < .25 ? lit : 'rgba(30,41,59,.55)'; g.fillRect(x, y, 8, 7); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default function ImpactMap() {
  const L = useL(); const reports = useStore((s) => s.reports); const theme = useStore((s) => s.settings.theme); const low = useStore((s) => s.settings.lowData);
  const wrap = useRef<HTMLDivElement>(null); const host = useRef<HTMLDivElement>(null); const api = useRef<any>({});
  const [mode2d, setMode2dRaw] = useState(() => !hasWebGL() || low || localStorage.getItem('js-map3d') !== '1');
  const setMode2d = (v: boolean) => { setMode2dRaw(v); try { localStorage.setItem('js-map3d', v ? '0' : '1'); } catch { /* private mode */ } }; const [filter, setFilter] = useState<CatId[]>(CATS.map((c) => c.id)); const [info, setInfo] = useState<any>(null); const [view, setView] = useState('iso');
  const data = useMemo(() => ZONES.map((z) => { const rs = reports.filter((r) => zoneOf(r.id).id === z.id); return { ...z, cats: CATS.map((c) => { const rr = rs.filter((r) => r.cat === c.id); return { id: c.id, n: rr.length, done: rr.filter((r) => r.status === 'completed').length, steps: rr.reduce((a, r) => a + r.steps.filter((s) => s.done).length, 0) }; }).filter((c) => c.n) }; }), [reports]);
  const isDemo = reports.length > 0 && reports.every((r) => r.demo);

  useEffect(() => {
    if (mode2d || !host.current) return;
    const el = host.current; const W = () => el.clientWidth, H = () => el.clientHeight;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: !low, alpha: true, powerPreference: 'high-performance' }); } catch { setMode2d(true); return; }
    renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setMode2d(true); });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(W(), H()); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); const dark = theme === 'dark'; scene.background = null; scene.fog = new THREE.Fog(dark ? 0x0b1730 : 0xdcecf6, 120, 240);
    const camera = new THREE.PerspectiveCamera(42, W() / H(), 0.5, 600); camera.position.set(90, 80, 90);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = Math.PI / 2.08; controls.minDistance = 12; controls.maxDistance = 220; controls.target.set(0, 0, 0);
    scene.add(new THREE.HemisphereLight(dark ? 0x7c8db5 : 0xffffff, dark ? 0x1b2335 : 0xc9d7b8, dark ? .9 : 1.15));
    const sun = new THREE.DirectionalLight(dark ? 0xaab8ff : 0xfff3df, dark ? 1.2 : 2.2); sun.position.set(60, 110, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 100, bottom: -100, far: 300 }); sun.shadow.bias = -0.0005; scene.add(sun);
    const M = (c: number, o: any = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
    // ground + roads
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M(dark ? 0x1b2a22 : 0xb7cf9e)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const roadM = M(0x3b4250, { roughness: .95 }); const lineM = M(0xf8fafc, { emissive: 0x222222 }); const walkM = M(dark ? 0x4b5563 : 0xd6d3d1);
    [-52, 0, 52].forEach((p) => { box(140, .1, 7, roadM, 0, .05, p); box(7, .1, 140, roadM, p, .06, 0); box(140, .14, 1.2, walkM, 0, .07, p - 4.2); box(140, .14, 1.2, walkM, 0, .07, p + 4.2); box(1.2, .14, 140, walkM, p - 4.2, .07, 0); box(1.2, .14, 140, walkM, p + 4.2, .07, 0);
      for (let i = -66; i < 66; i += 6) { box(2.4, .12, .25, lineM, i, .1, p); box(.25, .12, 2.4, lineM, p, .1, i); } });
    const pickables: THREE.Object3D[] = []; const named = (o: THREE.Object3D, en: string, hi: string, kind: string) => { o.userData = { en, hi, kind }; o.traverse((c) => { c.userData = o.userData; }); pickables.push(o); scene.add(o); return o; };
    // residential towers with window textures + rooftop water tanks
    const palette = ['#e7d8c9', '#f1e4d3', '#d9c7b8', '#cfd8e3', '#eadfcf', '#d6e2dc'];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const blocks: [number, number][] = []; for (const bx of [-26, 26]) for (const bz of [-26, 26]) blocks.push([bx, bz]);
    blocks.forEach(([bx, bz], bi) => {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        if ((bi === 1 && i < 2 && j < 2) || (bi === 2 && i > 1 && j < 2) || (bi === 3 && i < 2 && j > 1) || (bi === 0 && i > 1 && j > 1)) continue; // reserve for landmarks
        const x = bx - 15 + i * 10, z = bz - 15 + j * 10; const h = rand(4, bi === 0 ? 9 : 22); const col = palette[(i + j + bi) % palette.length];
        const tex = windowTex(col); tex.repeat.set(1, Math.max(1, h / 8)); const side = M(0xffffff, { map: tex }); const top = M(new THREE.Color(col).multiplyScalar(.85).getHex());
        const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(7, h, 7), [side, side, top, top, side, side]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
        if (h > 10) { const s = new THREE.Mesh(new THREE.BoxGeometry(5, 2.5, 5), side); s.position.y = h + 1.25; s.castShadow = true; g.add(s); }
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 1.2, 12), M(0x1f2937)); tank.position.set(2, h + (h > 10 ? 2.5 : 0) + .6, 2); tank.castShadow = true; g.add(tank);
        const ledge = new THREE.Mesh(new THREE.BoxGeometry(7.4, .3, 7.4), M(0x94a3b8)); ledge.position.y = h; g.add(ledge);
        g.position.set(x, 0, z); named(g, 'Residential building', 'आवासीय इमारत', 'home');
      }
    });
    // School (blue roof, playground, flag)
    const school = new THREE.Group(); const sw = M(0xfef3c7); const sr = M(0x4f46e5);
    [[0, 0, 18, 6], [-6, 6, 6, 12]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 6, d), sw); m.position.set(x, 3, z); m.castShadow = m.receiveShadow = true; school.add(m); const r = new THREE.Mesh(new THREE.BoxGeometry(w + .6, .6, d + .6), sr); r.position.set(x, 6.3, z); school.add(r); });
    const field = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), M(0xc2410c)); field.rotation.x = -Math.PI / 2; field.position.set(4, .08, 8); school.add(field);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 9), M(0xe5e7eb)); pole.position.set(10, 4.5, -2); school.add(pole); const flag = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.2), M(0xf97316, { side: THREE.DoubleSide })); flag.position.set(11, 8.3, -2); school.add(flag);
    school.position.set(26 - 10, 0, -26 - 10); named(school, 'Government school', 'सरकारी स्कूल', 'education');
    // Hospital
    const hosp = new THREE.Group(); const hw = M(0xf8fafc); const main = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 12), hw); main.position.y = 7; main.castShadow = main.receiveShadow = true; hosp.add(main);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 16), hw); wing.position.set(-9, 3.5, 2); wing.castShadow = true; hosp.add(wing);
    const cross1 = new THREE.Mesh(new THREE.BoxGeometry(.4, 3, 1), M(0xdc2626, { emissive: 0x7f1d1d })); cross1.position.set(0, 11, 6.2); hosp.add(cross1); const cross2 = cross1.clone(); cross2.scale.set(1, 1 / 3, 3); hosp.add(cross2);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, .2, 32), M(0x16a34a)); pad.position.y = 14.1; hosp.add(pad);
    hosp.position.set(-26 + 10, 0, 26 - 10); named(hosp, 'District hospital', 'ज़िला अस्पताल', 'health');
    // Government building with columns + dome
    const gov = new THREE.Group(); const stone = M(0xe7e5e4); const base = new THREE.Mesh(new THREE.BoxGeometry(18, 2, 12), stone); base.position.y = 1; gov.add(base);
    const body = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 9), stone); body.position.set(0, 6, -1); body.castShadow = true; gov.add(body);
    for (let i = -3; i <= 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.45, .5, 8, 12), M(0xfafaf9)); c.position.set(i * 2.2, 6, 4); c.castShadow = true; gov.add(c); }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd6a35c, { metalness: .3, roughness: .5 })); dome.position.set(0, 10, -1); dome.castShadow = true; gov.add(dome);
    gov.position.set(26 + 10, 0, 26 + 8); named(gov, 'Municipal office', 'नगर निगम कार्यालय', 'services');
    // Park with trees
    const park = new THREE.Group(); const lawn = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), M(0x65a30d)); lawn.rotation.x = -Math.PI / 2; lawn.position.y = .06; lawn.receiveShadow = true; park.add(lawn);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(3, 32), M(0x38bdf8, { roughness: .2, metalness: .1 })); pond.rotation.x = -Math.PI / 2; pond.position.set(3, .08, 3); park.add(pond);
    park.position.set(-26 - 10, 0, -26 - 10); named(park, 'Public park', 'सार्वजनिक पार्क', 'environment');
    const trunk = M(0x7c4a21); const leaf = [M(0x15803d), M(0x16a34a), M(0x166534)];
    const tree = (x: number, z: number, s = 1) => { const t = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18 * s, .25 * s, 1.6 * s), trunk); tr.position.y = .8 * s; t.add(tr); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 * s, 1), leaf[(Math.random() * 3) | 0]); f.position.y = 2.2 * s; f.scale.y = 1.2; t.add(f); t.traverse((o) => (o.castShadow = true)); t.position.set(x, 0, z); scene.add(t); };
    for (let i = 0; i < 18; i++) tree(-36 + rand(-8, 8), -36 + rand(-8, 8), rand(.8, 1.3));
    for (let i = -64; i < 64; i += 9) { tree(i, -58, .8); tree(i, 58, .8); tree(-58, i, .8); tree(58, i, .8); }
    // Cars
    const cars: { m: THREE.Group; axis: 'x' | 'z'; lane: number; v: number }[] = []; const carCols = [0xef4444, 0xf8fafc, 0x2563eb, 0xfacc15, 0x10b981, 0x111827];
    for (let i = 0; i < (low ? 8 : 18); i++) {
      const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.BoxGeometry(2.4, .8, 1.2), M(carCols[i % 6], { metalness: .4, roughness: .4 })); c.position.y = .6; const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, .6, 1.1), M(0x1e293b, { metalness: .6, roughness: .2 })); cab.position.set(-.1, 1.2, 0); g.add(c, cab); g.traverse((o) => (o.castShadow = true));
      const axis = i % 2 ? 'x' : 'z'; const road = [-52, 0, 52][i % 3]; const dir = i % 4 < 2 ? 1 : -1; const lane = road + dir * 1.7;
      if (axis === 'x') { g.position.set(rand(-70, 70), 0, lane); g.rotation.y = dir > 0 ? 0 : Math.PI; } else { g.position.set(lane, 0, rand(-70, 70)); g.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
      scene.add(g); cars.push({ m: g, axis, lane, v: dir * rand(.12, .25) });
    }
    // Markers
    const markers: THREE.Group[] = []; const markerGroup = new THREE.Group(); scene.add(markerGroup);
    function buildMarkers(f: CatId[]) {
      markers.splice(0).forEach((m) => markerGroup.remove(m));
      data.forEach((z) => z.cats.filter((c) => f.includes(c.id)).forEach((c, k) => {
        const col = new THREE.Color(catById(c.id).color); const g = new THREE.Group(); const s = 1 + Math.min(c.n, 6) * .18;
        const head = new THREE.Mesh(new THREE.SphereGeometry(1.3 * s, 24, 16), M(col.getHex(), { emissive: col.getHex(), emissiveIntensity: .35, roughness: .3 })); head.position.y = 2.6 * s;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(1.0 * s, 2.2 * s, 24), M(col.getHex(), { emissive: col.getHex(), emissiveIntensity: .25 })); tip.rotation.x = Math.PI; tip.position.y = 1.1 * s;
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.4 * s, 1.9 * s, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .15;
        g.add(head, tip, ring); const ang = (k / Math.max(1, z.cats.length)) * Math.PI * 2; g.position.set(z.x + Math.cos(ang) * 8, 20 + (k % 2) * 3, z.z + Math.sin(ang) * 8);
        g.userData = { kind: 'marker', zone: z, cat: c, base: g.position.y, phase: Math.random() * 6 }; g.traverse((o) => { o.userData = g.userData; }); markers.push(g); markerGroup.add(g);
      }));
    }
    buildMarkers(filter);
    // camera tween
    const presets: Record<string, [THREE.Vector3, THREE.Vector3]> = { iso: [new THREE.Vector3(90, 80, 90), new THREE.Vector3(0, 0, 0)], bird: [new THREE.Vector3(0, 175, .1), new THREE.Vector3(0, 0, 0)], street: [new THREE.Vector3(-3, 3.2, 62), new THREE.Vector3(-3, 3, 0)] };
    let tween: { from: THREE.Vector3; to: THREE.Vector3; tf: THREE.Vector3; tt: THREE.Vector3; t: number } | null = null;
    const goTo = (k: string) => { const [p, t] = presets[k]; tween = { from: camera.position.clone(), to: p.clone(), tf: controls.target.clone(), tt: t.clone(), t: 0 }; };
    // picking
    const ray = new THREE.Raycaster(); const mouse = new THREE.Vector2(); let down = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return; const r = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects([...markers, ...pickables], true)[0]; setInfo(hit ? hit.object.userData : null);
    };
    renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp);
    // loop with visibility pause
    let visible = true, raf = 0; const clock = new THREE.Clock();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }); io.observe(el);
    const onVis = () => { if (!document.hidden && visible) loop(); }; document.addEventListener('visibilitychange', onVis);
    function loop() {
      cancelAnimationFrame(raf); if (!visible || document.hidden) return; const t = clock.getElapsedTime();
      cars.forEach((c) => { c.m.position[c.axis] += c.v; if (c.m.position[c.axis] > 72) c.m.position[c.axis] = -72; if (c.m.position[c.axis] < -72) c.m.position[c.axis] = 72; });
      markers.forEach((m) => { m.position.y = m.userData.base + Math.sin(t * 1.6 + m.userData.phase) * .8; m.rotation.y = t * .6; });
      flag.rotation.y = Math.sin(t * 3) * .25;
      if (tween) { tween.t = Math.min(1, tween.t + .025); const k = 1 - Math.pow(1 - tween.t, 3); camera.position.lerpVectors(tween.from, tween.to, k); controls.target.lerpVectors(tween.tf, tween.tt, k); if (tween.t >= 1) tween = null; }
      controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop);
    }
    loop();
    const onResize = () => { camera.aspect = W() / H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H()); }; const ro = new ResizeObserver(onResize); ro.observe(el);
    api.current = { goTo, buildMarkers, zoom: (f: number) => { const d = camera.position.clone().sub(controls.target).multiplyScalar(f); tween = { from: camera.position.clone(), to: controls.target.clone().add(d), tf: controls.target.clone(), tt: controls.target.clone(), t: 0 }; } };
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); controls.dispose(); renderer.dispose(); scene.traverse((o: any) => { o.geometry?.dispose?.(); }); el.innerHTML = ''; };
  }, [mode2d, data, theme, low]); // eslint-disable-line
  useEffect(() => { api.current.buildMarkers?.(filter); }, [filter]);
  const fs = () => { if (document.fullscreenElement) document.exitFullscreen(); else wrap.current?.requestFullscreen?.(); };
  const toggle = (c: CatId) => setFilter((f) => (f.includes(c) ? f.filter((x) => x !== c) : [...f, c]));

  return <div className="page route">
    <div className="page-h"><div><span className="eyebrow">ImpactMap</span><h1>{L('Where problems are being reported', 'समस्याएँ कहाँ दर्ज हो रही हैं')}</h1>
      <p className="muted" style={{ margin: 0, maxWidth: '70ch' }}>{L('A map of a sample town split into 4 wards. Each coloured dot shows how many reports of one type came from that ward. Tap a dot to see details.', 'एक नमूना शहर, 4 वार्ड में बँटा। हर रंगीन बिंदु बताता है कि उस वार्ड से उस प्रकार की कितनी रिपोर्ट आईं। विवरण के लिए बिंदु पर टैप करें।')}</p></div>
      <div className="row">{isDemo && <span className="badge demo">{L('Built from fictional demo reports', 'काल्पनिक डेमो रिपोर्ट से बना')}</span>}<span className="badge">{L('Synthetic city model', 'काल्पनिक शहर मॉडल')}</span><button className="btn sm" onClick={() => setMode2d(!mode2d)}><Icon n={mode2d ? 'cube' : 'map'} s={15} />{mode2d ? L('View as 3D city', '3D शहर देखें') : L('Back to simple map', 'सादा नक्शा')}</button></div></div>
    <div className="maptools">
        <div className="card">{CATS.map((c) => <button key={c.id} className={`chip ${filter.includes(c.id) ? '' : 'off'}`} style={{ opacity: filter.includes(c.id) ? 1 : .45, padding: '6px 10px', fontSize: '.78rem' }} aria-pressed={filter.includes(c.id)} onClick={() => toggle(c.id)}><i className="dot" style={{ background: c.color }} />{L(c.en, c.hi)}</button>)}</div>
        {!mode2d && <div className="card">{([['iso', L('Isometric', 'आइसोमेट्रिक')], ['bird', L("Bird's-eye", 'ऊपर से')], ['street', L('Street level', 'सड़क स्तर')]] as const).map(([k, t]) => <button key={k} className={`chip ${view === k ? 'on' : ''}`} style={{ padding: '6px 10px', fontSize: '.78rem' }} onClick={() => { setView(k); api.current.goTo?.(k); }}>{t}</button>)}
          <button className="icon-btn" style={{ width: 34, height: 34 }} aria-label={L('Zoom in', 'ज़ूम इन')} onClick={() => api.current.zoom?.(.7)}><Icon n="plus" s={16} /></button><button className="icon-btn" style={{ width: 34, height: 34 }} aria-label={L('Zoom out', 'ज़ूम आउट')} onClick={() => api.current.zoom?.(1.4)}>–</button>
          <button className="icon-btn" style={{ width: 34, height: 34 }} aria-label={L('Fullscreen', 'फ़ुलस्क्रीन')} onClick={fs}><Icon n="expand" s={16} /></button></div>}
      </div>
    <div className="map3d" ref={wrap}>
      {!mode2d ? <div ref={host} style={{ position: 'absolute', inset: 0 }} aria-label={L('Interactive 3D city. Drag to rotate, scroll to zoom, right-drag to pan.', 'इंटरैक्टिव 3D शहर। घुमाने के लिए खींचें, ज़ूम के लिए स्क्रॉल।')} role="application" />
        : <svg viewBox="-80 -80 160 160" style={{ width: '100%', height: '100%' }} role="img" aria-label={L('2D map of wards with category markers', 'वार्ड का 2D नक्शा')}>
          <rect x="-80" y="-80" width="160" height="160" fill="#DFF3E4" />{data.map((z, i) => <rect key={z.id} x={z.x - 22} y={z.z - 22} width="44" height="44" rx="4" fill={['#EEF0FF', '#E6FAFD', '#FFF6E5', '#FCEBFA'][i]} />)}{[-52, 0, 52].map((p) => <g key={p}><rect x="-70" y={p - 3.5} width="140" height="7" fill="#3b4250" /><rect x={p - 3.5} y="-70" width="7" height="140" fill="#3b4250" /></g>)}
          {data.map((z) => <g key={z.id}><text x={z.x} y={z.z - 18} textAnchor="middle" fontSize="4.5" fill="var(--fg)" fontWeight="700">{L(z.en, z.hi)}</text>
            {z.cats.filter((c) => filter.includes(c.id)).map((c, k) => <g key={c.id} style={{ cursor: 'pointer' }} onClick={() => setInfo({ kind: 'marker', zone: z, cat: c })}><circle cx={z.x - 12 + (k % 3) * 12} cy={z.z - 4 + Math.floor(k / 3) * 12} r={3 + c.n} fill={catById(c.id).color} stroke="#fff" strokeWidth="1" /><text x={z.x - 12 + (k % 3) * 12} y={z.z - 2.6 + Math.floor(k / 3) * 12} textAnchor="middle" fontSize="4" fill="#fff" fontWeight="700">{c.n}</text></g>)}</g>)}
        </svg>}
      {info && <div className="card info">
        <div className="row between"><b>{info.kind === 'marker' ? L(info.zone.en, info.zone.hi) : L(info.en, info.hi)}</b><button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => setInfo(null)} aria-label={L('Close', 'बंद')}><Icon n="x" s={14} /></button></div>
        {info.kind === 'marker' ? <div className="small stack" style={{ marginTop: 8 }}>
          <span className="badge"><i className="dot" style={{ background: catById(info.cat.id).color }} />{L(catById(info.cat.id).en, catById(info.cat.id).hi)}</span>
          <div>{L('Reports', 'रिपोर्ट')}: <b>{info.cat.n}</b> · {L('Plans completed', 'पूरी योजनाएँ')}: <b>{info.cat.done}</b></div>
          <div>{L('Step completion', 'कदम पूर्णता')}: <b>{Math.round((info.cat.steps / (info.cat.n * 3)) * 100)}%</b></div>
          <span className="tiny muted">{L('Community-level, anonymised counts. No individual report or location is shown.', 'सामुदायिक स्तर की गुमनाम गिनती। कोई व्यक्तिगत रिपोर्ट या स्थान नहीं।')}</span></div>
          : <p className="small muted" style={{ margin: '8px 0 0' }}>{L('Part of the synthetic city model. Click the floating markers to see anonymised issue statistics.', 'काल्पनिक शहर मॉडल का हिस्सा। आँकड़ों के लिए तैरते मार्कर पर क्लिक करें।')}</p>}
      </div>}
    </div>
    <div className="grid g4" style={{ marginTop: 18 }}>{data.map((z) => { const tot = z.cats.reduce((a, c) => a + c.n, 0); const top = [...z.cats].sort((a, b) => b.n - a.n)[0]; return <div key={z.id} className="card" style={{ padding: 16 }}>
      <b>{L(z.en, z.hi)}</b><div style={{ fontFamily: 'var(--f-head)', fontSize: '1.8rem', fontWeight: 800 }}>{tot} <span className="small muted" style={{ fontWeight: 500 }}>{L('reports', 'रिपोर्ट')}</span></div>
      {top ? <div className="small muted">{L('Most reported', 'सबसे ज़्यादा')}: <span className="badge"><i className="dot" style={{ background: catById(top.id).color }} />{L(catById(top.id).en, catById(top.id).hi)}</span></div> : <div className="small muted">{L('No reports yet', 'अभी कोई रिपोर्ट नहीं')}</div>}
    </div>; })}</div>
    <p className="tiny muted" style={{ marginTop: 10 }}>{L('Controls: drag to rotate · scroll or pinch to zoom · right-drag or two-finger drag to pan · click buildings and markers. Rendering pauses when the map is off-screen.', 'नियंत्रण: घुमाने के लिए खींचें · ज़ूम के लिए स्क्रॉल · पैन के लिए राइट-ड्रैग · इमारतों व मार्कर पर क्लिक। स्क्रीन से बाहर होने पर रेंडरिंग रुकती है।')}</p>
  </div>;
}
