// MOJO launch film · scene: cards. The same black sheen field every title in the film sits on, used on its own:
// a step line before the leaderboard (0–1.8s), the end card (1.8–5.4s: wordmark, the brand line from the 10-05 brief,
// the address; NOW LIVE is added only on launch day), and a step line before Alerts (5.4–7.2s). Each is cut out on its own.
// Runs after common.client.js.

const END = 1.8;                                           // the step line is cut out before this; the end card starts here
const TB = makeTitle($$('.tb span'), [.14, .28, .42, .56, .72], .36, 26);
const TL = makeTitle($$('.tl span'), [2.55, 2.71, 2.87], .38, 15);
const ALERT = 5.4;                                         // the end card stops here; the Alerts step line starts
const TC = makeTitle($$('.tc span'), [ALERT + .14, ALERT + .27, ALERT + .4, ALERT + .53, ALERT + .66, ALERT + .79], .36, 26);

function cards(t) {
  sheenAt($('.field'), t, 1.3);
  const tb = $('.tb');
  if (t < END) { tb.style.display = 'block'; titleAt(TB, t); } else tb.style.display = 'none';

  const tc = $('.tc');
  if (t >= ALERT) { tc.style.display = 'block'; titleAt(TC, t); } else tc.style.display = 'none';

  const mark = $('.mark'), p = k(t, END + .12, .7, E.enter);
  mark.style.display = t >= END && t < ALERT ? 'block' : 'none';
  mark.style.opacity = p;
  mark.style.transform = 'translate(-50%,-50%) scale(' + (.9 + .1 * p) + ')';
  mark.style.filter = p < 1 ? 'blur(' + 12 * (1 - p) + 'px)' : 'none';

  const tl = $('.tl');
  if (t >= TL.starts[0] - .01 && t < ALERT) { tl.style.display = 'block'; titleAt(TL, t); } else tl.style.display = 'none';

  const url = $('.url'), q = k(t, 3.3, .5, E.enter);
  url.style.opacity = t < ALERT ? q : 0;
  url.style.transform = 'translate(-50%,0) translateY(' + 10 * (1 - q) + 'px)';
}

return frame => {
  const t = frame / FPS;
  applyFonts();
  cards(t);
};
