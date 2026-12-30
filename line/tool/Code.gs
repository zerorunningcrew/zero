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
};
/* 跑滿幾場拿什麼。網頁 tag.js 的 LADDER 要一樣 */
const NEED = { tag: [3, 'TAG'], band: [5, '頭帶'], route: [10, '帶路'], tee: [15, '跑衣'] };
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
function rows_(n) { return tab_(n).getDataRange().getDisplayValues().slice(1).map(function (r, i) { const o = { _r: i + 2 }; TABS[n].forEach(function (k, j) { o[k] = r[j]; }); return o; }); }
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
function doGet() { return ContentService.createTextOutput(JSON.stringify({ events: events_().map(pub_) })).setMimeType(ContentService.MimeType.JSON); }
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
const ACT = { state: function () {}, go: go_, note: note_, claim: claim_, vote: vote_, checkin: checkin_ };
function handle_(q) {
  const f = Object.prototype.hasOwnProperty.call(ACT, q.act) && ACT[q.act]; if (!f) throw no_('出了點問題，等一下再試。');
  const u = who_(q.token);
  if (q.act === 'state') return { state: state_(u, q.k) };
  const L = LockService.getScriptLock(); if (!L.tryLock(15000)) throw no_('現在很多人在按，再按一次。');
  try { const keep = f(u, q); SpreadsheetApp.flush(); return keep || { state: state_(u, q.k) }; } finally { L.releaseLock(); }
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
    me: { no: me ? me['號碼'] : '', runs: tags.length, km: tags.reduce(function (a, x) { return a + x.km; }, 0), tags: tags, got: got, old: !!me && yes_(me['上線前就在']) }, host: host_(u) };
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
  if (q.k === 'tag') { if (!T.some(function (t) { return t.id === v; })) throw no_('選一場你跑過的。'); }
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
  links_(tab_('場次').getParent());
  const b = bannerNow_(), old = props_().getProperty('ZERO_PAGE1'); if (props_().getProperty('ZERO_FILE') === b.file) return;
  const id = make_(page_(0, b), raw_(b.file).getBlob().getBytes(), '新的大圖'); alias_(0, id); must_(call_('post', API + 'user/all/richmenu/' + id), '設成預設');
  props_().setProperties({ ZERO_FILE: b.file, ZERO_PAGE1: id }); if (old) call_('delete', API + 'richmenu/' + old);
}
/* 不想用兩頁了就執行這個，會回到 LINE 後台設定的選單 */
function removeMenus() { stopAuto_(); must_(call_('delete', API + 'user/all/richmenu'), '關掉兩頁選單'); }
