/* ---- 這場誰會去 ---- 預覽頁的名單是示範，不是真的人；接上 LINE 後改用 LIVE 的資料 */
const GOERS = [];
const PACES = ['慢慢跑', '一般', '跑快一點'];
// 人湊到了，這場就多一條規則。規則是提案，還沒定
const UNLOCK = [];
let goMe = null;
const goPick = { pace: '慢慢跑', show: false, first: false };
/* 還會跑的下一場；soonEvent 連停跑的也算，要讓人看到停跑 */
const soonEvent = () => events().filter(e => e.date && daysTo(e.date) >= 0)[0];
const nextEvent = () => events().filter(e => e.ok && !e.off && e.date && daysTo(e.date) >= 0).sort((a, b) => a.date < b.date ? -1 : 1)[0];
/* 這場的名單：[{ n 名字（不公開就空白）, p 配速, f 第一次, me }] */
const goList = () => LIVE ? LIVE.list : [...GOERS.map(([n, p, f]) => ({ n, p, f })), ...(goMe ? [{ n: goMe.show ? '你' : '', p: goMe.pace, f: goMe.first, me: true }] : [])];
function openGoing(o = {}) {
  const ev = nextEvent(), again = x => { const y = $('ov').scrollTop; openGoing(x); $('ov').scrollTop = y; };
  $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  if (!ev) return lay('going', h('div', { className: 'gh' }, h('img', { src: `img/${evPic(ev)}.jpg`, alt: '' }), h('b', { textContent: '還在排' }), h('h3', { textContent: '下一場排好，會先在這裡說。' })));
  const list = goList(), n = list.length, mineIn = list.some(x => x.me), first = list.filter(x => x.f).length, d = md(ev.date), rules = LIVE ? LIVE.unlock : UNLOCK, next = rules.find(u => u[0] > n), hit = o.fresh && rules.find(u => u[0] === n);
  const err = h('p', { className: 'ge', role: 'alert' });
  const send = async (b, v) => { const t = b.textContent; b.disabled = true; b.textContent = '等一下'; try { if (LIVE) await LIVE.go(ev.id, v); else { goMe = v; try { v ? localStorage.setItem('zero-going-v1', JSON.stringify(v)) : localStorage.removeItem('zero-going-v1'); } catch (e) {} } if (v) buzz([40, 40, 90]); again({ fresh: !!v }); $('ov').querySelector('.gm')?.focus({ preventScroll: true }); } catch (e) { b.disabled = false; b.textContent = t; err.textContent = e.say || '沒送出去，再按一次。'; } };
  const set = k => v => { goPick[k] = k === 'pace' ? v : v === '1'; again(); };
  const share = h('button', { textContent: '揪朋友一起', onclick: invite }), cal = h('button', { textContent: '加到行事曆', onclick: () => visit(calUrl(ev)) }), map = ev.place ? h('button', { textContent: '帶我去集合點', onclick: () => visit('https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query: ev.place })) }) : null;
  lay('going',
    h('div', { className: 'gh' }, h('img', { src: `img/${evPic(ev)}.jpg`, alt: '' }), h('span', { textContent: `${ev.name}　週${d.w} ${ev.time || ''}` }), h('b', { textContent: d.s }),
      mineIn ? h('div', { className: 'gj' }, h('h3', { className: 'gm', tabIndex: -1, textContent: '算你一個了。' }), h('p', { textContent: notYet(ev) ? ev.open ? `這裡是說一聲。${mdOf2(ev.open)} 開放報名，記得回來留位子。` : '這裡是說一聲。開放報名會先在這裡說。' : '這裡是說一聲，位子要到報名頁留。' }), notYet(ev) ? null : h('button', { className: 'go', textContent: '去報名', onclick: () => visit(get('links').報名連結) }), share, cal, map, h('button', { className: 'gx', textContent: '這次不去了', onclick: e => send(e.target, null) }))
        : h('div', { className: 'gj' }, h('p', { className: 'rq' }, '我想', word('g-pace', '配速', goPick.pace, PACES.map(p => [p, p]), set('pace')), h('br'), '我是', word('g-first', '有沒有來過', goPick.first ? '1' : '0', [['0', '來過的'], ['1', '第一次來']], set('first')), h('br'), '名單上', word('g-show', '要不要公開名字', goPick.show ? '1' : '0', [['0', '不寫名字'], ['1', '寫我的名字']], set('show'))), h('button', { className: 'go gm', textContent: '我也要去', onclick: e => send(e.target, { ...goPick }) })), err),
    rules.length ? h('div', { className: 'gu' }, hit ? h('h3', { className: 'pop', role: 'status', textContent: `你解鎖了：${hit[1]}` }) : h('h3', { textContent: next ? `再 ${next[0] - n} 個人，${next[1]}` : '全部解鎖了' }),
      h('div', { className: 'gg', role: 'img', 'aria-label': `20 格亮了 ${Math.min(20, n)} 格` }, Array.from({ length: 20 }, (_, i) => { const c = h('i', { className: i < n ? (o.fresh && i === n - 1 ? 'on you' : 'on') : '' }); c.append(svg(ICONS.alien)); return c; })),
      h('ol', { className: 'gl' }, rules.map(([k, t]) => h('li', { className: n >= k ? 'on' : '' }, h('b', { textContent: k }), h('span', { textContent: t }))))) : null,
    h('div', { className: 'gb' }, h('h3', {}, h('b', { textContent: n }), n ? ' 個人要去' : ' 個人，等你開第一個'), first ? h('p', { textContent: `${first} 個也是第一次來。` }) : null,
      PACES.map(p => { const L = list.filter(x => x.p === p), hid = L.filter(x => !x.n && !x.me).length; return L.length ? h('section', {}, h('h4', { textContent: p }, h('b', { textContent: L.length })), h('p', {}, L.filter(x => x.n || x.me).map(x => h('span', { className: x.me ? 'me' : '' }, x.me ? '你' : x.n, x.f && !x.me ? h('small', { textContent: '第一次' }) : null)), hid ? h('span', { className: 'hid', textContent: `還有 ${hid} 個人沒寫名字` }) : null)) : null; }),
      h('p', { className: 'gs', textContent: LIVE ? '名字是自己選擇公開的才會出現。' : '名單是示範，不是真的人，解鎖的規則也還沒定。上線後只算真的說要來的人。' })));
}
DOORS.going = () => openGoing();
