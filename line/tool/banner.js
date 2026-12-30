'use strict';
/* 選單第一頁的大圖：照場次的日期決定放什麼、畫出來。draw.py 會打開 banner.html 來用 */
const h = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c); return e; };
const PAGES = [
  { name: '活動', banner: true, cells: [{ label: '全部場次', icon: 'calendar' }, { label: '揪朋友', icon: 'duo' }, { label: '看照片', icon: 'photo' }] },
  { name: 'ZERO', cells: [{ label: 'RECORD TAG', icon: 'tag' }, { label: '一起從零', icon: 'zero' }, { label: '跑步知識', icon: 'book' }, { label: '更多', icon: 'more' }] }];
let DAY = '', LIST = EVENTS;
const get = k => k === 'pages' ? PAGES : { cta: '看這場 →', none: '還在排，你來出題' }, events = () => LIST.slice().sort((a, b) => a.date < b.date ? -1 : 1), bday = () => DAY, shots = {};
const when = e => { const [y, m, d] = e.date.split('-').map(Number); return `${m}/${d}（${'日一二三四五六'[new Date(y, m - 1, d).getDay()]}）${e.time || ''}`; };
const W = 2500, H = 1686, TAB = 250, STRIP = 400, RED = '#ff1a1a', INK = '#0c0c0c', MID = '700 $px "Noto Sans TC",sans-serif', pages = () => PAGES;
/* 試算表「照片」選的，對到哪一張 */
const PHOTO = { space: ['img/run-new', .24], run: ['../img/ban-first', .5], night: ['../img/go-night', .75], morning: ['../img/go-morning', .3], sun: ['../img/go-sun', .3], hill: ['../img/go-hill', .5], town: ['../img/go-town', .4] };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const gap = (a, b) => Math.round((dayOf(b) - dayOf(a)) / 864e5);
const mdOf = s => s.split('-').slice(1).map(Number).join('/');
function bannerAt(day) {
  const b = get('banner'), E = events().filter(e => e.ok && e.date).map(e => ({ ...e, n: gap(day, e.date) })), up = E.filter(e => e.n >= 0), e = up[0], past = E.filter(e => e.n < 0 && e.n >= -3 && !e.off).pop();
  const send = () => 'p=event', toSun = 6 - (dayOf(day).getDay() + 6) % 7;
  const mk = (kind, title, line, photo, s, cta, tag = '') => ({ kind, title, line, photo, send: s, label: `${title}，${line}`, cta, tag });
  if (e?.off && e.n <= 1) return mk('stop', e.n ? '明天停跑' : '今天停跑', `${e.name}取消，不延期`, null, 'p=event', '看說明 →');
  if (e?.n === 0) return mk('day', '就是今天', `${e.name}　${e.time || ''}`, ['../img/ban-stairs', .5], 'p=event', '今天跑不跑 →');
  if (e?.n === 1) return mk('eve', '明天見', `${e.name}　${e.time || ''}`, null, 'p=event', '會不會停跑 →');
  if (past) return mk('after', '腳還好嗎？', `${past.name}跑完了，說兩句吧`, ['img/ban-sock', .5], 'p=note&n=run', '說兩句 →');
  if (e && e.n <= toSun) return mk('week', `這週${'日一二三四五六'[dayOf(e.date).getDay()]}見`, `${e.name}　${e.time || ''}`, ['img/ban-legs', .5], send(e), b.cta);
  if (e) return mk('soon', e.en || e.name, [e.en ? e.name : '', when(e)].filter(Boolean).join('　'), PHOTO[e.img] || PHOTO.run, send(e), b.cta, !e.open ? '' : day < e.open ? `${mdOf(e.open)} 開放報名` : '開放報名了');
  return mk('none', '下一場跑哪？', b.none, PHOTO.run, 'p=note&n=wish', '許願 →');
}
function areas(n, day = bday()) {
  const P = pages(), p = P[n], c = p.cells, cut = k => Array.from({ length: k + 1 }, (_, i) => Math.round(W * i / k)), T = cut(P.length);
  const out = P.map((q, i) => ({ x: T[i], y: 0, w: T[i + 1] - T[i], h: TAB, tab: i, label: q.name }));
  if (p.banner) {
    const u = bannerAt(day), X = cut(c.length); out.push({ x: 0, y: TAB, w: W, h: H - TAB - STRIP, hero: true, label: u.label, act: 'text', send: u.send });
    c.forEach((k, i) => out.push({ ...k, x: X[i], y: H - STRIP, w: X[i + 1] - X[i], h: STRIP }));
  } else { const m = c.length === 4 ? 2 : 3, X = cut(m); c.forEach((k, i) => { const r = i / m | 0, x = i % m; out.push({ ...k, x: X[x], y: TAB + r * 718, w: X[x + 1] - X[x], h: 718 }); }); }
  return out;
}
const load = src => shots[src] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function drawPage(n, day = bday()) {
  const c = h('canvas', { width: W, height: H }), x = c.getContext('2d'), A = areas(n, day), u = pages()[n].hero ? { photo: null, tag: '', ...pages()[n].hero } : bannerAt(day);
  try { await Promise.all([document.fonts.load('700 100px "Noto Sans TC"', A.map(a => a.label).join('') + u.line + u.cta + u.tag), document.fonts.load('900 300px "Noto Sans TC"', u.title), document.fonts.load('600 200px Oswald', u.title)]); } catch (e) {}
  const type = (t, px, py, size, max, color, align = 'center', font = '900 $px "Noto Sans TC",sans-serif') => { do x.font = font.replace('$', size); while (x.measureText(t).width > max && (size -= 4) > 40); x.fillStyle = color; x.textAlign = align; x.fillText(t, px, py); return x.measureText(t).width; };
  const icon = (name, cx, y, s, w, color) => { x.save(); x.translate(cx - 12 * s, y); x.scale(s, s); x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'square'; x.stroke(new Path2D(ICONS[name] || ICONS.more)); x.restore(); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  for (const a of A) {
    const mid = a.x + a.w / 2;
    if ('tab' in a) { const on = a.tab === n; x.fillStyle = on ? RED : '#fff'; x.fillRect(a.x, 0, a.w, TAB); if (!on) { x.fillStyle = '#d3d3cf'; x.fillRect(a.x, TAB - 3, a.w, 3); if (a.x && a.tab - 1 !== n) x.fillRect(a.x - 1, 0, 3, TAB); } type(a.label, mid, 155, 84, a.w - 120, on ? INK : '#555', 'center', MID); }
    else if (a.hero) {
      const solid = !u.photo, ink = solid ? INK : '#fff', cjk = /[\u3400-\u9fff]/.test(u.title), base = a.y + a.h;
      if (solid) { x.fillStyle = RED; x.fillRect(a.x, a.y, a.w, a.h); }
      else { const i = await load(`${u.photo[0]}.jpg`), s = Math.max(a.w / i.width, a.h / i.height), sh = a.h / s, sw = a.w / s;
        x.drawImage(i, (i.width - sw) / 2, (i.height - sh) * u.photo[1], sw, sh, a.x, a.y, a.w, a.h);
        const g = x.createLinearGradient(a.x, 0, a.x + a.w, 0); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(a.x, a.y, a.w, a.h); }
      if (u.tag) { x.font = MID.replace('$', 84); const w = x.measureText(u.tag).width + 90; x.fillStyle = RED; x.fillRect(90, a.y + 90, w, 140); type(u.tag, 135, a.y + 190, 84, w, INK, 'left', MID); }
      if (cjk) type(u.title, 84, base - 330, a.h < 700 ? 230 : 400, W - 180, ink, 'left'); else type(u.title, 90, base - 330, 290, W - 180, ink, 'left', '600 $px Oswald,sans-serif');
      type(u.line, 96, base - 180, 92, W - 190, ink, 'left', MID);
      x.font = MID.replace('$', 84); const w = x.measureText(u.cta).width + 120; x.fillStyle = solid ? INK : RED; x.fillRect(W - w, base - 150, w, 150); type(u.cta, W - w / 2, base - 46, 84, w - 60, solid ? '#fff' : INK, 'center', MID);
    } else if (pages()[n].banner) { x.fillStyle = '#fff'; x.fillRect(a.x, a.y, a.w, a.h); x.fillStyle = '#d3d3cf'; if (a.x) x.fillRect(a.x - 3, a.y, 7, a.h); x.fillRect(a.x, H - 7, a.w, 7); icon(a.icon, mid, a.y + 70, 6.8, 1.8, INK); type(a.label, mid, a.y + 326, 92, a.w - 100, INK, 'center', MID); }
    else { x.fillStyle = '#d3d3cf'; if (a.x) x.fillRect(a.x - 1, a.y, 3, a.h); if (a.y > TAB) x.fillRect(a.x, a.y - 1, a.w, 3); icon(a.icon, mid, a.y + (a.small ? 76 : 190), a.small ? 6.2 : 9, 1.6, INK); type(a.label, mid, a.y + (a.small ? 322 : 532), a.small ? 80 : 86, a.w - 160, INK, 'center', MID); }
  }
  return c;
}
async function pageBlob(n, day) { const c = await drawPage(n, day); let q = .92, b; do { b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); q -= .06; } while (b.size > 1e6 && q > .4); return b; }

/* 從 from 開始往後 days 天，圖有變的那幾天 */
function plan(from, days, list) { LIST = list; const out = [], d = dayOf(from); for (let i = 0; i < days; i++, d.setDate(d.getDate() + 1)) { const day = ymd(d), u = bannerAt(day), key = [u.kind, u.title, u.line, u.tag, u.cta, u.photo].join('|'); if (out.at(-1)?.key !== key) out.push({ key, from: day, q: u.send, label: u.label.slice(0, 40) }); } return out; }
const shot = async (n, day) => { const b = await pageBlob(n, day); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }); };
