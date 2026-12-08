// MOJO launch film · scene: boards. One scheduled agent (Morning Market Board, daily at 10:00) and its
// pushes from 9/30 to today, verbatim, each dropping onto the stack as its morning arrives; older
// mornings sink back. Title over the dimmed stack. Runs after common.client.js.

const DAYS = [['9/30 10:00', 'Extreme funding: 82.9% / −35.8% APR'], ['10/1 10:00', 'Extreme funding: 151.4% / −14.5% APR'],
  ['Yesterday 10:00', 'Extreme funding: 50.3% / −51.3% APR'], ['10:00', 'Extreme funding: 59.7% / −84.7% APR'],
  ['10:00', '24h liquidations above $500M across tracked perps']];
$('.pile').innerHTML = DAYS.map(([w, b]) => '<div class="day"><div class="when">' + w + '</div><div class="card"><small>Morning Market Board</small><b>'
  + b + '</b><em>Show full report ›</em><div class="shade"></div></div></div>').join('');
const CARDS = $$('.day');
const DROP = [.35, 1.2, 1.95, 2.6, 3.12];
const T_DIM = 3.95;

// a drop lands with a small rebound; afterwards each newer arrival pushes it one step back
const land = u => u < .7 ? E.enter(u / .7) * 1.03 : 1.03 - .03 * Math.sin(Math.PI * Math.min(1, (u - .7) / .3) * .5);
function stack(t) {
  CARDS.forEach((c, i) => {
    const u = clamp((t - DROP[i]) / .55);
    if (t < DROP[i]) { c.style.opacity = 0; return; }
    let depth = 0; for (let j = i + 1; j < CARDS.length; j++) depth += E.enter(clamp((t - DROP[j]) / .45));
    const fall = land(u), y = -760 * (1 - fall) - 58 * depth, z = -150 * depth, rx = 24 * (1 - E.enter(u));
    c.style.opacity = Math.max(0, 1 - Math.max(0, depth - 2.6));   // opaque from the start: it falls in from above the frame
    c.style.transform = 'translate3d(0,' + y + 'px,' + z + 'px) rotateX(' + rx + 'deg)';
    c.querySelector('.shade').style.opacity = Math.min(.72, .3 * depth);
  });
  $('.pile').style.transform = 'rotateX(' + lerp(10, 6, k(t, 0, 4)) + 'deg)';
}
function camera(t) { return shot(1.06 + .12 * k(t, .3, 3.6, E.cam), 960, 520); }

const OUT = makeOutro({ at: T_DIM, over: true, words: [T_DIM + .16, T_DIM + .42, T_DIM + .68, T_DIM + .94, T_DIM + 1.2] });

return frame => {
  const t = frame / FPS;
  applyFonts();
  entrances(t); stack(t);
  setCam(camera(t));
  outroAt(OUT, t);
};
