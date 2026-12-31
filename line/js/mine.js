/* ---- 我的 ---- 一頁三樣：跑牌、ZERO 下一場、目標賽事。先給預覽頁用；比賽這塊之後接賽事管家 */
const GOALS = { '第一次 5K': [k => k >= 3 && k <= 6, 3], '10K': [k => k >= 9 && k <= 12.5, 5], 半馬: [k => k >= 20 && k <= 23, 9], 全馬: [k => k >= 42 && k <= 43, 15] };
const ME = { goal: '', area: '北部', aim: '', aimIs: '想跑', on: {} };
const inArea = r => AREAS[ME.area].includes(r.c), weeks = r => Math.floor(daysTo(r.d) / 7);
/* 三場：有那個距離、還能報名、來得及準備。自己那一區的排前面 */
const picks3 = () => { const [fit, min] = GOALS[ME.goal]; return RACES.filter(r => r.km.some(fit) && canJoin(r) && weeks(r) >= min).sort((a, b) => inArea(b) - inArea(a) || (a.d < b.d ? -1 : 1)).slice(0, 3); };
const sw = (on, a, b, f) => h('button', { className: 'sw', 'aria-pressed': on, onclick: f }, h('i', {}), on ? b : a);
const sec = (t, ...c) => h('section', { className: 'ms' }, h('h4', { textContent: t }), ...c);
function openAsk() {
  esc(); lay('mine ask', h('h3', {}, '你想跑', h('br'), '多遠？'), h('p', { className: 'mp', textContent: '只問這一題，之後隨時能改。' }),
    h('div', { className: 'ml' }, Object.keys(GOALS).map(g => h('button', { onclick: () => { ME.goal = g; buzz(20); openMine(); } }, h('b', { textContent: g }), h('span', { textContent: { '第一次 5K': '從零開始', '10K': '大概一個多小時', 半馬: '21 公里', 全馬: '42 公里' }[g] })))));
}
function openMine(keepY) {
  if (!ME.goal) return openAsk(); esc(); const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), n = T.length, no = togNow().no, next = LADDER.find(l => n < l[0]), t = T.at(-1), ev = soonEvent(), aim = RACES.find(r => r.id === ME.aim), again = () => openMine(true), max = LADDER.at(-1)[0];
  const cv = tagCanvas(t ? 'back' : 'blank', t, no, 300, t ? `最近一片，${t.name}` : '空白的牌');
  const tags = h('section', { className: 'ms mt1' }, h('button', { className: 'mtag', onclick: () => open_('tag'), 'aria-label': `我的跑牌，跑了 ${n} 場` }, cv, h('span', {}, h('small', { textContent: `${no} 號` }), h('b', {}, h('u', { textContent: n }), '場'), h('em', { textContent: next ? `再 ${next[0] - n} 場，${WIN[next[1]]}` : '十五場，都解鎖了' }))),
    h('div', { className: 'mbar', 'aria-hidden': 'true' }, Array.from({ length: max }, (_, i) => { const g = LADDER.find(l => l[0] === i + 1); return h('i', { className: (i < n ? 'on ' : '') + (g ? 'g' : '') }, g ? h('small', { textContent: g[0] }) : null); })));
  let run1; if (ev) { const d = md(ev.date), left = daysTo(ev.date), my = ME.on[ev.id] ??= { going: false, ring: false }; run1 = sec('ZERO 下一場', h('button', { className: 'mbig', onclick: () => open_('event') }, h('b', { textContent: d.s }), h('span', {}, h('strong', { textContent: `${left === 0 ? '今天' : left === 1 ? '明天' : '週' + d.w} ${ev.time || ''}` }), h('small', { textContent: [ev.place, ev.distance].filter(Boolean).join('，') }))),
    left === 0 ? xgo('我到了', () => open_('checkin'), 'red') : h('div', { className: 'mrow' }, sw(my.going, '我要去', '會去', () => { my.going = !my.going; if (!my.going) my.ring = false; buzz(20); again(); }), sw(my.ring, '提醒我', '前一天叫你', () => { my.ring = !my.ring; if (my.ring) my.going = true; buzz(20); again(); }))); }
  let race; if (aim) { const d = md(aim.d), l = left(aim), sign = ME.aimIs === '已報名'; race = sec('我的目標賽事', h('div', { className: 'maim' }, h('b', {}, h('u', { textContent: daysTo(aim.d) }), '天'), h('span', {}, h('strong', { textContent: aim.n }), h('small', { textContent: `${d.s}（${d.w}）${aim.c}` }))),
    h('div', { className: 'mrow' }, ['想跑', '已報名'].map(s => h('button', { className: 'sw', 'aria-pressed': ME.aimIs === s, onclick: () => { ME.aimIs = s; buzz(20); again(); } }, h('i', {}), s))),
    h('p', { className: 'mnote' + (!sign && l !== null && l <= 7 ? ' hot' : '') , textContent: sign ? '賽前一天會提醒你。' : l !== null ? (l > 3 ? `報名剩 ${l} 天，截止前 3 天會提醒你。` : l ? `報名只剩 ${l} 天，要跑就先報。` : '今天截止，要跑就先報。') : '還在報名，沒寫哪天截止。' }), h('button', { className: 'mlink', textContent: '換一場', onclick: () => open_('pick') })); }
  else race = sec('我的目標賽事', h('p', { className: 'mempty', textContent: `想跑${ME.goal}，先挑一場。` }), xgo('看給你的三場', () => open_('pick')));
  lay('mine', h('h3', { textContent: '我的' }), tags, run1, race, h('p', { className: 'say mgoal' }, '現在想跑', word('m-goal', '想跑多遠', ME.goal, Object.keys(GOALS).map(k => [k, k]), v => { ME.goal = v; again(); }), '。'));
  $('ov').scrollTop = y;
}
function openPick() {
  esc(); const L = picks3();
  lay('mine pick', h('h3', { textContent: '給你的三場' }), h('p', { className: 'say' }, '想跑', word('p-goal', '想跑多遠', ME.goal || '10K', Object.keys(GOALS).map(k => [k, k]), v => { ME.goal = v; openPick(); }), '，先看', word('p-area', '地區', ME.area, Object.keys(AREAS).map(k => [k, k]), v => { ME.area = v; openPick(); }), '。'),
    h('div', { className: 'mlist' }, L.length ? L.map(r => { const d = md(r.d), l = left(r), on = ME.aim === r.id; return h('article', {}, h('div', {}, h('b', { textContent: d.s }), h('span', {}, h('strong', { textContent: r.n }), h('small', { textContent: `${r.c}　${r.km.map(kmName).join('、')}` }))),
      h('p', {}, inArea(r) ? `在${ME.area}，` : `不在${ME.area}，要排交通，`, `還有 ${weeks(r)} 週準備。`, l !== null ? h('em', { className: l <= 7 ? 'hot' : '', textContent: `報名剩 ${l} 天。` }) : null),
      h('button', { className: 'sw', 'aria-pressed': on, onclick: () => { ME.aim = r.id; ME.aimIs = '想跑'; like[r.id] = 1; buzz([30, 40, 80]); flash('設好了，每天幫你倒數'); shut(); } }, h('i', {}), on ? '這是你的目標' : '就這場')); }) : h('p', { className: 'mempty', textContent: '現在沒有來得及準備的，換個距離看看。' })),
    h('button', { className: 'mlink', textContent: '自己找，看全部比賽', onclick: () => open_('races') }));
}
DOORS.mine = () => openMine(); DOORS.pick = () => { if (!ME.goal) ME.goal = '10K'; openPick(); };
