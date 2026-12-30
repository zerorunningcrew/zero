/* ---- 丟紙條 ---- 跑完的心得、想跑的地方、想說的話。這裡是示範，只記在自己的手機 */
const NOTES = [
  { id: 'run', t: '剛跑完', s: '跟腳有關的事', q: '今天的腳，想說什麼？', c: ['還可以再跑', '剛剛好', '它不想理我', '鐵腿了', '好久沒這麼喘', '笑到忘記痠'], p: '哪一段最好玩？' },
  { id: 'wish', t: '下一場想跑', s: '這題你來出', q: '下一場，你來出題', c: ['玩遊戲', '跑去吃東西', '看夜景', '看日出', '跑遠一點', '拜託慢一點', '帶狗一起', '下雨也跑'], p: '想跑去哪？想跟誰跑？' },
  { id: 'learn', t: '想學的事', s: '跑步的疑問都可以', q: '你最想知道哪個？', c: ['怎麼不那麼喘', '怎麼跑久一點', '跑完怎麼放鬆', '膝蓋怎麼顧', '鞋子怎麼選', '第一場比賽'], p: '或是你自己的問題' },
  { id: 'make', t: '想一起做的東西', s: '衣服、貼紙、一面牆', q: '下次，我們做什麼？', c: ['跑衣', '頭帶', '襪子', '貼紙', '紅包袋', '絹印', '畫一面牆'], p: '長什麼樣子？上面寫什麼？' },
  { id: 'thanks', t: '想謝謝一個人', s: '我們幫你跟他說', q: '你想謝謝誰？', c: ['陪我跑最後面的人', '幫我加油的人', '幫大家拍照的人', '第一個跟我講話的人'], p: '他做了什麼？' },
  { id: 'fix', t: '哪裡怪怪的', s: '說了不會被記仇', q: '哪裡可以更好？', c: ['集合找不到', '跑太快了', '跑太慢了', '等太久', '不敢跟人講話', '訊息太多'], p: '發生什麼事？' },
  { id: 'say', t: '就是想說', s: '一個表情也收', q: '說吧，我們在聽', c: ['今天很開心', '今天有點悶', '好想跑步', '好懶得跑', '沒事，打個招呼'], p: '一句話、一個字，都可以。' }];
let notesIn = 0; try { notesIn = +localStorage.getItem('zero-notes-v1') || 0; } catch (e) {}
/* 真的摺：下半往上摺，右半往左摺，剩一小張，掉進投遞口 */
async function foldIn(paper, slot) {
  const o = $('ov'), R = o.getBoundingClientRect(), p = paper.getBoundingClientRect(), s = slot.firstChild.getBoundingClientRect(), w = p.width, hh = p.height / 2, x = p.left - R.left, y = p.top - R.top;
  const box = (l, t, ww, h1, c = '') => { const e = h('div', { className: 'fq ' + c }); e.style.cssText = `left:${l}px;top:${t}px;width:${ww}px;height:${h1}px`; return e; };
  const L = h('div', { className: 'fl', 'aria-hidden': 'true' }); L.style.cssText = `top:${o.scrollTop}px;height:${Math.min(R.height, s.top - R.top + 1)}px`;
  const copy = up => { const c = paper.cloneNode(true); c.querySelector('textarea').value = paper.querySelector('textarea').value; c.inert = true; c.style.cssText = `position:absolute;left:0;top:${up}px;width:${w}px;height:${p.height}px;margin:0;box-shadow:none`; return h('div', { className: 'ff' }, c); };
  const run = (e, k, ms, ease) => e.animate(k, { duration: ms, easing: ease, fill: 'forwards' }).finished;
  const top = box(x, y, w, hh), bot = box(x, y + hh, w, hh, 'fb'); top.append(copy(0)); bot.append(copy(-hh), h('div', { className: 'ff bx' })); L.append(top, bot); o.append(L); paper.style.visibility = 'hidden';
  buzz(20); await run(bot, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], 620, 'cubic-bezier(.5,0,.3,1)');
  const l = box(x, y, w / 2, hh, 'pg'), r = box(x + w / 2, y, w / 2, hh, 'fr2'); r.append(h('div', { className: 'ff pg' }), h('div', { className: 'ff bx by' })); L.replaceChildren(l, r);
  buzz(20); await new Promise(f => setTimeout(f, 110)); await run(r, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], 560, 'cubic-bezier(.5,0,.3,1)');
  const k = box(x, y, w / 2, hh, 'pg pk'); L.replaceChildren(k); const dx = R.width / 2 - (x + w / 4), dy = L.offsetHeight - y;
  await new Promise(f => setTimeout(f, 120)); await run(k, [{ transform: 'none' }, { transform: `translate(${dx}px,-14px) rotate(-5deg) scale(.72)` }], 380, 'cubic-bezier(.3,0,.2,1)');
  await run(k, [{ transform: `translate(${dx}px,-14px) rotate(-5deg) scale(.72)` }, { transform: `translate(${dx}px,${dy}px) rotate(1deg) scale(.72)` }], 520, 'cubic-bezier(.6,0,.9,.7)'); buzz([30, 50, 70]); L.remove();
}
function openNote(id) {
  $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  const slot = h('div', { className: 'ns' }, h('i'), h('span', { textContent: 'ZERO 收' })), n = NOTES.find(x => x.id === id);
  if (!n) { lay('note', h('div', { className: 'nh' }, h('h3', { textContent: '有什麼\n話想說？' }), h('p', { textContent: '好的、壞的、亂想的，都收。' })), h('div', { className: 'nl' }, NOTES.map(x => h('button', { onclick: () => openNote(x.id) }, h('b', { textContent: x.t }), h('span', { textContent: x.s })))), slot); return; }
  const picked = new Set(), txt = h('textarea', { rows: 4, maxLength: 300, placeholder: n.p, 'aria-label': n.p }), name = h('input', { type: 'checkbox' }), msg = h('p', { className: 'ne', role: 'status' });
  const chips = h('div', { className: 'nc' }, n.c.map(c => h('button', { type: 'button', textContent: c, 'aria-pressed': false, onclick: e => { picked.has(c) ? picked.delete(c) : picked.add(c); e.target.setAttribute('aria-pressed', picked.has(c)); msg.textContent = ''; } })));
  const paper = h('div', { className: 'np' }, h('h4', { textContent: n.q }), n.c.length ? chips : null, txt, h('label', {}, name, '寫上我的名字，想收到回覆就勾'));
  const go = h('button', { className: 'ng', textContent: '摺起來，丟進去', onclick: async () => {
    if (!picked.size && !txt.value.trim()) { msg.textContent = '紙條還是空的，寫一個字也可以。'; return; }
    go.disabled = true; msg.textContent = '';
    if (LIVE) try { await LIVE.note({ kind: n.t, picks: [...picked].join('、'), text: txt.value.trim(), named: name.checked }); } catch (e) { go.disabled = false; msg.textContent = e.say || '沒丟進去，再按一次。字還在。'; return; }
    msg.textContent = ''; go.style.visibility = 'hidden';
    notesIn++; try { localStorage.setItem('zero-notes-v1', notesIn); } catch (e) {}
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (still ? Promise.resolve() : foldIn(paper, slot).catch(() => {})).then(() => { if (!paper.isConnected || $('ov').hidden) return; const again = h('button', { className: 'ng', textContent: '再丟一張', onclick: () => openNote() });
      lay('note', h('div', { className: 'nh done' }, h('h3', { textContent: '咚。收到了。' }), h('p', { textContent: name.checked ? '有寫名字，Crew 看完會回你。' : '沒寫名字，紙條上不會記是誰。' }), LIVE ? null : h('p', { className: 'nd', textContent: `示範：你丟過 ${notesIn} 張，還不會真的送出。` }), again, h('button', { className: 'ng w', textContent: '關掉', onclick: shut })), slot); again.focus({ preventScroll: true }); });
  } });
  lay('note', h('button', { className: 'nb', textContent: '← 換一張', onclick: () => openNote() }), h('div', { className: 'nw' }, paper, go, msg), slot);
}
DOORS.note = k => openNote(k);
