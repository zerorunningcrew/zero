/* ZERO 的 LINE：小網頁的後台＋兩頁選單。
   通行碼不要寫在這裡。放在「專案設定 → 指令碼屬性」，名稱填 LINE_TOKEN。
   第一次用：執行 setup → 部署成網頁應用程式 → 執行 setupMenus */
const LIFF_ID = '2013491082-HUzTAJFZ';                                              // LINE Developers 給的 LIFF ID
const LIFF_URL = 'https://miniapp.line.me/';

/* ---------- 試算表 ---------- */
const TABS = {
  場次: ['活動', '日期', '時間', '集合點', '距離', '公里', '開放報名日', '玩什麼', '照片', '大圖英文', '公開', '狀態', '代號', '報到碼', '報到連結（做成 QR）'],
  跑者: ['userId', '號碼', '名字', '公開名字', '第一次報到', '上線前就在', 'TAG', '頭帶', '帶路', '跑衣'],
  說要去: ['時間', '場次', 'userId', '配速', '第一次', '名字'],
  報到: ['時間', '場次', 'userId', '心情'],
  紙條: ['時間', '種類', '選的', '內容', '名字', 'userId'],
  帶路: ['代號', '時間', '號碼', '名字', '點子一', '點子二', '狀態', 'userId', '辦過的那個'],
  投票: ['時間', '代號', 'userId', '選'],
  認識ZERO: ['什麼時候', '大字', '小字', '照片', '放上去'],
  跑步知識: ['標題', '內文', '照片', '連結', '連結的字', '放上去'],
  IG: ['日期', '說明', '貼文', '放上去', '代號', '圖'],
  提醒: ['時間', '場次', '種類', '人數', '結果'],
  圈的比賽: ['時間', 'userId', '種類', '代號', '名稱', '日期'],
  賽事人氣: ['種類', '名稱', '日期', '幾個人圈'],
};
/* 第一次建分頁時先放進去的內容，之後都在試算表改 */
const SEED = {
  認識ZERO: [['集合前十分鐘', '你到了，\n誰都不認識。', '先假裝看一下手機。', 'st-2', '是'], ['集合', '你先開口：\n「我第一次來。」', '「我也是。」', 'da-2', '是'], ['出發', '有人跑得快，\n有人邊跑邊聊。', '你選了聊天的那邊。', 'da-3', '是'], ['第三公里', '你發現，\n好像沒那麼喘。', '因為一直在講話。', 'da-4', '是'], ['終點', '跑完，\n一起拍張照。', '快的慢的，都在裡面。', 'st-3', '是'], ['跑完', '跑完了，\n沒有人要回家。', '有人說餓了，就一起去吃。', 'da-6', '是'], ['隔天', '照片來了，\n你在找自己。', '原來你跑步的時候在笑。', 'da-7', '是'], ['下一場', '換你問別人：\n「第一次來嗎？」', '這就是 ZERO。大家一起從零。', 'st-8', '是']],
  跑步知識: [['腳步好重？', '每一步都像在踩水泥的話，步子小一點，踩快一點點。\n\n先數一下，一分鐘踩幾下。數到 160，就試試 168。不用硬追 180，那是別人的腳。\n\n這樣跑，膝蓋要扛的會少一點。', 'n-slow', '', '', '是'], ['我是不是跑太快？', '邊跑，邊講這句話：\n「等等跑完，我想去吃牛肉麵。」\n\n講得完，速度剛好。只剩「我…牛…」，太快了。\n\n慢下來，用走的也可以，沒有人會趕你。', 'go-town', '', '', '是'], ['跑前做什麼？', '剛下班，腳可能還在辦公室。先叫它起床：快走一下，抬抬膝蓋，腿前後甩一甩。身體熱熱的，就可以跑了。\n\n想拉筋也可以，一個地方不要拉超過一分鐘。拉太久，剛開始跑會有點使不上力。', 'go-morning', '', '', '是'], ['誰在出力？', '小腿。往前推，主要靠它。\n大腿前面。腳踩下去，是它把你撐住。\n手。它不是在划船，是在幫你站穩。', 'h-race', 'https://zero-anatomy-atlas.web.app/', '轉著看肌肉', '是'], ['會痛怎麼辦？', '會痛，今天就先停在這裡。\n\n走路也痛、有腫起來，或休息幾天還在痛，去看醫生或物理治療師。\n\n先休息，路不會跑掉。', 'st-2', '', '', '是']],
};
/* 跑滿幾場拿什麼。網頁 tag.js 的 LADDER 要一樣 */
/* 3 場解鎖一半不用記，網頁自己算。TAG 記要刻的名字，跑衣記尺寸，也就是有抽獎資格的人 */
const NEED = { tag: [5, 'TAG'], band: [10, '頭帶'], route: [10, '帶路'], tee: [15, '跑衣'] };
/* 場次「照片」可以選的，左邊是試算表上的字 */
const PIC = { 太空: 'space', 夜跑: 'night', 早上: 'morning', 夕陽: 'sun', 山: 'hill', 市區: 'town', 一般: 'run' };
const props_ = () => PropertiesService.getScriptProperties();

function setup() {
  let id = props_().getProperty('SHEET'), ss;
  if (id) ss = SpreadsheetApp.openById(id); else { ss = SpreadsheetApp.create('ZERO LINE 後台'); props_().setProperty('SHEET', ss.getId()); }
  Object.keys(TABS).forEach(function (n) {
    if (ss.getSheetByName(n)) return;
    const s = ss.insertSheet(n); s.getRange(1, 1, 1000, TABS[n].length).setNumberFormat('@');
    s.getRange(1, 1, 1, TABS[n].length).setValues([TABS[n]]).setFontWeight('bold'); s.setFrozenRows(1);
    if (SEED[n]) { s.getRange(2, 1, SEED[n].length, TABS[n].length).setValues(SEED[n]); s.getRange(2, TABS[n].indexOf('放上去') + 1, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['是', '先不要'], true).build()); }
    if (n === '場次') {
      s.appendRow(['外星抓人第二集', '2027-01-31', '9:00', '', '6 到 8K', '7', '2027-01-20', '腰旗被拔掉就變外星人，換你去抓別人。', '太空', 'SPACE MISSION EP.2', '是', '', 'ev2', code_(), '']);
      [['照片', Object.keys(PIC)], ['公開', ['是', '先不要']], ['狀態', ['照跑', '停跑']]].forEach(function (x) { s.getRange(2, TABS['場次'].indexOf(x[0]) + 1, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(x[1], true).build()); });
    }
  });
  ['工作表1', 'Sheet1'].forEach(function (n) { const s = ss.getSheetByName(n); if (s) ss.deleteSheet(s); });
  links_(ss); Logger.log('試算表在這裡：' + ss.getUrl());
}
function code_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
/* 每一場補上代號、報到碼和報到連結。加新場次後會自己補 */
function links_(ss) {
  const s = ss.getSheetByName('場次'), v = s.getDataRange().getDisplayValues(), at = function (k) { return TABS['場次'].indexOf(k); }, I = at('代號'), K = at('報到碼'), U = at('報到連結（做成 QR）');
  for (let i = 1; i < v.length; i++) {
    if (!v[i][0]) continue;
    const k = v[i][K] || code_(), url = LIFF_URL + LIFF_ID + '?p=checkin&k=' + k;
    if (!v[i][I]) s.getRange(i + 1, I + 1).setValue('e' + code_().slice(0, 6));
    if (!v[i][K]) s.getRange(i + 1, K + 1).setValue(k);
    if (LIFF_ID && v[i][U] !== url) s.getRange(i + 1, U + 1).setValue(url);
  }
}
let SS = null;
const tab_ = n => (SS = SS || SpreadsheetApp.openById(props_().getProperty('SHEET'))).getSheetByName(n);
/* 讀成一筆一筆，_r 是第幾列 */
/* 只是看的時候，用一分鐘內讀過的，比較快。要寫東西時一定重讀 */
let WRITE = false, MEMO = {};
function rows_(n) {
  if (MEMO[n]) return MEMO[n]; const c = CacheService.getScriptCache(); if (!WRITE) { const hit = c.get('r:' + n); if (hit) return MEMO[n] = JSON.parse(hit); }
  const L = read_(n); if (!WRITE) { MEMO[n] = L; try { c.put('r:' + n, JSON.stringify(L), 60); } catch (e) {} } return L;
}
function wrote_() { SpreadsheetApp.flush(); MEMO = {}; CacheService.getScriptCache().removeAll(Object.keys(TABS).map(function (n) { return 'r:' + n; })); }
function read_(n) { return tab_(n).getDataRange().getDisplayValues().slice(1).map(function (r, i) { const o = { _r: i + 2 }; TABS[n].forEach(function (k, j) { o[k] = r[j]; }); return o; }); }
/* 開頭是 = + - @ 的字，試算表會當成公式，前面補一撇 */
const safe_ = (s, n) => { s = String(s == null ? '' : s).slice(0, n || 300); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
const add_ = (n, o) => { tab_(n).appendRow(TABS[n].map(function (k) { return o[k] == null ? '' : o[k]; })); };
const put_ = (n, r, k, v) => tab_(n).getRange(r, TABS[n].indexOf(k) + 1).setValue(v);
const now_ = () => Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
const day_ = () => now_().slice(0, 10);
const yes_ = s => /^(是|true|1|y|yes|v)$/i.test(String(s).trim());
/* 2027-01-31、2027/1/31 都可以；只寫 1/31 就當成最近的那一天 */
const date_ = s => {
  s = String(s).trim(); const p = function (y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); };
  let m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/); if (m) return p(m[1], m[2], m[3]);
  m = s.match(/^(\d{1,2})[\/.-](\d{1,2})$/); if (!m) return ''; const t = day_(), y = +t.slice(0, 4), a = p(y, m[1], m[2]), far = (new Date(t) - new Date(a)) / 864e5;
  return far > 180 ? p(y + 1, m[1], m[2]) : far < -200 ? p(y - 1, m[1], m[2]) : a;
};

/* ---------- 小網頁來問 ---------- */
/* 場次是公開的，不用登入就能看。沒填「公開」的那幾場不會出來 */
function doGet() { return ContentService.createTextOutput(JSON.stringify({ events: events_().map(pub_), who: who2_(), know: know_(), ig: ig_() })).setMimeType(ContentService.MimeType.JSON); }
/* 照片可以填：網頁裡的檔名（像 da-2）、圖片網址、或 IG 貼文網址（最近 30 篇） */
function pic_(v) {
  v = String(v || '').trim(); const m = v.match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|tv)\/([\w-]+)/);
  if (m) { const r = has_('IG').find(function (x) { return x['貼文'].indexOf('/' + m[1]) > 0; }); return r ? 'ig:' + r['代號'] : ''; }
  return /^https:\/\//.test(v) ? v : /^[\w-]+$/.test(v) ? 'img/' + v + '.jpg' : '';
}
const has_ = n => tab_(n) ? rows_(n) : [], on_ = n => has_(n).filter(function (r) { return yes_(r['放上去']); });
const who2_ = () => on_('認識ZERO').filter(function (r) { return r['大字']; }).map(function (r) { return { w: r['什麼時候'], t: r['大字'], p: r['小字'], i: pic_(r['照片']) }; });
const know_ = () => on_('跑步知識').filter(function (r) { return r['標題']; }).map(function (r) { return { t: r['標題'], p: r['內文'], i: pic_(r['照片']), u: /^https:\/\//.test(r['連結']) ? r['連結'] : '', b: r['連結的字'] }; });
/* 全部 30 篇都給（別的分頁可能用到照片），s 是要不要出現在「最近的 ZERO」 */
const ig_ = () => has_('IG').filter(function (r) { return r['代號']; }).map(function (r) { return { id: r['代號'], d: r['日期'], t: r['說明'], u: r['貼文'], src: r['圖'], s: yes_(r['放上去']) ? 1 : 0 }; });
const pub_ = e => { const o = Object.assign({}, e); delete o._k; return o; };
function doPost(e) {
  let out; try { out = handle_(JSON.parse(e.postData.contents)); } catch (x) { if (!x.say) console.error(x.stack || x); out = { err: x.say || '出了點問題，等一下再試。' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
const no_ = s => { const e = new Error(s); e.say = s; return e; };
/* 跟 LINE 確認這個人是本人。名字和 id 都用 LINE 說的，不信網頁送來的 */
function who_(token) {
  if (!token || typeof token !== 'string') throw no_('login');
  const c = CacheService.getScriptCache(), key = 't' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)), hit = c.get(key);
  if (hit) return JSON.parse(hit);
  const r = UrlFetchApp.fetch('https://api.line.me/oauth2/v2.1/verify', { method: 'post', payload: { id_token: token, client_id: LIFF_ID.split('-')[0] }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw no_('login');
  const d = JSON.parse(r.getContentText()), u = { id: d.sub, name: String(d.name || '').slice(0, 20) }, left = Math.floor(d.exp - Date.now() / 1000);
  if (!u.id || left <= 0) throw no_('login');
  c.put(key, JSON.stringify(u), Math.max(1, Math.min(600, left))); return u;
}
const ACT = { state: function () {}, go: go_, note: note_, claim: claim_, vote: vote_, checkin: checkin_, like: like_ };
function handle_(q) {
  const f = Object.prototype.hasOwnProperty.call(ACT, q.act) && ACT[q.act]; if (!f) throw no_('出了點問題，等一下再試。');
  const u = who_(q.token);
  if (q.act === 'state') return { state: state_(u, q.k) };
  const L = LockService.getScriptLock(); if (!L.tryLock(15000)) throw no_('現在很多人在按，再按一次。');
  try { WRITE = true; const keep = f(u, q); WRITE = false; wrote_(); return keep || { state: state_(u, q.k) }; } finally { L.releaseLock(); }
}
function events_() {
  return rows_('場次').filter(function (e) { return e['代號'] && e['活動'] && yes_(e['公開']) && date_(e['日期']); }).map(function (e) {
    return { id: e['代號'], name: e['活動'], date: date_(e['日期']), time: e['時間'], place: e['集合點'], distance: e['距離'], km: +e['公里'] || 0, open: date_(e['開放報名日']), img: PIC[e['照片']] || 'run', teach: e['玩什麼'], en: e['大圖英文'], off: e['狀態'] === '停跑', go: e['狀態'] === '照跑', ok: true, _k: e['報到碼'] }; });
}
const runner_ = id => rows_('跑者').find(function (r) { return r.userId === id; });
/* 一個人來過的每一場，同一場只算一次 */
function mine_(id, E) {
  const seen = {}; rows_('報到').forEach(function (r) { if (r.userId === id && !seen[r['場次']]) seen[r['場次']] = r; });
  return E.filter(function (e) { return seen[e.id]; }).map(function (e) { return { id: e.id, date: e.date, name: e.name, km: e.km, mood: +seen[e.id]['心情'] }; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
}
function state_(u, k) {
  const E = events_(), t = day_(), next = E.filter(function (e) { return e.date >= t && !e.off; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
  const me = runner_(u.id), tags = mine_(u.id, E), got = {};
  if (me) Object.keys(NEED).forEach(function (x) { if (me[NEED[x][1]]) got[x] = me[NEED[x][1]]; });
  const today = k && E.find(function (e) { return e._k && e._k === k && e.date === t; }), moods = [0, 0, 0, 0, 0, 0]; let moodMine = null;
  if (today) rows_('報到').forEach(function (r) { if (r['場次'] !== today.id) return; const m = +r['心情']; if (moods[m] != null) moods[m]++; if (r.userId === u.id) moodMine = m; });
  return { events: E.map(pub_), today: today ? pub_(today) : null, moods: moods, moodMine: moodMine, unlock: [],
    list: next ? rows_('說要去').filter(function (r) { return r['場次'] === next.id; }).map(function (r) { const o = { n: r['名字'], p: r['配速'], f: yes_(r['第一次']) ? 1 : 0 }; if (r.userId === u.id) o.me = true; return o; }) : [],
    me: { no: me ? me['號碼'] : '', runs: tags.length, km: tags.reduce(function (a, x) { return a + x.km; }, 0), tags: tags, got: got, old: !!me && yes_(me['上線前就在']), likes: likes_(u.id) }, host: host_(u) };
}
function host_(u) {
  const H = rows_('帶路'), who = function (h) { return { k: h['代號'], no: h['號碼'], name: h['名字'], ideas: [h['點子一'], h['點子二']] }; };
  const n = H.find(function (h) { return h['狀態'] === '投票中'; }), wait = H.filter(function (h) { return h['狀態'] === '等確認'; }), at = wait.findIndex(function (h) { return h.userId === u.id; }); let now = null;
  if (n) { now = who(n); now.votes = [0, 0]; now.pick = null; rows_('投票').forEach(function (v) { if (v['代號'] !== now.k || !/^[01]$/.test(v['選'])) return; now.votes[+v['選']]++; if (v.userId === u.id) now.pick = +v['選']; }); }
  return { now: now, pos: at + 1, past: H.filter(function (h) { return h['狀態'] === '辦過'; }).slice(-6).map(function (h) { return [h['號碼'], h['名字'], h['辦過的那個'] || h['點子一']]; }) };
}
/* 我也要去／這次不去了 */
function go_(u, q) {
  const ev = events_().find(function (e) { return e.id === q.id && e.date >= day_() && !e.off; }); if (!ev) throw no_('這場已經結束，或是停跑了。');
  const old = rows_('說要去').find(function (r) { return r.userId === u.id && r['場次'] === ev.id; }), v = q.v;
  if (!v) { if (old) tab_('說要去').deleteRow(old._r); return; }
  if (old) return;
  add_('說要去', { 時間: now_(), 場次: ev.id, userId: u.id, 配速: ['慢慢跑', '一般', '跑快一點'].indexOf(v.pace) < 0 ? '慢慢跑' : v.pace, 第一次: v.first ? '是' : '', 名字: v.show ? safe_(u.name, 20) : '' });
}
/* 圈的比賽和八大馬，跟著 LINE 帳號走。一次可以送很多筆，第一次會把手機裡舊的一起搬上來 */
const KIND = { race: '台灣賽事', major: '八大馬' };
function likes_(id) { const o = { race: [], major: [] }; has_('圈的比賽').forEach(function (r) { if (r.userId !== id) return; Object.keys(KIND).forEach(function (k) { if (KIND[k] === r['種類']) o[k].push(r['代號']); }); }); return o; }
function like_(u, q) {
  const L = Array.isArray(q.list) ? q.list.slice(0, 80) : [], mine = {}, del = [], add = []; let n = 0; if (!L.length) return;
  rows_('圈的比賽').forEach(function (r) { if (r.userId === u.id) { mine[r['種類'] + r['代號']] = r._r; n++; } });
  L.forEach(function (x) {
    const kind = Object.prototype.hasOwnProperty.call(KIND, x && x.k) && KIND[x.k], id = String((x || {}).id || '').trim(); if (!kind || !id || id.length > 80 || /^[=+\-@]/.test(id)) return;
    const key = kind + id; if (x.on && !mine[key] && n + add.length < 300) { mine[key] = -1; add.push([now_(), u.id, kind, id, safe_(x.n, 60), date_(x.d || '')]); } else if (!x.on && mine[key] > 0) { del.push(mine[key]); mine[key] = 0; } });
  const s = tab_('圈的比賽'); if (add.length) s.getRange(s.getLastRow() + 1, 1, add.length, add[0].length).setValues(add); del.sort(function (a, b) { return b - a; }).forEach(function (r) { s.deleteRow(r); });
}
/* 每一場有幾個人圈，給你看，也給提案用。只有人數，沒有名字 */
function hot_() {
  if (!tab_('賽事人氣')) return; const c = {}; read_('圈的比賽').forEach(function (r) { const k = r['種類'] + r['代號']; (c[k] = c[k] || [r['種類'], r['名稱'], r['日期'], 0])[3]++; });
  const out = Object.keys(c).map(function (k) { return c[k]; }).sort(function (a, b) { return b[3] - a[3]; }), sig = JSON.stringify(out).slice(0, 8000); if (props_().getProperty('HOT') === sig) return;
  const s = tab_('賽事人氣'), had = s.getLastRow(); if (had > 1) s.getRange(2, 1, had - 1, 4).clearContent(); if (out.length) s.getRange(2, 1, out.length, 4).setValues(out.map(function (r) { return [r[0], safe_(r[1]), r[2], String(r[3])]; })); props_().setProperty('HOT', sig);
}
/* 紙條：沒勾名字就不記是誰。一個人一小時最多 10 張 */
function note_(u, q) {
  const v = q.v || {}, text = String(v.text || '').trim(), picks = String(v.picks || ''); if (!text && !picks) throw no_('紙條還是空的，寫一個字也可以。');
  const c = CacheService.getScriptCache(), key = 'n' + u.id, n = +c.get(key) || 0; if (n >= 10) throw no_('今天寫好多了，等一下再丟。'); c.put(key, String(n + 1), 3600);
  add_('紙條', { 時間: now_(), 種類: safe_(v.kind, 20), 選的: safe_(picks, 100), 內容: safe_(text, 300), 名字: v.named ? safe_(u.name, 20) : '', userId: v.named ? u.id : '' }); return { ok: 1 };
}
/* 到現場掃 QR。要有那場的報到碼，而且是當天 */
function checkin_(u, q) {
  const ev = events_().find(function (e) { return e._k && e._k === q.k && e.date === day_(); }); if (!ev) throw no_('這個 QR 今天不能用，問一下旁邊的 Crew。');
  const mood = Number(q.mood); if ([0, 1, 2, 3, 4, 5].indexOf(mood) < 0) throw no_('先選一個，最像你的那個。');
  if (!runner_(u.id)) { const max = rows_('跑者').reduce(function (a, r) { return Math.max(a, +r['號碼'] || 0); }, 0); add_('跑者', { userId: u.id, 號碼: ('00' + (max + 1)).slice(-Math.max(3, String(max + 1).length)), 名字: safe_(u.name, 20), 公開名字: q.show ? '是' : '', 第一次報到: now_() }); }
  const old = rows_('報到').find(function (r) { return r.userId === u.id && r['場次'] === ev.id; });
  if (old) put_('報到', old._r, '心情', String(mood)); else add_('報到', { 時間: now_(), 場次: ev.id, userId: u.id, 心情: String(mood) });
}
/* 跑滿幾場拿東西。場數由這裡算 */
function claim_(u, q) {
  const need = Object.prototype.hasOwnProperty.call(NEED, q.k) && NEED[q.k], me = runner_(u.id), T = mine_(u.id, events_()); if (!need) throw no_('出了點問題，等一下再試。');
  if (!me || T.length < need[0]) throw no_('還沒跑滿 ' + need[0] + ' 場。'); if (me[need[1]]) throw no_('這個已經記下來了。');
  let v = q.v;
  if (q.k === 'tag') { v = safe_(String(v || '').replace(/\s+/g, ' ').trim(), 12); if (!v) throw no_('先寫名字，暱稱也可以。'); }
  if (q.k === 'band') v = '1';
  if (q.k === 'tee' && ['XS', 'S', 'M', 'L', 'XL'].indexOf(v) < 0) throw no_('選一個尺寸。');
  if (q.k === 'route') {
    const a = String((v || {}).a || '').trim().slice(0, 24), b = String((v || {}).b || '').trim().slice(0, 24); if (!a || !b) throw no_('兩個都要寫，大家才有得選。');
    add_('帶路', { 代號: 'h' + code_().slice(0, 6), 時間: now_(), 號碼: me['號碼'], 名字: yes_(me['公開名字']) ? me['名字'] : '', 點子一: safe_(a), 點子二: safe_(b), 狀態: '等確認', userId: u.id }); v = safe_(a + '／' + b);
  }
  put_('跑者', me._r, need[1], v);
}
/* 選下一場跑哪。再按一次同一張就是取消 */
function vote_(u, q) {
  if (!rows_('帶路').some(function (h) { return h['代號'] === q.k && h['狀態'] === '投票中'; })) throw no_('這題已經選完了。'); const i = Number(q.i); if (i !== 0 && i !== 1) throw no_('再按一次。');
  const old = rows_('投票').find(function (v) { return v.userId === u.id && v['代號'] === q.k; });
  if (!old) return add_('投票', { 時間: now_(), 代號: q.k, userId: u.id, 選: String(i) });
  if (old['選'] === String(i)) tab_('投票').deleteRow(old._r); else put_('投票', old._r, '選', String(i));
}

/* ---------- 兩頁選單 ----------
   哪天放哪張大圖，看 plan.json。那份是 GitHub 照試算表的場次自己畫、自己排的 */
const MENUS = [{"size": {"width": 2500, "height": 1686}, "selected": true, "name": "ZERO 1 活動", "chatBarText": "看活動", "areas": [{"bounds": {"x": 1250, "y": 0, "width": 1250, "height": 250}, "action": {"type": "richmenuswitch", "richMenuAliasId": "zero-2", "data": "tab=2"}}, {"bounds": {"x": 0, "y": 250, "width": 2500, "height": 1036}, "action": {"type": "message", "label": "看這一場", "text": "外星抓人"}}, {"bounds": {"x": 0, "y": 1286, "width": 833, "height": 400}, "action": {"type": "uri", "label": "全部場次", "uri": "https://kplus-taipei.web.app/register#ticket"}}, {"bounds": {"x": 833, "y": 1286, "width": 834, "height": 400}, "action": {"type": "uri", "label": "揪朋友", "uri": "https://miniapp.line.me/LIFFID?p=invite"}}, {"bounds": {"x": 1667, "y": 1286, "width": 833, "height": 400}, "action": {"type": "message", "label": "看照片", "text": "看照片"}}]},
  {"size": {"width": 2500, "height": 1686}, "selected": true, "name": "ZERO 2 ZERO", "chatBarText": "看活動", "areas": [{"bounds": {"x": 0, "y": 0, "width": 1250, "height": 250}, "action": {"type": "richmenuswitch", "richMenuAliasId": "zero-1", "data": "tab=1"}}, {"bounds": {"x": 0, "y": 250, "width": 1250, "height": 718}, "action": {"type": "uri", "label": "RECORD TAG", "uri": "https://miniapp.line.me/LIFFID?p=tag"}}, {"bounds": {"x": 1250, "y": 250, "width": 1250, "height": 718}, "action": {"type": "uri", "label": "一起從零", "uri": "https://miniapp.line.me/LIFFID?p=together"}}, {"bounds": {"x": 0, "y": 968, "width": 1250, "height": 718}, "action": {"type": "message", "label": "跑步知識", "text": "跑步知識"}}, {"bounds": {"x": 1250, "y": 968, "width": 1250, "height": 718}, "action": {"type": "uri", "label": "更多", "uri": "https://miniapp.line.me/LIFFID?p=home"}}]}];
const RAW = 'https://raw.githubusercontent.com/zerorunningcrew/zero/main/line/menu/', HERO = 1;
const API = 'https://api.line.me/v2/bot/', DATA = 'https://api-data.line.me/v2/bot/';
function call_(method, url, body, type) {
  const token = props_().getProperty('LINE_TOKEN'); if (!token) throw new Error('還沒填 LINE_TOKEN');
  const o = { method: method, headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true };
  if (body) { o.payload = body; o.contentType = type || 'application/json'; }
  const r = UrlFetchApp.fetch(url, o); return { code: r.getResponseCode(), text: r.getContentText() };
}
function must_(r, what) { if (r.code !== 200) throw new Error(what + '沒成功：' + r.code + ' ' + r.text); return r.text ? JSON.parse(r.text) : {}; }
function raw_(n) { const r = UrlFetchApp.fetch(RAW + n, { muteHttpExceptions: true }); if (r.getResponseCode() !== 200) throw new Error('拿不到 ' + n); return r; }
/* 現在該放哪一張。今天或明天那場停跑，馬上換成停跑的圖，不用等重畫 */
function bannerNow_() {
  const t = day_(), tm = Utilities.formatDate(new Date(Date.now() + 864e5), 'Asia/Taipei', 'yyyy-MM-dd'), E = events_().filter(function (e) { return e.date === t || e.date === tm; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
  if (E && E.off) return { file: 'stop.jpg', q: 'p=event', label: '這場停跑' };
  const L = JSON.parse(raw_('plan.json').getContentText()).plan; let b = L[0]; L.forEach(function (x) { if (x.from <= t) b = x; }); return b;
}
function page_(i, b) {
  const m = JSON.parse(JSON.stringify(MENUS[i]).split('LIFFID').join(LIFF_ID));
  if (i === 0) m.areas[HERO].action = { type: 'uri', label: '看這一場', uri: LIFF_URL + LIFF_ID + '?' + b.q };
  return m;
}
function make_(m, bytes, what) {
  must_(call_('post', API + 'richmenu/validate', JSON.stringify(m)), '檢查' + what);
  const id = must_(call_('post', API + 'richmenu', JSON.stringify(m)), '建立' + what).richMenuId;
  must_(call_('post', DATA + 'richmenu/' + id + '/content', bytes, 'image/jpeg'), '上傳' + what); return id;
}
function alias_(i, id) {
  const alias = 'zero-' + (i + 1), url = API + 'richmenu/alias/';
  if (call_('get', url + alias).code === 200) must_(call_('post', url + alias, JSON.stringify({ richMenuId: id })), '更新分頁');
  else must_(call_('post', API + 'richmenu/alias', JSON.stringify({ richMenuAliasId: alias, richMenuId: id })), '建立分頁');
}
function stopAuto_() { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'auto') ScriptApp.deleteTrigger(t); }); }
/* 第一次把兩頁選單放上去，之後 auto 每 15 分鐘自己看一次 */
function setupMenus() {
  if (!/^\d+-\w+$/.test(LIFF_ID)) throw new Error('還沒填 LIFF_ID。先填好再執行，不然有幾格按了不會動');
  const b = bannerNow_(), old = [props_().getProperty('ZERO_PAGE1'), props_().getProperty('ZERO_PAGE2')];
  const ids = [make_(page_(0, b), raw_(b.file).getBlob().getBytes(), '第 1 頁'), make_(page_(1, b), raw_('ZERO_menu_2.jpg').getBlob().getBytes(), '第 2 頁')];
  ids.forEach(function (id, i) { alias_(i, id); }); must_(call_('post', API + 'user/all/richmenu/' + ids[0]), '設成預設');
  props_().setProperties({ ZERO_FILE: b.file, ZERO_PAGE1: ids[0], ZERO_PAGE2: ids[1] });
  old.forEach(function (id) { if (id) call_('delete', API + 'richmenu/' + id); });
  stopAuto_(); ScriptApp.newTrigger('auto').timeBased().everyMinutes(15).create(); Logger.log('好了，打開手機的 ZERO 聊天室看看');
}
/* 自己跑：補新場次的報到連結，該換大圖就換，不用換就什麼都不做 */
function auto() {
  links_(tab_('場次').getParent()); try { igSync_(); } catch (e) { console.error('IG：' + e.message); }
  try { hot_(); } catch (e) { console.error('賽事人氣：' + e.message); }
  try { remind_(); } catch (e) { console.error('提醒：' + e.message); }
  const b = bannerNow_(), old = props_().getProperty('ZERO_PAGE1'); if (props_().getProperty('ZERO_FILE') === b.file) return;
  const id = make_(page_(0, b), raw_(b.file).getBlob().getBytes(), '新的大圖'); alias_(0, id); must_(call_('post', API + 'user/all/richmenu/' + id), '設成預設');
  props_().setProperties({ ZERO_FILE: b.file, ZERO_PAGE1: id }); if (old) call_('delete', API + 'richmenu/' + old);
}
/* ---------- 提醒 ----------
   只傳給自己按過「提醒我」的人，不群發。指令碼屬性 REMIND 填「開」才會動。
   前一天晚上 7 點後傳一次；停跑就馬上傳。每一場每一種只傳一次，記在「提醒」分頁 */
function remindMsg_(e, kind) {
  const k = [0, '#ffffff', '#0c0c0c'], name = e.name.replace(/^[一二三四五六七八九十]+月跑程\s*[×xX]?\s*/, ''), off = kind === '停跑', w = '日一二三四五六'[new Date(e.date + 'T12:00:00+08:00').getUTCDay()];
  const T = function (t, o) { return Object.assign({ type: 'text', text: t, wrap: true, color: k[2] }, o || {}); }, L = off ? [T('這場停跑', { size: 'xxl', weight: 'bold' }), T(name + '取消，不延期。下一場再一起跑。', { size: 'md' })]
    : [T('明天見', { size: 'xxl', weight: 'bold' }), T(name, { size: 'md', weight: 'bold' }), T(+e.date.slice(5, 7) + '/' + +e.date.slice(8) + '（' + w + '）' + (e.time || ''), { size: 'xl', weight: 'bold', margin: 'lg' })].concat(e.place ? [T(e.place, { size: 'md' })] : [], [T('帶跑鞋、水、手機。到了按選單的「我到了」。', { size: 'sm', margin: 'lg' })]);
  return { type: 'flex', altText: off ? name + '停跑' : '明天見，' + name + (e.time ? ' ' + e.time : ''), contents: { type: 'bubble', body: { type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '20px', backgroundColor: k[1], contents: L }, footer: { type: 'box', layout: 'vertical', contents: [{ type: 'button', style: 'primary', color: '#0c0c0c', action: { type: 'uri', label: off ? '看下一場' : '看集合資訊', uri: LIFF_URL + LIFF_ID + '?p=event' } }] } } };
}
/* 這個月還能傳幾則。問不到就當作 0，寧可不傳 */
function left_() {
  const a = JSON.parse(must_text_(call_('get', API + 'message/quota'))), b = JSON.parse(must_text_(call_('get', API + 'message/quota/consumption')));
  return a.type === 'none' ? 1e6 : a.type === 'limited' && b.totalUsage != null ? a.value - b.totalUsage : 0;
}
const must_text_ = r => { if (r.code !== 200) throw new Error('問不到剩幾則：' + r.code); return r.text; };
function remind_() {
  if (props_().getProperty('REMIND') !== '開' || !tab_('提醒')) return;
  const h = +Utilities.formatDate(new Date(), 'Asia/Taipei', 'H'), t = day_(), tm = Utilities.formatDate(new Date(Date.now() + 864e5), 'Asia/Taipei', 'yyyy-MM-dd'); if (h < 8 || h > 21) return;
  const sent = {}; read_('提醒').forEach(function (r) { sent[r['場次'] + r['種類']] = 1; });
  events_().forEach(function (e) {
    const kind = e.off && (e.date === tm || (e.date === t && h < parseInt(e.time || '24', 10))) ? '停跑' : !e.off && e.date === tm && h >= 19 ? '前一天' : ''; if (!kind || sent[e.id + kind]) return;
    const ids = {}; read_('說要去').forEach(function (r) { if (r['場次'] === e.id && r.userId) ids[r.userId] = 1; }); const L = Object.keys(ids); if (!L.length) return;
    /* 先記下來再傳，就算中途壞掉也不會重複傳 */
    const left = left_(), ok = left >= L.length, s = tab_('提醒'); s.appendRow([now_(), e.id, kind, String(L.length), ok ? '傳送中' : '沒傳，這個月只剩 ' + left + ' 則']); const row = s.getLastRow(); if (!ok) return;
    let bad = ''; for (let i = 0; i < L.length; i += 500) { const r = call_('post', API + 'message/multicast', JSON.stringify({ to: L.slice(i, i + 500), messages: [remindMsg_(e, kind)] })); if (r.code !== 200) bad = r.code + ' ' + r.text.slice(0, 120); }
    s.getRange(row, 5).setValue(bad ? '沒傳成功：' + bad : '傳出去了');
  });
}
/* ---------- IG ----------
   指令碼屬性放 IG_TOKEN 才會動。每三小時抓最近 30 篇，新的自己加進「IG」分頁。
   你改過的「說明」「放上去」不會被蓋掉。通行碼 60 天到期，這裡每週自己換新 */
function igSync_(now) {
  const P = props_(), token = P.getProperty('IG_TOKEN'); if (!token || !tab_('IG')) return; const t = Date.now(); if (!now && t - (+P.getProperty('IG_AT') || 0) < 1.05e7) return; P.setProperty('IG_AT', String(t));
  const G = 'https://graph.instagram.com/', get = function (u) { const r = UrlFetchApp.fetch(G + u, { muteHttpExceptions: true }), d = JSON.parse(r.getContentText() || '{}'); if (r.getResponseCode() !== 200) throw new Error(r.getResponseCode() + ' ' + ((d.error || {}).message || '')); return d; };
  const list = get('me/media?limit=30&fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&access_token=' + encodeURIComponent(token)).data || [];
  const old = {}; read_('IG').forEach(function (r) { old[r['代號']] = r; });
  const out = list.map(function (m) { const o = old[m.id] || {}, src = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url; return [String(m.timestamp).slice(0, 10), o['說明'] != null ? safe_(o['說明'], 100) : safe_(String(m.caption || '').split('\n').filter(String)[0] || '', 40), m.permalink, o['放上去'] || '是', m.id, src || '']; }).filter(function (r) { return r[5]; });
  if (out.length) { const s = tab_('IG'), n = TABS.IG.length, had = s.getLastRow(); s.getRange(2, 1, out.length, n).setValues(out); if (had > out.length + 1) s.getRange(out.length + 2, 1, had - out.length - 1, n).clearContent(); wrote_(); }
  if (t - (+P.getProperty('IG_NEW') || 0) > 6e8) { const d = get('refresh_access_token?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(token)); if (d.access_token) P.setProperties({ IG_TOKEN: d.access_token, IG_NEW: String(t) }); }
}
/* 想馬上抓一次 IG，執行這個 */
function igNow() { if (!props_().getProperty('IG_TOKEN')) throw new Error('還沒填 IG_TOKEN'); igSync_(true); Logger.log('抓到 ' + ig_().length + ' 篇'); }
/* 不想用兩頁了就執行這個，會回到 LINE 後台設定的選單 */
function removeMenus() { stopAuto_(); must_(call_('delete', API + 'user/all/richmenu'), '關掉兩頁選單'); }
