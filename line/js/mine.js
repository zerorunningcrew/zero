/* ---- 我的 ---- 一張卡、一張票、跑過的每一片。卡和票有三種樣子，自己選。先給預覽頁用 */
{
const ME = { on: {}, kind: 'red', name: '' };
const KIND = [['red', '紅黑', '#c4170f'], ['neon', '螢光', '#c9ff2f'], ['pop', '彩色', '#ffc83d']];
const NS = 'http://www.w3.org/2000/svg', sv = (t, p, ...c) => { const e = document.createElementNS(NS, t); for (const k in p) e.setAttribute(k, p[k]); e.append(...c); return e; };
/* 彩色那款：跑一場多一個圖案。畫在 -50 到 50 的格子裡 */
const wavy = (n, a) => 'M' + Array.from({ length: 73 }, (_, i) => { const t = i / 72 * Math.PI * 2, r = 50 * (1 - a + a * Math.cos(t * n)); return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join('L') + 'Z';
const BITS = ['M-36 0a36 50 0 1 0 72 0a36 50 0 1 0-72 0M-15 0a15 26 0 1 0 30 0a15 26 0 1 0-30 0', 'M-45 22A45 45 0 0 1 45 22Z', wavy(4, .24), 'M-42-42A84 84 0 0 1 42 42H-42Z', 'M-22-28a22 22 0 0 1 44 0V28a22 22 0 0 1-44 0Z', wavy(6, .3), 'M-42 42V0a42 42 0 0 1 84 0V42H16V0a16 16 0 0 0-32 0V42Z', 'M-34 0a34 48 0 1 0 68 0a34 48 0 1 0-68 0'];
const POPS = ['#ff4a2e', '#3f6fe0', '#fff3da', '#1f6b4a', '#f7a8cc', '#141414'];
const bits = (list, w, hh) => sv('svg', { class: 'art bg', viewBox: `0 0 ${w} ${hh}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, ...list.map(([k, x, y, s, a, c]) => sv('path', { d: BITS[k % BITS.length], fill: c, 'fill-rule': 'evenodd', transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` })));
function popCard(n) { if (n < 2) return bits([[0, 158, 100, 1.25, 14, POPS[0]]], 317, 200); const c = n < 4 ? n : n < 9 ? 4 : n < 16 ? 6 : 9, r = Math.ceil(n / c), cw = 285 / c, ch = 116 / r, s = Math.min(cw, ch) / 100 * .92; return bits(Array.from({ length: n }, (_, i) => [i, 16 + cw * (i % c + .5), 44 + ch * ((i / c | 0) + .5), s, (i * 47) % 60 - 30, POPS[i % 6]]), 317, 200); }
/* 螢光那款：字塞滿，一行一行撐到邊 */
const cj = w => /[^\x00-\x7f]/.test(w);
function fillType(lines, w, hh, m) { const g = 5, tot = lines.reduce((a, l) => a + l[1], 0), unit = (hh - g * (lines.length - 1)) / tot, out = []; let y = 0;
  const c = h('canvas').getContext('2d'); lines.forEach(([t, k]) => { const z = cj(t), f = z ? '900 100px "Noto Sans TC"' : '100px ZeroBold,Archivo'; c.font = f; const b = c.measureText(t), l = -b.actualBoundingBoxLeft, bw = b.actualBoundingBoxRight + b.actualBoundingBoxLeft, up = b.actualBoundingBoxAscent, bh = up + (z ? b.actualBoundingBoxDescent : 0), H = unit * k; out.push(sv('text', { style: `font:${f}`, fill: 'currentColor', transform: `translate(${m} ${y}) scale(${(w - 2 * m) / bw} ${H / bh}) translate(${-l} ${up})` }, t)); y += H + g; });
  return sv('svg', { class: 'art fill', viewBox: `0 0 ${w} ${hh}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, ...out); }
function zCard(k, name, no, since, n) {
  const art = k === 'red' ? h('img', { className: 'bg', src: 'img/card-1.jpg', alt: '' }) : k === 'neon' ? fillType([[name.toUpperCase(), 1]], 281, 104, 0) : popCard(n);
  const el = h('div', { className: 'yzc', role: 'img', 'aria-label': `${name}的卡，編號 ${no}，跑了 ${n} 場` }, art, h('div', { className: 't' }, h('i', { className: 'yzl' }), h('span', { textContent: no })), h('div', { className: 'u' }, h('span', { textContent: k === 'neon' ? 'ZERO RUNNING CREW' : name }), h('span', { textContent: `${n} 場` })));
  const move = e => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.setProperty('--y', (x - .5) * 22 + 'deg'); el.style.setProperty('--x', (.5 - y) * 16 + 'deg'); el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); }, off = () => { el.style.setProperty('--x', '0deg'); el.style.setProperty('--y', '0deg'); };
  el.onpointermove = move; el.onpointerdown = move; el.onpointerleave = off; el.onpointerup = off; el.onpointercancel = off; return el;
}
function zTicket(ev, k, name, my) {
  const r = runFrom(ev), K = skinOf(r), d = md(ev.date), l = daysTo(ev.date), special = / × |RUN/.test(ev.name), am = +(ev.time || '9').split(':')[0] < 15, w = K.word.toUpperCase().split(' ');
  const word1 = w.length > 1 ? w : ({ YUANSHAN: ['YUAN', 'SHAN'], TIANMU: ['TIAN', 'MU'], JIANNAN: ['JIAN', 'NAN'], DADAOCHENG: ['DADAO', 'CHENG'], 'MR.BROWN': ['MR.', 'BROWN'] }[w[0]] || w);
  const art = k === 'red' ? h('img', { className: 'art', src: 'img/card-2.jpg', alt: '' }) : k === 'neon' ? fillType([...word1.map(x => [x, 1.5]), [`${'SUN MON TUE WED THU FRI SAT'.split(' ')[new Date(ev.date + 'T12:00:00').getDay()]} ${ev.time || ''}`, 1], [`${ev.distance || ''} NO TIME`, .8], ['START FROM ZERO.', .62]], 292, 236, 0) : bits(special ? [[5, 52, 186, .62, 0, '#ffb0cf'], [1, 132, 186, .7, -18, '#ffc83d'], [2, 212, 186, .68, 12, '#3f6fe0'], [7, 288, 188, .62, 14, '#fff3da']] : [[0, 214, 172, 1.02, 28, K.ink === '#0c0c0c' || K.ink === '#141414' ? '#ff4a2e' : K.ink]], 330, 324);
  const foot = my.going ? h('div', { className: 'b q' }, h('div', {}, h('p', { textContent: '跑者' }), h('strong', { textContent: name }), h('p', { textContent: '給朋友掃，\n一起來跑' })), h('img', { src: 'img/qr-event.svg', alt: '這場活動的 QR code' }))
    : h('div', { className: 'b q' }, h('button', { className: 'yzb', textContent: '我也要去，拿票', onclick: () => { my.going = true; my.fresh = true; buzz([40, 40, 90]); openMine(true); } }));
  const el = h('div', { className: 'yzt' + (my.fresh ? ' new' : '') }, h('div', { className: 'r' }, h('div', { className: 'a' }, h('i', { className: 'yzl' })), h('div', { className: 'b' }, h('b', { textContent: l === 0 ? '就是今天' : l === 1 ? '明天見' : special ? '這場限定' : `週${d.w}${am ? '晨跑' : '夜跑'}` }), h('small', { textContent: 'ZERO\nRUNNING CREW' }))),
    h('div', { className: 'a m' }, art, k === 'neon' ? null : h('div', { className: 'w' + (Math.max(...word1.map(x => x.length)) > 5 ? ' l' : '') }, word1.map(x => h('div', { textContent: x }))), h('div', { className: 'kv' }, h('div', {}, ev.place, h('b', { textContent: d.s })), h('div', {}, `週${d.w} ${ev.time || ''}`, h('b', { textContent: ev.distance || '' })))), foot);
  if (k === 'pop') { el.style.setProperty('--a', K.bg); el.style.setProperty('--i', K.ink); el.style.setProperty('--b', '#fff6e4'); el.style.setProperty('--j', '#141414'); } my.fresh = false; return el;
}
function openMine(keepY) {
  esc(); const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), n = T.length, no = togNow().no, ev = soonEvent(), k = ME.kind, name = ME.name || '你的名字', again = () => openMine(true);
  const since = '', slot = h('div'), draw = () => slot.replaceChildren(zCard(k, ME.name || '你的名字', no, since, n)); draw();
  const pick = h('div', { className: 'yzs', role: 'group', 'aria-label': '卡和票的樣子' }, KIND.map(([id, t, c]) => h('button', { 'aria-pressed': k === id, onclick: () => { ME.kind = id; buzz(20); again(); } }, h('i', { style: `background:${c}` }), t)));
  const inp = h('input', { type: 'text', maxLength: 12, value: ME.name, placeholder: '打在這裡', 'aria-label': '卡上的名字' }); inp.oninput = e => { if (e.isComposing) return; upd(); }; inp.addEventListener('compositionend', () => upd()); const upd = () => { ME.name = inp.value.trim(); draw(); document.fonts.load('900 100px "Noto Sans TC"', ME.name || '你的名字').then(() => inp.isConnected && draw()).catch(() => {}); const s = $('ov').querySelector('.yzt strong'); if (s) s.textContent = ME.name || '你的名字'; };
  const own = h('div', { className: 'yzp ' + k }, slot, pick, h('label', { className: 'yzn' }, h('span', { textContent: '卡上的名字' }), inp));
  let next = null; if (ev) { const my = ME.on[ev.id] ??= { going: false, ring: false }, l = daysTo(ev.date);
    next = h('div', { className: 'yzp p ' + k, id: 'ztk' }, h('h3', { className: 'yzh', textContent: my.going ? '你的票' : '下一場' }), zTicket(ev, k, name, my),
      h('div', { className: 'yzg' }, my.going ? [l === 0 ? h('button', { textContent: '我到了', 'aria-pressed': true, onclick: () => open_('checkin') }) : h('button', { textContent: my.ring ? '前一天叫你' : '前一天叫我', 'aria-pressed': my.ring, onclick: () => { my.ring = !my.ring; buzz(20); again(); } }), h('button', { textContent: '傳給朋友', onclick: () => open_('invite') }), h('button', { textContent: '集合資訊', onclick: () => open_('event') }), h('button', { className: 'x', textContent: '這次不去了', onclick: () => { my.going = false; again(); } })] : h('button', { textContent: '先看這場在哪', onclick: () => open_('event') }))); }
  const strip = n ? [h('div', { className: 'yzp p' }, h('h3', { className: 'yzh', textContent: `跑過的 ${n} 場` })), h('div', { className: 'kl', role: 'group', 'aria-label': '你的每一片' }, T.map((t, i) => h('button', { 'aria-label': `${md(t.date).s} ${t.name}`, onclick: () => { stack.push(['tag']); tagAt = i; openTag(); } }, tagCanvas('back', t, no, 168))).reverse())] : null;
  lay('secret tagv mine', own, next, strip); $('ov').scrollTop = y;
  if (!ME.type) document.fonts.load('100px ZeroBold', 'AZ09').then(() => { ME.type = 1; if (ME.kind === 'neon' && $('ztk')) openMine(true); }).catch(() => {});
}
DOORS.mine = a => { openMine(); if (a === 'ticket') { const t = $('ztk'); if (t) $('ov').scrollTop = t.offsetTop - 10; } };
}
