/* ---- 完跑卡 ---- 跑完拿一張會動的圖，發 IG 和 Threads。圖和影片都在自己手機裡做，照片不會上傳 */
const CARD = { style: 'route', size: 'story', sec: 6, fps: 30, photo: null, ink: 'white' };
const LOOKS = [['one', '照片大字'], ['sticker', '貼紙']];
/* 報到過的那一場，第一個樣式是自己的跑牌 */
const looksOf = r => r.tag ? [['tag', '跑牌'], ...LOOKS] : LOOKS;
const RED = '#ff2a1f', INK = '#0c0c0c', TC = '"Noto Sans TC",sans-serif';
const wide = n => `${n}px ZeroWide,Archivo,sans-serif`, zh = (n, w = 700) => `${w} ${n}px ${TC}`, mono = (n, w = 400) => `${w} ${n}px "Space Mono",${TC}`;
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const clock = s => { const H = s / 3600 | 0, M = s % 3600 / 60 | 0, S = Math.round(s % 60); return (H ? `${H}:${String(M).padStart(2, '0')}` : M) + ':' + String(S).padStart(2, '0'); };
const paceOf = r => { if (!r.sec || !r.km) return ''; const p = Math.round(r.sec / r.km); return `${p / 60 | 0}'${String(p % 60).padStart(2, '0')}"`; };
/* 經緯度排進框裡，算好每一段多長 */
function fitRoute(pts, x, y, w, ht) {
  const la = pts[0][0], X = pts.map(p => p[1] * Math.cos(la * Math.PI / 180)), Y = pts.map(p => -p[0]), x0 = Math.min(...X), y0 = Math.min(...Y), W = Math.max(...X) - x0 || 1e-9, H = Math.max(...Y) - y0 || 1e-9, k = Math.min(w / W, ht / H);
  const P = X.map((a, i) => [x + (w - W * k) / 2 + (a - x0) * k, y + (ht - H * k) / 2 + (Y[i] - y0) * k]), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, all: L.at(-1) };
}
function along(c, R, u, color, lw, tip) {
  const goal = R.all * u; let p = R.P[0]; c.beginPath(); c.moveTo(...p);
  for (let i = 1; i < R.P.length; i++) { if (R.L[i] <= goal) { c.lineTo(...(p = R.P[i])); continue; } const f = (goal - R.L[i - 1]) / (R.L[i] - R.L[i - 1] || 1), a = R.P[i - 1], b = R.P[i]; p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; c.lineTo(...p); break; }
  c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke();
  /* 跑在最前面的那個 0 */
  if (tip) { c.beginPath(); c.ellipse(p[0], p[1], lw * 1.15, lw * 1.5, 0, 0, 7); c.fillStyle = tip[0]; c.fill(); c.lineWidth = lw * .62; c.strokeStyle = tip[1]; c.stroke(); }
}
function txt(c, t, x, y, font, color, sp = 0, al = 'left') { c.font = font; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'alphabetic'; c.letterSpacing = sp + 'px'; c.fillText(t, x, y); const w = c.measureText(t).width; c.letterSpacing = '0px'; return w; }
const fitFont = (c, t, max, n, f) => { while (n > 20) { c.font = f(n); if (c.measureText(t).width <= max) break; n -= 4; } return n; };
function cover(c, im, W, H, z) { const k = Math.max(W / im.width, H / im.height) * z, w = im.width * k, ht = im.height * k; c.drawImage(im, (W - w) / 2, (H - ht) / 2, w, ht); }
/* ---- 字沿著路線跑 ---- 每一場有自己的字和顏色。沒有路線的場次，就沿著一個 0 */
/* 只用黑白，每一場靠自己的照片和一個字分出來 */
const SKIN = [[/MATCHA|抹茶/i, 'matcha', 'go-any'], [/Brown|伯朗/i, 'mr.brown', 'st-8'], [/天母/, 'tianmu', 'ban-first'], [/中正/, 'cks hall', 'go-night'], [/劍/, 'jiannan', 'go-hill'], [/大稻埕/, 'dadaocheng', 'go-sun'], [/圓山/, 'yuanshan', 'n-1212']];
const short = t => (t || 'zero run').toLowerCase().replace(/[^a-z0-9. ]/g, '').trim().split(' ').reduce((a, w) => (a + ' ' + w).trim().length <= 13 ? (a + ' ' + w).trim() : a, '') || 'zero run';
/* 認不得的場次，用試算表的「大圖英文」當字，照片用試算表選的那張 */
const skinOf = r => { const f = SKIN.find(x => x[0].test(r.name + r.place)); return { word: f ? f[1] : short(r.en), shot: `img/${!f ? evPic(r.ev) : f[1] === 'yuanshan' && +r.date.slice(8) > 15 ? 'da-6' : f[2]}.jpg`, bg: '#fff', ink: '#0c0c0c', on: '#fff', look: 'one' }; };
const bold = n => `${n}px ZeroBold,Archivo,sans-serif`;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* 轉角磨圓，字才轉得過去 */
function soft(P, n = 3, closed) { for (let k = 0; k < n; k++) { const Q = closed ? [] : [P[0]], m = P.length; for (let i = 0; i < (closed ? m : m - 1); i++) { const a = P[i], b = P[(i + 1) % m]; Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } if (!closed) Q.push(P[m - 1]); P = Q; } return closed ? [...P, P[0]] : P; }
function bend(P, rad) { const Q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], d = P[i + 1], u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(d[0] - b[0], d[1] - b[1]); if (!u || !v) continue; const p = Math.min(rad, u / 2) / u, q = Math.min(rad, v / 2) / v, A = [b[0] + (a[0] - b[0]) * p, b[1] + (a[1] - b[1]) * p], D = [b[0] + (d[0] - b[0]) * q, b[1] + (d[1] - b[1]) * q]; for (let k = 0; k <= 8; k++) { const t = k / 8, m = 1 - t; Q.push([m * m * A[0] + 2 * m * t * b[0] + t * t * D[0], m * m * A[1] + 2 * m * t * b[1] + t * t * D[1]]); } } Q.push(P.at(-1)); return Q; }
const measure = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, all: L.at(-1) }; };
function spot(R, s) { s = Math.max(0, Math.min(R.all, s)); let a = 1, b = R.L.length - 1; while (a < b) { const m = a + b >> 1; R.L[m] < s ? a = m + 1 : b = m; } const p = R.P[a - 1], q = R.P[a], f = (s - R.L[a - 1]) / (R.L[a] - R.L[a - 1] || 1); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }
const face = (R, s, w) => { const a = spot(R, s - w / 2), b = spot(R, s + w / 2); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
/* 一個一個字放上去。cut：把字攔腰切開錯一點 */
function glyph(c, ch, x, y, a, n, color, cut = 0) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const b = n * .35; if (!cut) c.fillText(ch, 0, b); else for (const k of [-1, 1]) { c.save(); c.beginPath(); c.rect(-n, k < 0 ? -n * 1.2 : b - n * .3, n * 2, k < 0 ? n * 1.2 + b - n * .3 : n * 1.2); c.clip(); c.fillText(ch, k * cut * n * .5, b); c.restore(); } c.restore(); }
function runType(c, R, s, n, font, color, from, to, o = {}) { c.font = font; let d = from; for (let i = 0; i < 600; i++) { const ch = s[i % s.length], w = c.measureText(ch).width + (o.sp || 0); if (d + w > to) break; const m = o.loop ? ((d + w / 2) % R.all + R.all) % R.all : d + w / 2; if (ch !== ' ' && (o.loop || m >= 0)) { const [x, y, a] = o.loop ? faceLoop(R, m, w) : face(R, m, w); glyph(c, ch, x, y, a + (o.wob ? (rnd(i) - .5) * o.wob : 0), n, color, o.cut && rnd(i + 7) > .62 ? (rnd(i) > .5 ? .13 : -.13) : 0); } d += w; } return d; }
const faceLoop = (R, s, w) => { const q = v => spot(R, (v % R.all + R.all) % R.all), a = q(s - w / 2), b = q(s + w / 2); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const ovalPath = (cx, cy, rx, ry, n = 120, from = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos(from + i / n * Math.PI * 2), cy + ry * Math.sin(from + i / n * Math.PI * 2)]);
const routePath = (r, x, y, w, ht) => r.route ? measure(bend(fitRoute(r.route.pts, x, y, w, ht).P, 58)) : measure(ovalPath(x + w / 2, y + ht / 2, Math.min(w / 2, ht * .36), Math.min(ht / 2, w * .7)));
/* 這張卡要說的話：跑之前說哪天幾點，跑完說自己的 */
function facts(r) { const d = md(r.date), day = `${d.s.replace('/', '.')}`; return { day, wd: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date(r.date + 'T00:00:00').getDay()], km: r.km.toFixed(r.km % 1 ? 1 : 0) + 'K', L: r.sec ? [`${clock(r.sec)}`, `${paceOf(r)}/KM`, r.no ? `NO.${r.no}` : ''].filter(Boolean) : [r.no ? `NO.${r.no}` : ''].filter(Boolean) }; }
function stack_(c, L, x, y, n, color, al = 'left') { L.forEach((t, i) => txt(c, t, x, y + i * n * 1.02, bold(n), color, -n * .03, al)); }
/* 跑得越快，動得越快。每公里 6 分半是 1 倍 */
const tempo = r => r.sec && r.km ? Math.max(.65, Math.min(1.7, 390 / (r.sec / r.km))) : 1;
/* 把一個字拉到剛好這麼寬、這麼高 */
function squash(c, w, x, y, W, H, color) { c.save(); c.font = wide(200); const m = c.measureText(w), a = m.actualBoundingBoxAscent, l = m.actualBoundingBoxLeft, ww = m.actualBoundingBoxRight + l; c.translate(x, y); c.scale(W / ww, H / a); c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(w, l, a); c.restore(); }
let warp = null;
function drawCard(c, r, t, im, o = CARD) {
  const W = 1080, H = o.size === 'story' ? 1920 : 1350, S = H === 1920, st = o.style, K = skinOf(r), F = facts(r), x = 72, top = S ? 250 : 72, end = S ? 1590 : 1216, u = r.still ? 1 : ease((t - .02) / .66), pic = st !== 'sticker' && im;
  if (st === 'tag') return drawTagFilm(c, r, t, W, H, K, F);
  if (st === 'one') return drawOne(c, r, t, im, W, H, K, F);
  const low = F.L.length > 2 ? 72 : 0; let bg = K.bg, ink = K.ink; c.clearRect(0, 0, W, H); if (st !== 'sticker') { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
  const line = `${K.word} ${F.day} ${F.km} zero running crew `;
  if (st === 'route' || st === 'sticker') {
    if (pic) cover(c, im, W, H, 1.02 + (r.still ? .05 : .05 * t));
    const ya = top + (S ? 190 : 150), yb = end - (S ? 330 : 270), R = routePath(r, x + 50, ya, W - 2 * x - 100, yb - ya), n = Math.round(Math.max(34, Math.min(74, R.all / 95))), tape = pic || st === 'sticker' ? K.bg : K.ink, on = pic || st === 'sticker' ? K.ink : K.bg;
    /* 膠帶沿著路線一段一段貼過去，後貼的蓋住先貼的，字印在上面 */
    c.font = bold(n); const goal = R.all * u, closed = !r.route, one = [...line].reduce((a, ch) => a + c.measureText(ch).width, 0), rep = Math.max(1, Math.round(R.all / one)), sp = closed ? (R.all / rep - one) / line.length : 0;
    for (let d = 0, i = 0; d < goal; i++) { const ch = line[i % line.length], w = c.measureText(ch).width + sp, z = Math.min(goal, d + w); c.beginPath(); c.moveTo(...spot(R, d - 1)); for (let q = 1; q <= 5; q++) c.lineTo(...spot(R, d + (z - d) * q / 5)); c.lineWidth = n * 1.42; c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = tape; c.stroke(); if (z === d + w && ch !== ' ') { const [gx, gy, a] = face(R, d + w / 2, w); glyph(c, ch, gx, gy, a, n, on); } d += w; }
    const col = pic || st === 'sticker' ? K.on : K.ink, big = S ? 230 : 190;
    txt(c, F.day, x - 6, top + 104, bold(140), col, -7); stack_(c, [F.wd, r.time || ''].filter(Boolean), W - x, top + 40, 46, col, 'right');
    const w = txt(c, (r.km * u).toFixed(r.km % 1 ? 1 : 0) + 'K', x - 10, end - 50, bold(big), col, -big * .05); stack_(c, F.L, W - x, end - 50 - (F.L.length - 1) * 56, 55, col, 'right'); txt(c, r.name, x, end + 14, zh(fitFont(c, r.name, W - 2 * x, 34, n => zh(n))), col);
  } else if (st === 'frame') {
    /* 字繞著照片跑。沒有照片，中間就是資訊 */
    const n = S ? 236 : 206, m = n * .5 + 14, y0 = S ? 190 : m, y1 = S ? 1730 : H - m, q = 150, R = measure(ringPath(m, y0, W - m, y1, q)), a = m + 26, b = y0 + 26;
    if (pic) { c.save(); c.beginPath(); c.rect(a, b, W - 2 * a, y1 - y0 - 52); c.clip(); const k = Math.max((W - 2 * a) / im.width, (y1 - y0 - 52) / im.height) * (1.02 + .04 * (r.still ? 1 : t)); c.drawImage(im, W / 2 - im.width * k / 2, (y0 + y1) / 2 - im.height * k / 2, im.width * k, im.height * k); c.restore(); }
    c.font = bold(n); const one = [...K.word].reduce((s, ch) => s + c.measureText(ch).width, 0) + n * .3, reps = Math.max(1, Math.round(R.all / one)), len = K.word.length + 1, sp = (R.all / reps - one) / len; runLoop(c, R, K.word, reps, n, ink, sp, (r.still ? 0 : t) * tempo(r) * R.all / reps);
    const col = pic ? K.on : K.ink, xx = a + 100, ln = [`${F.day} ${F.wd}`, F.km, ...F.L];
    if (pic) { const yy = y1 - 190; stack_(c, ln, xx, yy - ln.length * 58 + 14, 57, col); txt(c, r.name, xx, yy + 8, zh(fitFont(c, r.name, W - 2 * xx, 32, n => zh(n))), col); }
    else { const cy = (y0 + y1) / 2; txt(c, F.day, W / 2, cy - 90, bold(210), col, -11, 'center'); stack_(c, [`${F.wd} ${r.time || ''}`.trim(), F.km, ...F.L], W / 2, cy + 10, 84, col, 'center'); txt(c, r.name, W / 2, cy + 40 + 86 * (2 + F.L.length), zh(fitFont(c, r.name, 560, 36, n => zh(n))), col, 0, 'center'); }
  } else if (st === 'spin') {
    /* 繞著 0 一直跑進去 */
    if (pic) { cover(c, im, W, H, 1.05); }
    const col = pic ? K.on : ink, cx = W / 2 + 10, cy = S ? 930 : H / 2 + 6, n = S ? 176 : 150, P = [], turns = pic ? .96 : 2.02; for (let i = 0; i <= 420; i++) { const v = i / 420, k = 1 - v * (pic ? 0 : .72), a = -Math.PI * .86 + v * turns * Math.PI * 2; P.push([cx + Math.cos(a) * 430 * k, cy + Math.sin(a) * (S ? 610 : 520) * k]); }
    const R = measure(P), s = `start from ${K.word} `; c.font = bold(n); const one = [...s].reduce((a, ch) => a + c.measureText(ch).width, 0) - n * .035 * s.length, rep = Math.max(1, Math.round(R.all / one)), sp = (R.all / rep - one) / s.length - n * .035; runType(c, R, s, n, bold(n), col, r.still ? 0 : -R.all * .55 * (1 - u), r.still ? R.all : R.all * Math.min(1, .45 + u * .55), { sp });
    stack_(c, [F.day, F.wd], x - 4, top + 20, 62, col); if (r.sec) stack_(c, F.L, W - x, top + 20, 62, col, 'right'); stack_(c, r.sec ? ['ZERO', F.km] : [r.time || 'ZERO', F.km], x - 4, end - 62, 62, col); txt(c, r.name, W - x, end, zh(fitFont(c, r.name, 620, 36, n => zh(n))), col, 0, 'right');
  } else if (st === 'stretch') {
    /* 一步一步：腳踩下去字壓扁，跨出去字拉長 */
    if (pic) cover(c, im, W, H, 1.05); const w = K.word.toUpperCase(), n = pic ? 3 : 6, y1 = end - 190 - low, y0 = pic ? y1 - (S ? 560 : 430) : top, g = 12, ph = r.still ? .16 : t * 3 * tempo(r), q = Array.from({ length: n }, (_, i) => .16 + Math.pow(.5 + .5 * Math.sin(ph * Math.PI * 2 - i * 1.05), 3)), sum = q.reduce((a, b) => a + b, 0), col = pic ? K.on : ink; let y = y0;
    q.forEach(v => { const hh = (y1 - y0 - g * (n - 1)) * v / sum; squash(c, w, x - 6, y, W - 2 * x + 12, hh, col); y += hh + g; });
    stack_(c, [`${F.day} ${F.wd}`, F.km], x - 4, end - 60, 72, col); stack_(c, F.L.length ? F.L : [r.time || ''], W - x, end - 60 - (F.L.length > 2 ? 73 : 0), 72, col, 'right'); txt(c, r.name, x, end + 70, zh(fitFont(c, r.name, W - 2 * x, 34, n => zh(n))), col);
  } else if (st === 'wave') {
    /* 河邊的水面：從大晃到平，最後字站穩 */
    const amp = (r.still ? .16 : 1 - .84 * ease(t / .75)) * 120, ph = (r.still ? 1 : t) * 9 * tempo(r), y0 = pic ? end - (S ? 760 : 610) : top, y1 = end - 190 - low, col = pic ? K.on : ink, w = K.word, key = [w, H, !!pic, document.fonts.check(bold(20))].join();
    if (!warp || warp.key !== key) { const o = h('canvas', { width: W, height: y1 - y0 }), q = o.getContext('2d'), rows = pic ? 3 : 6, rh = (y1 - y0) / rows; for (let i = 0; i < rows; i++) { q.font = bold(100); const n = 100 * (W - 2 * x - 60) / q.measureText(w).width, f = Math.min(n, rh * 1.32); q.font = bold(f); q.fillStyle = col; const ww = q.measureText(w).width; q.fillText(w, i % 2 ? W - x - 30 - ww : x + 30, rh * i + rh * .5 + f * .36); } warp = { key, o }; }
    if (pic) { cover(c, im, W, H, 1.14); if (!r.still && t < .6) { const k = 1 - ease(t / .6), sc = Math.max(W / im.width, H / im.height) * 1.14, sw = W / sc, sx = (im.width - sw) / 2, sy = (im.height - H / sc) / 2; for (let yy = 0; yy < H; yy += 10) c.drawImage(im, sx + Math.sin(yy / 95 + ph) * k * 46 / sc, sy + yy / sc, sw, 11 / sc, 0, yy, W, 11); } }
    for (let yy = 0; yy < y1 - y0; yy += 4) c.drawImage(warp.o, 0, yy, W, 4, Math.sin(yy / 120 + ph) * amp + Math.sin(yy / 47 - ph * .7) * amp * .3, y0 + yy, W, 4.6);
    stack_(c, [`${F.day} ${F.wd}`, F.km], x - 4, end - 60, 72, col); stack_(c, F.L.length ? F.L : [r.time || ''], W - x, end - 60 - (F.L.length > 2 ? 73 : 0), 72, col, 'right'); txt(c, r.name, x, end + 70, zh(fitFont(c, r.name, W - 2 * x, 34, n => zh(n))), col);
  } else if (st === 'trail') {
    /* 衝過去留下的影子，最後站定 */
    if (pic) cover(c, im, W, H, 1.05); const w = K.word.toUpperCase(), col = pic ? K.on : ink, back = pic ? K.ink : K.bg, n = 13, hw = S ? 250 : 210, y1 = end - 200 - low, y0 = pic ? y1 - (S ? 620 : 470) : top + 20, p = r.still ? 1 : ease(t / .62), gap = (y1 - hw - y0) / (n - 1) * (r.still ? 1 : .12 + .88 * Math.sin(Math.min(1, t / .62) * Math.PI / 2));
    c.lineJoin = 'round'; c.miterLimit = 2; for (let i = 0; i < n; i++) { const e = i === n - 1, yy = y1 - hw - gap * (n - 1 - i), dx = r.still ? 0 : Math.sin(t * 7 * tempo(r) - (n - i) * .34) * 46 * (1 - p); c.save(); c.font = wide(200); const m = c.measureText(w), a = m.actualBoundingBoxAscent, l = m.actualBoundingBoxLeft, ww = m.actualBoundingBoxRight + l, kx = (W - 2 * x) / ww, ky = hw / a; c.translate(x + dx, yy); c.scale(kx, ky); c.lineWidth = 7 / Math.min(kx, ky) * .8; c.strokeStyle = e ? col : col; c.fillStyle = e ? col : back; c.fillText(w, l, a); c.strokeText(w, l, a); c.restore(); }
    stack_(c, [`${F.day} ${F.wd}`, F.km], x - 4, end - 60, 72, col); stack_(c, F.L.length ? F.L : [r.time || ''], W - x, end - 60 - (F.L.length > 2 ? 73 : 0), 72, col, 'right'); txt(c, r.name, x, end + 70, zh(fitFont(c, r.name, W - 2 * x, 34, n => zh(n))), col);
  } else {
    /* 剪字：大大小小的字塞滿，像用剪刀剪下來貼的 */
    if (pic) cover(c, im, W, H, 1.05);
    const ls = [...K.word.replace(/[^a-z]/g, '').toUpperCase()], rows = pic || ls.length <= 6 ? 2 : 3, at = [], yb = end - (S ? 250 : 230), ya = pic ? yb - (S ? 620 : 470) : top + 10, hh = (yb - ya) / rows, beat = r.still ? 0 : Math.floor(t * CARD.sec * 3 * tempo(r)), edge = K.bg, fill = K.ink, G = []; if (!pic) { c.fillStyle = K.ink; c.fillRect(0, 0, W, H); }
    for (let q = 0, left = ls.length; q < rows; q++) { const m = Math.ceil(left / (rows - q)); for (let e = 0; e < m; e++) at.push([q, e, m]); left -= m; }
    for (let i = 0; i < ls.length; i++) { const [row, col0, cnt] = at[i], cw = (W - 170) / cnt, k = i + beat * 17; if (!r.still && t < i * .035) continue; G.push([ls[i], 85 + cw * (col0 + .5) + (rnd(k) - .5) * 26, ya + hh * (row + .5) + (rnd(k + 3) - .5) * 44, (rnd(k + 5) - .5) * .5, Math.min(hh * 1.12, cw * 1.42) * (.92 + rnd(i + 9) * .2)]); }
    const put = f => G.forEach(([ch, gx, gy, a, n]) => { c.save(); c.translate(gx, gy); c.rotate(a); c.font = wide(n * .84); const w = c.measureText(ch).width; c.scale(Math.min(1.05, n * .82 / w), 1.12); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; f(ch, n * .29); c.restore(); });
    c.lineJoin = 'miter'; c.miterLimit = 3; put((ch, b) => { c.strokeStyle = edge; c.lineWidth = 58; c.strokeText(ch, 0, b); }); put((ch, b) => { c.fillStyle = fill; c.fillText(ch, 0, b); });
    const col = pic ? K.on : K.bg; stack_(c, [`${F.day} ${F.wd}`, F.km], x - 4, end - 70, 72, col); stack_(c, F.L.length ? F.L : [r.time || ''], W - x, end - 70 - (F.L.length > 2 ? 73 : 0), 72, col, 'right'); txt(c, r.name, x, end + 62, zh(fitFont(c, r.name, W - 2 * x, 34, n => zh(n))), col);
  }
}
/* 一張照片、一個字。字從一條線長高，站好就不動了 */
function drawOne(c, r, t, im, W, H, K, F) {
  const S = H === 1920, x = 72, top = S ? 250 : 72, end = S ? 1590 : 1278, col = im ? '#fff' : K.ink, k = r.still ? 1 : ease(t / .3), wh = (S ? 420 : 300), hh = wh * (.05 + .95 * k), wy = end - 150;
  if (im) { cover(c, im, W, H, 1); const g = c.createLinearGradient(0, H * .35, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.78)'); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, 0, W, H); c.fillStyle = g; c.fillRect(0, 0, W, H); const u = c.createLinearGradient(0, 0, 0, top + 220); u.addColorStop(0, 'rgba(0,0,0,.62)'); u.addColorStop(.55, 'rgba(0,0,0,.42)'); u.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = u; c.fillRect(0, 0, W, top + 220); }
  squash(c, K.word.toUpperCase(), x - 6, wy - hh, W - 2 * x + 12, hh, col);
  stack_(c, [`${F.day} ${F.wd}`, r.sec ? clock(r.sec) : r.time || ''], x - 3, top + 44, 62, col); if (S) stack_(c, ['ZERO'], W - x, top + 44, 62, col, 'right');
  const w = r.sec ? `${F.km}  ${paceOf(r)}/KM` : F.km; c.font = bold(62); const ww = c.measureText(w).width; txt(c, w, W - x, end - 52, bold(62), col, -2, 'right'); txt(c, r.name, x, end - 56, zh(fitFont(c, r.name, W - 2 * x - ww - 50, 46, n => zh(n))), col);
}
function ringPath(x0, y0, x1, y1, q) { const P = [], arc = (cx, cy, a) => { for (let i = 0; i <= 14; i++) { const v = a + i / 14 * Math.PI / 2; P.push([cx + Math.cos(v) * q, cy + Math.sin(v) * q]); } }; P.push([(x0 + x1) / 2 - 300, y0]); arc(x1 - q, y0 + q, -Math.PI / 2); arc(x1 - q, y1 - q, 0); arc(x0 + q, y1 - q, Math.PI / 2); arc(x0 + q, y0 + q, Math.PI); P.push(P[0]); return P; }
function runLoop(c, R, word, reps, n, color, sp, off) { c.font = bold(n); let d = off, i = 0; for (let k = 0; k < reps; k++) for (const ch of word + ' ') { const w = (ch === ' ' ? n * .3 : c.measureText(ch).width) + sp; if (ch !== ' ') { const [x, y, a] = faceLoop(R, d + w / 2, w), j = i % word.length; glyph(c, ch, x, y, a + (rnd(i % 97) - .5) * .16, n, color, rnd(j * 3 + 1) > .55 ? (rnd(j) > .5 ? .12 : -.12) : 0); } d += w; i++; } }
const runFrom = ev => ({ ev, en: ev.en, name: (ev.name || '').replace(/^[一二三四五六七八九十]+月跑程\s*[×xX]?\s*/, ''), date: ev.date, place: ev.place, time: ev.time, km: +ev.km || parseFloat(ev.distance) || 5, sec: 0, no: 0, route: routeOf(ev), ...tagFor(ev) });
/* 這一場拿到的牌。第幾片，就是第幾場 */
const tagFor = ev => { const T = tagsNow(), i = T.findIndex(x => x.id === ev.id); return i < 0 ? {} : { tag: T[i], no: i + 1, who: togNow().no }; };
const runNow = () => { const ev = (LIVE && LIVE.today) || events().filter(e => e.date && daysTo(e.date) <= 0 && daysTo(e.date) > -7 && !e.off).at(-1) || nextEvent(); return ev ? runFrom(ev) : null; };
/* 活動頁最上面：這一場的照片和一個字，長好就停，不會一直動 */
function poster(ev) { const r = runFrom(ev), o = { size: 'post', style: 'one' }, cv = h('canvas', { width: 1080, height: 1350, role: 'img', 'aria-label': `${ev.name}，${md(ev.date).s}，${ev.time || ''}` }), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let t0 = 0, im = null;
  const seen = poster.seen === ev.id; poster.seen = ev.id; const go = n => { t0 = t0 || n; const t = still || seen ? 1 : Math.min(1, (n - t0) / 4200); drawCard(c, r, t, im, o); if (t < .32) requestAnimationFrame(go); };
  c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, 1080, 1350); Promise.all([cardFonts(r), image(skinOf(r).shot).then(i => im = i).catch(() => {})]).then(() => requestAnimationFrame(go)); return cv; }
let run = null, cardRAF = 0;
const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const cardFonts = r => Promise.all([document.fonts.load(wide(40), '0123KM'), document.fonts.load(bold(40), '0123KM'), ...['500', '700'].map(w => document.fonts.load(`${w} 30px "Noto Sans TC"`, `${r.name}${r.place}日期集合距離時間每公里我的第幾場報名費一二三四五六日`)), ]).catch(() => {});
/* 影片在手機裡壓好，不經過任何伺服器 */
async function cardVideo(r, im, say) {
  if (!window.VideoEncoder) return null;
  const W = 1080, H = CARD.size === 'story' ? 1920 : 1350, conf = { codec: 'avc1.640028', width: W, height: H, bitrate: 9e6, framerate: CARD.fps, avc: { format: 'avc' } };
  try { if (!(await VideoEncoder.isConfigSupported(conf)).supported) return null; } catch (e) { return null; }
  if (!window.Mp4Muxer) await new Promise((ok, no) => document.head.append(h('script', { src: 'js/mp4.js', onload: ok, onerror: no })));
  const cv = h('canvas', { width: W, height: H }), c = cv.getContext('2d', { alpha: false }), m = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' }), N = CARD.sec * CARD.fps; let bad = null;
  const v = new VideoEncoder({ output: (a, b) => m.addVideoChunk(a, b), error: e => bad = e }); v.configure(conf);
  if (CARD.style === 'tag') await tagReady(r); r = { ...r, full: true };
  for (let i = 0; i < N; i++) { if (bad) throw bad; drawCard(c, r, i / (N - 1), im); const f = new VideoFrame(cv, { timestamp: i * 1e6 / CARD.fps, duration: 1e6 / CARD.fps }); v.encode(f, { keyFrame: i % 60 === 0 }); f.close(); if (i % 6 === 0) { say(i / N); while (v.encodeQueueSize > 8) await new Promise(k => setTimeout(k, 8)); await new Promise(k => setTimeout(k)); } }
  await v.flush(); m.finalize(); return new File([m.target.buffer], 'ZERO-run.mp4', { type: 'video/mp4' });
}
async function cardImage(r, im) { const cv = h('canvas', { width: 1080, height: CARD.size === 'story' ? 1920 : 1350 }); drawCard(cv.getContext('2d'), { ...r, still: true }, 1, im); const b = await new Promise(k => cv.toBlob(k, 'image/png')); return new File([b], 'ZERO-run.png', { type: 'image/png' }); }
async function openCard() {
  cancelAnimationFrame(cardRAF); run = run || runNow(); const r = run; if (!r) return lay('card', h('p', { className: 'cq' }, '下一場還在排，排好就能做圖。')); if (!CARD.set) { CARD.set = 1; CARD.style = r.tag ? 'tag' : skinOf(r).look; } if (CARD.style === 'tag' && !r.tag) CARD.style = skinOf(r).look; r.no = r.no || togNow().runs || 0;
  let im = CARD.photo || (CARD.plain ? null : await image(skinOf(r).shot).catch(() => null)); const cv = h('canvas', { width: 1080, height: CARD.size === 'story' ? 1920 : 1350, role: 'img', 'aria-label': '完跑卡預覽' }), c = cv.getContext('2d'), err = h('p', { className: 'ge', role: 'status' }), out = h('div', { className: 'cout' });
  const again = () => { const y = $('ov').scrollTop; openCard(); $('ov').scrollTop = y; }, num = (v, max, lab, f) => h('input', { type: 'text', inputMode: 'decimal', value: v, maxLength: 5, 'aria-label': lab, oninput: e => { const n = parseFloat(e.target.value); f(isFinite(n) && n >= 0 && n <= max ? n : 0); t0 = performance.now(); } });
  const mm = { m: r.sec / 60 | 0, s: Math.round(r.sec % 60) }, time = () => { r.sec = mm.m * 60 + mm.s; };
  const picker = me => h('input', { type: 'file', accept: 'image/*', hidden: true, ...(me ? { capture: 'user' } : {}), onchange: async e => { const f = e.target.files[0]; if (!f) return; try { CARD.photo = await image(URL.createObjectURL(f)); CARD.style = 'one'; CARD.plain = false; again(); } catch (x) { err.textContent = '這張打不開，換一張試試。'; } } }), selfie = picker(true), file = picker(false);
  /* 給得出分享選單就直接選 IG 或 Threads；LINE 裡面不行的話，圖留在畫面上長按存 */
  const give = async (f, b) => { const back = b.textContent; if (navigator.canShare?.({ files: [f] })) { b.disabled = false; b.textContent = '好了，選 IG 或 Threads'; const go = async () => { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') show(f); } b.textContent = back; b.onclick = b.was; }; b.was = b.onclick; b.onclick = go; if (navigator.userActivation?.isActive) go(); } else { show(f); b.textContent = back; b.disabled = false; } };
  const show = f => { const u = URL.createObjectURL(f), v = f.type.startsWith('video'); out.replaceChildren(h('p', { textContent: v ? '長按影片存起來，再到 IG 或 Threads 發。' : '長按圖片存起來，再到 IG 或 Threads 發。' }), v ? h('video', { src: u, controls: true, playsInline: true, muted: true, loop: true, autoplay: true }) : h('img', { src: u, alt: '完跑卡' }), h('a', { href: u, download: f.name, textContent: '或按這裡下載' })); out.scrollIntoView({ block: 'center' }); };
  const make = kind => async e => { const b = e.currentTarget, back = b.textContent; b.disabled = true; err.textContent = ''; try { let f = kind === 'video' ? await cardVideo(r, im, p => b.textContent = `做影片中 ${Math.round(p * 100)}%`) : null; if (!f) { if (kind === 'video') err.textContent = '這支手機做不了影片，先給你圖。'; f = await cardImage(r, im); } b.textContent = back; await give(f, b); } catch (x) { b.disabled = false; b.textContent = back; err.textContent = '沒做成功，再按一次。'; } };
  lay('card', h('div', { className: 'cv ' + CARD.style }, cv),
    h('div', { className: 'ck', role: 'group', 'aria-label': '樣式' }, looksOf(r).map(([k, n]) => h('button', { 'aria-pressed': CARD.style === k, textContent: n, onclick: () => { CARD.style = k; again(); } }))),
    ['sticker', 'tag'].includes(CARD.style) ? null : h('div', { className: 'ph', role: 'group', 'aria-label': '照片' }, h('button', { textContent: '自拍一張', onclick: () => selfie.click() }), h('button', { textContent: '選照片', onclick: () => file.click() }), h('button', { 'aria-pressed': !!CARD.plain, textContent: '只放字', onclick: () => { CARD.photo = null; CARD.plain = !CARD.plain; again(); } })),
    daysTo(r.date) > 0 || CARD.style === 'tag' ? null : h('p', { className: 'cq' }, '我跑了', num(r.km, 99, '公里', n => { r.km = n; }), '公里，花了', num(mm.m || '', 999, '分', n => { mm.m = n; time(); }), '分', num(mm.s || '', 59, '秒', n => { mm.s = n; time(); }), '秒。'),
    h('div', { className: 'cb' }, CARD.style === 'sticker' ? h('button', { className: 'go', textContent: '拿貼紙', onclick: make('image') }) : [h('button', { className: 'go', textContent: '分享會動的', onclick: make('video') }), h('button', { textContent: '分享圖片', onclick: make('image') })],
      h('button', { textContent: CARD.size === 'story' ? '改成貼文大小' : '改成限動大小', onclick: () => { CARD.size = CARD.size === 'story' ? 'post' : 'story'; again(); } })), selfie, file, err, out,
    h('p', { className: 'cs2', textContent: CARD.style === 'sticker' ? '背景是透明的，存起來疊在自己的限動上。' : CARD.style === 'tag' ? '從 0 數到你的第幾場，再把這一天刻上去。' : '照片只在你的手機裡處理，不會傳出去。' }));
  await cardFonts(r); if (r.tag) await tagReady(r);
  let t0 = performance.now(); const still = matchMedia('(prefers-reduced-motion:reduce)').matches; const tick = n => { if (!cv.isConnected) return; const t = still ? 1 : Math.min(1, (n - t0) / 1000 / CARD.sec); drawCard(c, r, t, im); if (!still && n - t0 > (CARD.sec + 1.2) * 1000) t0 = n; cardRAF = requestAnimationFrame(tick); }; cardRAF = requestAnimationFrame(tick);
}
DOORS.card = a => { if (a !== 'keep') { run = null; CARD.set = 0; } openCard(); };
/* 從跑牌那頁來：拿哪一片，就做哪一片 */
const shareTag = t => { const ev = events().find(e => e.id === t.id) || { id: t.id, name: t.name, date: t.date, km: t.km, place: '' }; run = runFrom(ev); CARD.set = 0; open_('card', 'keep'); };
