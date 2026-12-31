/* ---- 精簡版 ---- 只留一條主線：報名 → 我到了 → 拿跑牌。先給預覽頁 next.html 用，決定要換再放進 index.html */
/* 選單只有一頁，畫法跟原本的大圖一樣：照片壓大字、左上紅標、右下紅色箭頭、下面三格 icon */
const MW = 2500, MH = 1686, HEROH = 1286;
function menuStage(day) {
  const gapd = s => Math.round((md(s).t - md(day).t) / 864e5), E = events().filter(e => e.ok && e.date && !e.off), up = E.find(e => gapd(e.date) >= 0), past = E.filter(e => gapd(e.date) < 0 && gapd(e.date) >= -3).pop(), n = up ? gapd(up.date) : 99, line = up ? `${up.name}　${up.time || ''}` : '', toSun = 6 - (md(day).t.getDay() + 6) % 7;
  if (n === 0) return { k: 'day', ev: up, say: '就是今天', line, photo: ['img/ban-stairs', .5], cta: '我到了 →', go: 'checkin' };
  if (n === 1) return { k: 'eve', ev: up, say: '明天見', line, photo: null, cta: '看集合資訊 →', go: 'event' };
  if (past) return { k: 'after', ev: past, say: '腳還好嗎？', line: `${past.name}，刻上去了`, photo: ['tool/img/ban-sock', .5], cta: '看我的跑牌 →', go: 'tag' };
  if (up) { const wk = n <= toSun; return { k: 'soon', ev: up, say: wk ? `這週${md(up.date).w}見` : up.name, line: wk ? line : `${md(up.date).s}（${md(up.date).w}）${up.time || ''}`, tag: wk ? '' : '開放報名了', photo: wk ? ['tool/img/ban-legs', .5] : [shotOf(runFrom(up)).replace('.jpg', ''), .5], cta: '拿票 →', go: 'mine', arg: 'ticket' }; }
  return { k: 'none', ev: null, say: '下一場跑哪？', line: '還在排，你來出題', photo: ['img/ban-first', .5], cta: '許願 →', go: 'note' };
}
const CELL = [['tag', '我的', 'tag'], ['all', '全部場次', 'calendar'], ['more', '更多', 'more']], cutx = i => Math.round(MW * i / 3);
const MENU_AREAS = [['hero', 0, 0, MW, HEROH], ...CELL.map(([k], i) => [k, cutx(i), HEROH, cutx(i + 1) - cutx(i), MH - HEROH])];
async function drawMenu(cv, u) {
  cv.width = MW; cv.height = MH; const x = cv.getContext('2d'), RED_ = '#ff1a1a', K_ = '#0c0c0c', MID = n => `700 ${n}px "Noto Sans TC",sans-serif`, BIG = n => `900 ${n}px "Noto Sans TC",sans-serif`;
  const [im] = await Promise.all([u.photo ? image(u.photo[0] + '.jpg').catch(() => null) : null, document.fonts.load(MID(84), u.line + u.cta + (u.tag || '') + '我的全部場次更多'), document.fonts.load(BIG(400), u.say)]);
  const type = (t, px, py, size, max, color, align, F) => { do x.font = F(size); while (x.measureText(t).width > max && (size -= 4) > 40); x.fillStyle = color; x.textAlign = align; x.fillText(t, px, py); };
  x.fillStyle = im ? '#111' : RED_; x.fillRect(0, 0, MW, HEROH); const ink = im ? '#fff' : K_;
  if (im) { const s = Math.max(MW / im.width, HEROH / im.height), sw = MW / s, sh = HEROH / s; x.drawImage(im, (im.width - sw) / 2, (im.height - sh) * u.photo[1], sw, sh, 0, 0, MW, HEROH); const g = x.createLinearGradient(0, 0, MW, 0); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(0, 0, MW, HEROH); }
  if (u.tag) { x.font = MID(84); const w = x.measureText(u.tag).width + 90; x.fillStyle = RED_; x.fillRect(90, 90, w, 140); type(u.tag, 135, 190, 84, w, K_, 'left', MID); }
  type(u.say, 84, HEROH - 400, 430, MW - 180, ink, 'left', BIG); type(u.line, 96, HEROH - 240, 96, MW - 190, ink, 'left', MID);
  const main = u.k === 'day', fs = main ? 128 : 100, ch = main ? 230 : 180; x.font = MID(fs); const w = x.measureText(u.cta).width + (main ? 220 : 140); x.fillStyle = im ? RED_ : K_; x.fillRect(MW - w, HEROH - ch, w, ch); type(u.cta, MW - w / 2, HEROH - ch / 2 + fs * .36, fs, w - 40, im ? K_ : '#fff', 'center', MID);
  CELL.forEach(([, t, ic], i) => { const a = cutx(i), b = cutx(i + 1), mid = (a + b) / 2; x.fillStyle = '#fff'; x.fillRect(a, HEROH, b - a, MH - HEROH); x.fillStyle = '#d3d3cf'; if (a) x.fillRect(a - 3, HEROH, 7, MH - HEROH); x.save(); x.translate(mid - 12 * 6.8, HEROH + 70); x.scale(6.8, 6.8); x.strokeStyle = K_; x.lineWidth = 1.8; x.lineCap = 'square'; x.stroke(new Path2D(ICONS[ic])); x.restore(); type(t, mid, HEROH + 326, 92, b - a - 100, K_, 'center', MID); });
}
const ymd2 = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* 報到完，牌直接在這裡刻。看完只有一件事：分享 */
/* 刻在牌上的那句話，也可以自己寫。邊打邊看刻起來的樣子 */
let inOwn = '';
function ownLine() {
  const box = $('ov').querySelector('.cm'), ev = LIVE.today, r = ev && runFrom(ev), see = h('div', { className: 'os' }), inp = h('input', { type: 'text', maxLength: 12, value: inOwn, placeholder: '自己寫一句', 'aria-label': '自己寫一句，最多 12 個字' }), left = h('small'), row = h('label', { className: 'own' }, inp, left);
  const paint = () => { const t = inOwn = inp.value.replace(/\s+/g, ' ').trimStart(); left.textContent = t ? `${[...t].length}／12` : ''; row.classList.toggle('on', !!t); if (t) { inMood = 'own'; box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', false)); } else if (inMood === 'own') inMood = null; see.replaceChildren(...(t && r ? [tagCanvas('back', { name: r.name, date: r.date, km: r.km, line: t.trim() }, togNow().no, 260, '刻起來的樣子'), h('p', { textContent: '刻起來會長這樣。分享的時候別人也看得到。' })] : [])); };
  inp.oninput = e => { if (!e.isComposing) paint(); }; inp.addEventListener('compositionend', paint); box.addEventListener('click', e => { if (e.target.closest('button')) { inp.value = inOwn = ''; row.classList.remove('on'); left.textContent = ''; see.replaceChildren(); } });
  box.append(row); box.after(see); if (inOwn) paint();
}
CARD.words = true;
const openInOld = openIn;
openIn = function (done, fresh) {
  if (!done) { openInOld(); return ownLine(); } $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  const T = tagsNow(), t = T.find(x => x.id === LIVE.today?.id) || T.at(-1); if (!t) return openInOld(done, fresh);
  const no = togNow().no, n = T.indexOf(t) + 1, m = LIVE.moodMine ?? 0, own = m === 'own', same = own ? 0 : Math.max(0, (LIVE.moods[m] || 1) - 1), next = LADDER.find(l => n < l[0]), hero = h('div', { className: 'kh' }, h('b', { className: 'kn', textContent: n, 'aria-hidden': 'true' }), h('div', { className: 'kg' })), stage = hero.lastChild;
  lay('secret tagv', hero, h('div', { className: 'xh' }, h('h3', { textContent: `第 ${n} 場。` }), h('p', { textContent: own ? t.line : same ? `${MOODS[m]}。今天有 ${same} 個人跟你一樣。` : MOODS[m] + '。' })),
    h('div', { className: 'xf nx' }, xgo('分享這片牌', () => shareTag(t)), xgo('看我全部的牌', () => { tagAt = null; open_('tag'); }, 'w'), next ? h('p', { textContent: `再 ${next[0] - n} 場，${WIN[next[1]]}。` }) : null));
  Promise.all([loadThree(), tagFonts(t.name + (t.line || ''))]).then(() => { if (stage.isConnected) hang3(stage, { tone: metalOf(t.km), back: drawBack(t, no), front: drawFront(no), fresh }); }).catch(() => stage.append(h('div', { className: 'k2' }, tagCanvas('back', t, no, 560, t.name))));
};
/* 更多：原本的照片牆，六格剩五格 */
DOORS.home = () => { esc(); const tile = (c, src, t, p, f) => h('button', { className: c, onclick: f }, h('img', { src, alt: '' }), h('span', {}, h('b', { textContent: t }), p ? h('small', { textContent: p }) : null));
  lay('home', tile('h1t', 'img/h-zero.jpg?2', '認識 ZERO', '第一次來，先看這個', () => open_('who')),
    h('div', { className: 'h2t' }, tile('', 'img/n-slow.jpg', '跑步知識', '一題一張', () => open_('know')), tile('', 'img/h-race.jpg', '找比賽', '台灣賽事、八大馬', () => open_('races'))),
    h('div', { className: 'h2t' }, tile('', 'img/n-all.jpg', '看照片', '去找自己', () => visit(get('links').相簿連結)), tile('', 'img/h-ask.jpg?2', '問 Crew', '許願、合作都可以', () => open_('note')))); };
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
