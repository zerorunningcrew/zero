'use strict';
/* 按下去才打開的兩樣東西：認識 ZERO 的牌、八大馬的集章本 */
Object.assign(ICONS, {
  cards: 'M8 3.5h11.5v15H8zM8 6 4 7l3.5 14.5L16 19.5M13.7 8c-1.6 0-2.3 1.3-2.3 3s.7 3 2.3 3 2.3-1.3 2.3-3-.7-3-2.3-3z',
  globe: 'M12 3a9 9 0 1 0 .01 0zM3 12h18M12 3c-5.5 5-5.5 13 0 18M12 3c5.5 5 5.5 13 0 18',
});
/* 認識 ZERO：一頁回答一個新朋友會問的問題。[照片, 替代文字, 大字, 小字, 什麼時候] */
const STORY = [
  ['img/st-3.jpg', '晚上在拱門下的大合照', '台北的跑團，\n一起從零開始。', '不用很會跑，也不用先認識誰。', 'ZERO 是什麼'],
  ['img/da-4.jpg', '晚上的街道，跑者從燈光前經過', '週四晚上，\n週日早上。', '週四通常 20:00，週日 8:00 或 9:00。', '什麼時候跑'],
  ['img/da-3.jpg', '四個人沿著白牆跑步', '圓山、大稻埕、\n中正紀念堂。', '偶爾會換地方，集合點寫在每一場裡。', '在哪裡跑'],
  ['img/st-8.jpg', '早上逆光，跑者的背影', '大多 5 到 10K，\n速度你自己選。', '報名時選 Easy、Chill 或 Fast。最慢的 Easy 是每公里 6 分半以上。', '要跑多遠'],
  ['img/da-2.jpg', '集合時，前面有人舉手', '目前每一場\n都免費。', '每場有名額，先報名。帶跑鞋、水和手機就好。', '要花多少錢'],
  ['img/da-6.jpg', '兩個穿外套的女生背影', '有時候玩遊戲，\n有時候去喝咖啡。', '跟伯朗咖啡、山衣丁、KPLUS 都一起辦過。', '除了跑步'],
  ['img/da-7.jpg', '很多張活動照片', '跑三場，\n刻一片你的名牌。', '五場拿頭帶，十場換你帶路，十五場拿跑衣。中間休息不會重算。', '來了會有什麼'],
  ['img/st-2.jpg', '一個人坐在晚上的路邊，背對鏡頭', '一個人來，\n也可以。', '挑一場時間剛好的，報名就好。', '第一次來']];
/* 試算表改過的會蓋掉上面這份。照片先用存在網站上的那張 */
let STORY_ = null, KNOW = [], IG = [], PICS = {};
const pic = i => PICS[i] || (/^ig:/.test(i || '') ? '' : i);
const story = () => STORY_ ? STORY_.map(x => [pic(x.i) || 'img/st-2.jpg', '', x.t, x.p, x.w]) : STORY;
const ASKED = [['要錢嗎？', '不用，目前每一場都免費。'], ['下雨怎麼辦？', '當天打「今天跑不跑」，這裡會說。'], ['臨時不能去呢？', '到報名頁取消就好，不用解釋。下次再來。']];
/* 給想合作的店家和品牌 */
const TOGETHERS = [['伯朗咖啡', '跑完走進店裡，一起喝一杯。'], ['山衣丁選物店', '從店門口出發，玩一場外星抓人。'], ['KPLUS', '每個月的 RIDE & RUN。']];
const OFFER = [['跑完，去你店裡', '路線終點就是你家門口。'], ['讓大家用用看', '新鞋、補給、衣服，跑一趟最知道。'], ['設計一場遊戲', '把你的品牌變成一個任務，不是一面布條。'], ['做一個東西', '跑牌、衣服、貼紙，做一個大家想留著的。']];
const away = t => { if (!LIVE) shut(); talk(t); };
const into = p => open_(p);
const MAJORS = [
  { id: 'tokyo', n: '東京', en: 'TOKYO', d: '2027-03-07', f: '一開跑就是大約 5 公里的緩下坡。', e: '抽籤、慈善名額、旅行社' },
  { id: 'boston', n: '波士頓', en: 'BOSTON', d: '2027-04-19', f: '1897 年就開始跑。32 公里附近有一段心碎坡。', e: '要有達標成績，或慈善名額、旅行社。沒有一般抽籤' },
  { id: 'london', n: '倫敦', en: 'LONDON', d: '2027-04-24', d2: '2027-04-25', f: '2027 年第一次分兩天跑。', e: '抽籤、成績、慈善名額、旅行社' },
  { id: 'capetown', n: '開普敦', en: 'CAPE TOWN', d: '2027-05-23', f: '2027 年新加入，非洲第一場。七大馬從這年變成八大馬。', e: '抽籤、慈善名額、旅行社' },
  { id: 'sydney', n: '雪梨', en: 'SYDNEY', d: '2027-08-29', f: '跑過港灣大橋，終點在歌劇院。', e: '抽籤、慈善名額、旅行社' },
  { id: 'berlin', n: '柏林', en: 'BERLIN', d: '2027-09-26', f: '很平，轉彎少，世界紀錄常在這裡破。', e: '抽籤、成績、慈善名額、旅行社' },
  { id: 'chicago', n: '芝加哥', en: 'CHICAGO', d: '2027-10-10', f: '起點和終點在同一座公園，路很平。', e: '抽籤、成績、慈善名額、旅行社' },
  { id: 'newyork', n: '紐約', en: 'NEW YORK', d: '2027-11-07', f: '五個行政區都跑到，最後進中央公園。', e: '抽籤、成績、慈善名額、旅行社' },
];
let got8 = {}; try { got8 = JSON.parse(localStorage.getItem('zero-majors-v1')) || {}; } catch (e) {}
/* 接上 LINE 以後由 mini.js 填進來；預覽頁是 null，走示範 */
/* LIVE 在 live.js */
const visit = u => { if (/^https:\/\//.test(u || '')) LIVE ? LIVE.open(u) : window.open(u, '_blank', 'noopener'); };
const xsay = t => h('p', { className: 'gs', textContent: t });
const xgo = (t, f, c = '') => h('button', { className: 'xb ' + c, textContent: t, onclick: f });
/* 標題上面的一行英文。只有標題有，內文不翻 */
let enOn = true;
const EN = [[/你來過，它就在/, 'You were there.'], [/這片是你的/, 'This one is yours.'], [/刻好了/, 'It’s in the metal.'], [/帶路$/, 'Your vote, their run.'], [/還沒有人帶路/, 'Who’s next?'], [/帶著什麼來/, 'What did you bring?'], [/丟一張紙條/, 'Drop a note.'], [/收到了/, 'Got it.'], [/不是只有你/, 'Not just you.'], [/還好你來了/, 'Glad you came.'], [/跑完八大馬/, 'Eight cities, one crew.'], [/跑哪一場/, 'Pick a run.'], [/幫你什麼/, 'Ask us anything.'], [/話想說/, 'Drop a note.'], [/去哪跑/, 'Your pick, our run.'], [/等你來想/, 'Who’s next?'], [/一起來$/, 'Bring someone.'], [/大家會記得的/, 'Let’s make something.'], [/跑哪？$/, 'Pick a start line.'], [/一句話給你/, 'Someone left you this.'], [/在這裡等你/, 'Go. It’ll wait.'], [/你回來了/, 'Welcome back.'], [/給下一個人/, 'Pass it on.'], [/傳出去了/, 'On its way.'], [/拆開你的了/, 'Someone found it.'], [/哪裡跑/, 'Where to?']];
const addEn = o => { if (enOn) o.querySelectorAll('.xh h3,.nh h3,.ci h3,.ce h3,.mh h3,.cap h3').forEach(e => { const m = EN.find(x => x[0].test(e.textContent)); if (m) e.before(h('span', { className: 'en', lang: 'en', textContent: m[1] })); }); };
/* 選項寫成一句話，紅字可以換 */
function word(id, label, now, opts, on) {
  const x = h('select', { id, 'aria-label': label }, opts.map(([v, t]) => h('option', { value: v, textContent: t }))); x.value = now;
  x.onchange = () => { on(x.value); $(id)?.focus({ preventScroll: true }); };
  return h('span', { className: 'rw' }, h('u', { textContent: opts.find(o => o[0] === now)[1], 'aria-hidden': 'true' }), x);
}
const shut = () => { if (LIVE) return LIVE.close(); $('ov').hidden = true; $('ov').replaceChildren(); $('menu').querySelector('button')?.focus({ preventScroll: true }); };
const DOORS = { who: openWho, majors: () => openMajors(), races: () => openRaces() };
function lay(cls, ...c) { const o = $('ov'); o.className = cls; o.replaceChildren(h('button', { className: 'ox', textContent: stack.length > 1 ? '返回' : '關閉', onclick: shut }), ...c.flat(2).filter(x => x != null)); addEn(o); o.hidden = false; o.scrollTop = 0; }
/* ---- 認識 ZERO ---- 點右邊下一張，左邊上一張，按住會停 */
function openWho() {
  const STORY = story(), N = STORY.length, still = matchMedia('(prefers-reduced-motion: reduce)').matches, SEC = 6200; let i = -1, left = 0, t0 = 0, tm = 0, down = 0;
  const bars = h('div', { className: 'sb', 'aria-hidden': 'true' }, STORY.map(() => h('i', {}, h('u')))), box = h('div', { className: 'sg' });
  STORY.slice(0, 3).forEach(x => { new Image().src = x[0]; });
  const stop = () => { clearTimeout(tm); left -= performance.now() - t0; box.classList.add('hold'); bars.classList.add('hold'); };
  const run = () => { box.classList.remove('hold'); bars.classList.remove('hold'); clearTimeout(tm); if (still || i >= N - 1) return; t0 = performance.now(); tm = setTimeout(() => { if (box.isConnected && !$('ov').hidden) go(1); }, Math.max(300, left)); };
  const go = d => { const j = Math.max(0, Math.min(N - 1, i + d)); if (j === i) return; i = j; left = SEC; const [src, alt, t, p, when] = STORY[i];
    if (STORY[i + 1]) new Image().src = STORY[i + 1][0];
    const s = h('div', { className: 'sc' }, h('img', { src, alt, draggable: false }), h('div', { className: 'sx' }, h('em', { textContent: when }), h('h3', {}, t.split('\n').map(l => h('span', { textContent: l }))), p ? h('p', { textContent: p }) : null, i === N - 1 ? h('div', { className: 'se' }, h('button', { textContent: '我想參加', onclick: () => open_('about') }), h('button', { textContent: '看下一場', onclick: () => away('活動') })) : null));
    const old = [...box.children]; box.append(s); setTimeout(() => old.forEach(e => e.remove()), still ? 0 : 420);
    [...bars.children].forEach((b, k) => b.className = k < i ? 'full' : k === i ? 'now' : ''); skip.hidden = i === N - 1; $('ov').classList.toggle('last', i === N - 1); tell(t.replace('\n', '') + (p || '')); run(); };
  const tap = (d, name) => h('button', { className: d < 0 ? 'sl' : 'sr2', 'aria-label': name, onpointerdown: () => { down = performance.now(); stop(); }, onpointerup: run, onpointercancel: run, onpointerleave: () => { if (down) run(); }, oncontextmenu: e => e.preventDefault(), onclick: e => { const held = e.detail && performance.now() - down > 350; down = 0; if (!held) go(d); } });
  const skip = h('button', { className: 'sk', textContent: '跳過，直接看怎麼參加 →', onclick: () => open_('about') });
  lay('story', box, tap(-1, '上一張'), tap(1, '下一張'), bars, skip);
  $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  go(1);
}
const esc = () => { $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); }; };
/* 第一次來：先讓他看到人，再給這場的資訊，然後一件一件講他怕的事 */
const FEARS = [['img/n-meet.jpg', '沒有認識的人', '跟旁邊的人說「我第一次來」，就聊開了。', '跑者的背影，前面有人在揮手'], ['img/n-slow.jpg', '怕跟不上', '用自己的速度就好。累了就走，想停就停。', '大家用自己的速度跑，照片是晃的'], ['img/n-after.jpg', '跑完要幹嘛', '一起拍張照，聊一下。想先走也可以。', '跑完，大家在拱門下合照']];
const crowd = () => { const L = goList(), f = L.filter(x => x.f && !x.me).length; return L.length ? `${L.length} 人${f ? `，${f} 個第一次` : ''}` : ''; };
const demoTag = t => t && !LIVE ? t + '（示範）' : t;
DOORS.about = () => { esc(); const ev = nextEvent(), d = ev && md(ev.date), easy = events().find(e => e !== ev && !(e.date && daysTo(e.date) < 0) && e.name.includes('新手')), who = demoTag(ev && crowd());
  const row = (k, v, f) => v ? h('li', {}, h('b', { textContent: k }), f ? h('button', { textContent: v + ' →', onclick: f }) : h('span', { textContent: v })) : null;
  lay('about', h('div', { className: 'n1' }, h('img', { src: 'img/n-all.jpg', alt: '晚上，大家在路燈下一起跑' }), h('div', {}, h('h3', { textContent: '一個人來，\n也可以。' }), h('p', { textContent: '這裡每個人，都有第一次。' }))),
    h('div', { className: 'n2' }, h('h4', { textContent: ev ? `最近一場，${ev.name}` : '最近一場' }), h('b', { className: 'nd', textContent: ev ? d.s : '還在排' }),
      ev ? h('ul', {}, row('時間', `週${d.w} ${ev.time || '，幾點還沒定'}`), row('多遠', ev.distance), row('在哪', ev.place || '還沒公布，會先在這裡說', ev.place && (() => visit(mapUrl(ev)))), row('費用', '免費'), row('帶什麼', '跑鞋、水、手機'), row('誰會去', who, who && (() => into('going')))) : h('p', { textContent: '排好會先在這裡說。' }),
      ev ? h('div', { className: 'n2b' }, notYet(ev) ? xgo('我想去', () => { goPick.first = true; into('going'); }) : xgo('報名', () => visit(get('links').報名連結)), xgo('揪朋友一起', invite, 'w')) : null, notYet(ev) ? h('p', { textContent: `${openSay(ev)}。先說一聲，開了再來留位子。` }) : null,
      ev && easy ? h('p', { className: 'ne2' }, h('b', { textContent: '想先跑短一點的？' }), `${easy.name}${easy.distance ? ' ' + easy.distance : ''}${easy.ok ? `，${md(easy.date).s}。` : '，定了會在這裡說。'}`) : null),
    h('div', { className: 'n3' }, h('h4', { textContent: '你可能在想' }), FEARS.map(([i, t, p, alt]) => h('section', {}, h('img', { src: i, alt, loading: 'lazy' }), h('h3', { textContent: t }), h('p', { textContent: p })))),
    h('div', { className: 'qa' }, h('h4', { textContent: '還有這些' }), ASKED.map(([q, a]) => h('details', {}, h('summary', { textContent: q }), h('p', { textContent: a })))),
    h('div', { className: 'xf' }, h('p', { textContent: '沒寫到的，再小都可以問。' }), xgo('問 Crew', () => away('找 Crew'), 'w')));
};
const albumOf = k => { const u = get('links').相簿連結; return u && u.includes('/photos') ? u.split('#')[0] + '#' + k : u; };
/* 來過的人：找自己、下一場誰會去、自己累積的、下一場他來選 */
DOORS.back = () => { esc(); const ev = nextEvent(), d = ev && md(ev.date), m = MONTHS[0], [last, day] = m.go[0], n = tagsNow().length, next = LADDER.find(l => n < l[0]);
  const tile = (src, t, p, f, alt = '') => h('button', { onclick: f }, h('img', { src, alt }), h('span', {}, h('b', { textContent: t }), h('small', { textContent: p })));
  lay('home back', h('button', { className: 'h1t', onclick: () => visit(albumOf(day)) }, h('img', { src: m.hero, alt: '' }), h('span', {}, h('small', { textContent: last }), h('b', { textContent: '這裡面有你嗎？' }), h('small', { textContent: '去找自己的照片 →' }))),
    h('div', { className: 'bk1' }, h('div', {}, h('small', { textContent: ev ? `下一場，${ev.name}` : '下一場' }), h('b', { textContent: ev ? d.s : '還在排' }), h('small', { textContent: ev ? goList().length ? demoTag(`${goList().length} 個人要去`) : '還沒有人說要去，你先？' : '排好會先在這裡說' })), ev ? xgo('我也要去', () => into('going')) : null),
    h('div', { className: 'h2t' }, tile('img/n-tag.jpg', n ? `你有 ${n} 片` : '你的第一片', next ? `再 ${next[0] - n} 場，${{ tag: '刻一片真的', band: '拿頭帶', route: '換你帶路', tee: '拿跑衣' }[next[1]]}` : '十五場，都拿到了', () => into('tag')), tile('img/go-town.jpg', '下一場跑哪', '你來選', () => into('together'))),
    h('div', { className: 'bk2' }, h('button', { textContent: '揪朋友一起', onclick: invite }), h('button', { textContent: '有什麼話想說', onclick: () => into('note') })));
};
/* ---- 揪朋友 ---- 接上 LINE 直接選朋友；預覽頁先看他會收到什麼 */
const invite = () => open_('invite');
async function send_(e) {
  const b = e?.target?.closest('button'), t = b?.textContent, flash = x => { if (b && !b.querySelector('img')) { b.textContent = x; setTimeout(() => b.textContent = t, 2400); } };
  try { if (await LIVE.share(nextEvent())) flash('傳出去了'); } catch (x) { flash('傳不出去，截圖給他'); }
}
/* 這一場：先看清楚是什麼，再決定要去還是要揪人。按鈕固定在下面。從揪朋友進來，傳給朋友放前面 */
const showEvent = pal => { esc(); const ev = pal ? nextEvent() : soonEvent(), d = ev && md(ev.date), n = ev ? daysTo(ev.date) : 9;
  const row = (k, v, f) => v ? h('li', {}, h('span', { textContent: k }), f ? h('button', { textContent: v + ' →', onclick: f }) : v) : null;
  const now = !ev ? null : ev.off ? '停跑，不延期' : n > 1 ? null : ev.go ? '照跑' : '目前沒有停跑';
  const share = c => xgo('傳給朋友', x => send_(x), c), join = c => ev.off ? xgo('看下一場', () => { LIVE.open(LINKS.報名連結); }, c) : notYet(ev) || n < 1 ? xgo(n < 1 ? '誰會去' : '我也要去', () => open_('going'), c) : xgo('去報名', () => visit(LINKS.報名連結), c);
  lay('inv', h('div', { className: 'vh' }, h('img', { src: `img/${evPic(ev)}.jpg`, alt: '' }), h('span', { textContent: !ev ? 'ZERO，台北的跑團' : n < 1 ? '就是今天' : n < 2 ? '明天見' : '下一場' }), h('h3', { textContent: ev ? ev.name : '下一場還在排' }), ev ? h('b', { textContent: `${d.s}（${d.w}）${ev.time || ''}` }) : null),
    ev ? h('ul', { className: 'vl' + (ev.off ? ' off' : '') }, row(n < 1 ? '今天' : n < 2 ? '明天' : '這場', now), row('玩什麼', ev.teach), row('多遠', ev.distance), row('在哪', ev.place || '還沒公布，會先在這裡說', ev.place && (() => visit(mapUrl(ev)))), row('費用', '免費'), row('帶什麼', '跑鞋、水、手機'), row('報名', n < 0 ? '' : notYet(ev) ? (ev.open ? `${mdOf2(ev.open)} 開放` : '還沒開放，會先在這裡說') : '現在可以報名')) : h('ul', { className: 'vl' }, h('li', { className: 'one' }, '排好會先在這裡說。你想去哪裡跑？')),
    h('div', { className: 'vb' }, !ev ? [xgo('我想去⋯⋯', () => open_('note', 'wish')), share('w')] : pal ? [share(''), join('w')] : ev.off ? [join('')] : [join(''), share('w')], ev && !ev.off ? h('small', { textContent: '朋友會收到這場的照片、日期和玩法。' }) : null));
};
DOORS.invite = () => showEvent(true); DOORS.event = () => showEvent(false);
const mapUrl = ev => 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query: ev.place });
/* 還沒開放報名 */
/* 沒填開放報名日，就當作還沒開放 */
const notYet = ev => !!ev && (!ev.open || daysTo(ev.open) > 0), openSay = ev => ev.open ? `${mdOf2(ev.open)} 開放報名` : '還沒開放報名，會先在這裡說', mdOf2 = s => s.split('-').slice(1).map(Number).join('/');
/* 加到行事曆：開 Google 日曆，先填好 */
const calUrl = ev => { const [H, M] = (ev.time || '9:00').replace(/[^\d:]/g, '').split(':').map(Number), day = ev.date.replaceAll('-', ''), p = n => String(n).padStart(2, '0'); return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `ZERO ${ev.name}`, dates: `${day}T${p(H || 9)}${p(M || 0)}00/${day}T${p(Math.min(23, (H || 9) + 2))}${p(M || 0)}00`, ctz: 'Asia/Taipei', location: ev.place || '', details: '帶跑鞋、水、手機。到了跟 Crew 說一聲。' }); };
/* 更多：六格，跟預覽一樣。八大馬在「找比賽」裡 */
DOORS.home = () => { esc();
  const tile = (c, src, t, p, f) => h('button', { className: c, onclick: f }, h('img', { src, alt: '' }), h('span', {}, h('b', { textContent: t }), p ? h('small', { textContent: p }) : null));
  lay('home', tile('h1t', 'img/h-zero.jpg?2', '認識 ZERO', '跟我們跑一次，半分鐘', () => open_('who')),
    h('div', { className: 'h2t' }, tile('', 'img/h-race.jpg', '找比賽', '台灣賽事、八大馬', () => into('races')), tile('', 'img/h-say.jpg?2', '有什麼話想說', '丟一張紙條給我們', () => into('note'))),
    h('div', { className: 'h3t' }, tile('', 'img/h-pal.jpg?2', '傳給朋友', '', invite), tile('', 'img/h-co.jpg?2', '想合作', '', () => open_('brand')), tile('', 'img/h-ask.jpg?2', '問 Crew', '', () => away('找 Crew'))), recent());
};
/* 最近的 ZERO：IG 新貼文自己進來 */
const recent = () => { const L = IG.filter(x => x.s && PICS['ig:' + x.id] && /^https:\/\/(www\.)?instagram\.com\//.test(x.u)).slice(0, 9); return L.length ? h('div', { className: 'ig' }, h('h4', { textContent: '最近的 ZERO' }), h('div', {}, L.map(x => h('button', { onclick: () => visit(x.u) }, h('img', { src: PICS['ig:' + x.id], alt: '', loading: 'lazy' }), h('span', { textContent: x.t || '看貼文' }))))) : null; };
/* 跑步知識：一題一張照片，字在照片上，左右滑。內容在試算表「跑步知識」改 */
let kAt = 0;
DOORS.know = at0 => { esc(); if (+at0) { kAt = +at0; const top = stack.at(-1); if (top) top[1] = undefined; }
  const N = KNOW.length + 2, bars = h('div', { className: 'sb', 'aria-hidden': 'true' }, Array.from({ length: N }, () => h('i', {}, h('u'))));
  const box = h('div', { className: 'kp', tabIndex: 0, 'aria-label': '左右滑，看下一題' }), to = (n, soft = true) => box.scrollTo({ left: n * box.clientWidth, behavior: soft ? 'smooth' : 'instant' });
  const mark = () => [...bars.children].forEach((b, k) => b.className = k <= kAt ? 'full' : '');
  const page = (src, ...c) => h('section', {}, h('img', { src, alt: '' }), h('div', {}, c)), next = t => h('button', { className: 'kn2', onclick: () => to(kAt + 1) }, t);
  box.append(page('img/ban-first.jpg', h('h3', { textContent: '跑步的事，\n用講的就好。' }), h('div', { className: 'kqs' }, KNOW.map((x, i) => h('button', { textContent: x.t, onclick: () => to(i + 1) })))),
    ...KNOW.map((x, i) => page(pic(x.i) || 'img/n-slow.jpg', h('h3', { textContent: x.t }), h('p', { textContent: x.p }), h('div', { className: 'kb' }, x.u ? h('button', { className: 'ku', textContent: x.b || '看影片', onclick: () => visit(x.u) }) : h('i'), next(KNOW[i + 1] ? KNOW[i + 1].t + ' →' : '還有嗎 →')))),
    page('img/n-all.jpg', h('h3', { textContent: '你還想\n知道什麼？' }), h('p', { textContent: '歡迎告訴我。再小的問題都可以。' }), h('div', { className: 'kb' }, h('button', { className: 'ku', textContent: '問一題', onclick: () => open_('note') }), h('button', { className: 'kn2', textContent: '從頭看', onclick: () => to(0) }))));
  box.onscroll = () => { const n = Math.max(0, Math.min(N - 1, Math.round(box.scrollLeft / (box.clientWidth || 1)))); if (n !== kAt) { kAt = n; mark(); } };
  lay('story know', box, bars); const at = kAt = Math.min(kAt, N - 1); mark(); to(at, false);
  $('ov').onkeydown = e => { if (e.key === 'Escape') shut(); if (e.key === 'ArrowRight') to(Math.min(N - 1, kAt + 1)); if (e.key === 'ArrowLeft') to(Math.max(0, kAt - 1)); };
};
DOORS.brand = done => { esc();
  if (done === true) return lay('brand', h('div', { className: 'xh' }, h('h3', { textContent: '收到了，\n我們想一下' }), h('p', { textContent: 'Crew 會在這個聊天室回你。有照片或企劃，直接傳過來就好。' })), h('div', { className: 'xf' }, LIVE ? null : xsay('示範：還不會真的送出。'), xgo('關掉', shut)));
  const pick = new Set(), name = h('input', { maxLength: 40, placeholder: '店名或品牌', 'aria-label': '店名或品牌' }), txt = h('textarea', { rows: 3, maxLength: 240, placeholder: '想做什麼？一句話也可以', 'aria-label': '想做什麼' }), err = h('p', { className: 'ge', role: 'alert' });
  const send = async e => { if (!name.value.trim()) { err.textContent = '先留個店名，我們才知道是誰。'; name.focus(); return; } const b = e.target; b.disabled = true; err.textContent = ''; try { if (LIVE) await LIVE.note({ kind: '合作', picks: [...pick].join('、'), text: `${name.value.trim()}：${txt.value.trim() || '想聊聊'}`, named: true }); DOORS.brand(true); } catch (x) { b.disabled = false; err.textContent = x.say || '沒送出去，再按一次。'; } };
  lay('brand', h('img', { className: 'tg1', src: 'img/co-1.jpg', alt: '兩個人的背影，走下樓梯' }), h('div', { className: 'xh' }, h('h3', { textContent: '一起辦一場，\n大家會記得的' }), h('p', { textContent: '比起放一個 logo，我們更想跟你一起想一件好玩的事，讓來跑的人真的記得你。' })),
    h('div', { className: 'be' }, h('h4', { textContent: '一起做過的' }), TOGETHERS.map(([t, p]) => h('section', {}, h('h3', { textContent: t }), h('p', { textContent: p })))),
    h('div', { className: 'be' }, h('h4', { textContent: '可以一起做的' }), OFFER.map(([t, p]) => h('section', {}, h('h3', { textContent: t }), h('p', { textContent: p })))),
    h('div', { className: 'xf bf' }, h('h4', { textContent: '跟我們說你想做什麼' }), h('div', { className: 'nc' }, ['咖啡、餐廳', '運動品牌', '補給、飲料', '場地、空間', '設計、選物', '其他'].map(c => h('button', { textContent: c, 'aria-pressed': false, onclick: e => { pick.has(c) ? pick.delete(c) : pick.add(c); e.target.setAttribute('aria-pressed', pick.has(c)); } }))), name, txt, err, xgo('送出', send), h('p', { textContent: '辦完會給你照片、來了多少人，還有跑者說了什麼。' })));
};
/* ---- 找比賽：台灣賽事、八大馬 ---- */
const CREDIT = '照片：sakana、Richard Scordato、Henry Ren、Tembela Bohle、federicoabisphotography、Eddson Lens、Michael Carruth、Tong Su（Unsplash、Pexels）';
let like = {}, fArea = '', fKm = '', fShow = 'open'; try { like = JSON.parse(localStorage.getItem('zero-races-v1')) || {}; } catch (e) {}
const head = on => h('div', { className: 'rt' }, [['races', '台灣賽事'], ['majors', '八大馬']].map(([k, t]) => h('button', { 'aria-pressed': k === on, textContent: t, onclick: DOORS[k] })));
const left = r => r.e && /^\d/.test(r.e) ? daysTo(r.e) : null, canJoin = r => r.e === 'open' || (left(r) !== null && left(r) >= 0);
const status = r => r.e === 'open' ? '報名中' : r.e === '' ? '報名還沒公布' : r.e === 'closed' || left(r) < 0 ? '已截止' : left(r) === 0 ? '今天截止' : left(r) <= 7 ? `${md(r.e).s} 截止，剩 ${left(r)} 天` : `${md(r.e).s} 截止`;
const KM = { '10K 以下': k => k <= 12.5, 半馬: k => k >= 20 && k <= 23, 全馬: k => k >= 42 && k <= 43, 超馬: k => k > 43 };
const kmName = k => k === 42 ? '全馬' : k === 21 ? '半馬' : k + 'K';
const SHOW = { open: ['還能報名的', canJoin], soon: ['還沒開報的', r => r.e === ''], like: ['我記下的', r => like[r.id]], all: ['全部', () => true] };
/* 每場配一張：名字有主題的先照名字，其他用那個縣市的風景，輪流換 */
const PIC_NAME = [[/飛機/, 'air3'], [/櫻花|花旗木|香香節/, 'hc2'], [/草莓/, 'st1'], [/機捷/, 'ty2'], [/星光馬拉松/, 'tpe5'], [/高美|海風/, 'tc2'], [/七股|漁港/, 'tn3'], [/越野|淡蘭|野馬|翡翠水庫|桐花/, 'cy2']];
const PIC_CITY = { 台北: ['tpe1', 'tpe3', 'tpe6', 'tpe2', 'tpe5'], 新北: ['nw2', 'nw4'], 桃園: ['ty2'], 新竹: ['hc3'], 宜蘭: ['yl2', 'yl3'], 台中: ['tc1', 'tc2'], 彰化: ['ch3'], 南投: ['na1', 'na4'], 雲林: ['ch1'], 嘉義: ['cy1', 'cy3'], 台南: ['tn4', 'tn1', 'tn2', 'tn3'], 高雄: ['kh4', 'kh1', 'kh2'], 屏東: ['pt3', 'pt1'], 花蓮: ['hl2', 'hl1'], 台東: ['tt1', 'tt3'] };
let picMap = null;
const picOf = r => { if (!picMap) { const n = {}; picMap = {}; RACES.slice().sort((a, b) => canJoin(b) - canJoin(a) || (left(a) ?? 999) - (left(b) ?? 999)).forEach(x => { const t = PIC_NAME.find(p => p[0].test(x.n)), c = PIC_CITY[x.c]; picMap[x.id] = t ? t[1] : c ? c[(n[x.c] = (n[x.c] ?? -1) + 1) % c.length] : ''; }); } return picMap[r.id] ? `img/r-${picMap[r.id]}.jpg` : 'img/race-top.jpg'; };
let raceAt = '';
function openRaces(keepAt) {
  esc(); const at = keepAt === true ? $('ov').scrollTop : 0, again = () => openRaces(true), up = RACES.filter(r => daysTo(r.d) >= 0 && (!fArea || AREAS[fArea].includes(r.c)) && (!fKm || r.km.some(KM[fKm]))), L = up.filter(SHOW[fShow][1]);
  const keep = r => { like[r.id] ? delete like[r.id] : (like[r.id] = 1, buzz(30)); try { localStorage.setItem('zero-races-v1', JSON.stringify(like)); } catch (e) {} again(); };
  const soon = r => { const n = left(r); return n !== null && n >= 0 && n <= 7; };
  const row = r => { const t = md(r.d), on = raceAt === r.id, e = h('article', { className: on ? 'on' : '' }, h('button', { className: 'ra', 'aria-expanded': on, onclick: () => { raceAt = on ? '' : r.id; again(); } }, h('span', { className: 'rd' }, h('b', { textContent: t.s }), h('small', { textContent: `週${t.w}` })), h('span', { className: 'rz' }, h('b', { textContent: r.n }), h('small', {}, `${r.c}　`, r.km.map(kmName).join(' / ') || '距離還沒公布'), h('em', { className: soon(r) ? 'hot' : '', textContent: soon(r) ? (left(r) ? `剩 ${left(r)} 天報名` : '今天截止') : status(r) })), like[r.id] ? h('i', { textContent: '想跑' }) : null));
    if (on) { const inv = h('button', { textContent: '揪人一起', onclick: async () => { try { await navigator.clipboard.writeText(`${r.n}，${t.s}（${t.w}）${r.c}，一起去？`); inv.textContent = '複製好了，貼給他'; } catch (x) { inv.textContent = '長按名稱複製'; } } }); e.append(h('div', { className: 'rx' }, h('img', { src: picOf(r), alt: '' }), h('p', { textContent: `還有 ${daysTo(r.d)} 天開跑。${canJoin(r) ? '' : '報名' + (r.e === '' ? '還沒開放。' : '已經截止了。')}` }), h('div', {}, h('button', { className: 'k', 'aria-pressed': !!like[r.id], textContent: like[r.id] ? '不記了' : '記下來', onclick: () => keep(r) }), inv, h('button', { textContent: '去查報名', onclick: () => visit('https://running.biji.co/index.php?q=competition') })))); }
    e.dataset.id = r.id; return e; };
  const hot = fShow === 'open' ? L.filter(soon).sort((a, b) => left(a) - left(b)) : [], months = [...new Set(L.map(r => r.d.slice(0, 7)))];
  const pick = () => { const r = L[Math.random() * L.length | 0]; if (!r) return; raceAt = r.id; again(); const e = $('ov').querySelector(`[data-id="${CSS.escape(r.id)}"]`); e.classList.add('hit'); e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); buzz([30, 60, 90]); tell(`就這場：${r.n}`); };
  const tab = (v, t) => h('button', { 'aria-pressed': fKm === v, textContent: t, onclick: () => { fKm = v; raceAt = ''; again(); } });
  const goM = m => { const e = $('ov').querySelector(`[data-m="${m}"]`); if (e) $('ov').scrollTo({ top: e.offsetTop - 104, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  lay('race r2', head('races'), h('div', { className: 'mn rt2' }, h('img', { src: 'img/race-top.jpg', alt: '跑者舉起雙手衝過終點的背影' }), h('h3', { textContent: '下一場比賽，\n跑哪？' })),
    h('div', { className: 'fk2', role: 'group', 'aria-label': '距離' }, tab('', '全部'), Object.keys(KM).map(k => tab(k, k))),
    h('p', { className: 'fw' }, word('r-area', '地區', fArea, [['', '全台灣'], ...Object.keys(AREAS).map(a => [a, a])], v => { fArea = v; again(); }), word('r-show', '報名狀態', fShow, Object.entries(SHOW).map(([k, v]) => [k, v[0]]), v => { fShow = v; again(); }), h('b', { role: 'status', textContent: `${L.length} 場` })),
    hot.length ? h('div', { className: 'ru' }, h('h4', { textContent: '這週就截止' }), h('div', { tabIndex: 0, role: 'group', 'aria-label': '快截止的比賽，左右滑' }, hot.map(r => h('button', { onclick: () => { raceAt = r.id; again(); $('ov').querySelector(`[data-id="${CSS.escape(r.id)}"]`)?.scrollIntoView({ block: 'center' }); } }, h('img', { src: picOf(r), alt: '', loading: 'lazy' }), h('i', { textContent: left(r) ? `剩 ${left(r)} 天` : '今天截止' }), h('b', { textContent: r.n }), h('span', { textContent: `${md(r.d).s}　${r.c}` }))))) : null,
    months.length > 1 ? h('div', { className: 'mj', role: 'group', 'aria-label': '跳到哪個月' }, months.map(m => h('button', { textContent: `${+m.slice(5)}月`, onclick: () => goM(m) }))) : null,
    h('div', { className: 'rl' }, L.length ? months.map(m => { const A = L.filter(r => r.d.startsWith(m)), x = h('section', {}, h('h4', {}, h('b', { textContent: +m.slice(5) }), '月', h('span', { textContent: `${A.length} 場` })), A.map(row)); x.dataset.m = m; return x; }) : h('p', { className: 'no', textContent: fShow === 'like' ? '還沒有記下的。點開一場，按「記下來」。' : '這樣選沒有比賽，換一個距離或地區看看。' })),
    h('div', { className: 'mf' }, L.length > 1 ? h('div', {}, xgo('不知道選哪場，幫我挑', pick)) : null, h('p', { className: 'gs', textContent: `${RACES_ASOF.replaceAll('-', '/')} 整理自運動筆記和報名網。日期和截止可能會改，報名前再看一次官網。照片是示意，不是比賽當天。` })));
  $('ov').scrollTop = at;
}
function openMajors() {
  $('ov').onkeydown = null; const n = MAJORS.filter(m => got8[m.id]).length, next = MAJORS.find(m => daysTo(m.d2 || m.d) >= 0) || MAJORS[0], day = m => md(m.d).s + (m.d2 ? '–' + md(m.d2).s.split('/')[1] : '');
  lay('maj m2', head('majors'), h('button', { className: 'mn', onclick: () => openOne(next) }, h('img', { src: `img/maj-${next.id}.jpg`, alt: '' }), h('span', { textContent: `下一站，還有 ${Math.max(0, daysTo(next.d))} 天` }), h('b', { textContent: next.en }), h('em', { textContent: `${next.n}　${day(next)} →` })),
    h('div', { className: 'xh' }, h('h3', { textContent: '2027 年，\n八大馬哪天跑' }), h('p', { textContent: '點一場，看路線和怎麼報名。跑過的，蓋個章。' }), h('div', { className: 'm8', role: 'img', 'aria-label': `八場，跑過 ${n} 場` }, MAJORS.map(m => h('i', { className: got8[m.id] ? 'on' : '' })))),
    h('div', { className: 'mk' }, MAJORS.map(m => h('button', { onclick: () => openOne(m) }, h('img', { src: `img/maj-${m.id}.jpg`, alt: '' }), h('span', {}, h('b', { textContent: m.n }), h('small', { textContent: got8[m.id] ? '跑過了' : m.en })), h('i', { textContent: day(m) })))),
    h('div', { className: 'mf' }, h('p', { className: 'gs', textContent: '日期是 2026/12 查的，報名前看各賽事官網。' }), h('p', { className: 'gs', textContent: CREDIT })));
}
function openOne(m) {
  const d = md(m.d), on = got8[m.id];
  lay('maj one', h('div', { className: 'mt' }, h('img', { src: `img/maj-${m.id}.jpg`, alt: m.id === 'capetown' ? '一個人在開普敦的公路上跑步，後面是桌山' : `${m.n}馬拉松的跑者` }), h('b', { textContent: m.en }), on ? h('em', { textContent: '跑過了' }) : null), h('div', { className: 'mb' }, h('h3', { textContent: `${m.n}，${d.s}（${d.w}）${m.d2 ? `和 ${md(m.d2).s}（${md(m.d2).w}）` : ''}` }), h('p', { textContent: m.f }), h('h4', { textContent: '想去真的跑' }), h('p', { textContent: m.e }),
    h('button', { className: 'go', textContent: on ? '拿掉這個章' : '我跑過這一場', onclick: () => { on ? delete got8[m.id] : got8[m.id] = 1; try { localStorage.setItem('zero-majors-v1', JSON.stringify(got8)); } catch (e) {} if (!on) { buzz([40, 40, 90]); tell(`${m.n}的章蓋好了`); } openMajors(); } }), h('button', { textContent: '回去看八場', onclick: openMajors })));
}
