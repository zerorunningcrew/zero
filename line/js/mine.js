/* ---- 我的 ---- 一張卡、一張票、跑過的每一片。卡和票有兩種樣子，自己選。先給預覽頁用 */
{
const ME = { on: {}, kind: 'pop', name: '', bg: null, fam: 'mix', glow: 0, img: 5 };
const KIND = [['pop', '繽紛', '#ffc83d'], ['red', '個性', '#c4281b']];
const NS = 'http://www.w3.org/2000/svg', sv = (t, p, ...c) => { const e = document.createElementNS(NS, t); for (const k in p) e.setAttribute(k, p[k]); e.append(...c); return e; };
/* 彩色那款：跑一場多一個圖案。畫在 -50 到 50 的格子裡 */
const wavy = (n, a) => 'M' + Array.from({ length: 241 }, (_, i) => { const t = i / 240 * Math.PI * 2, r = 50 * (1 - a + a * Math.cos(t * n)); return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join('L') + 'Z';
const BITS = ['M-36 0a36 50 0 1 0 72 0a36 50 0 1 0-72 0M-15 0a15 26 0 1 0 30 0a15 26 0 1 0-30 0', 'M-45 22A45 45 0 0 1 45 22Z', wavy(4, .24), 'M-42-42A84 84 0 0 1 42 42H-42Z', 'M-22-28a22 22 0 0 1 44 0V28a22 22 0 0 1-44 0Z', wavy(6, .3), 'M-42 42V0a42 42 0 0 1 84 0V42H16V0a16 16 0 0 0-32 0V42Z', 'M-34 0a34 48 0 1 0 68 0a34 48 0 1 0-68 0'];
const POPS = ['#ff4a2e', '#3f6fe0', '#fff3da', '#1f6b4a', '#f7a8cc', '#141414'];
const bits = (list, w, hh) => sv('svg', { class: 'art bg', viewBox: `0 0 ${w} ${hh}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, ...list.map(([k, x, y, s, a, c]) => sv('path', { d: BITS[k % BITS.length], fill: c, 'fill-rule': 'evenodd', transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` })));
/* 圖案有幾個就是跑了幾場。1 場粉紅、5 場黃、15 場珠光 */
const STEP = [[1, 'pink'], [5, 'sun'], [15, 'pearl']], OPEN = { 5: '底色自己選', 15: '圖案自己選' }, OPENR = { 5: '光的顏色自己選', 15: '換一張底圖' };
const GROUND = { pink: ['粉紅', '#f6b7d0', '#141414'], sun: ['黃', '#ffc83d', '#141414'], lilac: ['淺紫', '#b8a8ef', '#141414'], lime: ['草綠', '#cfe06a', '#141414'], cream: ['米白', '#f3eee1', '#141414'], ink: ['黑', '#111112', '#ffffff'], pearl: ['珠光', '#e9e6f2', '#141414'] };
/* 每種底色只配兩三個顏色，整張才統一。第一個是主色，大字也用它 */
const PAL = { pink: ['#e8341f', '#5a1230', '#fff3da'], sun: ['#e8341f', '#2a1710', '#fff3da'], lilac: ['#2d1a63', '#e8341f', '#fff3da'], lime: ['#1d4a2f', '#fffbe6', '#1d4a2f'], cream: ['#e8341f', '#1f3fae', '#141414'], ink: ['#ff4a2e', '#f7a8cc', '#fff3da'], pearl: ['#2d1a63', '#8f7be0', '#e8341f'] };
const FAM = { mix: ['全部', [5, 0, 8, 7, 2, 1, 4, 3]], flower: ['花', [5, 2]], round: ['圓', [0, 7, 8, 4]], cut: ['角', [3, 1, 6]], type: ['ZERO'] }, GLOW = [['紅', '#c4281b', ''], ['藍', '#2a55c9', 'hue-rotate(222deg) saturate(1.05)'], ['綠', '#1c8a55', 'hue-rotate(142deg) saturate(.8)'], ['紫', '#8a35c9', 'hue-rotate(275deg)'], ['金', '#b98a2e', 'hue-rotate(38deg) brightness(1.25) saturate(.75)'], ['白', '#8d9294', 'grayscale(1) brightness(1.7)']];
const stepOf = n => STEP.filter(s => n >= s[0]).pop() || STEP[0], groundOf = (n, own) => own && n >= 5 && ME.bg ? ME.bg : stepOf(n)[1];
const SPOT = { 1: [[100, 158, 1.72]], 2: [[78, 112, 1.12], [126, 214, .98]], 3: [[64, 98, 1], [144, 150, .86], [80, 226, .92]], 4: [[62, 92, .98], [148, 118, .82], [66, 190, .84], [142, 226, .94]], 5: [[60, 88, .96], [152, 114, .82], [86, 172, .8], [148, 224, .96], [50, 246, .74]] };
BITS[8] = 'M-45-5C-45-55 10-50 17-17C25 5 50-5 47 22C42 55-45 47-45-5Z';
/* 兩個顏色的 ZERO：一格一格交換，字和底互換 */
function typeCard(A, B) { const c = h('canvas').getContext('2d'); c.font = '100px ZeroWide,Archivo'; const S = [...'ZERO'], Y = [0, 84, 152, 238, 317], svg_ = sv('svg', { class: 'art bg', viewBox: '0 0 200 317', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  S.forEach((ch, i) => { const b = c.measureText(ch), y0 = Y[i], y1 = Y[i + 1], bw = b.actualBoundingBoxRight + b.actualBoundingBoxLeft, up = b.actualBoundingBoxAscent, bh = up + b.actualBoundingBoxDescent, a = [118, 70, 132, 82][i], z = [70, 132, 82, 120][i], e = i < 3 ? .6 : 0, half = [`0 ${y0} ${a} ${y0} ${z} ${y1 + e} 0 ${y1 + e}`, `${a - .3} ${y0} 200 ${y0} 200 ${y1 + e} ${z - .3} ${y1 + e}`];
    half.forEach((pts, k) => { const on = (i + k) % 2, id = `zt${i}${k}${Math.random().toString(36).slice(2, 7)}`; svg_.append(sv('clipPath', { id }, sv('polygon', { points: pts })), sv('g', { 'clip-path': `url(#${id})` }, sv('rect', { x: 0, y: y0 - .4, width: 200, height: y1 - y0 + 1.4, fill: on ? A : B }), sv('text', { style: 'font:100px ZeroWide,Archivo', fill: on ? B : A, transform: `translate(-4 ${y0}) scale(${208 / bw} ${(y1 - y0) / bh}) translate(${b.actualBoundingBoxLeft} ${up})` }, ch))); }); }); return svg_; }
function popCard(n, g, own) { const pal = PAL[g], fam = own && n >= 15 ? ME.fam : 'mix'; if (fam === 'type') return typeCard(pal[0], GROUND[g][1]); const kinds = FAM[fam][1], m = Math.min(n, 60), c = m < 19 ? 3 : m < 33 ? 4 : 5, r = Math.ceil(m / c), cw = 180 / c, ch = 226 / r, s = Math.min(cw, ch) / 100 * .94;
  const L = SPOT[n] || Array.from({ length: m }, (_, i) => [10 + cw * (i % c + .5), 48 + ch * ((i / c | 0) + .5) + (i % c % 2 ? 3 : -2), s]);
  return bits(L.map(([x, y, z], i) => { const f = n > 5 ? i * 3 + (i / 8 | 0) : i; return [kinds[f % kinds.length], x, y, z, n === 1 ? 6 : (i * 47) % 50 - 24, pal[(i * (n > 5 && pal.length % 2 ? 2 : 1) + (n > 5 ? i / pal.length | 0 : 0)) % pal.length]]; }), 200, 317); }
function zCard(k, name, no, since, n, own) {
  const g = groundOf(n, own), G = GLOW[own ? ME.glow : 0];
  const art = k === 'red' ? h('img', { className: 'bg', src: `img/card-${own ? ME.img : 5}.jpg`, alt: '', style: `filter:${G[2] || 'none'}` }) : popCard(n, g, own);
  const el = h('div', { className: 'yzc' + (k === 'pop' && own && n >= 15 && ME.fam === 'type' ? ' type' : '') + (k === 'pop' ? ' tall' + (g === 'pearl' ? ' pearl' : '') : ''), role: 'img', 'aria-label': `${name}的卡，編號 ${no}，跑了 ${n} 場` }, art, h('div', { className: 't' }, h('i', { className: 'yzl' }), h('span', { textContent: no })), h('div', { className: 'u' }, h('span', { textContent: name }), h('span', { textContent: `${n} 場` })));
  if (k === 'pop') { el.style.setProperty('--a', GROUND[g][1]); el.style.setProperty('--i', GROUND[g][2]); }
  const move = e => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.setProperty('--y', (x - .5) * 22 + 'deg'); el.style.setProperty('--x', (.5 - y) * 16 + 'deg'); el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); }, off = () => { el.style.setProperty('--x', '0deg'); el.style.setProperty('--y', '0deg'); };
  el.onpointermove = move; el.onpointerdown = move; el.onpointerleave = off; el.onpointerup = off; el.onpointercancel = off; return el;
}
function zTicket(ev, k, name, my) {
  const r = runFrom(ev), K = skinOf(r), d = md(ev.date), l = daysTo(ev.date), special = / × |RUN/.test(ev.name), am = +(ev.time || '9').split(':')[0] < 15, w = K.word.toUpperCase().split(' ');
  const word1 = w.length > 1 ? w : ({ YUANSHAN: ['YUAN', 'SHAN'], TIANMU: ['TIAN', 'MU'], JIANNAN: ['JIAN', 'NAN'], DADAOCHENG: ['DADAO', 'CHENG'], 'MR.BROWN': ['MR.', 'BROWN'] }[w[0]] || w);
  const art = k === 'red' ? h('img', { className: 'art', src: 'img/card-4.jpg', alt: '', style: `filter:${GLOW[ME.glow][2] || 'none'}` }) : bits(special ? [[5, 52, 186, .62, 0, '#fff6e4'], [1, 132, 186, .7, -18, K.ink], [2, 212, 186, .68, 12, '#fff6e4'], [7, 288, 188, .62, 14, K.ink]] : [[0, 214, 172, 1.02, 28, K.ink === '#0c0c0c' || K.ink === '#141414' ? '#ff4a2e' : K.ink]], 330, 324);
  const foot = my.going ? h('div', { className: 'b q' }, h('div', {}, h('p', { textContent: '跑者' }), h('strong', { textContent: name }), h('p', { textContent: '給朋友掃，\n一起來跑' })), h('img', { src: 'img/qr-event.svg', alt: '這場活動的 QR code' }))
    : h('div', { className: 'b q' }, h('button', { className: 'yzb', textContent: '我也要去，拿票', onclick: () => { my.going = true; my.fresh = true; buzz([40, 40, 90]); openMine(true); } }));
  const el = h('div', { className: 'yzt' + (my.fresh ? ' new' : '') }, h('div', { className: 'r' }, h('div', { className: 'a' }, h('i', { className: 'yzl' })), h('div', { className: 'b' }, h('b', { textContent: l === 0 ? '就是今天' : l === 1 ? '明天見' : special ? '這場限定' : `週${d.w}${am ? '晨跑' : '夜跑'}` }), h('small', { textContent: 'ZERO\nRUNNING CREW' }))),
    h('div', { className: 'a m' }, art, h('div', { className: 'w' + (Math.max(...word1.map(x => x.length)) > 5 ? ' l' : '') }, word1.map(x => h('div', { textContent: x }))), h('div', { className: 'kv' }, h('div', {}, ev.place, h('b', { textContent: d.s })), h('div', {}, `週${d.w} ${ev.time || ''}`, h('b', { textContent: ev.distance || '' })))), foot);
  if (k === 'red') el.style.setProperty('--a', GLOW[ME.glow][1]);
  if (k === 'pop') { el.style.setProperty('--a', K.bg); el.style.setProperty('--i', K.ink); el.style.setProperty('--b', '#fff6e4'); el.style.setProperty('--j', '#141414'); } my.fresh = false; return el;
}
function openMine(keepY) {
  esc(); const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), n = T.length, no = togNow().no, ev = soonEvent(), k = ME.kind, name = ME.name || '你的名字', again = () => openMine(true);
  const at = stepOf(n)[0], peek = ME.peek && ME.peek > n ? ME.peek : 0, W = k === 'pop' ? OPEN : OPENR, slot = h('div', { className: 'yzo' + (peek ? ' off' : '') });
  const lock = () => sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: 'M7 10V7.5a5 5 0 0 1 10 0V10M5 10h14v10H5z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }));
  const draw = () => slot.replaceChildren(...[zCard(k, ME.name || '你的名字', no, '', peek || n, !peek), peek ? h('div', { className: 'yzx' }, lock(), h('b', { textContent: `再 ${peek - n} 場` }), h('span', { textContent: W[peek] })) : null].filter(Boolean)); draw();
  const pick = h('div', { className: 'yzs', role: 'group', 'aria-label': '卡和票的樣子' }, KIND.map(([id, t, c]) => h('button', { 'aria-pressed': k === id, onclick: () => { ME.kind = id; ME.peek = 0; buzz(20); again(); } }, h('i', { style: `background:${c}` }), t)));
  const inp = h('input', { type: 'text', maxLength: 12, value: ME.name, placeholder: '打在這裡', 'aria-label': '卡上的名字' }); inp.oninput = e => { if (e.isComposing) return; upd(); }; inp.addEventListener('compositionend', () => upd()); const upd = () => { ME.name = inp.value.trim(); draw(); document.fonts.load('900 100px "Noto Sans TC"', ME.name || '你的名字').then(() => inp.isConnected && draw()).catch(() => {}); const s = $('ov').querySelector('.yzt strong'); if (s) s.textContent = ME.name || '你的名字'; };
  const later = h('div', { className: 'yzk', role: 'group', 'aria-label': '之後會打開的卡' }, STEP.map(([m]) => m <= n && m !== at ? null : h('button', { 'aria-pressed': (peek || at) === m, 'aria-label': m === at ? '現在的卡' : `${m} 場，還沒打開`, onclick: () => { ME.peek = m === at ? 0 : m; again(); } }, m === at ? '現在' : [lock(), `${m} 場`])));
  /* 打開了才看得到的選項 */
  const opt = (t, list, now, set) => h('div', { className: 'yzq', role: 'group', 'aria-label': t }, h('span', { textContent: t }), h('div', {}, list.map(([id, label, c]) => h('button', { className: c ? 'dot' : '', 'aria-pressed': now === id, 'aria-label': label, title: label, style: c ? `--d:${c}` : '', textContent: c ? '' : label, onclick: () => { set(id); buzz(20); again(); } }))));
  const PEARL = 'linear-gradient(135deg,#ffd9e8,#cfdcff 45%,#d9f3e4 70%,#ffe9c4)', mine = peek ? null : k === 'pop'
    ? [n >= 5 ? opt('底色', Object.entries(GROUND).filter(([id]) => id !== 'pearl' || n >= 15).map(([id, v]) => [id, v[0], id === 'pearl' ? PEARL : v[1]]), groundOf(n, true), v => ME.bg = v) : null, n >= 15 ? opt('圖案', Object.entries(FAM).map(([id, v]) => [id, v[0]]), ME.fam, v => ME.fam = v) : null]
    : [n >= 5 ? opt('光', GLOW.slice(0, n >= 15 ? 6 : 4).map((v, i) => [i, v[0], v[1]]), ME.glow, v => ME.glow = v) : null, n >= 15 ? opt('底圖', [[5, 'ZERO'], [4, '只有光']], ME.img, v => ME.img = v) : null];
  const own = h('div', { className: 'yzp ' + k }, slot, n < 15 ? later : null, mine, h('div', { className: 'yzy' }, h('b', { textContent: 'Style' }), h('span', { textContent: '風格' })), pick, h('label', { className: 'yzn' }, h('span', { textContent: '卡上的名字' }), inp));
  let next = null; if (ev) { const my = ME.on[ev.id] ??= { going: false, ring: false }, l = daysTo(ev.date);
    next = h('div', { className: 'yzp p ' + k, id: 'ztk' }, h('h3', { className: 'yzh', textContent: my.going ? '你的票' : '下一場' }), zTicket(ev, k, name, my),
      h('div', { className: 'yzg' }, my.going ? [l === 0 ? h('button', { textContent: '我到了', 'aria-pressed': true, onclick: () => open_('checkin') }) : h('button', { textContent: my.ring ? '前一天叫你' : '前一天叫我', 'aria-pressed': my.ring, onclick: () => { my.ring = !my.ring; buzz(20); again(); } }), h('button', { textContent: '傳給朋友', onclick: () => open_('invite') }), h('button', { textContent: '集合資訊', onclick: () => open_('event') }), h('button', { className: 'x', textContent: '這次不去了', onclick: () => { my.going = false; again(); } })] : h('button', { textContent: '先看這場在哪', onclick: () => open_('event') }))); }
  const strip = n ? [h('div', { className: 'yzp p' }, h('h3', { className: 'yzh', textContent: `跑過的 ${n} 場` })), h('div', { className: 'kl', role: 'group', 'aria-label': '你的每一片' }, T.map((t, i) => i < n - 12 ? null : h('button', { 'aria-label': `${md(t.date).s} ${t.name}`, onclick: () => { stack.push(['tag']); tagAt = i; openTag(); } }, tagCanvas('back', t, no, 168))).filter(Boolean).reverse())] : null;
  lay('secret tagv mine', own, next, strip); $('ov').scrollTop = y;
  document.fonts.load('100px ZeroWide', 'ZERO').then(() => { if (!ME.type) { ME.type = 1; if (slot.isConnected) draw(); } }).catch(() => {});
}
DOORS.mine = a => { ME.peek = 0; openMine(); if (a === 'ticket') { const t = $('ztk'); if (t) $('ov').scrollTop = t.offsetTop - 10; } };
}
