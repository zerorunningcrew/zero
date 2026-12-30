/* ---- 一起從零 ---- 一起寫（一本書）、一起做（一人一格）、一起幫、換你辦。人和數字都是示範 */
/* 0 的形狀，10 欄 14 列，一格一個人 */
const ZERO_MAP = ['...xxxx...', '..xxxxxx..', '.xxx..xxx.', '.xx....xx.', 'xx......xx', 'xx......xx', 'xx......xx', 'xx......xx', 'xx......xx', 'xx......xx', '.xx....xx.', '.xxx..xxx.', '..xxxxxx..', '...xxxx...'];
const CELLS = ZERO_MAP.flatMap((r, y) => [...r].flatMap((c, x) => c === 'x' ? [[x, y]] : []));
const MARKS = [['full', '滿的', 'M0 0h10v10H0z'], ['half', '一半', 'M0 0h10L0 10z'], ['dot', '圓的', 'M5 0a5 5 0 1 0 .01 0z'], ['bar', '三條', 'M0 0h10v2.2H0zM0 3.9h10v2.2H0zM0 7.8h10V10H0z'], ['quarter', '四分之一', 'M0 0h10A10 10 0 0 1 0 10z']];
const MADE = [['tee', '衣服'], ['band', '頭帶'], ['wall', '河堤牆']];
const JOBS = [['帶第一次來的人', '陪他跑，跟他講話就好', 2, 0], ['陪最後一個人', '他多慢，你就多慢', 2, 1], ['拍照', '手機就可以', 2, 1], ['選跑完吃什麼', '大家都聽你的', 1, 0], ['放音樂', '集合的時候放', 1, 1], ['藏護盾', '早一點到，藏三個', 2, 0]];
let tog = { km: 0, runs: 0, cell: null, mark: 'half', made: 'tee', job: null, led: false, line: '', also: [], name: null, full: false, got: {} };
const keepTog = o => { Object.assign(tog, o); try { localStorage.setItem('zero-together-v1', JSON.stringify(tog)); } catch (e) {} };
const sv = (tag, p = {}, ...c) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in p) e.setAttribute(k, p[k]); e.append(...c.flat(3).filter(x => x != null)); return e; };
const BOOK_PAGES = 12; let bookAt = null;
/* 示範的書：句子是編的 */
const bookDemo = () => ({ pages: [], who: [], mine: null });
/* 現在的進度：接上 LINE 用真的，不然用示範 */
const togNow = () => LIVE ? { no: '', runs: 0, km: 0, myKm: 0, lastKm: 0, cell: null, flags: [], chain: [], cells: [], book: { pages: [], who: [], mine: null }, ...LIVE.tog } : { no: MY_NO, runs: tog.runs, km: tog.km, myKm: tog.runs * 7, lastKm: 37 * 7, book: bookDemo(), cell: tog.cell, flags: PATH.map(p => p[2]()), chain: [...CHAIN.map(([no, n], i) => [no, n, i ? '他帶你跑第一次' : '他帶小羽']), [MY_NO, '你', tog.led ? '你帶小岑' : '接下來換你帶', 1], ...(tog.led ? [['052', '小岑', '今天第一次來']] : [])] };
/* 前 k 格先給示範的人，散開來填 */
const filled = () => { if (LIVE) return new Map(togNow().cells.map(c => [c[0], c[1]])); const o = CELLS.map((_, i) => i).sort((a, b) => a * 37 % 101 - b * 37 % 101).slice(0, tog.full ? CELLS.length : 41), m = new Map(o.map((i, k) => [i, MARKS[(k * 7 + i) % 5][0]])); if (tog.cell != null) m.set(tog.cell, tog.mark); return m; };
const zeroArt = (F, ink, me) => CELLS.map(([x, y], i) => F.has(i) ? sv('path', { d: MARKS.find(m => m[0] === F.get(i))[2], transform: `translate(${x * 10} ${y * 10})`, fill: i === togNow().cell && me ? me : ink }) : null);
/* 現在只開「辦」。我、寫、做、幫的程式還在，要開就加回這一行 */
const TOG = [['host', '辦', '換你辦']];
/* 一個帶一個：每個第一次來的人，由上一個第一次來的人帶 */
const CHAIN = [], MY_NO = '';
const PATH = [['來過', '跑一場', () => tog.runs > 0, 'in', '跑完一場就點亮。用走的也算。'], ['幫過', '做一件小事', () => tog.job != null, 'help', '挑一件小事，這場就靠你了。'], ['帶過', '帶一個第一次來的人', () => tog.led, 'me', '像小羽帶你那樣，陪他跑完第一次。'], ['辦過', '一起辦一場', () => tog.name != null, 'host', '這場不是我們想的，是你們。']];
const HOST = null;
const HOST_RUNS = 10;
/* 點子配照片：看字裡有沒有這些詞，都沒有就用最後一張 */
const GO = [[/夕陽|日落|黃昏|河/, 'img/go-sun.jpg'], [/夜|晚|燈|月/, 'img/go-night.jpg'], [/早|晨|日出|太陽/, 'img/go-morning.jpg'], [/山|樓梯|步道|坡/, 'img/go-hill.jpg'], [/外星|太空|遊戲|抓|鬼/, 'img/go-game.jpg'], [/稻埕|老街|市場|市區/, 'img/go-town.jpg'], [/睡衣|/, 'img/go-any.jpg']];
const goPic = (t, not) => (GO.find(g => g[0].test(t) && g[1] !== not) || [0, 'img/go-morning.jpg'])[1];
const hostNow = () => LIVE ? { now: null, past: [], pos: 0, ...LIVE.tog.host } : { now: { ...HOST, pick: tog.pick ?? null, votes: HOST.votes.map((v, i) => v + (tog.pick === i ? 1 : 0)) }, past: HOST.past, pos: tog.got.route ? 2 : 0 };
function openTogether(k = 'host', keep, fresh) {
  const y = keep ? $('ov').scrollTop : 0; $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  lay('secret tog', TOG.length < 2 ? null : h('div', { className: 'xn' }, TOG.filter(x => !LIVE || ['me', 'book', 'make'].includes(x[0])).map(([id, t, full]) => h('button', { 'aria-pressed': id === k, 'aria-label': full, textContent: t, onclick: () => openTogether(id) }))), ...TOGETHER[k](fresh).filter(Boolean)); $('ov').scrollTop = y;
}
const TOGETHER = {
  me(fresh) {
    const T = togNow(), S = T.flags; if (!T.no) return [h('div', { className: 'xh' }, h('h3', { textContent: '你還沒有號碼' }), h('p', { textContent: '來跑一場，到現場掃 QR，就會有你的。' })), h('div', { className: 'ti' }, h('b', { textContent: '？' })), h('div', { className: 'xf' }, xgo('看下一場', () => open_('going')))];
    const q = PATH.findIndex((_, i) => !S[i]), next = PATH[q];
    const who = (no, name, cls, sub) => h('li', { className: cls }, h('b', { textContent: no }), h('span', {}, name, h('small', { textContent: sub })));
    return [h('div', { className: 'ti' }, h('span', { textContent: '你是第' }), h('b', { textContent: T.no }), h('span', { textContent: '個，跟大家一起從零開始的人' })),
      h('ol', { className: 'tq' }, PATH.map(([t], i) => h('li', { className: S[i] ? 'on' : i === q ? 'now' : '' }, h('i', { textContent: S[i] ? '✓' : i + 1 }), h('span', { textContent: t })))),
      h('div', { className: 'tn' }, h('h3', { textContent: next ? `下一步：${next[1]}` : '四關都走過了。' }), h('p', { textContent: next ? next[4] : '這個團有一部分是你做出來的。' }), !next || (LIVE && q) ? null : next[3] === 'me' ? xgo('示範：我帶了一個人', () => { keepTog({ led: true }); buzz([30, 50, 80]); tell('你帶了小岑'); openTogether('me', true, true); }, 'k') : xgo('去看看', () => next[3] === 'in' ? (open_('going')) : openTogether(next[3]), 'k')),
      h('div', { className: 'xf' }, xgo('看你的 RECORD TAG', () => open_('tag'), 'w'), h('h4', { style: 'margin-top:22px!important', textContent: '一個帶一個' }), h('ol', { className: 'tr2' }, T.chain.map((c, i, A) => who(c[0], c[1], c[3] ? 'my' : fresh && i === A.length - 1 ? 'new' : '', c[2])), T.chain.at(-1)?.[3] ? who('？', '下一個人', 'no', '還不認識的他') : null),
        h('p', { textContent: '第一次來都會緊張。你剛走過，你最懂。' }), xsay(LIVE ? '幫過、帶過、辦過，Crew 看到會幫你點亮。' : '示範：號碼和名字是編的。上線後，名字要自己同意才會出現。'))];
  },
  book(fresh) {
    const B = togNow().book, P = B.pages; bookAt = Math.max(0, Math.min(P.length - 1, bookAt ?? P.length - 1)); const g = P[bookAt];
    const turn = d => () => { bookAt += d; buzz(15); openTogether('book', true, 'turn'); }, err = h('p', { className: 'ge', role: 'alert' }), mineL = g && g.lines.find(l => l.me);
    const box = h('textarea', { rows: 2, maxLength: 40, placeholder: '今天最想記得的一件事', 'aria-label': '今天最想記得的一件事' });
    const doIt = async (b, f, t) => { b.disabled = true; try { await f(); buzz([30, 40, 70]); openTogether('book', true, t); } catch (e) { b.disabled = false; err.textContent = e.say || '沒送出去，再按一次。'; } };
    const also = l => h('button', { 'aria-pressed': !!l.also, 'aria-label': `我也是：${l.t}，${l.n} 個人`, disabled: !!l.me, onclick: e => doIt(e.currentTarget, () => LIVE ? LIVE.also(l.k) : keepTog({ also: l.also ? tog.also.filter(x => x !== l.k) : [...tog.also, l.k] })) }, l.me ? '有人懂' : '我也是', h('b', { textContent: l.n }));
    return [h('div', { className: 'xh' }, h('h3', { textContent: '大家一起寫的書' }), h('p', { textContent: '一場一頁，一個人一句。' })),
      g ? h('div', { className: 'bk' + (fresh === 'turn' ? ' turn' : '') }, h('div', { className: 'bh' }, h('b', { textContent: md(g.date).s }), h('span', {}, g.name, h('small', { textContent: g.n ? `這天有 ${g.n} 個人` : '這頁還是空的' })), h('i', { textContent: `第 ${bookAt + 1} 頁` })),
        g.lines.length ? h('ul', {}, g.lines.map(l => h('li', { className: l.me ? 'me' : '' }, h('p', { textContent: l.t }), l.wait ? h('em', { textContent: 'Crew 看過就會放上來' }) : also(l)))) : h('p', { className: 'bn', textContent: g.can ? '第一句，你來寫。' : '跑完那天，這裡會有大家寫的。' }),
        g.can && !mineL ? h('div', { className: 'bw' }, box, h('button', { className: 'ng', textContent: '寫進去', onclick: e => { const t = box.value.trim(); if (!t) return void (err.textContent = '寫幾個字就好。'); doIt(e.target, () => LIVE ? LIVE.line(g.id, t) : keepTog({ line: t })); } })) : null, err,
        h('div', { className: 'bt' }, h('button', { textContent: '← 上一頁', disabled: bookAt === 0, onclick: turn(-1) }), h('button', { textContent: '下一頁 →', disabled: bookAt >= P.length - 1, onclick: turn(1) }))) : h('div', { className: 'bk' }, h('p', { className: 'bn', textContent: '第一頁還沒開始。來跑一場，第一句你來寫。' })),
      h('div', { className: 'tn' }, h('h3', { textContent: P.length < BOOK_PAGES ? `再 ${BOOK_PAGES - P.length} 頁，就是一本` : '寫滿一本了。' }), h('p', { textContent: LIVE ? '寫的人一起決定，要印成什麼樣子。' : '寫滿就印成真的。你翻得到自己寫的那一句。' })),
      h('div', { className: 'xf' }, B.who.length ? [h('h4', { textContent: '來過這裡的人' }), warm(B.who, B.mine)] : null,
        LIVE ? null : tog.line ? xgo('示範：把我那句拿掉', () => { keepTog({ line: '' }); openTogether('book', true); }, 't') : null, xsay(LIVE ? '寫的內容 Crew 看過才會出現。想拿掉，跟我們說一聲。' : '示範：句子和數字都是編的。'))];
  },
  host() {
    const H = hostNow(), g = H.now, n = tagsNow().length, mineIn = gotNow().route, who = (no, nm) => `${no} 號${nm ? `，${nm}` : ''}`, sum = g ? Math.max(1, g.votes[0] + g.votes[1]) : 1, voted = g && g.pick != null;
    const err = h('p', { className: 'ge', role: 'alert' }), send = async (b, f) => { b.disabled = true; try { await f(); buzz([30, 40, 90]); openTogether('host', true); } catch (e) { b.disabled = false; err.textContent = e.say || '沒送出去，再按一次。'; } };
    const box = (t, id) => h('input', { type: 'text', id, maxLength: 24, placeholder: t, 'aria-label': t }), A = box('第一個點子，去哪跑？', 'idea-a'), B = box('第二個點子', 'idea-b');
    const nm = g && (g.name || `${g.no} 號`), P0 = g && goPic(g.ideas[0]), pics = g ? [P0, goPic(g.ideas[1], P0)] : [];
    const step = (t, st) => h('li', { className: st }, h('span', { textContent: t }), st ? h('em', { textContent: st === 'now' ? '現在' : '好了' }) : null);
    return [h('div', { className: 'xh' }, h('h3', { textContent: g ? '下一場，\n去哪跑？' : '下一場，\n等你來想' }), h('p', { textContent: g ? `這兩個是${nm}想的。${voted ? '選錯可以再按另一張。' : '想去哪個，就按哪張。'}` : '跑滿十場的人想兩個地方，大家一起選。' })),
      g ? h('div', { className: 'gv' + (voted ? ' did' : '') }, g.ideas.map((t, i) => { const [a, ...b] = t.split(/[，,]/), on = g.pick === i; return h('button', { 'aria-pressed': on, 'aria-label': `${t}${on ? '，你選的' : ''}`, onclick: e => send(e.currentTarget, () => LIVE ? LIVE.vote(g.k, i) : keepTog({ pick: on ? null : i })) }, h('img', { src: pics[i], alt: '' }), h('span', {}, h('b', { textContent: a }), b.length ? h('small', { textContent: b.join('，') }) : null, voted ? h('small', { className: 'gc', textContent: `${g.votes[i]} 個人想去` }) : null), on ? h('em', { textContent: '你選的' }) : null); })) : h('div', { className: 'gv' }, h('div', {}, h('img', { src: 'img/go-any.jpg', alt: '跑步的人，照片是晃的' }))),
      g ? h('div', { className: 'zs' }, h('h4', { textContent: '從零到那一天' }), h('ol', {}, step(`${nm}想了兩個地方`, 'ok'), step('大家一起選', 'now'), step(`Crew 陪${nm}先跑一次路線`, ''), step(`那天，${nm}帶大家跑`, ''))) : null,
      h('div', { className: 'tn' }, mineIn ? [h('h3', { textContent: H.pos ? `你的點子，排第 ${H.pos} 個` : '你的點子，收到了' }), h('p', { textContent: `${mineIn}。輪到你的時候，會先跟你說。` })]
        : n >= HOST_RUNS ? [h('h3', { textContent: '十場了，換你出題' }), h('p', { textContent: '寫兩個點子給大家選。哪個贏，都是你的那一場。' }), A, B, xgo('就這兩個', e => { const a = A.value.trim(), b = B.value.trim(); if (!a || !b) return void (err.textContent = '兩個都要寫，大家才有得選。'); send(e.target, () => LIVE ? LIVE.claim('route', { a, b }) : keepTog({ got: { ...tog.got, route: `${a}／${b}` } })); }, 'k')]
        : [h('h3', { textContent: `再 ${HOST_RUNS - n} 場，換你想` }), h('div', { className: 'th', role: 'img', 'aria-label': `十場跑了 ${n} 場` }, Array.from({ length: HOST_RUNS }, (_, i) => h('i', { className: i < n ? 'on' : '' }))), h('p', { textContent: '跑滿十場，就換你想兩個地方給大家選。路線和安全，Crew 會先陪你跑一次。不想站前面，我們幫你帶。' })], err),
      H.past.length ? h('div', { className: 'zp' }, h('h4', { textContent: '這些，也是大家想出來的' }), h('div', {}, H.past.map(([no, nm2, t]) => h('figure', {}, h('img', { src: goPic(t), alt: '' }), h('figcaption', {}, h('b', { textContent: t }), h('span', { textContent: nm2 || `${no} 號` })))))) : null,
      h('div', { className: 'xf' }, n < HOST_RUNS ? [h('p', { textContent: '等不到十場？先把想去的地方跟我們說。' }), xgo('我想去⋯⋯', () => open_('note', 'wish'), 'w')] : null, LIVE ? null : [xgo(n < HOST_RUNS ? '示範：我跑滿十場了' : '示範：從頭來', () => { keepTog(n < HOST_RUNS ? { runs: HOST_RUNS } : { runs: 0, got: {}, pick: null }); openTogether(); }, 't'), xsay('示範：人、地點和人數都是編的。')])];
  },
  make(fresh) {
    const F = filled(), left = CELLS.length - F.size, T = togNow(), mineIn = T.cell != null, can = !LIVE || T.runs > 0;
    const art = sv('svg', { viewBox: '-1 -1 102 142', role: 'group', 'aria-label': `一個 0，${CELLS.length} 格填了 ${F.size} 格` }, CELLS.map(([x, y], i) => { const has = F.has(i), my = i === T.cell, put = async () => { try { if (LIVE) await LIVE.cell(i, tog.mark); else keepTog({ cell: i }); } catch (e) { return void ($('ov').querySelector('.ta').after(h('p', { className: 'ge tge', role: 'alert', textContent: e.say || '沒填進去，再點一次。' }))); } buzz([30, 40, 70]); tell('填好了，這格是你的'); openTogether('make', true, true); };
      if (has) return sv('path', { d: MARKS.find(m => m[0] === F.get(i))[2], transform: `translate(${x * 10} ${y * 10})`, class: my ? 'my' + (fresh ? ' new' : '') : 'ot' });
      const r = sv('rect', { x: x * 10 + .5, y: y * 10 + .5, width: 9, height: 9, class: 'em' }); if (!mineIn && can) { r.setAttribute('tabindex', 0); r.setAttribute('role', 'button'); r.setAttribute('aria-label', `填第 ${i + 1} 格`); r.onclick = put; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(); } }; } return r; }));
    const pickMark = h('div', { className: 'tp', role: 'group', 'aria-label': '選你的圖案' }, MARKS.map(([id, t, d]) => { const b = h('button', { 'aria-pressed': tog.mark === id, 'aria-label': t, onclick: () => { keepTog({ mark: id }); openTogether('make', true); } }); b.append(sv('svg', { viewBox: '0 0 10 10', 'aria-hidden': 'true' }, sv('path', { d }))); return b; }));
    const shape = { tee: ['0 0 300 250', [sv('path', { d: 'M96 18 32 46 6 108l44 20 14-28v136h172V100l14 28 44-20-26-62-64-28c-8 22-100 22-108 0z', fill: '#fff' }), sv('g', { transform: 'translate(108 76) scale(.84)' }, zeroArt(F, '#0c0c0c', '#ff1a1a'))]],
      band: ['0 0 300 250', [sv('path', { d: 'M10 92c80-30 200-30 280 0v78c-80-30-200-30-280 0z', fill: '#fff' }), sv('g', { transform: 'translate(128 73) scale(.44)' }, zeroArt(F, '#0c0c0c', '#ff1a1a')), [40, 212].map(x => { const t = sv('text', { x: x + 24, y: 124, 'text-anchor': 'middle', class: 'tb' }); t.textContent = 'ZERO'; return t; })]],
      wall: ['0 0 300 250', [sv('path', { d: 'M0 26h300v166H0z', fill: '#b9b9b4' }), sv('path', { d: 'M0 192h300v58H0z', fill: '#4a4a4a' }), sv('path', { d: 'M0 26h300v6H0zM75 32v160M150 32v160M225 32v160', stroke: '#9c9c97', 'stroke-width': 1.5, fill: '#8b8b86' }), sv('g', { transform: 'translate(97 38) scale(1.06)' }, zeroArt(F, '#0c0c0c', '#ff1a1a')), sv('path', { d: 'M40 160a6 6 0 1 0 .01 0zM32 176h16l5 26-7 24h-7l3-22-7 22h-7zM246 158a6 6 0 1 0 .01 0zM238 174h16l7 24-4 26h-7l1-24-8 24h-7z', fill: '#fff' })]] }[tog.made];
    return [h('div', { className: 'xh' }, h('h3', { textContent: mineIn ? '這格是你的' : '一人一格，拼一個 0' }), h('p', { textContent: mineIn ? '紅色那格。少了你，這個 0 就缺一塊。' : can ? '來跑一場填一格。選一個圖案，再點一個空格。' : '來跑一場，就可以填一格。' })),
      mineIn || !can ? null : pickMark, h('div', { className: 'ta' }, art), h('div', { className: 'tn' }, h('h3', { textContent: left ? `再 ${left} 個人就拼滿` : '拼滿了，一起印那天見。' }), h('p', { textContent: left ? '拼滿那天辦一場，大家一起印。' : '帶一件自己的素色衣服來。這 64 個人，都有位子。' })),
      h('div', { className: 'xf' }, h('h4', { textContent: '拼滿以後做成' }), h('div', { className: 'tc', role: 'group' }, MADE.map(([id, t]) => h('button', { 'aria-pressed': tog.made === id, textContent: t, onclick: () => { keepTog({ made: id }); openTogether('make', true); } }))), h('div', { className: 'tx' }, sv('svg', { viewBox: shape[0], role: 'img', 'aria-label': `示意圖：0 印在${MADE.find(m => m[0] === tog.made)[1]}上` }, shape[1])), h('p', { textContent: '想的話，名字也可以一起印上去。' }), mineIn && !LIVE ? xgo(tog.full ? '示範：回到還沒拼滿' : '示範：拼滿會怎樣', () => { keepTog({ full: !tog.full }); buzz([30, 60, 120]); openTogether('make', false, tog.full); }, 'w') : null, mineIn && !LIVE ? xgo('示範：換一格', () => { keepTog({ cell: null, full: false }); openTogether('make'); }, 't') : null, xsay(LIVE ? '做成什麼，還在跟大家討論。' : '示範：別人的格子是編的。做成什麼、費用怎麼算，都還沒定。'))];
  },
  help(fresh) {
    const ev = nextEvent(), J = JOBS.map(([t, s, n, k], i) => ({ t, s, n, k: k + (tog.job === i ? 1 : 0), my: tog.job === i })), all = J.reduce((a, j) => a + j.n, 0), got = J.reduce((a, j) => a + j.k, 0);
    return [h('div', { className: 'xh' }, h('h3', { textContent: '這場，你想幫哪一件？' }), h('p', { textContent: `${ev ? `${md(ev.date).s} ${ev.name}。` : ''}不用很會跑。` })),
      h('div', { className: 'tn' }, h('h3', { textContent: got === all ? '全部有人做了。' : `${all} 個位子，還缺 ${all - got} 個人` }), h('div', { className: 'th', role: 'img', 'aria-label': `${all} 個位子有 ${got} 個人了` }, Array.from({ length: all }, (_, i) => h('i', { className: i < got ? 'on' : '' })))),
      h('div', { className: 'tj' }, J.map((j, i) => h('button', { 'aria-pressed': j.my, disabled: !j.my && j.k >= j.n, onclick: () => { const on = !j.my; keepTog({ job: on ? i : null }); if (on) { buzz([30, 40, 70]); tell('交給你了'); } openTogether('help', true, on); } }, h('span', {}, h('b', { textContent: j.t }), h('small', { textContent: j.my ? '交給你了，再按一次取消' : j.s })), h('em', { textContent: j.my ? '你' : j.k >= j.n ? '有人了' : `缺 ${j.n - j.k}` })))),
      h('div', { className: 'xf' }, h('p', { textContent: '你做的事，會寫在這場的紀錄裡。' }), xsay('示範：位子和人數是編的。'))];
  },
};
DOORS.together = () => openTogether();
