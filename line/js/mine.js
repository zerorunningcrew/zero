/* ---- 我的 ---- 一頁三樣：跑牌、ZERO 下一場、目標賽事。零件都用原本那幾頁的。先給預覽頁用；比賽這塊之後接賽事管家 */
const GOALS = { '第一次 5K': [k => k >= 3 && k <= 6, 3], '10K': [k => k >= 9 && k <= 12.5, 5], 半馬: [k => k >= 20 && k <= 23, 9], 全馬: [k => k >= 42 && k <= 43, 15] };
const ME = { goal: '', area: '北部', aim: '', aimIs: '想跑', on: {} }, GOPT = Object.keys(GOALS).map(k => [k, k]);
const inArea = r => AREAS[ME.area].includes(r.c), weeks = r => Math.floor(daysTo(r.d) / 7);
/* 三場：有那個距離、還能報名、來得及準備。自己那一區的排前面 */
const picks3 = () => { const [fit, min] = GOALS[ME.goal]; return RACES.filter(r => r.km.some(fit) && canJoin(r) && weeks(r) >= min).sort((a, b) => inArea(b) - inArea(a) || (a.d < b.d ? -1 : 1)).slice(0, 3); };
const eng = t => h('span', { className: 'en', lang: 'en', textContent: t });
/* 第一次打開：照片上一題 */
function openAsk() {
  esc(); lay('story know ask1', h('div', { className: 'kp' }, h('section', {}, h('img', { src: 'img/ban-first.jpg', alt: '' }), h('div', {}, h('h3', { textContent: '你想跑\n多遠？' }), h('div', { className: 'kqs' }, GOPT.map(([g]) => h('button', { textContent: g, onclick: () => { ME.goal = g; buzz(20); openMine(); } })))))));
}
function openMine(keepY) {
  if (!ME.goal) return openAsk(); esc(); const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), n = T.length, no = togNow().no, next = LADDER.find(l => n < l[0]), t = T.at(-1), ev = soonEvent(), aim = RACES.find(r => r.id === ME.aim), again = () => openMine(true);
  /* 跑牌：掛著的那一片，後面是你的號碼 */
  const stage = h('div', { className: 'kg' }), hero = h('div', { className: 'kh' }, h('b', { className: 'kn', textContent: no, 'aria-hidden': 'true' }), stage);
  const strip = h('div', { className: 'kl', role: 'group', 'aria-label': '你的每一片' }, Array.from({ length: LADDER.at(-1)[0] }, (_, k) => { if (T[k]) return h('button', { 'aria-label': `${md(T[k].date).s} ${T[k].name}`, onclick: () => { stack.push(['tag']); tagAt = k; openTag(); } }, tagCanvas('back', T[k], no, 168)); const l = LADDER.find(l => l[0] === k + 1), e = h('i', { className: l ? 'gift' : '' }, l ? null : String(k + 1)); if (l) e.append(svg(ICONS[l[4]]), h('small', { textContent: { half: '一半', tag: '兩面', band: '頭帶', tee: '抽跑衣' }[l[1]] })); return e; }));
  /* 下一場：照片、日期、去不去 */
  let run1 = null; if (ev) { const d = md(ev.date), l = daysTo(ev.date), my = ME.on[ev.id] ??= { going: false, ring: '0' };
    run1 = h('div', { className: 'gh' }, h('img', { src: shotOf(runFrom(ev)), alt: '' }), h('span', { textContent: `${ev.name}　${l === 0 ? '今天' : l === 1 ? '明天' : '週' + d.w} ${ev.time || ''}` }), h('b', { textContent: d.s }),
      h('div', { className: 'gj' }, l === 0 ? h('button', { className: 'go here', textContent: '我到了', onclick: () => open_('checkin') })
        : my.going ? [h('h3', { textContent: '算你一個了。' }), h('p', { className: 'rq' }, '前一天', word('m-ring', '要不要提醒', my.ring, [['0', '不用叫我'], ['1', '叫我一聲']], v => { my.ring = v; buzz(20); again(); })), h('button', { className: 'go', textContent: '看集合資訊', onclick: () => open_('event') }), h('button', { className: 'gx', textContent: '這次不去了', onclick: () => { my.going = false; again(); } })]
        : [h('p', { textContent: [ev.place, ev.distance].filter(Boolean).join('，') }), h('button', { className: 'go', textContent: '我也要去', onclick: () => { my.going = true; buzz([40, 40, 90]); again(); } }), h('button', { textContent: '看這場', onclick: () => open_('event') })])); }
  /* 目標賽事：跟賽事表一樣，用紅筆圈 */
  let race; if (aim) { const d = md(aim.d), l = left(aim), sign = ME.aimIs === '已報名'; race = [h('div', { className: 'xh' }, eng(`${daysTo(aim.d)} DAYS TO GO.`), h('h3', { textContent: `還有 ${daysTo(aim.d)} 天。` })),
    h('div', { className: 'ql mql' }, h('div', { className: 'q' }, h('span', {}, h('b', {}, aim.n, ring()), h('small', { textContent: `${d.s}（${d.w}）${aim.c}` })))),
    h('p', { className: 'say' }, '這場我', word('m-is', '報名了沒', ME.aimIs, [['想跑', '想跑'], ['已報名', '報名了']], v => { ME.aimIs = v; buzz(20); again(); }), '。', sign || l === null ? null : h('small', { className: l <= 7 ? 'hot' : '', textContent: l ? `報名剩 ${l} 天` : '今天截止' })), h('div', { className: 'xf' }, xgo('換一場', () => open_('pick'), 'w'))]; }
  else race = [h('div', { className: 'xh' }, eng('WHAT’S NEXT?'), h('h3', { textContent: '下一個目標，\n圈一場。' })), h('p', { className: 'say' }, '我想跑', word('m-goal', '想跑多遠', ME.goal, GOPT, v => { ME.goal = v; again(); }), '。'), h('div', { className: 'xf' }, xgo('看給你的三場', () => open_('pick')))];
  lay('secret tagv mine', hero, h('div', { className: 'xh' }, eng('THIS ONE IS YOURS.'), h('h3', { textContent: n ? `你跑了 ${n} 場。` : '這片是你的。' }), h('p', { textContent: next ? `再 ${next[0] - n} 場，${WIN[next[1]]}。` : '十五場，都解鎖了。' })), strip, run1, race);
  Promise.all([loadThree(), tagFonts(t ? t.name + (t.line || '') : '')]).then(() => { if (stage.isConnected) hang3(stage, { tone: t ? metalOf(t.km) : 'silver', back: t && drawBack(t, no), front: drawFront(no), blank: !t }); }).catch(() => stage.append(h('div', { className: 'k2' }, tagCanvas(t ? 'back' : 'blank', t, no, 560, ''))));
  $('ov').scrollTop = y;
}
/* 給你的三場：賽事表的樣子，點一場就圈起來 */
function openPick(drew) {
  esc(); const L = picks3(), pickOne = r => { ME.aim = r.id; ME.aimIs = '想跑'; like[r.id] = 1; buzz([30, 40, 80]); openPick(r.id); setTimeout(() => { if (stack.at(-1)?.[0] === 'pick') shut(); }, 1000); };
  lay('race r3 pick', h('p', { className: 'say' }, '想跑', word('p-goal', '想跑多遠', ME.goal, GOPT, v => { ME.goal = v; openPick(); }), '，先看', word('p-area', '地區', ME.area, Object.keys(AREAS).map(k => [k, k]), v => { ME.area = v; openPick(); }), '。', h('br'), L.length ? `給你${'零一兩三'[L.length]}場，點一場圈起來。` : '現在沒有來得及準備的。'),
    h('div', { className: 'ql' }, L.map(r => { const t = md(r.d), e = h('article', {}, h('button', { className: 'q', onclick: () => pickOne(r) }, h('span', {}, h('b', {}, r.n, ME.aim === r.id ? ring() : null), h('small', { textContent: `${r.c}　${r.km.map(kmName).join('、')}` })), h('em', { className: isSoon(r) ? 'hot' : '', textContent: due(r) }))); if (drew === r.id) e.classList.add('drew'); return h('div', { className: 'qd' }, h('time', { dateTime: r.d }, h('b', { textContent: t.s }), h('small', { textContent: t.w })), e); })),
    h('div', { className: 'qf' }, h('button', { textContent: '自己找，看全部比賽', onclick: () => open_('races') })));
}
DOORS.mine = () => openMine(); DOORS.pick = () => { if (!ME.goal) ME.goal = '10K'; openPick(); };
