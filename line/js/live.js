/* ---- 接 LINE 和後台 ---- 頁面本身在別的檔，這裡只管登入、讀資料、送資料 */
const OA = '@804fgkze', ADD = 'https://line.me/R/ti/p/' + OA;
const oops = (say, code) => Object.assign(new Error(say), { say, code });
let S0 = null, ready = null, stack = [], asked = 0, got = 0, live = null;
const KEEP = 'zero-state-v1', mem = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const BLANK = () => ({ events: eventsNow, today: null, moods: [0, 0, 0, 0, 0, 0], moodMine: null, unlock: [], list: [], me: { no: '', runs: 0, km: 0, tags: [], got: {}, old: false }, host: { now: null, pos: 0, past: [] } });
/* 這幾頁要知道你是誰才打得開；note、brand 送出時才需要 */
const NEED = ['going', 'tag', 'together', 'checkin'];
const Q = new URLSearchParams(location.search);

/* 登入 */
const boot = () => ready ??= (async () => {
  if (!CONFIG.LIFF_ID || !CONFIG.API) throw oops('這一頁快好了，過幾天再來看。', 'soon');
  await new Promise((ok, no) => document.head.append(h('script', { src: 'https://static.line-scdn.net/liff/edge/2/sdk.js', onload: ok, onerror: () => no(oops('連不上 LINE，等一下再試。')) })));
  await liff.init({ liffId: CONFIG.LIFF_ID });
})().catch(e => { ready = null; throw e.say ? e : oops('連不上 LINE，等一下再試。'); });
async function login() {
  await boot();
  if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); await new Promise(() => {}); }
}
/* 跟後台講話。通行證過期就重新登入一次 */
async function call(act, body = {}) {
  await login(); let r; const n = ++asked;
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
    r = await (await fetch(CONFIG.API, { method: 'POST', body: JSON.stringify({ act, token: liff.getIDToken(), ...body }), signal: c.signal })).json(); clearTimeout(t);
  } catch (e) { throw oops('沒連上，再按一次。'); }
  if (r.err === 'login') {
    let n = 0; try { n = +sessionStorage.getItem('zero-re') || 0; sessionStorage.setItem('zero-re', n + 1); } catch (e) {}
    if (n < 1) { liff.logout(); liff.login({ redirectUri: location.href }); await new Promise(() => {}); }
    throw oops('LINE 登入過期了，關掉再打開一次。');
  }
  try { sessionStorage.removeItem('zero-re'); } catch (e) {}
  if (r.err) throw oops(r.err);
  if (r.state && n > got) { got = n; take(r.state); likesIn(r.state.me.likes); mem.set(KEEP, { ...r.state, today: null, moodMine: null }); } return r;
}
function take(s) {
  S0 = s; eventsNow = s.events; LIVE.list = s.list; LIVE.tog = { ...s.me, tags: (s.me.tags || []).map(t => ({ ...t, line: t.mood == null ? '' : MOODS[t.mood] + '。' })), host: s.host }; LIVE.today = s.today; LIVE.moods = s.moods; LIVE.moodMine = s.moodMine; LIVE.unlock = s.unlock || [];
}
/* 先用上次記得的畫面，背後再問一次新的。有變才重畫，正在打字就不動 */
const load = () => live ??= call('state', { k: Q.get('k') || '' }).then(() => S0).catch(e => { live = null; throw e; });
const bare = s => s && JSON.stringify([s.events, s.list, s.me, s.host]);
async function renew() {
  const was = bare(S0); await load(); const [n, a] = stack.at(-1) || []; if (bare(S0) === was || !(NEED.includes(n) || ['about', 'back'].includes(n)) || n === 'checkin') return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; const y = $('ov').scrollTop; DOORS[n](a); $('ov').scrollTop = y;
}

/* 圈的比賽跟著 LINE 帳號走。手機裡也留一份，打開比較快；連按幾場就一起送 */
const LIKED = { race: ['zero-races-v1', () => like], major: ['zero-majors-v1', () => got8] }; let sendT = 0, wait = {};
const canSend = () => { try { return !!ready && liff.isLoggedIn(); } catch (e) { return false; } };
async function sendLikes() { clearTimeout(sendT); const L = Object.values(wait); if (!L.length || !canSend()) return; wait = {}; try { for (let i = 0; i < L.length; i += 80) await call('like', { list: L.slice(i, i + 80) }); mem.set('zero-likes-v1', 1); } catch (e) { L.forEach(x => { wait[x.k + x.id] ??= x; }); clearTimeout(sendT); sendT = setTimeout(sendLikes, 15000); } }
const nameOf = (k, id) => { const r = (k === 'race' ? RACES : MAJORS).find(x => x.id === id); return r ? { n: r.n, d: r.d } : { n: '', d: '' }; };
function likesIn(s) {
  if (!s) return; let first = !mem.get('zero-likes-v1'), changed = false;
  for (const k in LIKED) { const [key, box] = LIKED[k], now = box(), was = Object.keys(now).sort().join('|'), next = new Set(s[k]);
    if (first) Object.keys(now).forEach(id => { if (!next.has(id)) wait[k + id] = { k, id, on: 1, ...nameOf(k, id) }; });
    Object.values(wait).forEach(x => { if (x.k === k) x.on ? next.add(x.id) : next.delete(x.id); });
    if ([...next].sort().join('|') === was) continue; Object.keys(now).forEach(id => delete now[id]); next.forEach(id => { now[id] = 1; }); mem.set(key, now); changed = true; }
  if (first && !Object.keys(wait).length) mem.set('zero-likes-v1', 1); else if (first) { clearTimeout(sendT); sendT = setTimeout(sendLikes, 300); }
  const top = stack.at(-1)?.[0]; if (changed && !$('ov').hidden) { if (top === 'races') openRaces(true); if (top === 'majors') openMajors(); }
}
addEventListener('visibilitychange', () => { if (document.hidden) sendLikes(); });

const LIVE = {
  like(k, id, on) { wait[k + id] = { k, id, on: on ? 1 : 0, ...nameOf(k, id) }; clearTimeout(sendT); sendT = setTimeout(sendLikes, 900); },
  list: [], unlock: [], tog: {}, today: null, moods: [0, 0, 0, 0, 0, 0], moodMine: null,
  go: (id, v) => call('go', { id, v }),
  note: v => call('note', { v }),
  claim: (k, v) => call('claim', { k, v }),
  vote: (k, i) => call('vote', { k, i }),
  checkin: (mood, show) => call('checkin', { k: Q.get('k') || '', mood, show }),
  open(u) { if (window.liff && ready && liff.isInClient?.()) liff.openWindow({ url: u, external: false }); else window.open(u, '_blank', 'noopener'); },
  async say(t) {
    try { await boot(); if (liff.isInClient()) { await liff.sendMessages([{ type: 'text', text: t }]); return liff.closeWindow(); } } catch (e) {}
    location.href = `https://line.me/R/oaMessage/${encodeURIComponent(OA)}/?${encodeURIComponent(t)}`;
  },
  close() {
    if (stack.length > 1) return history.back();
    if (window.liff && ready && liff.isInClient?.()) return liff.closeWindow();
    if (stack[0]?.[0] !== 'home') { stack = []; return open_('home'); }
    location.href = ADD;
  },
  async share(ev) {
    const d = ev && md(ev.date);
    const text = ev ? `${d.s}（${d.w}）${ev.time || ''}，要不要一起來？\n\n${ev.name}${ev.distance ? `，跑${ev.distance.replace(/\s/g, '')}` : ''}。${ev.teach || ''}\n\n先加ZERO的LINE：\n${ADD}` : `要不要一起來跑步？\n\n先加ZERO的LINE：\n${ADD}`;
    try {
      await login();
      if (liff.isApiAvailable('shareTargetPicker')) return !!await liff.shareTargetPicker([card(ev, d, text)], { isMultiple: true });
    } catch (e) { if (e.code === 'soon') {} else if (!window.liff) throw e; }
    location.href = 'https://line.me/R/share?text=' + encodeURIComponent(text); return false;
  },
};
/* 朋友會收到的卡片 */
function card(ev, d, text) {
  const B = new URL('.', location.href).href, img = B + (ev?.img === 'space' ? 'menu/share_space.jpg' : ev ? `img/${evPic(ev)}.jpg` : 'menu/share_run.jpg'), T = (t, p = {}) => ({ type: 'text', text: t, wrap: true, color: '#111111', ...p });
  const row = (k, v) => ({ type: 'box', layout: 'baseline', spacing: 'md', contents: [T(k, { size: 'sm', color: '#8a8a8a', flex: 2 }), T(v, { size: 'sm', flex: 6 })] });
  return { type: 'flex', altText: text.split('\n')[0].slice(0, 300), contents: { type: 'bubble',
    hero: { type: 'image', url: img, size: 'full', aspectRatio: '20:13', aspectMode: 'cover' },
    body: { type: 'box', layout: 'vertical', spacing: 'md', contents: ev ? [T(ev.name, { size: 'xl', weight: 'bold' }), ...(ev.teach ? [T(ev.teach, { size: 'sm' })] : []), row('哪天', `${d.s}（${d.w}）${ev.time || ''}`), row('多遠', ev.distance || '還沒定'), row('在哪', ev.place || '還沒公布'), row('費用', '免費')] : [T('ZERO，台北的跑團', { size: 'xl', weight: 'bold' }), T('大家一起從零開始，跑多慢都可以。', { size: 'sm' })] },
    footer: { type: 'box', layout: 'vertical', contents: [{ type: 'button', style: 'primary', color: '#0c0c0c', action: { type: 'uri', label: '加 ZERO，一起去', uri: ADD } }] } } };
}
async function send_(e) {
  const b = e?.target?.closest('button'), t = b?.textContent; if (b) { b.disabled = true; b.textContent = '等一下'; }
  try { if (await LIVE.share(nextEvent())) flash('傳出去了'); } catch (x) { flash(x.say || '傳不出去，截圖給他'); }
  if (b) { b.disabled = false; b.textContent = t; }
}

/* ---- 一頁一頁打開，按關閉會回到上一頁 ---- */
const sorry = (t, again) => lay('secret', h('div', { className: 'sorry' }, h('h3', { textContent: t }), h('p', { textContent: '有急事就回聊天室打字，Crew 看到會回。' })), h('div', { className: 'xf' }, again ? xgo('再試一次', again) : null, xgo('回聊天室', () => LIVE.say('找 Crew'), 'w')));
async function show_(name, arg) {
  if (!DOORS[name]) name = 'home';
  if (NEED.includes(name)) {
    if (name !== 'checkin') { let known = true; if (!S0) { const m = mem.get(KEEP); known = !!m; if (eventsNow && m) m.events = eventsNow; take(m || BLANK()); }
      $('boot').hidden = true; DOORS[name](arg); if (!known) flash('在找你的紀錄', 9000);
      return renew().then(() => { if (!known) $('flash').hidden = true; }, e => { if (!known) { $('flash').hidden = true; if (stack.at(-1)?.[0] === name) sorry(e.say || '打不開，等一下再試。', e.code === 'soon' ? null : () => { S0 = null; show_(name, arg); }); } }); }
    if (!live || !S0) { $('ov').hidden = true; $('boot').hidden = false; const slow = setTimeout(() => $('bootsay').textContent = '在找你的資料', 1200); try { await load(); } catch (e) { $('boot').hidden = true; return sorry(e.say || '打不開，等一下再試。', e.code === 'soon' ? null : () => show_(name, arg)); } finally { clearTimeout(slow); $('bootsay').textContent = ''; } }
    if (stack.at(-1)?.[0] !== name) return;
    if (name === 'checkin' && !LIVE.today) { $('boot').hidden = true; return typeof scanIn === 'function' ? scanIn() : sorry('報到要在現場掃 QR'); }
  }
  $('boot').hidden = true; if (name === 'checkin' && LIVE.moodMine != null) openIn(true); else DOORS[name](arg);
}
function open_(name, arg) {
  const at = stack.at(-1); if (at) at[2] = $('ov').scrollTop;
  stack.push([name, arg, 0]); history.pushState({ n: stack.length }, ''); return show_(name, arg);
}
window.onpopstate = async () => { if (stack.length < 2) return LIVE.close(); stack.pop(); const [n, a, y] = stack.at(-1); await show_(n, a); $('ov').scrollTop = y || 0; };
(async () => {
  /* LINE 打開時，要去哪一頁會包在 liff.state 裡 */
  const st = Q.get('liff.state'); if (st) new URLSearchParams(st.replace(/^[^?]*\?/, '')).forEach((v, k) => Q.set(k, v));
  if (Q.get('code')) await boot().catch(() => {}); else boot().catch(() => {});
  await feed();
  const p = Q.get('p') || 'home'; stack = [[DOORS[p] ? p : 'home', Q.get('n') || undefined, 0]]; show_(...stack[0]);
  if (!NEED.includes(p)) load_quiet();
})();
/* 場次和內容：先用上次記得的，沒有就用網站上那份（GitHub 每三小時更新），同時問試算表。有變就換上新的 */
async function feed() {
  const KEY = 'zero-feed-v2', PAGES = ['invite', 'event', 'about', 'back', 'home', 'know']; let shown = '';
  const use = d => { if (Array.isArray(d?.events)) eventsNow = d.events; if (d?.who?.length) STORY_ = d.who; if (d?.know?.length) KNOW = d.know; if (Array.isArray(d?.ig)) IG = d.ig; if (d?.pics) PICS = d.pics; };
  const swap = d => { const now = JSON.stringify([d.events, d.know, d.pics || PICS, (d.ig || []).map(x => [x.id, x.t, x.s])]); use(d); if (now === shown) return; shown = now; const [n, a] = stack.at(-1) || []; if (PAGES.includes(n) && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { const y = $('ov').scrollTop; DOORS[n](a); $('ov').scrollTop = y; } };
  const m = mem.get(KEY); use(m); if (m) shown = JSON.stringify([m.events, m.know, m.pics || PICS, (m.ig || []).map(x => [x.id, x.t, x.s])]);
  const base = fetch('menu/content.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { if (m) { PICS = d.pics || PICS; return; } swap(d); }).catch(() => {});
  if (CONFIG.API) base.then(() => fetch(CONFIG.API)).then(r => r.json()).then(d => { if (!Array.isArray(d.events)) return; d.pics = PICS; swap(d); mem.set(KEY, d); }).catch(() => {});
  if (!m) await Promise.race([base, new Promise(r => setTimeout(r, 900))]);
}
/* 不用登入的頁先開，登入過的人再補上真的人數 */
async function load_quiet() { try { await boot(); if (liff.isLoggedIn()) { if (!S0) { const m = mem.get(KEEP); if (m) take({ ...m, events: eventsNow || m.events }); } await renew(); } (window.requestIdleCallback || setTimeout)(() => ['js/three.min.js', 'img/n-tag.jpg'].forEach(u => document.head.append(h('link', { rel: 'prefetch', href: u })))); } catch (e) {} }
