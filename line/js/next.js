/* ---- 精簡版 ---- 只留一條主線：報名 → 我到了 → 拿跑牌。先給預覽頁 next.html 用，決定要換再放進 index.html */
/* 選單只有一頁、四個地方可以按。大圖一次只叫你做一件事 */
const MW = 2500, MH = 1686, HEROH = 1246;
function menuStage(day) {
  const gapd = s => Math.round((md(s).t - md(day).t) / 864e5), E = events().filter(e => e.ok && e.date && !e.off), up = E.find(e => gapd(e.date) >= 0), past = E.filter(e => gapd(e.date) < 0 && gapd(e.date) >= -3).pop();
  if (up && gapd(up.date) === 0) return { k: 'day', ev: up, say: '就是今天', cta: '我到了', go: 'checkin' };
  if (past && !(up && gapd(up.date) === 1)) return { k: 'after', ev: past, say: '這一天，刻上去了', cta: '看我的跑牌', go: 'tag' };
  if (up) return { k: gapd(up.date) === 1 ? 'eve' : 'soon', ev: up, say: gapd(up.date) === 1 ? '明天見' : '下一場', cta: gapd(up.date) === 1 ? '看集合資訊' : '我要去', go: 'event' };
  return { k: 'none', ev: null, say: '下一場還在排', cta: '你想跑哪', go: 'note' };
}
const MENU_AREAS = [['hero', 0, 0, MW, HEROH], ['tag', 0, HEROH, 1250, MH - HEROH], ['all', 1250, HEROH, 625, MH - HEROH], ['more', 1875, HEROH, 625, MH - HEROH]];
async function drawMenu(cv, u) {
  const c = cv.getContext('2d'), ev = u.ev, r = ev ? runFrom(ev) : { name: '', place: '', date: ymd2(new Date()), km: 5 }, K = skinOf(r); cv.width = MW; cv.height = MH;
  await Promise.all([cardFonts(r), document.fonts.load(zh(100, 900), u.say + u.cta + '我的跑牌一場拿片全部次更多0123456789'), document.fonts.load(zh(80), r.name + r.place), tagFonts(r.name)]);
  c.fillStyle = K.bg; c.fillRect(0, 0, MW, HEROH); const x = 80, bw = 1130, bh = 300, by = HEROH - bh;
  if (u.k === 'after') { for (const [i, side] of [[0, 'front'], [1, 'back']]) { c.save(); c.translate(1500 + i * 470, 480 + i * 40); c.rotate(i ? .1 : -.12); c.scale(.92, .92); c.translate(-280, -500); paintTag(c, side, { name: r.name, date: r.date, km: r.km, line: '' }, 'ZERO'); c.restore(); }
    txt(c, u.say.slice(0, 4), x - 8, 330, zh(230, 900), K.ink, -8); txt(c, u.say.slice(4), x - 8, 600, zh(230, 900), K.ink, -8); txt(c, `${md(r.date).s} ${r.name}`, x, 760, zh(fitFont(c, `${md(r.date).s} ${r.name}`, 1050, 76, m => zh(m))), K.ink); }
  else { squash(c, (ev ? K.word : 'zero').toUpperCase(), x - 8, 84, MW - 2 * x + 16, 520, K.ink); txt(c, u.say, x - 8, 800, zh(150, 900), K.ink, -4);
    if (ev) { const d = md(ev.date), l = `${d.s}（${d.w}）${ev.time || ''}`, l2 = [ev.place, ev.distance || (ev.km ? ev.km + 'K' : '')].filter(Boolean).join('，'); txt(c, l, MW - x, 760, bold(118), K.ink, -4, 'right'); txt(c, l2, MW - x, 868, zh(fitFont(c, l2, 1500, 72, m => zh(m))), K.ink, 0, 'right'); } }
  /* 唯一的大按鈕 */
  const full = u.k === 'day'; c.fillStyle = K.ink; c.fillRect(full ? 0 : MW - bw, by, full ? MW : bw, bh); const bx = full ? 0 : MW - bw, ww = full ? MW : bw; c.font = zh(150, 900); const tw = c.measureText(u.cta).width, tx = bx + (ww - tw - 170) / 2; txt(c, u.cta, tx, by + 204, zh(150, 900), K.bg); c.strokeStyle = K.bg; c.lineWidth = 20; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.beginPath(); const ax = tx + tw + 60, ay = by + 152; c.moveTo(ax, ay); c.lineTo(ax + 104, ay); c.moveTo(ax + 58, ay - 52); c.lineTo(ax + 110, ay); c.lineTo(ax + 58, ay + 52); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(0, HEROH, MW, MH - HEROH); c.fillStyle = '#d8d8d4'; c.fillRect(1248, HEROH, 4, 440); c.fillRect(1873, HEROH, 4, 440);
  c.save(); c.beginPath(); c.rect(0, HEROH, 1250, 440); c.clip(); c.translate(230, HEROH + 300); c.rotate(-.13); c.scale(.46, .46); c.translate(-280, -500); paintTag(c, 'front', null, ''); c.restore();
  txt(c, '我的跑牌', 440, HEROH + 212, zh(136, 900), INK, -3); txt(c, '跑一場，拿一片', 446, HEROH + 320, zh(74, 500), '#5a5a5a'); txt(c, '全部場次', 1562, HEROH + 250, zh(100), INK, 0, 'center'); txt(c, '更多', 2187, HEROH + 250, zh(100), INK, 0, 'center');
}
const ymd2 = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* 報到完，牌直接在這裡刻。看完只有一件事：分享 */
const openInOld = openIn;
openIn = function (done, fresh) {
  if (!done) return openInOld(); $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  const T = tagsNow(), t = T.find(x => x.id === LIVE.today?.id) || T.at(-1); if (!t) return openInOld(done, fresh);
  const no = togNow().no, n = T.indexOf(t) + 1, m = LIVE.moodMine ?? 0, same = Math.max(0, (LIVE.moods[m] || 1) - 1), next = LADDER.find(l => n < l[0]), hero = h('div', { className: 'kh' }, h('b', { className: 'kn', textContent: n, 'aria-hidden': 'true' }), h('div', { className: 'kg' })), stage = hero.lastChild;
  lay('secret tagv', hero, h('div', { className: 'xh' }, h('h3', { textContent: `第 ${n} 場。` }), h('p', { textContent: same ? `${MOODS[m]}。今天有 ${same} 個人跟你一樣。` : MOODS[m] + '。' })),
    h('div', { className: 'xf nx' }, xgo('分享這片牌', () => shareTag(t)), xgo('看我全部的牌', () => { tagAt = null; open_('tag'); }, 'w'), next ? h('p', { textContent: `再 ${next[0] - n} 場，${{ tag: '刻一片真的給你', band: '拿頭帶', route: '換你帶路', tee: '拿跑衣' }[next[1]]}。` }) : null));
  Promise.all([loadThree(), tagFonts(t.name + (t.line || ''))]).then(() => { if (stage.isConnected) hang3(stage, { tone: metalOf(t.km), back: drawBack(t, no), front: drawFront(no), fresh }); }).catch(() => stage.append(h('div', { className: 'k2' }, tagCanvas('back', t, no, 560, t.name))));
};
/* 更多：原本六格照片，變成一張清單 */
DOORS.home = () => { esc(); const row = (t, p, f) => h('button', { onclick: f }, h('b', { textContent: t }), h('span', { textContent: p }));
  lay('more', h('h3', { textContent: '更多' }), h('div', { className: 'ml' }, row('認識 ZERO', '第一次來，先看這個', () => open_('who')), row('跑步知識', '一題一張，滑著看', () => open_('know')), row('看照片', '去找自己', () => visit(get('links').相簿連結)), row('找比賽', '台灣賽事、八大馬', () => open_('races')), row('問 Crew', '想許願、想合作，也從這裡說', () => open_('note')))); };
/* 當天的活動頁，主要按鈕換成「我到了」 */
const eventOld = DOORS.event;
DOORS.event = () => { eventOld(); const ev = soonEvent(), b = $('ov').querySelector('.vb .xb'); if (ev && b && daysTo(ev.date) === 0) { b.textContent = '我到了'; b.onclick = () => open_('checkin'); }
  if (!ev || ev.off) return; const bar = $('ov').querySelector('.vb'), pal = bar.querySelector('.xb.w'), pic1 = bar.querySelector('.mk'); if (pal) pal.className = 'mk'; pic1.textContent = '做成圖分享'; bar.append(h('div', { className: 'v3' }, pal, pic1));
  if (daysTo(ev.date) < 1) return; const mine = LIVE.list.some(x => x.me), box = bar.querySelector('.v3'), rb = h('button', { className: 'mk rm', disabled: mine, textContent: mine ? '前一天叫你' : '提醒我' });
  rb.onclick = async () => { rb.disabled = true; rb.textContent = '等一下'; try { await LIVE.go(ev.id, { pace: '慢慢跑' }); rb.textContent = '前一天叫你'; flash('好，前一天晚上傳 LINE 給你'); } catch (e) { rb.disabled = false; rb.textContent = '提醒我'; flash(e.say || '沒記到，再按一次。'); } };
  box.prepend(rb); };
/* 選單的「我到了」：在 LINE 裡直接開相機掃現場的 QR。要先在 LINE Developers 打開 Scan QR */
function scanIn() {
  const err = h('p', { className: 'ge', role: 'alert' }), go = async () => { err.textContent = ''; try { const r = await liff.scanCodeV2(), v = r?.value || '', k = (v.match(/[?&]k=([0-9a-z]+)/i) || decodeURIComponent(v).match(/[?&]k=([0-9a-z]+)/i) || [])[1]; if (!k) { err.textContent = '這不是 ZERO 的報到 QR，找 Crew 看一下。'; return; } Q.set('k', k); live = null; S0 = null; show_('checkin'); } catch (e) { err.textContent = '相機打不開。用 LINE 首頁的掃描，掃現場那張 QR 也可以。'; } };
  lay('secret', h('div', { className: 'xh' }, h('h3', { textContent: '到了嗎？' }), h('p', { textContent: '掃 Crew 手上那張 QR，就拿到今天的跑牌。' })), h('div', { className: 'xf' }, xgo('掃 QR', go), err));
}
