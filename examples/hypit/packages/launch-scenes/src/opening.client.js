// MOJO launch film · scene 01: title → send-button dot → New chat → typed request → thinking → chart → whip → next step.
// Runs after common.client.js (helpers, eases, title system, camera rig, outro).

// ---------- geometry (app space = 1920×1080) ----------
const COMPOSER = { textX: 330 + 305 + 30, textY: 72 + 370 + 30 + 15 };
const SEND = { x: 330 + 305 + 980 - 24 - 26, y: 72 + 370 + 150 - 22 - 26 };
const CARD = { x: 330 + 305 + 300, y: 72 + 470 + 165 };
const CHAT = { cx: 330 + 305 + 490, cy: 557 };       // centre of bubble + answer + card (y 242–872, x 635–1615)
// ---------- timeline ----------
const T_CHAT = 8.5, T_ANS = 11.9, T_CHART = 13.0, T_WHIP = 14.6;
const txt = $('.txt');
const FULL = 'Draw a BTC 1 hour chart: Bollinger, MAs, Fibonacci';
function caretX() { return COMPOSER.textX + txt.offsetWidth + 2; }

// Hard cuts between framings, eased pushes inside a shot, an undershoot pullback, a lateral whip out.
function camera(t) {
  // Macro framing keeps the composer's left edge just inside frame (the sidebar never enters);
  // the camera only starts tracking once the caret passes the frame's anchor point.
  const MACRO_MIN_X = 600 + .57 * 1920 / 2.3;
  const macro = () => shot(2.3, Math.max(MACRO_MIN_X, caretX()), COMPOSER.textY, .57 * 1920, .49 * 1080);
  if (t < 4.35) return shot(1 + .03 * k(t, 2.8, 1.55), 1125, 517, 1125, 517);          // wide establishing; New chat is pressed
  if (t < 4.75) return mix(shot(1.03, 1125, 517, 1125, 517), macro(), k(t, 4.35, .4, E.cam));   // push straight into the composer
  if (t < 7.7) return macro();                                                                // caret tracking
  if (t < T_CHAT) return shot(1.44, SEND.x, SEND.y, .53 * 1920, .53 * 1080);                 // hard cut: send framing
  if (t < T_ANS) return shot(1.42 + .08 * k(t, T_CHAT, T_ANS - T_CHAT), CHAT.cx, 620);        // hard cut: the request and its thinking
  if (t < T_CHART) {                               // hard cut: the answer, framed tight so every part of it is on screen as it grows
    const A = shot(1.5 + .05 * k(t, T_ANS, .7), CHAT.cx, CHAT.cy);
    if (t < T_CHART - .4) return A;
    return mix(shot(1.55, CHAT.cx, CHAT.cy), shot(2.2, CARD.x, CARD.y), k(t, T_CHART - .4, .4, E.cam));
  }
  // hard cut at the push's peak: the expanded chart, pulled back past rest and settling (2.8% undershoot)
  const u = clamp((t - T_CHART) / .75), s1 = lerp(1.12, .972, E.cam(u));
  return shot(u < 1 ? s1 : lerp(.972, 1, k(t, T_CHART + .85, .4, E.enter)), 960, 540);
}
// While the camera is close on the composer, everything else falls out of focus: a cropped line of text
// at the frame edge reads as foreground depth, not as a framing mistake.
const SOFT = $$('.greet, .side .grow, .suggest, .topbar');
function depth(t) {
  const f = t < 4.35 || t >= T_CHAT ? 0 : k(t, 4.35, .4, E.cam);
  focus(SOFT, f, t);
}

// ---------- composer: typing, caret, press, bloom ----------
function composer(t) {
  const u = k(t, 4.85, 2.55), prog = (1 - Math.cos(Math.PI * u)) / 2, count = t < 4.85 ? 0 : Math.round(FULL.length * prog);
  txt.textContent = FULL.slice(0, count);
  $('.ph').style.opacity = t < 4.75 ? 1 : 0;
  const typing = count > 0 && count < FULL.length;
  const caret = $('.caret');
  caret.style.opacity = (t >= 4.7 && t < T_CHAT) ? (typing ? 1 : (Math.floor((t - 4.7) / .474) % 2 === 0 ? 1 : 0)) : 0;
  const press = t < 8.02 ? 1 : t < 8.087 ? lerp(1, .87, (t - 8.02) / .067) : lerp(.87, 1, clamp((t - 8.087) / .25));
  $('.send').style.transform = 'scale(' + press + ')';
  const g = k(t, 8.24, .3, E.quad), sweep = k(t, 8.24, 1.1, E.quad);
  const bloom = $('.bloom');
  bloom.style.opacity = t < T_CHAT ? g : 0;
  bloom.style.background = 'radial-gradient(80% 170% at ' + (16 + sweep * 66) + '% 96%, rgba(198,243,60,.24) 0%, transparent 66%)';
}

// ---------- chart card sparkline ----------
const C = data.candles, N = C.length;
(function spark() {
  const tail = C.slice(-90), closes = tail.map(c => c[3]), lo = Math.min(...closes), hi = Math.max(...closes);
  const pts = closes.map((v, i) => [i / (closes.length - 1) * 520, 100 - (v - lo) / (hi - lo) * 88]);
  const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  $('.spark-line').setAttribute('d', d);
  $('.spark-fill').setAttribute('d', d + ' L520 110 L0 110 Z');
  $('.spark-fill').style.fill = '#C6F33C';
})();

// ---------- full chart (built once; revealed per frame) ----------
const SVGNS = 'http://www.w3.org/2000/svg', plot = $('.plot');
const el = (name, attrs, parent) => { const n = document.createElementNS(SVGNS, name); for (const a in attrs) n.setAttribute(a, attrs[a]); (parent || plot).appendChild(n); return n; };
const X0 = 50, X1 = 1370, Y0 = 110, Y1 = 640, VY0 = 690, VY1 = 830, LO = 80300, HI = 87800;
const Y = p => Y1 - (p - LO) / (HI - LO) * (Y1 - Y0), step = (X1 - X0) / N, XC = i => X0 + step * (i + .5);
const clipId = (root.id || 'mojo-s01') + '-reveal';
const defs = el('defs', {}), clip = el('clipPath', { id: clipId }, defs), clipRect = el('rect', { x: X0, y: 0, width: 0, height: 880 }, clip);
const grid = el('g', {});
for (let p = 81000; p <= 87000; p += 1000) {
  el('line', { x1: X0, x2: X1, y1: Y(p), y2: Y(p), stroke: '#242424', 'stroke-width': 1 }, grid);
  const lab = el('text', { x: X1 + 26, y: Y(p) + 6, fill: '#8a8a8a', 'font-size': 17 }, grid); lab.textContent = p.toLocaleString('en-US');
}
const closes = C.map(c => c[3]);
const sma = n => closes.map((_, i) => i < n - 1 ? null : closes.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n);
const poly = arr => { let d = ''; arr.forEach((v, i) => { if (v != null) d += (d ? ' L' : 'M') + XC(i).toFixed(1) + ' ' + Y(v).toFixed(1); }); return d; };
const mid = sma(20), sd = closes.map((_, i) => i < 19 ? null : Math.sqrt(closes.slice(i - 19, i + 1).reduce((a, b) => a + (b - mid[i]) ** 2, 0) / 20));
const up = mid.map((m, i) => m == null ? null : m + 2 * sd[i]), dn = mid.map((m, i) => m == null ? null : m - 2 * sd[i]);
const overlay = el('g', { 'clip-path': 'url(#' + clipId + ')' });
const bandUp = poly(up), bandDn = dn.map((v, i) => [i, v]).filter(x => x[1] != null).reverse().map(x => XC(x[0]).toFixed(1) + ' ' + Y(x[1]).toFixed(1)).join(' L');
el('path', { d: bandUp + ' L' + bandDn + ' Z', fill: 'rgba(255,255,255,.045)', stroke: 'none' }, overlay);
el('path', { d: bandUp, fill: 'none', stroke: '#4d4d4d', 'stroke-width': 1.4, 'stroke-dasharray': '5 6' }, overlay);
el('path', { d: poly(dn), fill: 'none', stroke: '#4d4d4d', 'stroke-width': 1.4, 'stroke-dasharray': '5 6' }, overlay);
const MAS = [[sma(20), '#5aa9ff', 2.4, ''], [sma(50), '#e3e36b', 2.4, ''], [sma(200), '#ff9a45', 2.2, '7 6']].map(([arr, color, w, dash]) =>
  el('path', { d: poly(arr), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-dasharray': dash || '', pathLength: 1 }, plot));
MAS.forEach(m => { m.style.strokeDasharray = '1 1'; m.style.strokeDashoffset = 1; });
const candles = C.map((c, i) => {
  const [o, h, l, cl] = c, color = cl >= o ? '#C6F33C' : '#EE4047';
  const g = el('g', { opacity: 0 });
  el('line', { x1: XC(i), x2: XC(i), y1: Y(h), y2: Y(l), stroke: color, 'stroke-width': 1.2 }, g);
  const top = Y(Math.max(o, cl)), hgt = Math.max(1.2, Math.abs(Y(o) - Y(cl)));
  el('rect', { x: XC(i) - step * .34, y: top, width: step * .68, height: hgt, fill: color }, g);
  return g;
});
const vmax = Math.max(...C.map(c => c[4]));
const vols = C.map((c, i) => el('rect', { x: XC(i) - step * .34, y: VY1, width: step * .68, height: 0, fill: c[3] >= c[0] ? 'rgba(198,243,60,.55)' : 'rgba(238,64,71,.55)' }));
const volLab = el('text', { x: X0, y: VY0 - 10, fill: '#8a8a8a', 'font-size': 16 }); volLab.textContent = 'Volume (USD)';
const LEVELS = [[87410, 'R3 87,410 — range top', '#EE4047'], [87210, 'R2 87,210 — rejection cluster', '#EE4047'], [85735, 'R1 85,735 — 24h high', '#EE4047'], [83860, 'S1 83,860 — 24h low', '#C6F33C']];
const levels = LEVELS.map(([p, label, color], i) => {
  const g = el('g', { opacity: 0 });
  el('line', { x1: X0, x2: X1, y1: Y(p), y2: Y(p), stroke: color, 'stroke-width': 1.8 }, g);
  const w = label.length * 9.6 + 26, left = X0 + 16 + i * 0;
  el('rect', { x: left, y: Y(p) - (i === 1 ? -6 : 34), width: w, height: 28, rx: 8, fill: '#1e1e1e', stroke: color, 'stroke-width': 1 }, g);
  const tx = el('text', { x: left + 13, y: Y(p) - (i === 1 ? -26 : 14), fill: '#eaeaea', 'font-size': 16 }, g); tx.textContent = label;
  return g;
});
const lastTag = el('g', { opacity: 0 });
el('rect', { x: X1 + 8, y: Y(C[N - 1][3]) - 16, width: 108, height: 32, rx: 6, fill: '#EE4047' }, lastTag);
const lt = el('text', { x: X1 + 20, y: Y(C[N - 1][3]) + 6, fill: '#fff', 'font-size': 17 }, lastTag); lt.textContent = C[N - 1][3].toLocaleString('en-US');
plot.querySelectorAll('text').forEach(n => n.setAttribute('font-family', 'inherit'));

function sparkAt(t) { $('.spark-line').style.strokeDasharray = '1 1'; $('.spark-line').style.strokeDashoffset = 1 - k(t, 12.3, .45, E.cam); $('.spark-fill').style.opacity = .18 * k(t, 12.55, .3, E.quad); }
function chart(tt) {
  const t = tt - (T_CHART - 10.0);   // the chart's own timings were written for a cut at 10.0
  const pc = k(t, 10.05, .95, E.enter) * N;
  candles.forEach((g, i) => { const a = clamp(pc - i); g.setAttribute('opacity', a); g.setAttribute('transform', 'translate(0 ' + (10 * (1 - a)) + ')'); });
  const pv = k(t, 10.2, .8, E.enter) * N;
  vols.forEach((r, i) => { const hgt = (C[i][4] / vmax) * (VY1 - VY0) * clamp(pv - i); r.setAttribute('y', VY1 - hgt); r.setAttribute('height', hgt); });
  grid.setAttribute('opacity', k(t, 10.02, .4, E.quad));
  clipRect.setAttribute('width', (X1 - X0) * k(t, 10.3, .8, E.cam));
  MAS.forEach((m, i) => { m.style.strokeDashoffset = 1 - k(t, 10.35 + i * .12, .75, E.cam); });
  levels.forEach((g, i) => { const p = k(t, 10.78 + i * .1, .4, E.enter); g.setAttribute('opacity', p); g.setAttribute('transform', 'translate(0 ' + (-24 * (1 - p)) + ')'); });
  lastTag.setAttribute('opacity', k(t, 11.05, .3, E.quad));
}

// ---------- opening overlays: black title field, send-button dot, opening ----------
const IRIS = { x: SEND.x, y: SEND.y };  // at the wide framing the app is unscaled, so screen = app space
const T1 = makeTitle($$('.t1 span'), [.30, 1.02], .44, 34);
function opening(t) {
  const iris = $('.iris'), ring = $('.ring'), dot = $('.dot');
  // the title collapses into a lime dot that is exactly the send button; the field opens outward from it
  const open = k(t, 2.56, .56, E.wipe), r = lerp(26, 2300, open);
  if (t < 3.12) {
    iris.style.display = 'block'; sheenAt(iris, t, 0);
    const m = t < 2.56 ? 'none' : 'radial-gradient(circle at ' + IRIS.x + 'px ' + IRIS.y + 'px, transparent ' + r + 'px, #000 ' + (r + 1.5) + 'px)';
    iris.style.maskImage = m; iris.style.webkitMaskImage = m;
  } else iris.style.display = 'none';
  const pop = k(t, 2.30, .24), ds = E.enter(pop) * (1 + .12 * Math.sin(Math.PI * pop));
  dot.style.opacity = t >= 2.30 && t < 2.62 ? 1 : 0;
  dot.style.transform = 'translate(' + (IRIS.x - 26) + 'px,' + (IRIS.y - 26) + 'px) scale(' + ds + ')';
  ring.style.opacity = t >= 2.56 && t < 3.12 ? .55 * Math.pow(1 - open, 1.3) : 0;
  ring.style.width = ring.style.height = 2 * r + 'px';   // sized, not scaled, so the stroke stays 1.5px
  ring.style.transform = 'translate(' + (IRIS.x - r) + 'px,' + (IRIS.y - r) + 'px)';
  const t1 = $('.t1');
  if (t < 2.6) { t1.style.display = 'block'; titleAt(T1, t); const p = k(t, 2.12, .32, E.cam);
    t1.style.transformOrigin = IRIS.x + 'px ' + IRIS.y + 'px'; t1.style.transform = 'scale(' + (1 - .9 * p) + ')'; t1.style.opacity = 1 - p; }
  else t1.style.display = 'none';
}
const OUT = makeOutro({ at: T_WHIP, send: false, words: [15.04, 15.30, 15.56, 15.82] });

// ---------- New chat: a pointer presses the first sidebar row; the empty composer is ready ----------
const NC = { x: 18 + 12 + 60, y: 72 + 28 + 26 };
function pointer(t) {
  const p = $('.pointer'), arrive = k(t, 3.25, .45, E.cam), leave = k(t, 3.95, .35, E.enter);
  const x = lerp(760, NC.x, arrive) + 260 * leave, y = lerp(640, NC.y, arrive) + 120 * leave;
  const press = t < 3.72 ? 0 : t < 3.79 ? (t - 3.72) / .07 : Math.max(0, 1 - (t - 3.79) / .25);
  p.style.opacity = t < 3.2 || t > 4.35 ? 0 : Math.min(k(t, 3.2, .15), 1 - leave);
  p.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (1 - .12 * press) + ')';
  const row = $('.nc');
  row.style.background = 'rgba(255,255,255,' + (.09 * k(t, 3.6, .12) * (1 - k(t, 4.5, .4))) + ')';
  row.style.transform += ' scale(' + (1 - .03 * press) + ')';
}

// ---------- thinking: real steps stream under a pinned header, the timer runs to 55 s ----------
const STEPS = $$('.step').map(el => ({ el, at: +el.dataset.at, rows: [...el.querySelectorAll('.tr')] }));
function thinking(t) {
  $('.th-time').textContent = Math.round(lerp(1, 55, clamp((t - 8.6) / (T_ANS - 8.75)))) + 's';   // the real 55 s, compressed
  let scroll = 0;
  STEPS.forEach(s => {
    const p = k(t, s.at, .45, E.enter);
    s.el.style.opacity = p;
    s.el.style.transform = 'translateY(' + 16 * (1 - p) + 'px) scale(' + (.985 + .015 * p) + ')';
    s.rows.forEach((r, i) => { const q = k(t, s.at + .08 + i * .05, .35, E.enter); r.style.opacity = q; });
    const need = Math.max(0, s.el.offsetTop + s.el.offsetHeight - (600 - 90));   // keep the newest step in view
    if (t >= s.at) scroll = lerp(scroll, need, E.cam(k(t, s.at, .55)));
  });
  $('.th-list').style.transform = 'translateY(' + -scroll + 'px)';
}

function layers(t) {
  $('.home').style.display = t < T_CHAT ? 'block' : 'none';
  $('.chat').style.opacity = t >= T_CHAT && t < T_CHART ? 1 : 0;
  $('.think').style.display = t >= T_CHAT && t < T_ANS ? 'block' : 'none';
  $('.modal').style.opacity = t >= T_CHART ? 1 : 0;
  $('.backdrop').style.opacity = t >= T_CHART ? .62 : 0;
}

return frame => {
  const t = frame / FPS;
  applyFonts();
  layers(t); entrances(t); depth(t); pointer(t); composer(t); thinking(t); sparkAt(t); chart(t);
  setCam(camera(t), whip(t, T_WHIP), true);
  opening(t); outroAt(OUT, t);
};
