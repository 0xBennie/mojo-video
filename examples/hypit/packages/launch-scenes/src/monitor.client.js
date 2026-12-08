// MOJO launch film · scene: monitor. The Running agents panel slides in, one agent is opened
// (Running · six sources read, no orders sent · daily at 10:00), then a hard cut to its execution
// trace: the real 10-03 rows land one by one, newest on top, accelerating into the two notifications.
// Runs after common.client.js.

// ---------- execution trace rows, oldest first (2026-10-03, verbatim) ----------
const TRACE = [['Polymarket markets', '', '10:00:02'],
  ['Search news for crypto market bitcoin ethereum', 'Search for recent news related to crypto market bitcoin ethereum', '10:00:05']]
  .concat(['07', '11', '14', '16', '17', '19', '20', '22', '23', '24', '25', '27', '29', '30'].map(s => ['Compute', '', '10:00:' + s]))
  .concat([['Send notification', 'Extreme funding: 59.7% / −84.7% APR', '10:00:30'],
    ['Send notification', '24h liquidations above $500M across tracked perps', '10:00:30']]);
$('.t-rows').innerHTML = TRACE.map(([n, d, ts]) => '<div class="row-t"><div class="fl"></div><u></u><s></s><b>' + n + '</b>'
  + (d ? '<span class="d">' + d + '</span>' : '') + '<span>2026-10-03 ' + ts + '</span></div>').join('');
const ROWS = $$('.row-t');
const GAP_T = [.24, .2, .17, .15, .13, .12, .11, .10, .09, .09, .08, .08, .08, .09, .10, .14, .20];
const AT = []; { let a = 2.95; ROWS.forEach((_, i) => { AT.push(a); a += GAP_T[i] === undefined ? .2 : GAP_T[i]; }); }
const T_CUT = 2.75, T_WHIP = 5.75;

function panel(t) {
  const p = $('.panel');
  const inn = k(t, 0, .45, E.enter);
  p.style.transform = 'translateX(' + 447 * (1 - inn) + 'px)';
  $$('.agent').forEach(a => { const q = k(t, +a.dataset.at, .4, E.enter); a.style.opacity = q; a.style.transform = 'translateY(' + 14 * (1 - q) + 'px)'; });
  // press the first agent, then the detail view slides over the list
  const press = t < 1.05 ? 0 : t < 1.12 ? (t - 1.05) / .07 : Math.max(0, 1 - (t - 1.12) / .25);
  const a1 = $('.a1'); a1.style.background = 'rgba(255,255,255,' + (.06 * k(t, .95, .15) ) + ')';
  a1.style.transform += ' scale(' + (1 - .03 * press) + ')';
  const sw = k(t, 1.32, .42, E.cam);
  $('.list').style.transform = 'translateX(' + -120 * sw + 'px)'; $('.list').style.opacity = 1 - sw;
  $('.detail').style.transform = 'translateX(' + 447 * (1 - sw) + 'px)';
  $$('.dg').forEach(d => { const q = k(t, +d.dataset.at, .4, E.enter); d.style.opacity = q; d.style.transform = 'translateY(' + 12 * (1 - q) + 'px)'; });
}
function trace(t) {
  const on = t >= T_CUT;
  $('.trace').style.transform = 'translateX(' + (on ? 0 : 560) + 'px)';   // hard cut: the drawer is simply open
  $('.trace').style.visibility = on ? '' : 'hidden';                    // wide framings reach past the app edge; '' never 'visible'
  $('.veil').style.opacity = on ? .66 : 0;
  const H = ROWS.map(r => r.offsetHeight + 30);
  ROWS.forEach((r, i) => {
    const p = k(t, AT[i] + .08, .22, E.enter);                     // appear once the rows below have made room
    let y = 0; for (let j = i + 1; j < ROWS.length; j++) y += H[j] * E.enter(clamp((t - AT[j]) / .26));   // newer rows push it down
    r.style.opacity = p;
    r.style.transform = 'translateY(' + (y - 18 * (1 - p)) + 'px)';
    const fl = r.querySelector('.fl'); fl.style.opacity = i >= ROWS.length - 2 ? .08 * Math.max(0, 1 - Math.abs(t - AT[i] - .12) / .3) : 0;
  });
}

// ---------- camera ----------
function camera(t) {
  if (t < T_CUT) {
    // the app's right edge stays on the frame's right edge, so nothing past the app is ever in shot
    const list = shot(1.5, 1696, 380, 1920 - 1.5 * 224), det = shot(1.55, 1696, 640, 1920 - 1.55 * 224);
    return mix(list, det, k(t, 1.55, 1.05, E.cam));
  }
  // hard cut: the trace drawer, framed on its newest rows, pushing in as they accumulate
  return mix(shot(1.42, 1660, 470, 1920 - 1.42 * 260, 520), shot(1.62, 1660, 430, 1920 - 1.62 * 260, 520), k(t, T_CUT, AT[AT.length - 1] - T_CUT + .3, E.cam));
}

const OUT = makeOutro({ at: T_WHIP, words: [6.19, 6.45, 6.71, 6.97, 7.23] });

return frame => {
  const t = frame / FPS;
  applyFonts();
  panel(t); trace(t);
  setCam(camera(t), whip(t, T_WHIP), true);
  outroAt(OUT, t);
};
