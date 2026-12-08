// Shared by every scene. A scene's setup body is this file followed by its own <scene>.client.js,
// so everything here is in scope there. Every state is a pure function of time: HyperFrames renders
// frame ranges in parallel workers, and a worker may start anywhere in the scene.
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const FPS = data.fps;

// ---------- exact fonts: read the generated families from the hidden probes ----------
function applyFonts() {
  const set = (cls, v) => { const n = $(cls) && $(cls).firstElementChild; if (n) root.style.setProperty(v, getComputedStyle(n).fontFamily); };
  set('.pd', '--fd'); set('.pb', '--fb'); set('.pt', '--ft'); set('.pm', '--fm');
}
applyFonts();

// ---------- brand wordmark (paths from brand.ts, unchanged) ----------
const WM = [
  "M65.0434 86.8143C63.6951 86.8143 62.6019 85.721 62.6019 84.3727V26.2261L38.7533 71.7072C38.1205 72.9185 36.875 73.6683 35.5077 73.6683C34.1404 73.6683 32.8939 72.9128 32.2621 71.7024L8.41352 26.2214V84.3727C8.41352 85.721 7.32025 86.8143 5.97197 86.8143C4.62368 86.8143 3.5304 85.721 3.5304 84.3727V21.2992C3.5304 19.6074 4.67791 18.1469 6.32021 17.7396C7.96251 17.3324 9.65906 18.0974 10.444 19.5979L35.5039 67.394L60.5637 19.5979C61.3478 18.0974 63.0443 17.3371 64.6876 17.7396C66.3299 18.1469 67.4774 19.6074 67.4774 21.2992V84.3775C67.4774 85.7258 66.3841 86.819 65.0358 86.819L65.0453 86.8143H65.0434Z",
  "M113.87 86.6728C95.278 86.6728 80.1519 71.11 80.1519 51.978C80.1519 32.8461 95.278 17.2832 113.87 17.2832C132.463 17.2832 147.589 32.8461 147.589 51.978C147.589 71.11 132.463 86.6728 113.87 86.6728ZM113.87 22.1625C97.9698 22.1625 85.0302 35.5379 85.0302 51.978C85.0302 68.4182 97.965 81.7935 113.87 81.7935C129.776 81.7935 142.706 68.4182 142.706 51.978C142.706 35.5379 129.771 22.1625 113.87 22.1625Z",
  "M210.977 86.6728C192.385 86.6728 177.259 71.11 177.259 51.978C177.259 32.8461 192.385 17.2832 210.977 17.2832C229.57 17.2832 244.696 32.8461 244.696 51.978C244.696 71.11 229.57 86.6728 210.977 86.6728ZM210.977 22.1625C195.077 22.1625 182.142 35.5379 182.142 51.978C182.142 68.4182 195.077 81.7935 210.977 81.7935C226.878 81.7935 239.818 68.4182 239.818 51.978C239.818 35.5379 226.883 22.1625 210.977 22.1625Z",
  "M142.969 102.137C141.659 102.137 140.58 101.102 140.532 99.7835C140.482 98.4352 141.537 97.3076 142.88 97.2582C148.303 97.0622 152.534 95.3561 155.447 92.1885C159.512 87.7707 159.703 82.015 159.708 81.6125C159.698 81.524 159.693 81.4356 159.693 81.3433V21.2946C159.693 19.9463 160.787 18.853 162.135 18.853C163.483 18.853 164.576 19.9463 164.576 21.2946V81.2747C164.69 83.2263 163.939 89.4529 159.894 94.494C156.04 99.2991 150.377 101.868 143.057 102.133H142.969V102.137V102.137ZM159.717 81.6468C159.722 81.7058 159.731 81.7495 159.737 81.7838C159.728 81.74 159.723 81.6953 159.717 81.6468Z",
  "M117.184 36.8C117.184 39.451 115.035 41.6 112.384 41.6C109.733 41.6 107.584 39.451 107.584 36.8C107.584 34.149 109.733 32 112.384 32C115.035 32 117.184 34.149 117.184 36.8Z"
];
$$('.wm').forEach(g => { g.innerHTML = WM.map(d => '<path d="' + d + '"/>').join(''); });

// ---------- easing ----------
function bezier(x1, y1, x2, y2) {
  const bx = u => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const by = u => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  return t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (bx(m) < t) lo = m; else hi = m; }
    return by((lo + hi) / 2);
  };
}
const E = {
  cam: bezier(.87, 0, .13, 1),     // camera push (measured in Minara reference notes)
  enter: bezier(.16, 1, .3, 1),    // surface entrance
  swap: bezier(.2, .6, .35, 1),    // text swap
  build: bezier(.3, 0, .2, 1),     // title words re-centring
  whip: bezier(.7, 0, .9, .35),    // lateral exit, accelerates out
  wipe: bezier(.6, 0, .2, 1),      // black panel sweep / field opening
  launch: bezier(.55, 0, 1, .45),  // pill flies off
  flip: bezier(.3, .7, .2, 1),     // card flips
  quad: t => 1 - (1 - t) * (1 - t),
};
const clamp = x => Math.max(0, Math.min(1, x));
const k = (t, a, d, e) => (e || (x => x))(clamp((t - a) / d));
const lerp = (a, b, p) => a + (b - a) * p;

// ---------- entrances: only the camera cuts; content always grows ----------
const list = sel => $$(sel).map(el => ({ el, at: +el.dataset.at }));
const grows = list('.grow'), builds = list('.build'), swaps = list('.swap');
$$('span.swap').forEach(el => { el.style.display = 'inline-block'; });
function entrances(t) {
  for (const g of grows) { const p = k(t, g.at, .45, E.enter); g.el.style.opacity = p; g.el.style.transform = 'translateY(' + 14 * (1 - p) + 'px) scale(' + (.97 + .03 * p) + ')'; }
  for (const b of builds) { const p = k(t, b.at, .45, E.enter); b.el.style.opacity = Math.min(1, p * 1.6); b.el.style.transform = 'scale(' + (.84 + .16 * p) + ',' + (.18 + .82 * p) + ')'; }
  for (const s of swaps) { const p = k(t, s.at, .53, E.swap); s.el.style.opacity = p; s.el.style.transform = 'scale(' + (.82 + .18 * p) + ')'; s.el.style.filter = p < 1 ? 'blur(' + 9 * (1 - p) + 'px)' : 'none'; }
}

// ---------- title build: each new word slides in with blur; earlier words re-centre ----------
function makeTitle(words, starts, dur, gap) { return { words, starts, dur, gap, pos: null }; }
function layout(T) {
  const w = T.words.map(x => x.offsetWidth);
  T.pos = w.map((_, j) => { let left = -(w.slice(0, j + 1).reduce((a, b) => a + b, 0) + T.gap * j) / 2;
    return w.slice(0, j + 1).map(size => { const c = left + size / 2; left += size + T.gap; return c; }); });
  T.width = w.reduce((a, b) => a + b, 0) + T.gap * (w.length - 1);
}
function titleAt(T, t) {
  layout(T);   // the layer must already be displayed: a hidden layer measures 0 and the line collapses
  // n = latest word that has started; the layout eases from n-1 words to n words, and every word keeps its own entrance offset.
  let n = -1; T.starts.forEach((st, j) => { if (t >= st) n = j; });
  const un = n >= 0 ? E.enter(clamp((t - T.starts[n]) / T.dur)) : 0;
  T.words.forEach((word, j) => {
    if (j > n) { word.style.opacity = 0; return; }
    const p = E.enter(clamp((t - T.starts[j]) / T.dur));
    const base = j < n ? lerp(T.pos[n - 1][j], T.pos[n][j], un) : T.pos[n][j];
    const lead = j > 0 ? (T.pos[j - 1][0] - T.pos[j][0]) + 64 : 88;
    const x = base + lead * (1 - p);
    const blur = 3.5 * (1 - p) + (j < n && un < 1 ? .8 * (1 - Math.abs(2 * un - 1)) : 0);
    word.style.opacity = p;
    word.style.transform = 'translate(-50%,-50%) translateX(' + x + 'px) scale(' + (.99 + .01 * p) + ')';
    word.style.filter = blur > .01 ? 'blur(' + blur + 'px)' : 'none';
  });
}

// ---------- the camera: one rig, framed shots ----------
// A shot puts app point (cx, cy) at screen point (sx, sy) with scale s. Hard cuts switch shots; pushes mix them.
const shot = (s, cx, cy, sx, sy) => ({ s, cx, cy, sx: sx === undefined ? 960 : sx, sy: sy === undefined ? 540 : sy });
const mix = (A, B, p) => shot(lerp(A.s, B.s, p), lerp(A.cx, B.cx, p), lerp(A.cy, B.cy, p), lerp(A.sx, B.sx, p), lerp(A.sy, B.sy, p));
// Lateral whip out, ~0.26s, accelerating, with motion blur that peaks mid-move.
function whip(t, at) {
  if (at === undefined || t < at) return { dx: 0, blur: 0 };
  const u = clamp((t - at) / .26);
  return { dx: -2400 * E.whip(u), blur: 14 * Math.sin(Math.PI * Math.min(1, u * 1.15)) };
}
function setCam(c, w, hideAt) {
  const cam = $('.cam'), wv = w || { dx: 0, blur: 0 };
  cam.style.transform = 'translate(' + (c.sx - c.s * c.cx + wv.dx) + 'px,' + (c.sy - c.s * c.cy) + 'px) scale(' + c.s + ')';
  cam.style.filter = wv.blur > .05 ? 'blur(' + wv.blur + 'px)' : 'none';
  // Never write 'visible': Hypit hides a scene outside its window with visibility:hidden on an ancestor,
  // and an explicit 'visible' on a descendant shows through it (that put every later scene over the opening).
  cam.style.visibility = hideAt !== undefined && w && w.dx < -1900 ? 'hidden' : '';
}

// ---------- dark sheen: three soft light bands drifting over the black field ----------
const SHEEN = [[760, 260, .55, 300, 120, .41, -22], [1250, 220, .47, 720, 100, .36, -27], [960, 180, .33, 560, 140, .29, -17]];
function sheenAt(box, t, ph) {
  box.querySelectorAll('.sheen i').forEach((b, i) => {
    const [x0, ax, wx, y0, ay, wy, r] = SHEEN[i];
    const x = x0 + ax * Math.sin(wx * t + ph + i * 2.1), y = y0 + ay * Math.sin(wy * t + ph * .7 + i);
    const rot = r + 5 * Math.sin(.23 * t + ph + i);
    b.style.transform = 'translate(' + (x - b.offsetWidth / 2) + 'px,' + (y - b.offsetHeight / 2) + 'px) rotate(' + rot + 'deg)';
  });
}

// ---------- outro: black panel sweeps in (or the scene dims), the title builds, then it is sent ----------
// o = { at: whip/dim start, words: [starts], over: true to build over the dimmed product instead of a black panel,
//       send: false to hold the line and clear it instead of sending it }
// After the last word starts at L: the pill wraps it at L+.40, text fades L+.56, collapses to the send button L+.58, flies L+.84 → L+1.16.
function makeOutro(o) {
  const T = makeTitle($$('.tout span'), o.words, .38, 30);
  const L = o.words[o.words.length - 1];
  return Object.assign({ T, L, end: L + 1.18 }, o);
}
function outroAt(O, t) {
  const wipe = $('.wipe'), dim = $('.dim'), tout = $('.tout'), pill = $('.pill');
  if (wipe) {
    const on = !O.over && t >= O.at - .1;          // its lit edge hangs off the left side, so keep it out until the sweep
    wipe.style.display = on ? 'block' : 'none';
    if (on) { wipe.style.transform = 'translateX(' + 1920 * (1 - k(t, O.at - .02, .34, E.wipe)) + 'px)'; sheenAt(wipe, t, 1.7); }
  }
  if (dim) {
    const d = O.over ? k(t, O.at, .5, E.enter) : 0;
    dim.style.opacity = d * .78;
    $('.cam').style.filter = O.over && d > .01 ? 'blur(' + 7 * d + 'px)' : $('.cam').style.filter;
  }
  if (t >= O.words[0] - .14 && O.send === false) {          // a step line, not a message: it holds, then clears for the next scene
    tout.style.display = 'block'; titleAt(O.T, t);
    tout.style.opacity = 1 - k(t, O.L + .9, .25, E.quad);
    pill.style.opacity = 0;
  } else if (t >= O.words[0] - .14) {
    tout.style.display = 'block'; titleAt(O.T, t);
    tout.style.opacity = 1 - k(t, O.L + .56, .1, E.quad);
    const shrink = k(t, O.L + .58, .26, E.enter), fly = k(t, O.L + .84, .32, E.launch);
    const w = lerp(O.T.width + 230, 86, shrink), a = 1 - shrink * shrink, off = 40 * (1 - shrink);   // text left-aligned in the pill, button clear of the last glyph
    pill.style.opacity = k(t, O.L + .40, .12, E.quad);
    pill.style.width = w + 'px';
    pill.style.background = 'rgba(23,23,23,' + a + ')';
    pill.style.borderColor = 'rgba(44,44,44,' + a + ')';
    pill.style.transform = 'translate(' + (-w / 2 + off) + 'px,' + (-43 - 900 * fly) + 'px)';
  } else { tout.style.display = 'none'; pill.style.opacity = 0; }
}

// ---------- focus: soften everything outside the subject while the camera is close ----------
// Opacity is recomputed from the element's own entrance each frame, never read back (that would compound across frames).
function focus(els, f, t) {
  els.forEach(el => {
    const base = el.dataset.at === undefined ? 1 : k(t, +el.dataset.at, .45, E.enter);
    el.style.opacity = base * (1 - .62 * f);
    el.style.filter = f > .01 ? 'blur(' + 4.5 * f + 'px)' : 'none';
  });
}
