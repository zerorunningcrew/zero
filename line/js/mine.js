/* ---- 我的 ---- 一頁三樣：跑牌（話可以改）、做一張自己的圖、ZERO 下一場。先給預覽頁用 */
const ME = { on: {}, look: 'stretch', edit: false };
const eng = t => h('span', { className: 'en', lang: 'en', textContent: t });
function openMine(keepY) {
  esc(); const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), n = T.length, no = togNow().no, next = LADDER.find(l => n < l[0]), t = T.at(-1), ev = soonEvent(), again = () => openMine(true);
  /* 跑牌：掛著的那一片，後面是你的號碼。刻的話在這裡就能改 */
  const stage = h('div', { className: 'kg' }), hero = h('div', { className: 'kh' }, h('b', { className: 'kn', textContent: no, 'aria-hidden': 'true' }), stage);
  let line = null; if (t && ME.edit) { const inp = h('input', { type: 'text', maxLength: 12, value: t.line.length > 12 ? '' : t.line.replace(/。$/, ''), placeholder: '寫一句今天的你', 'aria-label': '刻在牌上的話，最多 12 個字' }), done = () => { const v = inp.value.replace(/\s+/g, ' ').trim(); if (v) t.line = v; ME.edit = false; buzz([40, 40, 120]); openMine(false); }; inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) done(); }; line = h('div', { className: 'mw' }, inp, h('button', { textContent: '刻上去', onclick: done })); setTimeout(() => inp.isConnected && inp.focus(), 60); }
  else if (t) line = h('div', { className: 'mw' }, h('p', { textContent: `「${t.line.replace(/。$/, '')}」` }), h('button', { textContent: '改成自己的話', onclick: () => { ME.edit = true; again(); } }));
  const strip = h('div', { className: 'kl', role: 'group', 'aria-label': '你的每一片' }, Array.from({ length: LADDER.at(-1)[0] }, (_, k) => { if (T[k]) return h('button', { 'aria-label': `${md(T[k].date).s} ${T[k].name}`, onclick: () => { stack.push(['tag']); tagAt = k; openTag(); } }, tagCanvas('back', T[k], no, 168)); const l = LADDER.find(l => l[0] === k + 1), e = h('i', { className: l ? 'gift' : '' }, l ? null : String(k + 1)); if (l) e.append(svg(ICONS[l[4]]), h('small', { textContent: { half: '一半', tag: '兩面', band: '頭帶', tee: '抽跑衣' }[l[1]] })); return e; }));
  /* 做一張自己的：打字，海報就在眼前變 */
  let make = null; const pe = ev || events().filter(e => e.date).at(-1); if (pe) {
    const r = runFrom(pe), cv = h('canvas', { width: 1080, height: 1350, role: 'img', 'aria-label': '你的海報' }), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let t0 = 0, last = 0;
    const word_ = () => { r.mine = CARD.mine || '你的名字'; warp = null; t0 = 0; }, load = () => document.fonts.load(zh(100, 900), r.mine).catch(() => {}); word_();
    const inp = h('input', { type: 'text', maxLength: 24, value: CARD.mine || '', placeholder: '打你的名字', 'aria-label': '海報上的大字', autocapitalize: 'off', oninput: async e => { if (e.isComposing) return; CARD.mine = tidy(e.target.value).trim(); word_(); await load(); warp = null; }, oncompositionend: e => e.target.dispatchEvent(new Event('input')), onchange: e => { e.target.value = CARD.mine; } });
    const go = q => { if (!cv.isConnected && t0) return; requestAnimationFrame(go); if (!cv.isConnected || q - last < 30) return; const b = cv.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; last = q; t0 = t0 || q; const S = CARD.sec * 1000; drawCard(c, still ? { ...r, still: true } : r, still ? 1 : Math.min(1, (q - t0) % (S + 1200) / S), null, { size: 'post', style: ME.look }); };
    const tabs = h('div', { className: 'ck', role: 'group', 'aria-label': '動法' }, LOOKS.map(([k, name]) => h('button', { 'aria-pressed': ME.look === k, textContent: name, onclick: e => { ME.look = k; t0 = 0; e.target.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); } })));
    make = h('div', { className: 'mk1' }, h('div', { className: 'xh' }, eng('MAKE IT YOURS.'), h('h3', { textContent: '打你的名字，\n它就會動。' })), h('div', { className: 'mi' }, inp), cv, tabs,
      h('div', { className: 'xf' }, xgo('存下來，發限動', () => { run = { ...runFrom(pe) }; CARD.set = 1; CARD.style = ME.look; open_('card', 'keep'); })));
    Promise.all([cardFonts(r), load()]).then(() => requestAnimationFrame(go)); }
  /* 下一場：照片、日期、去不去 */
  let run1 = null; if (ev) { const d = md(ev.date), l = daysTo(ev.date), my = ME.on[ev.id] ??= { going: false, ring: '0' };
    run1 = h('div', { className: 'gh' }, h('img', { src: shotOf(runFrom(ev)), alt: '' }), h('span', { textContent: `ZERO 下一場　${l === 0 ? '今天' : l === 1 ? '明天' : '週' + d.w} ${ev.time || ''}` }), h('b', { textContent: d.s }),
      h('div', { className: 'gj' }, l === 0 ? h('button', { className: 'go here', textContent: '我到了', onclick: () => open_('checkin') })
        : my.going ? [h('h3', { textContent: '算你一個了。' }), h('p', { className: 'rq' }, '前一天', word('m-ring', '要不要提醒', my.ring, [['0', '不用叫我'], ['1', '叫我一聲']], v => { my.ring = v; buzz(20); again(); })), h('button', { className: 'go', textContent: '看集合資訊', onclick: () => open_('event') }), h('button', { className: 'gx', textContent: '這次不去了', onclick: () => { my.going = false; again(); } })]
        : [h('p', { textContent: [ev.place, ev.distance].filter(Boolean).join('，') }), h('button', { className: 'go', textContent: '我也要去', onclick: () => { my.going = true; buzz([40, 40, 90]); again(); } }), h('button', { textContent: '看這場', onclick: () => open_('event') })])); }
  lay('secret tagv mine', hero, line, h('div', { className: 'xh' }, eng('THIS ONE IS YOURS.'), h('h3', { textContent: n ? `你跑了 ${n} 場。` : '這片是你的。' }), h('p', { textContent: next ? `再 ${next[0] - n} 場，${WIN[next[1]]}。` : '十五場，都解鎖了。' })), strip, daysTo(ev?.date || '2000-01-01') === 0 ? [run1, make] : [make, run1]);
  Promise.all([loadThree(), tagFonts(t ? t.name + (t.line || '') : '')]).then(() => { if (stage.isConnected) hang3(stage, { tone: t ? metalOf(t.km) : 'silver', back: t && drawBack(t, no), front: drawFront(no), blank: !t, fresh: keepY === false }); }).catch(() => stage.append(h('div', { className: 'k2' }, tagCanvas(t ? 'back' : 'blank', t, no, 560, ''))));
  $('ov').scrollTop = y;
}
DOORS.mine = () => { ME.edit = false; openMine(); };
