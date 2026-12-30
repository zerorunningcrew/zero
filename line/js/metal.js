/* ---- 立體的跑牌 ---- 用 three.js（MIT）。手機跑不動 3D 時，退回平面的 */
let gl3 = null, threeLoad = null;
const loadThree = () => threeLoad ??= new Promise((ok, no) => { if (window.THREE) return ok(); const s = h('script', { src: 'js/three.min.js', onload: ok, onerror: no }); document.head.append(s); });
const METAL = { silver: '#9ca1a1', slate: '#565959', navy: '#22314a', ink: '#242526', red: '#d8301f' };
const metalOf = km => (km <= 5.5 ? 'silver' : km <= 12 ? 'slate' : km <= 30 ? 'navy' : 'ink');
function scene3() {
  const T = THREE, R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.04;
  const E = new T.Scene(), room = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x5d6060, side: T.BackSide })); E.add(room);
  const lamp = (w, hh, x, y, z, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, hh), new T.MeshBasicMaterial({ color: new T.Color(v, v, v), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  lamp(7, 12, -8, 3, 5, 5.5); lamp(3, 12, 8, 1, 4, 3.2); lamp(12, 3, 0, 9, 2, 4); lamp(2, 10, 3, 0, -9, 4); lamp(9, 2, 0, -9, 3, .3); { const c = h('canvas', { width: 256, height: 256 }), x = c.getContext('2d'), g = x.createLinearGradient(40, 0, 200, 256); g.addColorStop(0, '#fff'); g.addColorStop(.44, '#e9ebeb'); g.addColorStop(.53, '#5a5d5d'); g.addColorStop(1, '#2c2e2e'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const m = new T.Mesh(new T.PlaneGeometry(13, 13), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: new T.Color(1.9, 1.9, 1.9), side: T.DoubleSide })); m.position.z = 9.4; m.rotation.y = Math.PI; m.scale.x = -1; E.add(m); }
  const P = new T.PMREMGenerator(R), env = P.fromScene(E, .02).texture, S = new T.Scene(), C = new T.PerspectiveCamera(26, 1, .1, 60); S.environment = env; C.position.set(0, 0, 16);
  const key = new T.DirectionalLight(0xffffff, .75); key.position.set(-4, 6, 8); S.add(key);
  const sh = new T.Shape(), w = 1.4, t = 2.5, r = .36; sh.moveTo(-w + r, -t); sh.lineTo(w - r, -t); sh.quadraticCurveTo(w, -t, w, -t + r); sh.lineTo(w, t - r); sh.quadraticCurveTo(w, t, w - r, t); sh.lineTo(-w + r, t); sh.quadraticCurveTo(-w, t, -w, t - r); sh.lineTo(-w, -t + r); sh.quadraticCurveTo(-w, -t, -w + r, -t);
  const hole = new T.Path(); hole.absarc(0, t - .5, .2, 0, Math.PI * 2, true); sh.holes.push(hole);
  const body = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelThickness: .045, bevelSize: .045, bevelOffset: -.045, bevelSegments: 5, curveSegments: 28 }), new T.MeshStandardMaterial({ metalness: 1, roughness: .3 })); body.position.z = -.05;
  const swing = new T.Group(), spin = new T.Group(); swing.position.y = 5.2; spin.position.y = -5.45; swing.add(spin); S.add(swing); spin.add(body);
  const inner = new T.Shape(), a = w - .05, b = t - .05, q = r - .04; inner.moveTo(-a + q, -b); inner.lineTo(a - q, -b); inner.quadraticCurveTo(a, -b, a, -b + q); inner.lineTo(a, b - q); inner.quadraticCurveTo(a, b, a - q, b); inner.lineTo(-a + q, b); inner.quadraticCurveTo(-a, b, -a, b - q); inner.lineTo(-a, -b + q); inner.quadraticCurveTo(-a, -b, -a + q, -b); const h2 = new T.Path(); h2.absarc(0, t - .5, .245, 0, Math.PI * 2, true); inner.holes.push(h2);
  const face = back => { const g = new T.ShapeGeometry(inner, 28), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + w) / (2 * w), (p.getY(i) + t) / (2 * t)); const cv = [0, 1].map(() => h('canvas', { width: 1120, height: 2000 })), tx = cv.map(c => { const x = new T.CanvasTexture(c); x.anisotropy = 8; return x; }); tx[0].encoding = T.sRGBEncoding;
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx[0], roughnessMap: tx[1], metalnessMap: tx[1], bumpMap: tx[1], bumpScale: .006, metalness: 1, roughness: 1 })); m.position.z = back ? -.0965 : .0965; if (back) m.rotation.y = Math.PI; spin.add(m); return { cv, tx }; };
  const A = face(false), B = face(true);
  const bead = new T.InstancedMesh(new T.SphereGeometry(.062, 14, 10), new T.MeshStandardMaterial({ color: 0xc4c6c6, metalness: 1, roughness: .22 }), 70), M = new T.Matrix4(); let k = 0;
  for (const s of [-1, 1]) for (let i = 0; i < 35; i++) { const v = i / 34, y = 2.0 + v * 5; M.makeTranslation(s * (.05 + Math.pow(v, 1.35) * 1.1), y, s * .13 * Math.max(0, 1 - v * 6)); bead.setMatrixAt(k++, M); } spin.add(bead);
  return { R, S, C, swing, spin, body, A, B, bead };
}
/* 刻字：顏色一張，粗糙和金屬感一張。done 0 到 1 是刻到哪 */
function engrave(F, tone, draw, done = 1) {
  const [c, m] = F.cv.map(v => v.getContext('2d'));
  c.fillStyle = METAL[tone]; c.fillRect(0, 0, 1120, 2000); m.fillStyle = 'rgb(128,84,255)'; m.fillRect(0, 0, 1120, 2000);
  for (let i = 0; i < 900; i++) { const y = i * 797 % 2000, d = i * 31 % 17 - 8; m.fillStyle = `rgba(128,${92 + d * 4},255,.5)`; m.fillRect(0, y, 1120, 1); }
  if (draw) for (const [x, ink] of [[c, tone === 'silver' ? '#1d1e1e' : '#fbfbf8'], [m, 'rgb(60,200,20)']]) { x.save(); x.beginPath(); x.rect(0, 0, 1120, 2000 * done); x.clip(); x.scale(2, 2); x.fillStyle = x.strokeStyle = ink; draw(x); x.restore(); }
  F.tx.forEach(t => t.needsUpdate = true);
}
function hang3(box, { tone, front, back, blank, fresh, onTurn }) {
  gl3 ??= scene3(); const G = gl3, el = G.R.domElement; el.className = 'gl'; el.setAttribute('role', 'img'); box.append(el);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, size = () => { const w = box.clientWidth, hh = box.clientHeight; G.R.setPixelRatio(Math.min(2.5, devicePixelRatio || 1)); G.R.setSize(w, hh, false); G.C.aspect = w / hh; G.C.updateProjectionMatrix(); };
  size(); G.body.material.color.set(METAL[tone]); engrave(G.A, tone, blank ? null : back, fresh && !still ? 0 : 1); engrave(G.B, tone, blank ? null : front);
  let a = still ? 0 : -.55, v = 0, to = 0, drag = null, t0 = performance.now(), etched = !fresh || still, moved = 0;
  el.onpointerdown = e => { drag = e.clientX; moved = 0; v = 0; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (drag === null) return; const d = e.clientX - drag; drag = e.clientX; moved += Math.abs(d); v = d * .012; a += v; };
  el.onpointerup = el.onpointercancel = () => { if (drag === null) return; drag = null; to = moved < 6 ? Math.round(a / Math.PI) * Math.PI + Math.PI : Math.round((a + v * 9) / Math.PI) * Math.PI; onTurn?.(Math.abs(Math.round(to / Math.PI)) % 2 === 1); };
  const turn = () => { to = Math.round(a / Math.PI) * Math.PI + Math.PI; onTurn?.(Math.abs(Math.round(to / Math.PI)) % 2 === 1); }, tick = now => {
    if (!el.isConnected || el.parentNode !== box || $('ov').hidden) return;
    const s = (now - t0) / 1000; if (!etched) { const d = Math.max(0, Math.min(1, (s - .5) / 1.9)); engrave(G.A, tone, back, d); box.style.setProperty('--d', d); box.classList.toggle('beam', d > 0 && d < 1); if (d >= 1) etched = true; }
    if (drag === null) a += (to - a) * (still ? 1 : .075);
    G.spin.rotation.y = a + (still || drag !== null ? 0 : Math.sin(s * .9) * .13); G.swing.rotation.z = still ? 0 : Math.sin(s * 1.25) * .018 + v * .1; v *= .93; G.R.render(G.S, G.C); requestAnimationFrame(tick); };
  requestAnimationFrame(tick); return turn;
}
