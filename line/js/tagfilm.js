/* ---- 跑牌的影片 ---- 從 0 數到第幾場，牌掉下來、轉正，把這一天刻上去。跟跑牌那頁同一塊 3D 金屬 */
let film = null;
const tagReady = async r => { await tagFonts(r.tag.name + (r.tag.line || '') + '第場0123456789'); film = null; try { await loadThree(); gl3 ??= scene3(); } catch (e) { gl3 = null; } };
const settle = (t, a, b) => { const x = clamp((t - a) / (b - a)); return 1 - Math.pow(1 - x, 3.2); };
function drawTagFilm(c, r, t, W, H, K, F) {
  if (r.still) t = 1; const S = H === 1920, x = 72, top = S ? 250 : 64, end = S ? 1600 : 1270, N = Math.max(1, r.no || 1), ink = K.ink, tone = metalOf(r.tag.km || 0);
  c.fillStyle = K.bg; c.fillRect(0, 0, W, H);
  /* 後面的大數字：0、1、2⋯⋯每換一個就壓扁再彈起來 */
  const steps = Math.min(N, 7), q = clamp((t - .05) / .33) * steps, i = Math.min(steps, Math.floor(q)), f = i === steps ? clamp((t - .38) / .1) : q - i, n = i === steps ? N : Math.round(N * i / steps);
  const jump = r.still || t < .05 ? 1 : 1 - .72 * Math.pow(1 - f, 3) * (i ? 1 : 0), y0 = top + 96, y1 = end - (S ? 250 : 220), hh = (y1 - y0) * jump; squash(c, String(n), x - 6, y1 - hh, W - 2 * x + 12, hh, ink);
  /* 牌 */
  const fall = settle(t, .2, .46), a = r.still ? -.3 : (1 - settle(t, .22, .74)) * -Math.PI * 5 - .16 + Math.sin(t * 7) * .12, sway = r.still ? .02 : Math.exp(-Math.max(0, t - .3) * 7) * Math.sin((t - .2) * 34) * .16 + Math.sin(t * 8) * .012, done = r.still ? 1 : clamp((t - .56) / .2);
  if (t > .19 || r.still) {
    if (gl3) { const G = gl3, k = r.full || r.still ? 1 : .6, w = Math.round(W * k), h2 = Math.round(H * k), step = Math.round(done * 16), key = [r.tag.id, tone, r.who].join();
      if (film?.key !== key) { film = { key, step: -1 }; G.body.material.color.set(METAL[tone]); engrave(G.B, tone, drawFront(r.who)); }
      if (film.step !== step) { film.step = step; engrave(G.A, tone, drawBack(r.tag, r.who), step / 16); }
      if (G.R.domElement.width !== w || G.R.domElement.height !== h2) { G.R.setPixelRatio(1); G.R.setSize(w, h2, false); }
      const z = G.C.position.z, y = G.swing.position.y; G.C.aspect = W / H; G.C.position.z = S ? 21.5 : 19; G.C.updateProjectionMatrix(); G.swing.position.y = y + (1 - fall) * 11 + (S ? .55 : .5); G.spin.rotation.y = a; G.swing.rotation.z = sway; G.R.render(G.S, G.C); c.drawImage(G.R.domElement, 0, 0, W, H); G.C.position.z = z; G.swing.position.y = y; }
    else { const k = S ? .92 : .74, cx = Math.cos(a); c.save(); c.translate(W / 2, (y0 + y1) / 2 - (1 - fall) * H); c.rotate(sway); c.scale((Math.abs(cx) < .04 ? .04 : Math.abs(cx)) * k, k); c.translate(-280, -500); paintTag(c, cx >= 0 ? 'back' : 'front', r.tag, r.who); c.restore(); }
  }
  /* 上下兩行字，第一格就在 */
  stack_(c, [`${F.day} ${F.wd}`], x - 3, top + 44, 62, ink); stack_(c, ['ZERO'], W - x, top + 44, 62, ink, 'right');
  txt(c, `第 ${N} 場`, x - 4, end - 74, zh(116, 900), ink, -3); stack_(c, [F.km], W - x, end - 74, 132, ink, 'right'); txt(c, r.name, x, end, zh(fitFont(c, r.name, W - 2 * x, 36, m => zh(m))), ink);
}
