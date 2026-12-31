/* ---- 線上的 RECORD TAG ---- 跑一場得一片，也就是集點卡。累計的，中間沒來不會歸零 */
const TAG_DEMO = [];
/* 跑滿幾場拿什麼。真的版本的場數在 Code.gs 的 LADDER，兩邊要一樣 */
const LADDER = [[3, 'half', 'TAG 的一半', 'ZERO 那一面', 'tag'], [5, 'tag', 'TAG 兩面', '另一面刻你的名字', 'tag'], [10, 'band', '頭帶', '一條', 'band'], [15, 'tee', '抽跑衣', '額外的，大概三個月抽一次', 'shirt']];
/* 下一個是什麼，每一頁都用同一句 */
const WIN = { half: '解鎖 TAG 的一半', tag: '刻上你的名字', band: '拿頭帶', tee: '可以抽跑衣' };
let teeSize = 'M', tagName = '';
const tagsNow = () => LIVE ? (LIVE.tog.tags || []) : TAG_DEMO.slice(0, Math.min(TAG_DEMO.length, tog.runs)).map(([id, date, name, km, line]) => ({ id, date, name, km, line: id === 'd' && tog.inMood != null ? MOODS[tog.inMood] + '。' : line }));
const gotNow = () => LIVE ? (LIVE.tog.got || {}) : tog.got;
const etch = (x, t, max) => { const L = []; let s = ''; for (const c of t) { if (x.measureText(s + c).width > max && s) { L.push(s); s = ''; } s += c; } if (s) L.push(s); return L; };
/* 刻在牌上的東西，560×1000。正面是 ZERO 的字和他的號碼，跟背面同一塊金屬；背面是那一天 */
const D = s => `900 ${s}px Archivo,"Noto Sans TC",sans-serif`, Z = (s, w = 700) => `${w} ${s}px "Noto Sans TC",sans-serif`;
const LOGO = new Image(); LOGO.src = 'img/zero-logo.png';
const drawFront = no => x => { if (LOGO.naturalWidth) { const t = h('canvas', { width: 1060, height: Math.round(1060 * LOGO.naturalHeight / LOGO.naturalWidth) }), q = t.getContext('2d'); q.drawImage(LOGO, 0, 0, t.width, t.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = x.fillStyle; q.fillRect(0, 0, t.width, t.height); x.drawImage(t, 42, 420, 476, 476 * t.height / t.width); } x.font = D(34); x.fillText(no || '', 52, 262); x.fillText('ZERO', 52, 892); x.fillText('RUNNING CREW', 52, 936); };
const drawBack = (t, no) => x => { if (t.old) { x.font = D(150); x.fillText('2026', 46, 366, 470); x.font = Z(42); x.fillText('上線前就在', 54, 430, 452); x.fillRect(54, 858, 452, 3); x.font = D(34); x.fillText('ZERO', 52, 930); return; } const d = md(t.date);
  x.font = D(30); x.fillText(t.date.slice(0, 4), 54, 262); x.font = D(118); x.fillText(d.s, 48, 366, 460); let s = 42; x.font = Z(s); while (x.measureText(t.name).width > 452 && s > 26) x.font = Z(s -= 2); x.fillText(t.name, 54, 430, 452);
  x.font = Z(31); etch(x, t.line || '', 440).slice(0, 4).forEach((l, i) => x.fillText(l, 54, 606 + i * 48)); x.fillRect(54, 858, 452, 3);
  x.font = D(56); x.fillText(t.km ? `${t.km}K` : '', 52, 936); x.font = D(30); x.textAlign = 'right'; x.fillText('NO TIME', 506, 936); x.textAlign = 'left'; };
/* 刻名字的那一面：名字撐滿，下面是 ZERO */
const drawName = name => x => { let s = 190; x.font = D(s); while (x.measureText(name).width > 440 && s > 40) x.font = D(s -= 4); x.textAlign = 'center'; x.fillText(name, 280, 540 + s * .36); x.textAlign = 'left'; x.fillRect(54, 858, 452, 3); x.font = D(30); x.fillText('ZERO RUNNING CREW', 54, 926, 452); };
/* 小張的，平面 */
function paintTag(x, side, t, no) {
  const tone = side === 'blank' ? 'silver' : metalOf(t?.km || 0);
  x.save(); x.beginPath(); x.roundRect(4, 4, 552, 992, 70); x.moveTo(320, 100); x.arc(280, 100, 40, 0, 7, true); x.clip('evenodd'); x.fillStyle = METAL[tone]; x.fillRect(0, 0, 560, 1000);
  const g = x.createLinearGradient(0, 0, 420, 1000); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)'); x.fillStyle = g; x.fillRect(0, 0, 560, 1000);
  x.fillStyle = x.strokeStyle = tone === 'silver' ? '#3e4040' : '#f1f1ee'; if (side === 'front') drawFront(no)(x); if (side === 'back') drawBack(t, no)(x); if (side === 'name') drawName(t.name)(x); x.restore();
}
const tagFonts = t => Promise.all([LOGO.decode().catch(() => {}), document.fonts.load(D(60), 'ZERO RUNNING CREW0123456789/KTIME'), document.fonts.load('700 40px "Noto Sans TC"', t)]).catch(() => {});
function tagCanvas(side, t, no, w, alt) { const c = h('canvas', { width: w, height: Math.round(w / .56), role: 'img', 'aria-label': alt || '' }), go = () => { const x = c.getContext('2d'); x.setTransform(w / 560, 0, 0, w / 560, 0, 0); x.clearRect(0, 0, 560, 1000); paintTag(x, side, t, no); }; go(); tagFonts(t ? t.name + (t.line || '') : '').then(go); return c; }
let tagAt = null;
function openTag(fresh, keepY) {
  $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); };
  const y = keepY ? $('ov').scrollTop : 0, T = tagsNow(), no = togNow().no, n = T.length, got = gotNow(), ready = LADDER.find(l => l[1] !== 'half' && n >= l[0] && !got[l[1]]), next = LADDER.find(l => n < l[0]), i = tagAt = Math.max(0, Math.min(T.length - 1, tagAt ?? T.length - 1)), t = T[i], slots = Math.max(LADDER.at(-1)[0], n);
  const say = t ? `${md(t.date).s} ${t.name}，${t.km} 公里${t.line ? `，${t.line.replace(/。$/, '')}` : ''}` : '空白的牌', err = h('p', { className: 'ge', role: 'alert' });
  const hero = h('div', { className: 'kh' }, h('b', { className: 'kn', textContent: no || '0', 'aria-hidden': 'true' }), h('div', { className: 'kg' })), stage = hero.lastChild; let turn = null;
  const flat = () => stage.append(h('div', { className: 'k2' }, tagCanvas(t ? 'back' : 'blank', t, no, 560, say)));
  const flip = h('button', { className: 'kt', textContent: t ? '翻面' : '轉一下', 'aria-label': `${say}。翻面`, onclick: () => { turn?.(); buzz(15); } });
  const claim = async (b, k, v) => { b.disabled = true; try { if (LIVE) await LIVE.claim(k, v); else keepTog({ got: { ...got, [k]: v } }); buzz([40, 40, 120]); openTag(false, true); } catch (e) { b.disabled = false; err.textContent = e.say || '沒送出去，再按一次。'; } };
  const nameIn = h('input', { maxLength: 12, placeholder: '最多 12 個字', 'aria-label': '要刻的名字', value: tagName, oninput: e => { tagName = e.target.value; paintName(); } });
  const take = ready && { tag: () => [h('h3', { textContent: '五場了，刻上你的名字' }), h('p', { textContent: '刻了就不能改，先看一下上面的樣子。' }), nameIn, xgo('就刻這個', e => { if (!tagName.trim()) return void (err.textContent = '先寫名字，暱稱也可以。'); claim(e.target, 'tag', tagName.trim()); }, 'k')],
    band: () => [h('h3', { textContent: '十場了，頭帶是你的' }), h('p', { textContent: '下次來的時候拿給你。' }), xgo('我要頭帶', e => claim(e.target, 'band', '1'), 'k')],
    tee: () => [h('h3', { textContent: '十五場了，可以抽跑衣' }), h('p', { className: 'ks' }, '我穿', word('tee-size', '尺寸', teeSize, ['XS', 'S', 'M', 'L', 'XL'].map(z => [z, z]), v => { teeSize = v; openTag(false, true); })), h('p', { textContent: '大概三個月抽一次，抽到 Crew 會跟你說。' }), xgo('我要抽', e => claim(e.target, 'tee', teeSize), 'k')] }[ready[1]]();
  /* 真的那片 TAG 的兩面：三場亮一面，五場亮兩面 */
  const side = (on, need, what, cv) => h('div', { className: on ? 'on' : '' }, on ? cv : h('i', {}, h('b', { textContent: need }), '場'), h('span', { textContent: what })), nm = h('div', { className: 'nmv' }), paintName = () => nm.replaceChildren(tagCanvas('name', { name: got.tag || tagName.trim() || '你的名字', km: 0 }, no, 300, '刻你名字的那一面')); if (n >= 5) paintName();
  const two = h('div', { className: 'tw' }, side(n >= 3, 3, 'ZERO 這一面', n >= 3 ? tagCanvas('front', null, no, 300, 'ZERO 的那一面') : null), side(n >= 5, 5, '刻你名字的這一面', nm));
  lay('secret tagv', hero, h('div', { className: 'xh' }, h('h3', { textContent: t ? (fresh ? '刻好了。' : '你來過，它就在。') : '這片是你的。' }), h('p', { textContent: t ? `第 ${i + 1} 片，${t.name}` : '現在是空白的。跑完第一場，就刻上去。' })), flip,
    h('div', { className: 'kl', role: 'group', 'aria-label': '你的每一片' }, Array.from({ length: slots }, (_, k) => T[k] ? h('button', { 'aria-pressed': k === i, 'aria-label': `${md(T[k].date).s} ${T[k].name}`, onclick: () => { tagAt = k; openTag(false, true); } }, tagCanvas('back', T[k], no, 168)) : (() => { const l = LADDER.find(l => l[0] === k + 1), e = h('i', { className: l ? 'gift' : '' }, l ? null : String(k + 1)); if (l) e.append(svg(ICONS[l[4]]), h('small', { textContent: { half: '一半', tag: '兩面', band: '頭帶', tee: '抽跑衣' }[l[1]] })); return e; })())),
    (LIVE ? LIVE.tog.old : n) ? h('div', { className: 'ko' }, tagCanvas('back', { old: true, name: '上線前就在', km: 0 }, no, 168, '上線前就在的紀念款'), h('div', {}, h('b', { textContent: '上線前就在' }), h('p', { textContent: '還沒有這些的時候，你就來了。這片不算場數。' }))) : null,
    two, h('div', { className: 'tn' }, take || [h('h3', { textContent: next ? `再 ${next[0] - n} 場，${WIN[next[1]]}` : '十五場，都解鎖了。' }), h('p', { textContent: next ? '中間休息也沒關係，不會重算。' : '你已經是老朋友了。' })], err),
    h('ol', { className: 'kr' }, LADDER.map(l => { const st = l[1] === 'half' && n >= 3 ? '解鎖了' : got[l[1]] ? '記下來了' : n >= l[0] ? '到了' : `差 ${l[0] - n} 場`, e = h('li', { className: got[l[1]] || (l[1] === 'half' && n >= 3) ? 'on' : n >= l[0] ? 'now' : '' }, h('b', { textContent: l[0] }), h('span', {}, l[2], h('small', { textContent: got.tee && l[1] === 'tee' ? `${got.tee} 號` : got.tag && l[1] === 'tag' ? got.tag : l[3] })), h('em', { textContent: st })); return e; })),
    h('div', { className: 'xf' }, t ? xgo('分享這片牌', () => shareTag(t)) : null, LIVE ? (t ? null : xgo('看下一場', () => open_('going'))) : [xgo(T.length < TAG_DEMO.length ? '示範：跑完一場' : '示範：跑滿十五場了', () => { if (tog.runs >= TAG_DEMO.length) return; keepTog({ runs: tog.runs + 1 }); tagAt = null; buzz([20, 40, 20, 40, 20, 40, 120]); tell('刻好了'); openTag(true); }, 'w'), T.length ? xgo('示範：從空白開始', () => { keepTog({ runs: 0, got: {}, inMood: null }); tagAt = null; openTag(); }, 't') : null],
      xsay('每一片都刻 NO TIME，因為 ZERO 不計時。' + (LIVE ? '' : '示範：場次和句子是編的。'))));
  Promise.all([loadThree(), tagFonts(t ? t.name + (t.line || '') : '')]).then(() => { if (!stage.isConnected) return; turn = hang3(stage, { tone: t ? metalOf(t.km) : 'silver', back: t && drawBack(t, no), front: drawFront(no), blank: !t, fresh }); }).catch(flat);
  $('ov').scrollTop = y; const on = $('ov').querySelector('.kl [aria-pressed=true]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 120;
}
/* 限動大小的圖，用長按存，LINE 裡也能用 */
async function tagImage(t, no) {
  await tagFonts(t.name + (t.line || '')); const c = h('canvas', { width: 1080, height: 1920 }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = '#111'; x.font = D(560); x.textAlign = 'center'; x.save(); x.translate(540, 1700); const w = x.measureText(no).width; x.scale(1000 / w, 1000 / w); x.fillText(no, 0, 0); x.restore();
  if (gl3) { const G = gl3, k = G.R.getPixelRatio(); G.R.setPixelRatio(1); G.R.setSize(1080, 1920, false); G.C.aspect = 1080 / 1920; G.C.position.z = 21; G.C.updateProjectionMatrix(); G.spin.rotation.y = -.32; G.swing.rotation.z = 0; engrave(G.A, metalOf(t.km), drawBack(t, no)); G.R.render(G.S, G.C); x.drawImage(G.R.domElement, 0, 0); G.C.position.z = 16; G.R.setPixelRatio(k); }
  else { x.save(); x.translate(204, 380); x.scale(1.2, 1.2); paintTag(x, 'back', t, no); x.restore(); }
  x.fillStyle = '#111'; x.font = D(34); x.textAlign = 'left'; x.fillText('ZERO RUNNING CREW', 70, 1840);
  $('ov').onkeydown = e => { if (e.key === 'Escape') openTag(); };
  lay('secret tagv', h('div', { className: 'xh' }, h('h3', { textContent: '長按圖片，存起來' }), h('p', { textContent: '剛好是限動的大小。' })), h('div', { className: 'ki' }, h('img', { src: c.toDataURL('image/jpeg', .92), alt: `${md(t.date).s} ${t.name}的 RECORD TAG` })), h('div', { className: 'xf' }, xgo('回去', () => openTag(), 'w')));
}
DOORS.tag = () => { tagAt = null; openTag(); };
