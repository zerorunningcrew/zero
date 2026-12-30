'use strict';
const $ = id => document.getElementById(id);
const h = (tag, p = {}, ...c) => { const e = document.createElement(tag); for (const k in p) k in e && k !== 'list' ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c.flat().filter(x => x != null)); return e; };
function svg(d) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; }
const tell = t => { $('rcsay').textContent = t; };
const buzz = n => { try { navigator.vibrate?.(n); } catch (e) {} };
let ft; const flash = (t, ms = 2400) => { $('flash').textContent = t; $('flash').hidden = false; clearTimeout(ft); ft = setTimeout(() => $('flash').hidden = true, ms); };
/* 場次：先用網頁裡的，後台回來就換成試算表的 */
let eventsNow = null;
const events = () => (eventsNow || EVENTS).slice().sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : 1);
const get = k => k === 'links' ? LINKS : null;
/* 送一句話回聊天室 */
const talk = t => LIVE.say(t);
