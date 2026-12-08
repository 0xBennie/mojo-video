// MOJO launch film · scene: traders. One market panel, one camera rig:
// Leaderboard grows in and scrolls to #20 and back → the #1 row is pressed, its avatar and name fly up and become
// the profile header while the profile widens out of the panel → push to his All trades → back → the tab underline
// slides to Alerts and the real alert feed fills in, oldest first, faster and faster — every time it is this DOPE the
// row lights: $434.7K → $661.1K → $1.1M → $1.6M — then push into the newest DOPE icon (the next shot is that token's page).
// Every label, number and picture comes from the 10-11 / 10-12 web recordings (see scripts/build_traders.py).
// Runs after common.client.js.

// Recent keeps the state the previous scene left it in: four requests still running, the first one done.
const NEW = ['Watch SOL: alert me whe…', 'Across the market, rank…', 'On Hyperliquid, do whal…', 'Which coins moved unusu…', 'Build my morning briefin…'];
const OLD = ['Draw a BTC 1 hour char…', 'Research only. A BTC …', 'A high USDC APY caug…', 'Research only. A friend …',
  'Research only. I saw SO…', 'Find three liquid crypto …', 'A high USDC lending A…', 'Show whether ETH has …', 'Prepare a monitor plan …'];
$('.recent').innerHTML = NEW.map((s, i) => '<div class="item" style="transform:translateY(' + 48 * i + 'px)">' + s + (i < 4 ? '<i class="dot"></i>' : '') + '</div>').join('')
  + OLD.map((s, i) => '<div class="item" style="transform:translateY(' + 48 * (i + 5) + 'px)">' + s + '</div>').join('');
const DOTS = $$('.recent .dot');

const PITCH = 89.85;
const ROWS = $$('.lrow');
ROWS.forEach((r, i) => { r.style.top = PITCH * i + 'px'; });
const D1 = PITCH * 14;                                   // scroll far enough that #20 sits at the bottom of frame
const HERO_FROM = { x: 441.5, y: 296.5, s: 41 / 61 }, HERO_TO = { x: 411, y: 199, s: 1 };
const DOPE_ICON = { x: 434, y: 275 };

// The alert feed, newest first in the DOM; it arrives oldest first, each gap shorter, with a beat before the newest.
const AROWS = $$('.arow'), NA = AROWS.length, ARR = [];
{ let at = 5.2; for (let c = 0; c < NA; c++) { const i = NA - 1 - c; if (i === 0) at += .22; ARR[i] = at; at += Math.max(.055, .24 * Math.pow(.86, c)); } }
const T_LAST = ARR[0];                                   // the $1.6M DOPE alert lands (≈7.52s)

const A = shot(1.55, 640, 450), B = shot(1.12, 940, 560), C = shot(1.65, 1210, 860), D = shot(3.2, DOPE_ICON.x, DOPE_ICON.y);
const A2 = shot(1.72, 610, 400);                         // drifts closer while the feed fills
function camera(t) {
  if (t < 2.75) return A;
  if (t < 3.35) return mix(A, B, k(t, 2.75, .45, E.cam));
  if (t < 4.1) return mix(B, C, k(t, 3.35, .45, E.cam));
  if (t < 5.2) return mix(C, A, k(t, 4.1, .45, E.cam));
  if (t < T_LAST + .35) return mix(A, A2, k(t, 5.2, T_LAST + .35 - 5.2, E.cam));
  return mix(A2, D, k(t, T_LAST + .35, .45, E.cam));       // the scene ends at the push's peak: hard cut to the token page
}

function grow(el, t, at, d) { const p = k(t, at, d || .3, E.enter); el.style.opacity = p; el.style.transform = 'translateY(' + 12 * (1 - p) + 'px) scale(' + (.92 + .08 * p) + ')'; return p; }

function scrollY(t) {
  if (t < 1.95) return -D1 * E.cam(k(t, .95, .9));
  if (t < 2.55) return lerp(-D1, 8, E.cam(k(t, 1.95, .6)));     // back up, a hair past the top…
  return lerp(8, 0, E.enter(k(t, 2.55, .2)));                     // …and settle
}

function leaderboard(t) {
  const panel = $('.panel'), pg = k(t, 0, .3, E.enter);
  panel.style.transform = 'scale(' + (.84 + .16 * pg) + ',' + (.18 + .82 * pg) + ')';
  panel.style.opacity = Math.min(1, pg * 1.6);
  grow($('.tabs'), t, .1); grow($('.lhead'), t, .14); grow($('.status'), t, .18);
  ROWS.forEach((r, i) => {
    const p = i < 9 ? k(t, .2 + .05 * i, .3, E.enter) : 1;
    r.style.opacity = (i === 0 && t >= 2.7 && t < 4.5) ? 0 : p;   // #1 is carried by the hero while the profile is open
    r.style.transform = 'translateY(' + 12 * (1 - p) + 'px)';
  });
  const y = scrollY(t), v = Math.abs(scrollY(t + 1 / 120) - scrollY(t - 1 / 120)) * 60;
  const ls = $('.lscroll');
  ls.style.transform = 'translateY(' + y + 'px)';
  ls.style.filter = v > 300 ? 'blur(' + Math.min(2.6, v / 1400) + 'px)' : 'none';
  const press = t < 2.6 ? 0 : t < 2.667 ? (t - 2.6) / .067 : Math.max(0, 1 - (t - 2.667) / .25);
  ROWS[0].style.background = 'rgba(255,255,255,' + .07 * k(t, 2.55, .08) * (1 - k(t, 2.75, .2)) + ')';
  ROWS[0].style.transform += ' scale(' + (1 - .015 * press) + ')';
  // leaving for Alerts
  $('.lb').style.opacity = (t < 2.7 ? 1 : t < 4.2 ? 1 - k(t, 2.7, .2) : k(t, 4.2, .25)) * (1 - k(t, 4.85, .15));
}

function profile(t) {
  const prof = $('.prof');
  const open = E.cam(k(t, 2.7, .45)), close = E.cam(k(t, 4.1, .4));
  prof.style.width = lerp(620, 1590, open * (1 - close)) + 'px';
  prof.style.opacity = t < 2.7 ? 0 : k(t, 2.7, .12) * (1 - k(t, 4.38, .12));
  const parts = ['.pback', '.pshare', '.pstats', '.pw', '.pbest', '.pleft', '.ptheses', '.pall'];
  // on the way back the widening clip closes over the content; it only fades at the very end (no empty frame)
  parts.forEach((s, i) => { const p = grow($(s), t, 3.0 + .04 * i); $(s).style.opacity = p * (1 - k(t, 4.32, .1)); });
  $$('.trow').forEach((r, i) => {
    const p = grow(r, t, 3.25 + .05 * i);
    r.style.opacity = p * (1 - k(t, 4.32, .1));
    if (i === 6) r.style.background = 'rgba(255,255,255,' + .07 * k(t, 3.85, .1) * (1 - k(t, 4.05, .2)) + ')';   // NVDAX · Sell
  });
  const hero = $('.hero');
  const p = open * (1 - close), on = t >= 2.7 && t < 4.5;
  const x = lerp(HERO_FROM.x, HERO_TO.x, p), y = lerp(HERO_FROM.y, HERO_TO.y, p), s = lerp(HERO_FROM.s, HERO_TO.s, p);
  hero.style.opacity = on ? 1 : 0;
  hero.style.transform = 'translate(' + (x - 30.5) + 'px,' + (y - 30.5) + 'px) scale(' + s + ')';
  $('.hname small').style.opacity = p;
}

function tabs(t) {
  const q = E.cam(k(t, 4.85, .3)), row = $('.tabrow');
  row.style.transform = 'translateX(' + lerp(-41, 0, q) + 'px)';
  const lbTab = $('.t-leaderboard'), alTab = $('.t-alerts');
  const l0 = lbTab.offsetLeft - 41, w0 = lbTab.offsetWidth, l1 = alTab.offsetLeft, w1 = alTab.offsetWidth;
  const u = $('.uline');
  u.style.left = lerp(l0, l1, q) + 'px'; u.style.width = lerp(w0, w1, q) + 'px';
  lbTab.style.color = q < .5 ? '#f4f4f4' : ''; alTab.style.color = q >= .5 ? '#f4f4f4' : '';
}

function alerts(t) {
  $('.al').style.opacity = k(t, 4.95, .15);
  grow($('.fhead'), t, 4.97);
  const e = ARR.map(a => E.enter(k(t, a, .2)));
  let above = 0;
  AROWS.forEach((r, i) => {                                // newer rows that have arrived push older ones down
    const y = 70 + 93 * above - 30 * (1 - e[i]);
    above += e[i];
    r.style.display = t < ARR[i] || y > 960 ? 'none' : 'block';
    r.style.opacity = e[i];
    r.style.transform = 'translateY(' + y + 'px)';
    if (r.classList.contains('star')) {                    // this DOPE: lights up as it lands, the newest one stays lit
      const f = .13 * k(t, ARR[i], .06) * (1 - k(t, ARR[i] + .12, .5)) + (i === 0 ? .07 : .03) * k(t, ARR[i] + .1, .3);
      r.style.background = 'rgba(198,243,60,' + f + ')';
    }
  });
}

function pointer(t) {
  const p = $('.pointer');
  let x, y, press = 0, op = 0;
  if (t < 2.85) {                                          // to the #1 row, press
    const a = k(t, 2.15, .35, E.cam); x = lerp(760, 600, a); y = lerp(520, 300, a);
    op = k(t, 2.15, .1) * (1 - k(t, 2.75, .1));
    press = t < 2.6 ? 0 : t < 2.667 ? (t - 2.6) / .067 : Math.max(0, 1 - (t - 2.667) / .25);
  } else {                                                 // to the Alerts tab, press
    const a = k(t, 4.5, .3, E.cam); x = lerp(640, 488, a); y = lerp(330, 112, a);
    op = k(t, 4.45, .1) * (1 - k(t, 5.0, .12));
    press = t < 4.82 ? 0 : t < 4.887 ? (t - 4.82) / .067 : Math.max(0, 1 - (t - 4.887) / .25);
  }
  p.style.opacity = op;
  p.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (1 - .12 * press) + ')';
}

return frame => {
  const t = frame / FPS;
  applyFonts();
  DOTS.forEach((d, i) => { d.style.opacity = .72 + .28 * Math.sin(2 * Math.PI * 1.1 * t + i); });
  leaderboard(t); profile(t); tabs(t); alerts(t); pointer(t);
  setCam(camera(t));
};
