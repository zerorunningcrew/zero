/* ---- 我的 ---- 一張卡、一張票、跑過的每一片。卡和票有兩種樣子，自己選。先給預覽頁用 */
{
const ME = { on: {}, kind: 'pop', name: '' };
const KIND = [['pop', '彩色', '#ffc83d'], ['red', '夜跑', '#c4281b']];
const NS = 'http://www.w3.org/2000/svg', sv = (t, p, ...c) => { const e = document.createElementNS(NS, t); for (const k in p) e.setAttribute(k, p[k]); e.append(...c); return e; };
/* 彩色那款：跑一場多一個圖案。畫在 -50 到 50 的格子裡 */
const wavy = (n, a) => 'M' + Array.from({ length: 73 }, (_, i) => { const t = i / 72 * Math.PI * 2, r = 50 * (1 - a + a * Math.cos(t * n)); return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join('L') + 'Z';
const BITS = ['M-36 0a36 50 0 1 0 72 0a36 50 0 1 0-72 0M-15 0a15 26 0 1 0 30 0a15 26 0 1 0-30 0', 'M-45 22A45 45 0 0 1 45 22Z', wavy(4, .24), 'M-42-42A84 84 0 0 1 42 42H-42Z', 'M-22-28a22 22 0 0 1 44 0V28a22 22 0 0 1-44 0Z', wavy(6, .3), 'M-42 42V0a42 42 0 0 1 84 0V42H16V0a16 16 0 0 0-32 0V42Z', 'M-34 0a34 48 0 1 0 68 0a34 48 0 1 0-68 0'];
const POPS = ['#ff4a2e', '#3f6fe0', '#fff3da', '#1f6b4a', '#f7a8cc', '#141414'];
const bits = (list, w, hh) => sv('svg', { class: 'art bg', viewBox: `0 0 ${w} ${hh}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, ...list.map(([k, x, y, s, a, c]) => sv('path', { d: BITS[k % BITS.length], fill: c, 'fill-rule': 'evenodd', transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` })));
/* 1 場粉紅、5 場黃、15 場珠光、50 場黑。圖案有幾個就是跑了幾場 */
const STEP = [[1, '#f6b7d0', '#141414', ['#ff3d2e', '#fff3da', '#3f6fe0', '#1f6b4a']], [5, '#ffc83d', '#141414', ['#ff4a2e', '#fff3da', '#f7a8cc', '#1f6b4a', '#3f6fe0', '#141414']], [15, '#e9e6f2', '#141414', ['#ff5a43', '#4d78e6', '#f5a3c7', '#cfe06a', '#b5a4ee', '#ffffff']], [50, '#111112', '#ffffff', ['#ff4a35', '#cfe06a', '#fff3da', '#5b86f0', '#f7a8cc', '#ffc83d', '#b9a9f2']]];
const stepOf = n => STEP.filter(s => n >= s[0]).pop() || STEP[0];
const SPOT = { 1: [[100, 158, 1.72]], 2: [[78, 112, 1.12], [126, 214, .98]], 3: [[64, 98, 1], [144, 150, .86], [80, 226, .92]], 4: [[62, 92, .98], [148, 118, .82], [66, 190, .84], [142, 226, .94]], 5: [[60, 88, .96], [152, 114, .82], [86, 172, .8], [148, 224, .96], [50, 246, .74]] }, KINDS = [5, 0, 8, 7, 2, 1, 4, 3];
BITS[8] = 'M-45-5C-45-55 10-50 17-17C25 5 50-5 47 22C42 55-45 47-45-5Z';
function popCard(n) { const P = stepOf(n)[3], m = Math.min(n, 60), c = m < 13 ? 3 : m < 19 ? 3 : m < 33 ? 4 : 6, r = Math.ceil(m / c), cw = 180 / c, ch = 226 / r, s = Math.min(cw, ch) / 100 * .94;
  const L = SPOT[n] || Array.from({ length: m }, (_, i) => [10 + cw * (i % c + .5), 48 + ch * ((i / c | 0) + .5) + (i % c % 2 ? 3 : -2), s]);
  return bits(L.map(([x, y, z], i) => { const f = n > 5 ? i * 3 + (i / 8 | 0) : i; return [KINDS[f % 8], x, y, z, n === 1 ? 6 : (i * 47) % 50 - 24, P[(i * (n > 5 ? 2 : 1) + (n > 5 ? i / P.length | 0 : 0)) % P.length]]; }), 200, 317); }
function zCard(k, name, no, since, n) {
  const art = k === 'red' ? h('img', { className: 'bg', src: 'img/card-5.jpg', alt: '' }) : popCard(n);
  const el = h('div', { className: 'yzc' + (k === 'pop' ? ' tall' + (n >= 15 && n < 50 ? ' pearl' : '') : ''), role: 'img', 'aria-label': `${name}的卡，編號 ${no}，跑了 ${n} 場` }, art, h('div', { className: 't' }, h('i', { className: 'yzl' }), h('span', { textContent: no })), h('div', { className: 'u' }, h('span', { textContent: name }), h('span', { textContent: `${n} 場` })));
  if (k === 'pop') { const s = stepOf(n); el.style.setProperty('--a', s[1]); el.style.setProperty('--i', s[2]); }
  const move = e => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.setProperty('--y', (x - .5) * 22 + 'deg'); el.style.setProperty('--x', (.5 - y) * 16 + 'deg'); el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); }, off = () => { el.style.setProperty('--x', '0deg'); el.style.setProperty('--y', '0deg'); };
  el.onpointermove = move; el.onpointerdown = move; el.onpointerleave = off; el.onpointerup = off; el.onpointercancel = off; return el;
}
function zTicket(ev, k, name, my) {
  const r = runFrom(ev), K = skinOf(r), d = md(ev.date), l = daysTo(ev.date), special = / × |RUN/.test(ev.name), am = +(ev.time || '9').split(':')[0] < 15, w = K.word.toUpperCase().split(' ');
  const word1 = w.length > 1 ? w : ({ YUANSHAN: ['YUAN', 'SHAN'], TIANMU: ['TIAN', 'MU'], JIANNAN: ['JIAN', 'NAN'], DADAOCHENG: ['DADAO', 'CHENG'], 'MR.BROWN': ['MR.', 'BROWN'] }[w[0]] || w);
  const art = k === 'red' ? h('img', { className: 'art', src: 'img/card-4.jpg', alt: '' }) : bits(special ? [[5, 52, 186, .62, 0, '#ffb0cf'], [1, 132, 186, .7, -18, '#ffc83d'], [2, 212, 186, .68, 12, '#3f6fe0'], [7, 288, 188, .62, 14, '#fff3da']] : [[0, 214, 172, 1.02, 28, K.ink === '#0c0c0c' || K.ink === '#141414' ? '#ff4a2e' : K.ink]], 330, 324);
  const foot = my.going ? h('div', { className: 'b q' }, h('div', {}, h('p', { textContent: '跑者' }), h('strong', { textContent: name }), h('p', { textContent: '給朋友掃，\n一起來跑' })), h('img', { src: 'img/qr-event.svg', alt: '這場活動的 QR code' }))
    : h('div', { className: 'b q' }, h('button', { className: 'yzb', textContent: '我也要去，拿票', onclick: () => { my.going = true; my.fresh = true; buzz([40, 40, 90]); openMine(true); } }));
  const el = h('div', { className: 'yzt' + (my.fresh ? ' new' : '') }, h('div', { className: 'r' }, h('div', { className: 'a' }, h('i', { className: 'yzl' })), h('div', { className: 'b' }, h('b', { textContent: l === 0 ? '就是今天' : l === 1 ? '明天見' : special ? '這場限定' : `週${d.w}${am ? '晨跑' : '夜跑'}` }), h('small', { textContent: 'ZERO\nRUNNING CREW' }))),
    h('div', { className: 'a m' }, art, h('div', { className: 'w' + (Math.max(...word1.map(x => x.length)) > 5 ? ' l' : '') }, word1.map(x => h('div', { textContent: x }))), h('div', { className: 'kv' }, h('div', {}, ev.place, h('b', { textContent: d.s })), h('div', {}, `週${d.w} ${ev.time || ''}`, h('b', { textContent: ev.distance || '' })))), foot);
  if (k === 'pop') { el.style.setProperty('--a', K.bg); el.style.setProperty('--i', K.ink); el.style.setProperty('--b', '#fff6e4'); el.style.setProperty('--j', '#141414'); } my.fresh = false; return el;
}
function openMine(keepY) {
  esc(); const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), n = T.length, no = togNow().no, ev = soonEvent(), k = ME.kind, name = ME.name || '你的名字', again = () => openMine(true);
  const since = '', slot = h('div'), draw = () => slot.replaceChildren(zCard(k, ME.name || '你的名字', no, since, ME.peek || n)); draw();
  const pick = h('div', { className: 'yzs', role: 'group', 'aria-label': '卡和票的樣子' }, KIND.map(([id, t, c]) => h('button', { 'aria-pressed': k === id, onclick: () => { ME.kind = id; ME.peek = 0; buzz(20); again(); } }, h('i', { style: `background:${c}` }), t)));
  const inp = h('input', { type: 'text', maxLength: 12, value: ME.name, placeholder: '打在這裡', 'aria-label': '卡上的名字' }); inp.oninput = e => { if (e.isComposing) return; upd(); }; inp.addEventListener('compositionend', () => upd()); const upd = () => { ME.name = inp.value.trim(); draw(); document.fonts.load('900 100px "Noto Sans TC"', ME.name || '你的名字').then(() => inp.isConnected && draw()).catch(() => {}); const s = $('ov').querySelector('.yzt strong'); if (s) s.textContent = ME.name || '你的名字'; };
  const at = stepOf(n)[0], later = k === 'pop' ? h('div', { className: 'yzk', role: 'group', 'aria-label': '先看之後的卡' }, STEP.map(s => h('button', { 'aria-pressed': (ME.peek || at) === s[0], textContent: s[0] === at ? '現在' : `${s[0]} 場`, onclick: () => { ME.peek = s[0] === at ? 0 : s[0]; again(); } }))) : null;
  const own = h('div', { className: 'yzp ' + k }, slot, later, pick, h('label', { className: 'yzn' }, h('span', { textContent: '卡上的名字' }), inp));
  let next = null; if (ev) { const my = ME.on[ev.id] ??= { going: false, ring: false }, l = daysTo(ev.date);
    next = h('div', { className: 'yzp p ' + k, id: 'ztk' }, h('h3', { className: 'yzh', textContent: my.going ? '你的票' : '下一場' }), zTicket(ev, k, name, my),
      h('div', { className: 'yzg' }, my.going ? [l === 0 ? h('button', { textContent: '我到了', 'aria-pressed': true, onclick: () => open_('checkin') }) : h('button', { textContent: my.ring ? '前一天叫你' : '前一天叫我', 'aria-pressed': my.ring, onclick: () => { my.ring = !my.ring; buzz(20); again(); } }), h('button', { textContent: '傳給朋友', onclick: () => open_('invite') }), h('button', { textContent: '集合資訊', onclick: () => open_('event') }), h('button', { className: 'x', textContent: '這次不去了', onclick: () => { my.going = false; again(); } })] : h('button', { textContent: '先看這場在哪', onclick: () => open_('event') }))); }
  const strip = n ? [h('div', { className: 'yzp p' }, h('h3', { className: 'yzh', textContent: `跑過的 ${n} 場` })), h('div', { className: 'kl', role: 'group', 'aria-label': '你的每一片' }, T.map((t, i) => h('button', { 'aria-label': `${md(t.date).s} ${t.name}`, onclick: () => { stack.push(['tag']); tagAt = i; openTag(); } }, tagCanvas('back', t, no, 168))).reverse())] : null;
  lay('secret tagv mine', own, next, strip); $('ov').scrollTop = y;
}
DOORS.mine = a => { ME.peek = 0; openMine(); if (a === 'ticket') { const t = $('ztk'); if (t) $('ov').scrollTop = t.offsetTop - 10; } };
}
