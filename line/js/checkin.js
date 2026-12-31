/* ---- 報到 ---- 到現場掃 QR 打開這頁。預覽頁的人數是示範 */
const MOODS = ['差點不想出門，鞋子穿了又脫', '上了一整天的班，累到不想講話', '第一次來，不知道要站哪裡', '想跑很久了，今天終於出門', '不是來跑步的，是來找朋友', '也說不上來為什麼，就是來了'];
const MOOD_DEMO = [];
/* 同一件事，說別人是「有人」，說到自己是「你」 */
const warm = (who, mine) => h('div', { className: 'wm' }, [...who.filter(i => i !== mine), ...(mine == null ? [] : [mine])].map(i => h('p', { className: i === mine ? 'me' : '' }, h('b', { textContent: i === mine ? '你' : '有人' }), MOODS[i] + '。')), h('p', { className: 'end', textContent: '還好，都來了。' }));
let inMood = null, inShow = false;
function openIn(done, fresh) {
  $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  const T = togNow(), ev = LIVE ? LIVE.today : nextEvent(), name = ev ? ev.name : '今天這場';
  if (!done) {
    const err = h('p', { className: 'ge', role: 'alert' });
    const send = async b => { if (inMood == null) { err.textContent = '先選一個，最像你的那個。'; return; } b.disabled = true; b.textContent = '等一下'; try { if (LIVE) await LIVE.checkin(inMood, inShow); else if (tog.inMood == null) keepTog({ inMood, km: tog.km + 7, runs: tog.runs + 1 }); else keepTog({ inMood }); buzz([60, 50, 160]); openIn(true, true); } catch (e) { b.disabled = false; b.textContent = '我到了'; err.textContent = e.say || '沒報到成功，再按一次。'; } };
    return lay('secret chk', h('div', { className: 'ci' }, h('span', { textContent: name }), h('h3', { textContent: '你今天，\n帶著什麼來？' })),
      h('div', { className: 'cm', role: 'group', 'aria-label': '選一個最像你的' }, MOODS.map((t, i) => h('button', { 'aria-pressed': inMood === i, textContent: t, onclick: e => { inMood = i; err.textContent = ''; buzz(20); e.target.parentNode.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); } }))),
      h('div', { className: 'xf' }, T.no && LIVE ? null : h('p', { className: 'cn' }, '名單上', word('in-show', '要不要公開名字', inShow ? '1' : '0', [['0', '不寫名字'], ['1', '寫我的名字']], v => { inShow = v === '1'; openIn(); })), xgo('我到了', e => send(e.target)), err, h('p', { textContent: '按下去，會記下你來過這場。' }), LIVE ? null : xsay('示範：真的要到現場掃 QR 才打得開。')));
  }
  const m = LIVE ? LIVE.moodMine ?? 0 : tog.inMood ?? 0, C = LIVE ? LIVE.moods : MOOD_DEMO.map((n, i) => n + (i === m ? 1 : 0)), same = Math.max(0, (C[m] || 1) - 1);
  lay('secret chk', h('div', { className: 'cs' + (fresh ? ' new' : '') }, h('span', { textContent: '到了' }), h('b', { textContent: T.no }), h('p', { textContent: T.runs > 1 ? `你在 ZERO 的第 ${T.runs} 場` : '這是你的號碼，不會再變' })),
    h('div', { className: 'ce' }, h('h3', { textContent: same ? '不是只有你。' : '還好你來了。' }), h('p', { textContent: same ? `今天有 ${same} 個人，跟你一樣。` : '等一下看看，還有誰跟你一樣。' })),
    h('div', { className: 'xf' }, h('h4', { textContent: '今天在這裡的人' }), warm(C.map((n, i) => n ? i : -1).filter(i => i >= 0), m),
      xgo('做一張今天的圖，發限動', () => open_('card')), xgo('拿今天的 RECORD TAG', () => { tagAt = null; open_('tag'); }, 'w'), xgo('選下一場跑哪裡', () => open_('together'), 'w'), LIVE ? null : [xsay('示範：人數是編的。'), xgo('示範：再報到一次', () => { inMood = null; openIn(); }, 't')]));
}
DOORS.checkin = () => { inMood = null; openIn(); };
