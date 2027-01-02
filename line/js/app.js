/* ---- 試用版 ---- 聊天室、選單、報名、報到。正式版這一段在 LINE 和 zero-line 的 functions 裡 */
const Q = new URLSearchParams(), Q0 = new URLSearchParams(location.search), OA = '', KEYS = 'zero-try-1'; let stack = [], S0 = {}, run_ = 0;
const OLD = [{ id: 'p2', date: '2026-11-14', name: '扶輪公園', km: 5, line: '' }, { id: 'p1', date: '2026-12-12', name: '太空任務', km: 7, line: '' }];
const ME_ = { joined: false, sure: false, here: false, page: 1, line: '', pal: 0 };
const LIVE = { list: [], unlock: [], today: null, moods: [0, 0, 0, 0, 0, 0], moodMine: null, tog: { no: '012', runs: 2, km: 12, tags: OLD.slice(), got: {}, old: false },
  go: async (id, v) => { v ? join(true) : quit(); }, note: async () => {}, claim: async (k, v) => { LIVE.tog.got[k] = v; }, vote: async () => {}, share: async () => { flash('試用版，不會真的傳出去'); return true; },
  open(u) { u === LINKS.報名連結 ? (home(), join()) : window.open(u, '_blank', 'noopener'); }, say(t) { home(); mine_(t); bot(['收到，Crew 會在這裡回你。']); }, close() { stack.pop(); const at = stack.at(-1); at ? DOORS[at[0]](at[1]) : home(); }, checkin: async () => arrive() };
const home = () => { stack = []; $('ov').hidden = true; $('ov').replaceChildren(); paint(); };
function open_(n, a) { if (n === 'going' && !ME_.joined) { home(); return join(); } if (n === 'going') n = 'ticket'; if (n === 'checkin') n = 'scan'; if (n === 'event' || DOORS[n]) { stack.push([n, a]); DOORS[n](a); } }
const E7 = () => events().find(e => e.date === '2027-01-07');

/* 聊天室 */
const put = el => { $('ln').append(el); $('ln').scrollTop = 1e6; return el; }, mine_ = t => put(h('div', { className: 'bub me', textContent: t })), wait = ms => new Promise(r => setTimeout(r, ms));
async function bot(list) { const me = ++run_; for (const x of list) { const d = put(h('div', { className: 'dot3', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))); await wait(520); d.remove(); if (me !== run_) return; put(typeof x === 'string' ? h('div', { className: 'bub', textContent: x }) : x); } }
const btn = (t, f, c = '') => h('button', { className: c, textContent: t, onclick: f });
const fx = (pic, big, head, text, ...b) => h('div', { className: 'zfx' }, pic ? h('div', { className: 'p', style: `background-image:url(img/${pic}.jpg)`, textContent: big }) : null, h('div', { className: 's' }, h('b', { textContent: head }), text), b.length ? h('div', { className: 'f' }, b) : null);

/* 報名完拿到的卡：照片、這場怎麼樣、難度、QR。存圖、發限動、傳朋友都用這張 */
const PASS = { c: 0, p: 0, s: 0 }, PAL_ = [['#e5e3db', '#141414', '#ff1a1a', '米白'], ['#ff1a1a', '#141414', '#e5e3db', '紅'], ['#141414', '#e5e3db', '#ff1a1a', '黑']], PIC_ = [['cut-run.webp', '人'], ['go-night.jpg', '那天的照片']];
const HARD = km => km <= 5.5 ? [1, '輕鬆'] : km <= 8 ? [2, '一般'] : [3, '有點累'], pic_ = {}, img_ = f => pic_[f] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = f; });
const F_ = (s, w = 900) => `${w} ${s}px Archivo,"Noto Sans TC",sans-serif`, FT = (s, w = 900) => `${w} ${s}px "Noto Sans TC",sans-serif`;
async function drawPass(ev) {
  const [bg, ink, win] = PAL_[PASS.c], [im, qr, lg] = await Promise.all([PASS.p === 2 ? img_(PASS.own) : img_('img/' + PIC_[PASS.p][0]), img_('img/qr-try.png'), img_('img/zero-logo.png'), document.fonts.load(F_(60), 'THURSDAY'), document.fonts.load(FT(60), '地點時間距離難度圓山捷運站週四一般輕鬆下班後的夜跑第一次來也可以掃我一起跑'), document.fonts.load(FT(40, 500), '地點時間距離難度下班後的夜跑')]);
  const c = h('canvas', { width: 1000, height: 1640 }), x = c.getContext('2d'), d = md(ev.date), [lv, word] = HARD(+ev.km || 7); x.fillStyle = bg; x.fillRect(0, 0, 1000, 1640);
  const g = x.createLinearGradient(0, 0, 1000, 1640); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(255,255,255,.1)'); g.addColorStop(.66, 'rgba(0,0,0,.03)'); g.addColorStop(1, 'rgba(0,0,0,.07)'); x.fillStyle = g; x.fillRect(0, 0, 1000, 1640);
  x.save(); x.beginPath(); x.roundRect(56, 56, 888, 850, 84); x.clip(); x.fillStyle = win; x.fillRect(56, 56, 888, 850);
  if (PASS.p === 0) { const w = 880, k = w / im.width; x.drawImage(im, 66, 104, w, im.height * k); } else { const k = Math.max(888 / im.width, 850 / im.height), w = im.width * k, hh = im.height * k; x.drawImage(im, 56 - (w - 888) * (PASS.p === 2 ? .5 : .72), 56 - (hh - 850) * (PASS.p === 2 ? .35 : .6), w, hh); }
  /* 塗鴉字簽在照片上 */
  const t = h('canvas', { width: 1400, height: Math.round(1400 * lg.height / lg.width) }), q = t.getContext('2d'); q.drawImage(lg, 0, 0, t.width, t.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = PASS.p ? '#ff1a1a' : PASS.c === 1 ? '#ff1a1a' : '#e5e3db'; q.fillRect(0, 0, t.width, t.height);
  x.translate(500, 740); x.rotate(-.1); x.drawImage(t, -390, -390 * t.height / t.width, 780, 780 * t.height / t.width); x.restore();
  x.fillStyle = ink; x.textBaseline = 'alphabetic'; x.letterSpacing = '-3px'; x.font = F_(90); ['THURSDAY', 'NIGHT RUN.'].forEach((s, i) => x.fillText(s, 60, 1016 + i * 84)); x.letterSpacing = '0px';
  const kv = (k, v, a, b) => { x.font = FT(27, 500); x.fillText(k, a, b); const w = x.measureText(k).width; x.font = FT(50); x.fillText(v, a + w + 18, b); };
  kv('地點', ev.place, 60, 1200); kv('時間', `${d.s}（${d.w.replace('週', '')}）${ev.time}`, 200, 1282); x.font = FT(27, 500); x.fillText('距離', 660, 1164); x.font = F_(120); x.letterSpacing = '-5px'; x.fillText(ev.distance, 728, 1202); x.letterSpacing = '0px';
  const qs = 236; x.fillStyle = '#fff'; x.fillRect(60, 1344, qs, qs); x.imageSmoothingEnabled = false; x.drawImage(qr, 78, 1362, qs - 36, qs - 36); x.imageSmoothingEnabled = true; x.fillStyle = x.strokeStyle = ink;
  x.font = FT(27, 500); x.fillText('難度', 346, 1384); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(440 + i * 46, 1375, 16, 0, 7); x.lineWidth = 4; i < lv ? x.fill() : x.stroke(); } x.font = FT(50); x.fillText(word, 580, 1393);
  x.font = FT(34, 500); x.fillText('下班後的夜跑，第一次來也可以。', 346, 1462); x.font = FT(34, 900); x.fillText('掃我，一起跑', 346, 1572); x.textAlign = 'right'; x.font = F_(60); x.fillText('012', 940, 1576); x.textAlign = 'left'; return c;
}
const E7q = () => { const e = E7(); return { ...e, distance: e.distance || '7K' }; };
/* 貼紙款：整張照片，字一張一張貼上去 */
async function drawStick(ev) {
  const src = PASS.p === 2 ? PASS.own : 'img/' + (PASS.p === 1 ? 'go-night.jpg' : 'da-6.jpg'), [im, qr, lg] = await Promise.all([img_(src), img_('img/qr-try.png'), img_('img/zero-logo.png'), document.fonts.load(F_(60), '1/7 THU 20:00 7K 012 from zero'), document.fonts.load(FT(60), '週四見圓山捷運站一般第一次來也可以掃我起跑')]);
  const A = [['#ff1a1a', '#141414'], ['#f1efe8', '#141414'], ['#d4ff3a', '#141414']][PASS.c], B = A[0] === '#f1efe8' ? ['#ff1a1a', '#141414'] : ['#f1efe8', '#141414'], c = h('canvas', { width: 1000, height: 1640 }), x = c.getContext('2d'), d = md(ev.date), z = PASS.p === 0 ? 1.27 : 1, k = Math.max(1000 / im.width, 1640 / im.height) * z, w = im.width * k, hh = im.height * k; x.drawImage(im, (1000 - w) * (PASS.p === 0 ? 1 : .5), (1640 - hh) * (PASS.p === 0 ? .12 : .4), w, hh); x.lineJoin = x.lineCap = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const put = (t, X, Y, s, r, C, fat = .62) => { x.save(); x.translate(X, Y); x.rotate(r); x.font = F_(s); x.strokeStyle = C[0]; x.lineWidth = s * fat; x.strokeText(t, 0, 0); x.fillStyle = C[1]; x.fillText(t, 0, 0); x.restore(); };
  const bend = (t, X, Y, rad, a0, s, C, up = 1) => { x.font = F_(s); const W = [...t].map(q => x.measureText(q).width * 1.02), all = W.reduce((a, b) => a + b, 0), go = f => { let a = a0 - all / rad / 2; [...t].forEach((q, i) => { a += W[i] / rad / 2; x.save(); x.translate(X + Math.sin(a) * rad, Y - Math.cos(a) * rad * up); x.rotate(a * up); f(q); x.restore(); a += W[i] / rad / 2; }); }; x.strokeStyle = C[0]; x.lineWidth = s * .8; go(q => x.strokeText(q, 0, 0)); x.fillStyle = C[1]; go(q => x.fillText(q, 0, 0)); };
  const t = h('canvas', { width: 900, height: Math.round(900 * lg.height / lg.width) + 120 }), q = t.getContext('2d'), lh = t.height - 120; for (let i = 0; i < 24; i++) q.drawImage(lg, 50 + Math.cos(i / 24 * 6.283) * 26, 60 + Math.sin(i / 24 * 6.283) * 26, 800, lh * .89); q.globalCompositeOperation = 'source-in'; q.fillStyle = B[0]; q.fillRect(0, 0, 900, t.height); const t2 = h('canvas', { width: 900, height: t.height }), q2 = t2.getContext('2d'); q2.drawImage(lg, 50, 60, 800, lh * .89); q2.globalCompositeOperation = 'source-in'; q2.fillStyle = B[1]; q2.fillRect(0, 0, 900, t.height); q.globalCompositeOperation = 'source-over'; q.drawImage(t2, 0, 0);
  bend(`${d.s} ${DAY_(ev)} ${ev.time} ZERO RUNNING CREW`, 500, 1010, 850, -.03, 46, A); x.save(); x.translate(680, 420); x.rotate(.12); x.drawImage(t, -250, -250 * t.height / 900, 500, 500 * t.height / 900); x.restore();
  put(ev.place, 236, 800, 50, -.22, B); bend('第一次來也可以', 760, 1050, 300, .0, 44, B);
  put('週四見', 480, 1060, 250, -.09, A, .4); put(ev.distance, 842, 1260, 130, .12, B, .5); put(HARD(+ev.km || 7)[1], 640, 1302, 54, -.05, A); put('012', 860, 1420, 60, -.08, A);
  x.save(); x.translate(225, 1420); x.rotate(-.06); x.fillStyle = A[0]; x.beginPath(); x.roundRect(-155, -155, 310, 360, 46); x.fill(); x.fillStyle = '#fff'; x.fillRect(-118, -118, 236, 236); x.imageSmoothingEnabled = false; x.drawImage(qr, -102, -102, 204, 204); x.fillStyle = A[1]; x.font = FT(38); x.fillText('掃我，一起跑', 0, 162); x.restore(); put('7 KM, NO TIME', 680, 1545, 42, .03, B); return c;
}
const DAY_ = ev => ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new RD(ev.date + 'T12:00:00').getDay()], drawNow = ev => PASS.s ? drawStick(ev) : drawPass(ev);
async function pass() { const c = await drawNow(E7q()); return h('img', { src: c.toDataURL('image/jpeg', .9), alt: '1/7 圓山的卡，7K，難度一般，有 QR code' }); }
async function shareImg(c, name) { const b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], name, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) {} return; } const a = h('a', { href: URL.createObjectURL(b), download: name }); a.click(); flash('圖存好了'); }
async function storyPic() { const k = await drawNow(E7q()), c = h('canvas', { width: 1080, height: 1920 }), x = c.getContext('2d'); x.fillStyle = PASS.c === 0 ? '#bdbab6' : '#dddbd6'; x.fillRect(0, 0, 1080, 1920); const w = 840, hh = w * 1.64, l = (1080 - w) / 2, t = (1920 - hh) / 2; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 60; x.shadowOffsetY = 30; x.beginPath(); x.roundRect(l, t, w, hh, 74); x.fill(); x.shadowColor = 'transparent'; x.clip(); x.drawImage(k, l, t, w, hh); return c; }

/* 拿到牌之後的海報：黑白顆粒，字繞著牌跑 */
async function tagPoster(t) {
  await loadThree(); await Promise.all([tagFonts(t.name + (t.line || '')), document.fonts.load('60px ZeroWide', 'ZERO'), document.fonts.load(F_(60), '0123456789.')]); gl3 ??= scene3(); const G = gl3, n = LIVE.tog.tags.indexOf(t) + 1, k = G.R.getPixelRatio(), A0 = G.C.aspect; G.R.setPixelRatio(1); G.R.setSize(1080, 1620, false); G.C.aspect = 1080 / 1620; G.C.position.set(0, .65, 17.8); G.C.updateProjectionMatrix(); G.body.material.color.set('#c9cccc'); engrave(G.A, 'silver', drawBack(t, '012'), 1); G.spin.rotation.y = -.5; G.swing.rotation.z = .1; G.R.render(G.S, G.C);
  const o = h('canvas', { width: 1080, height: 1620 }), z = o.getContext('2d'); z.drawImage(G.R.domElement, 0, 0); G.C.position.set(0, 0, 16); G.C.aspect = A0; G.C.updateProjectionMatrix(); G.R.setPixelRatio(k);
  const D_ = z.getImageData(0, 0, 1080, 1620), p = D_.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { let v = (.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]) / 255; v = Math.pow(v, 1.9) * 1.04; v = v * 255 + (Math.random() - .5) * 74; p[i] = p[i + 1] = p[i + 2] = v; } z.putImageData(D_, 0, 0);
  const c = h('canvas', { width: 1080, height: 1920 }), x = c.getContext('2d'), d = md(t.date), K = '#141414'; x.fillStyle = '#e9e9e7'; x.fillRect(0, 0, 1080, 1920); x.fillStyle = K;
  const W = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n), s = `from zero to ${W}   `, N = Math.round(44 / s.length) * s.length, RX = 470, RY = 165, lap = []; { let L = 0; for (let i = 0; i < 2000; i++) { const a = i / 2000 * 6.2832; lap.push(L); L += Math.hypot(RX * Math.sin(a), RY * Math.cos(a)) * 6.2832 / 2000; } lap.L = L; }
  x.font = F_(60); const one = `from zero to ${W}`, gapw = 70, ww = [...one].map(q => x.measureText(q).width), sum = ww.reduce((a, b) => a + b, 0) + gapw, reps = Math.max(2, Math.round(lap.L / sum)), fit = lap.L / (sum * reps), ring = front => { let at = -sum * fit * .0; const base = lap.L * .25 - sum * fit / 2; for (let r = 0; r < reps; r++) { [...one].forEach((q, i) => { const mid = (((base + at + ww[i] * fit / 2) % lap.L) + lap.L) % lap.L, a = lap.findIndex(v => v >= mid) / 2000 * 6.2832; at += ww[i] * fit; if ((Math.sin(a) > 0) !== front) return; x.save(); x.translate(540 - Math.cos(a) * RX, 1010 + Math.sin(a) * RY); x.rotate(Math.atan2(RY * Math.cos(a), RX * Math.sin(a))); x.font = F_(60 * Math.min(1.1, fit)); x.textAlign = 'center'; if (front) x.strokeText(q, 0, 0); x.fillText(q, 0, 0); x.restore(); }); at += gapw * fit; } };
  x.save(); x.translate(540, 1010); x.rotate(-.12); x.translate(-540, -1010); ring(false); x.restore(); x.drawImage(o, 0, 0); x.save(); x.translate(540, 1010); x.rotate(-.12); x.translate(-540, -1010); x.lineWidth = 12; x.strokeStyle = '#e9e9e7'; ring(true); x.restore();
  x.textAlign = 'left'; x.font = '84px ZeroWide'; x.fillText('ZERO', 60, 152); x.textAlign = 'right'; x.font = FT(34, 700); x.fillText(t.name, 1020, 116); x.fillText('台北', 1020, 160); x.textAlign = 'left'; x.font = F_(58, 500); x.fillText(t.date.replaceAll('-', '.'), 60, 1766); x.fillText(`${t.km}K`, 60, 1832); x.textAlign = 'right'; x.font = '110px ZeroWide'; x.fillText('012', 1020, 1832); return c;
}
DOORS.poster = async () => { esc(); const t = tagsNow()[tagAt ?? tagsNow().length - 1], box = h('div', { className: 'zpo' }, h('p', { textContent: '等一下' })); lay('zpos', box, h('div', { className: 'ztx' }, btn('發限動', async () => shareImg(await P, 'zero-tag.png'), 'zgo'))); const P = tagPoster(t); const c = await P; box.replaceChildren(h('img', { src: c.toDataURL('image/jpeg', .9), alt: `第 ${LIVE.tog.tags.indexOf(t) + 1} 場的海報` })); };

/* 報名：按一下就好 */
async function join(quiet) {
  if (ME_.joined) return open_('ticket'); ME_.joined = true; save(); home(); mine_('我要參加'); buzz(30); const im = await pass();
  bot(['你已報名參加 1/7 圓山。', h('div', { className: 'zfx' }, h('button', { className: 'cd', 'aria-label': '打開這張卡', onclick: () => open_('ticket') }, im), h('div', { className: 's' }, h('b', { textContent: '報名成功' }), '這張卡給你，可以發限動。'), h('div', { className: 'f' }, btn('打開', () => open_('ticket')), btn('傳給朋友', () => open_('pal'), 'k')))]);
}
function quit() { ME_.joined = ME_.sure = false; save(); home(); mine_('這次不去了'); bot(['好，幫你取消了。下次再一起跑。']); }
DOORS.ticket = () => { esc(); const box = h('div', {}), draw = async () => box.replaceChildren(await pass()), sw = h('div', { className: 'zsw', role: 'group', 'aria-label': '換顏色和照片' }), dots = () => sw.replaceChildren(...(PASS.s ? [['#ff1a1a', , , '紅'], ['#f1efe8', , , '白'], ['#d4ff3a', , , '螢光']] : PAL_).map((p, i) => h('button', { 'aria-label': p[3], 'aria-pressed': PASS.c === i, onclick: () => { PASS.c = i; dots(); draw(); } }, h('i', { style: `--d:${p[0]}` }))), h('hr'), ...PIC_.map((p, i) => h('button', { 'aria-label': p[1], 'aria-pressed': PASS.p === i, onclick: () => { PASS.p = i; dots(); draw(); } }, h('i', { style: `background-image:url(img/${p[0]});background-color:#ccc` }))), h('button', { className: 'own', 'aria-pressed': PASS.p === 2, textContent: '放自己的照片', onclick: () => f.click() })); const f = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { if (!f.files[0]) return; PASS.own = URL.createObjectURL(f.files[0]); PASS.p = 2; dots(); draw(); } }); dots(); draw();
  const day = NOW === '2027-01-07' && !ME_.here; box.style.cssText = 'display:grid;place-items:center;width:100%';
  const kind = h('div', { className: 'zkd', role: 'group', 'aria-label': '款式' }), kd = () => kind.replaceChildren(...['卡片', '貼紙'].map((n, i) => h('button', { 'aria-pressed': PASS.s === i, textContent: n, onclick: () => { PASS.s = i; kd(); dots(); draw(); } }))); kd();
  lay('zpass', h('div', { className: 'zcd' }, kind, box, sw), h('div', { className: 'ztx' }, day ? btn('我到了', () => open_('scan'), 'zgo') : btn('發限動', async () => shareImg(await storyPic(), 'zero-0107.png'), 'zgo'), h('div', { className: 'zrw' }, btn('傳給朋友', () => open_('pal')), btn('集合資訊', () => open_('event'))), h('p', { textContent: '到現場掃工作人員身上的貼紙就報到了，這張不用給人看。' }), ME_.here ? null : btn('這次不去了', quit, 'zlk'))); };
const evt0 = DOORS.event; DOORS.event = () => { evt0(); const b = $('ov').querySelector('.vb .xb'); if (!b) return; if (ME_.joined) { b.textContent = '看我的卡'; b.onclick = () => open_('ticket'); } else { b.textContent = '我要參加'; b.onclick = () => { home(); join(); }; } [...$('ov').querySelectorAll('button')].filter(x => x.textContent === '傳給朋友').forEach(x => x.onclick = () => open_('pal')); };

/* 報到：掃貼紙 */
DOORS.scan = () => { esc(); lay('zscan', h('div', { className: 'zvf' }, h('div', { className: 'zst' }, h('img', { src: 'img/qr-event.svg', alt: '' }), '掃我報到'), h('div', { className: 'zfr' })), h('div', { className: 'ztx' }, h('h3', { textContent: '掃工作人員身上的貼紙' }), h('p', { textContent: '手機靠上去感應也可以。' }), btn('假裝掃到了', arrive, 'zgo'))); };
async function arrive() {
  if (!ME_.here) { ME_.here = true; give(); save(); } buzz([40, 40, 120]); stack = [['ok']]; lay('zok', h('div', { className: 'zokb' }, '報到', h('br'), '成功'), h('p', { textContent: `第 ${LIVE.tog.tags.length} 場` })); await wait(1300); if (stack[0]?.[0] !== 'ok') return;
  stack = [['tag', 'new']]; tagAt = null; openTag(true); write();
}
const give = () => { const e = E7(); if (!LIVE.tog.tags.some(t => t.id === e.id)) LIVE.tog.tags.push({ id: e.id, date: e.date, name: runFrom(e).name, km: 7, line: ME_.line }); LIVE.tog.runs = LIVE.tog.tags.length; };
/* 想寫才寫，不寫也已經報到了 */
function write() { const x = $('ov').querySelector('.xh'); if (!x || ME_.line) return; const i = h('input', { maxLength: 12, placeholder: '最多 12 個字', 'aria-label': '刻在牌上的話' }); x.after(h('div', { className: 'zwr' }, h('b', { textContent: '想刻一句話嗎？' }), h('div', {}, i, btn('刻上去', () => { const v = i.value.trim(); if (!v) return i.focus(); ME_.line = v; LIVE.tog.tags.at(-1).line = v; save(); openTag(true); })))); }
DOORS.ok = () => {}; shareTag = () => open_('poster'); const tag0 = DOORS.tag; DOORS.tag = a => { const k = tagAt; tag0(); if (a === 'new') openTag(false); if (ME_.here && !ME_.line) write(); };

/* 揪朋友 */
const ASK = ['一起去？我報名了', '你上次說要開始跑的', '我一個人去有點怕，陪我'];
DOORS.pal = () => { esc(); const e = E7(), d = md(e.date), say = h('div', { className: 'bub' }), pick = i => { ME_.pal = i; say.textContent = ASK[i]; L.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }, L = h('div', { className: 'zln', role: 'group', 'aria-label': '要說的話' }, ASK.map((t, i) => btn(t, () => pick(i), 'zpick')));
  const slot = h('div', { className: 'zfx' }); pass().then(im => slot.replaceChildren(h('div', { className: 'cd' }, im), h('div', { className: 'f' }, btn('我要參加', () => flash('朋友按這裡：加好友，就報名好了'), 'k'))));
  lay('zpal', h('div', { className: 'tp' }, h('h3', { textContent: '揪誰一起？' })), h('div', { className: 'zpv' }, say, slot), L, h('div', { className: 'ztx' }, btn('傳給朋友', () => LIVE.share(), 'zgo'), h('p', { textContent: '朋友按「我要參加」，或直接掃卡上的 QR，加 ZERO 好友就報名好了。' }))); pick(ME_.pal); };
DOORS.invite = DOORS.pal;

/* 「我的」裡面那張票，跟號碼布用同一張 */
const mine0 = DOORS.mine, swap = () => { const t = $('ztk'); if (!t || t.dataset.z) return; t.dataset.z = 1; if (soonEvent()?.id !== E7().id) return t.remove(); const hd = (e, z) => h('h3', { className: 'yzh' }, h('b', { lang: 'en', textContent: e }), h('span', { textContent: z }));
  if (!ME_.joined) return t.replaceChildren(hd('Next run', '下一場'), btn('1/7 圓山，我要參加', () => { home(); join(); }, 'zgo'));
  const tk = h('button', { className: 'zcd', style: 'width:100%;border:0;background:none;padding:6px 0 20px;min-height:380px', 'aria-label': '打開這張卡', onclick: () => open_('ticket') }); pass().then(i => tk.replaceChildren(i)); t.replaceChildren(hd('Your ticket', '你的卡'), tk); };
new MutationObserver(() => { if ($('ov').classList.contains('mine')) swap(); }).observe($('ov'), { childList: true });
DOORS.mine = a => { mine0(a); swap(); };

/* 選單：a 照片、b 可愛、c 日系（一頁，不分頁） */
let KIND_ = Q0.get('m') || 'a';
const Z1 = [[0, 250, 2500, 780, 'hero'], [0, 1036, 832, 650, '揪朋友', 'pal'], [834, 1036, 832, 650, 'TAG', 'tag'], [1668, 1036, 832, 650, '馬拉松', 'races']], Z2 = [[0, 250, 1315, 1436, '我的', 'mine'], [1317, 250, 1183, 474, '認識 ZERO', 'about'], [1317, 726, 1183, 482, '跑步知識', 'know'], [1317, 1210, 1183, 476, '想合作', 'brand']];
const B1 = [[0, 240, 2500, 705, 'hero'], [0, 950, 925, 736, '揪朋友', 'pal'], [930, 950, 715, 736, 'TAG', 'tag'], [1650, 950, 850, 736, '馬拉松', 'races']], B2 = [[0, 240, 1525, 1446, '我的', 'mine'], [1530, 240, 970, 715, '想合作', 'brand'], [1530, 960, 970, 726, '認識 ZERO', 'about']];
const C1 = [[0, 0, 1180, 860, 'hero'], [1180, 0, 620, 940, 'TAG', 'tag'], [1800, 0, 700, 940, '我的', 'mine'], [0, 860, 1180, 826, '揪朋友', 'pal'], [1180, 940, 680, 746, '馬拉松', 'races'], [1860, 940, 640, 250, '認識 ZERO', 'about'], [1860, 1190, 640, 230, '跑步知識', 'know'], [1860, 1420, 640, 266, '想合作', 'brand']];
const D1 = [[0, 0, 1500, 820, 'hero'], [1500, 0, 1000, 560, '認識 ZERO', 'about'], [1500, 560, 1000, 480, '我的', 'mine'], [0, 820, 860, 500, '揪朋友', 'pal'], [860, 820, 640, 500, 'TAG', 'tag'], [1500, 1040, 1000, 340, '馬拉松', 'races'], [0, 1320, 1250, 366, '跑步知識', 'know'], [1250, 1380, 1250, 306, '想合作', 'brand']], E1 = [[0, 0, 1250, 860, 'hero'], [1250, 0, 640, 860, 'TAG', 'tag'], [1890, 0, 610, 860, '我的', 'mine'], [0, 860, 980, 826, '揪朋友', 'pal'], [980, 860, 910, 826, '馬拉松', 'races'], [1890, 860, 610, 276, '認識 ZERO', 'about'], [1890, 1136, 610, 275, '跑步知識', 'know'], [1890, 1411, 610, 275, '想合作', 'brand']];
function paint() {
  const k = NOW < '2027-01-06' ? 'soon' : NOW === '2027-01-06' ? 'eve' : NOW === '2027-01-07' ? 'day' : 'after'; LIVE.today = k === 'day' ? E7() : null;
  const [img, say, go] = ME_.here ? ['after', '看我的 TAG', () => open_('tag')] : k === 'day' ? ['day', '我到了', () => open_('scan')] : ME_.joined ? [k === 'eve' ? 'eve' : 'mine', '我的卡', () => open_('ticket')] : [k === 'eve' ? 'eve0' : 'soon', '我要參加', () => join()];
  const at = (x, y, w, hh, t, f) => h('button', { 'aria-label': t, onclick: f, style: `left:${x / 25}%;top:${y / 16.86}%;width:${w / 25}%;height:${hh / 16.86}%` }), one = { c: C1, d: D1, e: E1 }[KIND_], p = one ? 1 : ME_.page, zone = one ? one : KIND_ === 'b' ? p === 1 ? B1 : B2 : p === 1 ? Z1 : Z2;
  $('menu').replaceChildren(h('img', { src: `menu/v1/${KIND_}-${p === 1 ? img : 'zero'}.jpg?v=2`, alt: '' }), ...(one ? [] : [at(0, 0, 1250, 245, '活動', () => { ME_.page = 1; paint(); }), at(1250, 0, 1250, 245, 'ZERO', () => { ME_.page = 2; paint(); })]), ...zone.map(([x, y, w, hh, t, d]) => at(x, y, w, hh, d ? t : say, d ? () => open_(d) : go)));
  document.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === NOW)); document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === KIND_));
}
document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { KIND_ = b.dataset.k; ME_.page = 1; home(); });
/* 換日子，LINE 自己傳的話 */
function daily() {
  run_++; $('ln').replaceChildren(); ME_.page = 1;
  if (NOW === '2027-01-04') bot(Q0.get('from') && !ME_.joined ? ['你朋友揪你一起跑。\n1/7 週四 20:00，圓山捷運站，7K。\n按下面的「我要參加」就好，不用填資料。'] : ['嗨，這裡是 ZERO。\n下一場 1/7 週四，圓山捷運站，20:00，7K。\n想來就按下面的「我要參加」。']);
  if (NOW === '2027-01-06') bot(ME_.joined ? [fx('go-night', '明天見', '20:00 圓山捷運站', '帶跑鞋、水、手機。\n現場掃工作人員的貼紙就報到了。', btn('這次不去了', quit), btn('會到', e => { ME_.sure = true; save(); e.target.disabled = true; e.target.textContent = '好，明天見'; buzz(30); }, 'k'))] : ['明天 20:00 圓山，還可以報名。']);
  if (NOW === '2027-01-07') bot(['今天 20:00，圓山捷運站。\n到了按下面的「我到了」。']);
  if (NOW === '2027-01-08') { if (!ME_.here) { ME_.here = ME_.joined = true; give(); save(); } bot([`昨天那場刻好了，這是你的第 ${LIVE.tog.tags.length} 場。`, fx('n-all', '照片好了', '昨天的照片', '去找自己。', btn('看照片', () => flash('正式版會打開那一場的相簿'), 'k')), '下一場 1/14 週四，中正紀念堂，20:00。']); }
}
const save = () => { try { sessionStorage.setItem(KEYS, JSON.stringify([NOW, ME_])); } catch (e) {} };
document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { NOW = b.dataset.d; if (NOW < '2027-01-07') { ME_.here = false; ME_.line = ''; LIVE.tog.tags = OLD.slice(); LIVE.tog.runs = 2; } save(); home(); daily(); paint(); });
$('re').onclick = () => { Object.assign(ME_, { joined: false, sure: false, here: false, page: 1, line: '', pal: 0 }); NOW = '2027-01-04'; LIVE.tog.tags = OLD.slice(); LIVE.tog.runs = 2; LIVE.tog.got = {}; save(); home(); daily(); };
fetch('menu/content.json').then(r => r.json()).then(d => { eventsNow = d.events; KNOW = d.know || []; STORY_ = d.who; PICS = d.pics || {}; try { const [n, m] = JSON.parse(sessionStorage.getItem(KEYS)); NOW = n; Object.assign(ME_, m); if (ME_.here) give(); } catch (e) {} paint(); daily(); paint();  });
