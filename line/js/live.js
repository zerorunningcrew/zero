/* ---- 接 LINE 和後台 ---- 頁面本身在別的檔，這裡只管登入、讀資料、送資料 */
const OA = '@804fgkze', ADD = 'https://line.me/R/ti/p/' + OA;
const oops = (say, code) => Object.assign(new Error(say), { say, code });
let S0 = null, ready = null, stack = [];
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
  await login(); let r;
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
  if (r.state) take(r.state); return r;
}
function take(s) {
  S0 = s; eventsNow = s.events; LIVE.list = s.list; LIVE.tog = { ...s.me, tags: (s.me.tags || []).map(t => ({ ...t, line: t.mood == null ? '' : MOODS[t.mood] + '。' })), host: s.host }; LIVE.today = s.today; LIVE.moods = s.moods; LIVE.moodMine = s.moodMine; LIVE.unlock = s.unlock || [];
}
const load = async () => S0 || (await call('state', { k: Q.get('k') || '' }), S0);

const LIVE = {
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
    if (!S0) { $('ov').hidden = true; $('boot').hidden = false; const slow = setTimeout(() => $('bootsay').textContent = '在找你的資料', 1200); try { await load(); } catch (e) { $('boot').hidden = true; return sorry(e.say || '打不開，等一下再試。', e.code === 'soon' ? null : () => show_(name, arg)); } finally { clearTimeout(slow); $('bootsay').textContent = ''; } }
    if (stack.at(-1)?.[0] !== name) return;
    if (name === 'checkin' && !LIVE.today) { $('boot').hidden = true; return sorry('報到要在現場掃 QR'); }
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
  if (st || Q.get('code')) await boot().catch(() => {});
  await feed();
  const p = Q.get('p') || 'home'; stack = [[DOORS[p] ? p : 'home', Q.get('n') || undefined, 0]]; show_(...stack[0]);
  if (!NEED.includes(p)) load_quiet();
})();
/* 場次：先用上次記得的，再問試算表。畫面開著的時候有變，就換上新的 */
async function feed() {
  const KEY = 'zero-events-v1', use = L => { if (Array.isArray(L)) eventsNow = L; };
  try { use(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  if (!CONFIG.API) return;
  const got = fetch(CONFIG.API).then(r => r.json()).then(d => { if (!Array.isArray(d.events)) return; const same = JSON.stringify(d.events) === JSON.stringify(eventsNow); use(d.events); try { localStorage.setItem(KEY, JSON.stringify(d.events)); } catch (e) {}
    const [n, a] = stack.at(-1) || []; if (!same && ['invite', 'event', 'about', 'back'].includes(n)) DOORS[n](a); }).catch(() => {});
  if (!eventsNow) await Promise.race([got, new Promise(r => setTimeout(r, 3500))]);
}
/* 不用登入的頁先開，登入過的人再補上真的人數 */
async function load_quiet() { try { await boot(); if (liff.isLoggedIn()) { await load(); const [n] = stack.at(-1); if (['about', 'back'].includes(n)) DOORS[n](); } } catch (e) {} }
