// MOJO launch film · scene: parallel. Send one request, then open the next while it is still running:
// every new chat lights the green running dot at the right of its Recent row (the mark in the 10-03 sidebar),
// each one faster than the last; then the first one finishes while you were in the others.
// Chat titles are real Playbook prompts, truncated the way the sidebar truncates them.
// Runs after common.client.js.

const OLD = ['Draw a BTC 1 hour char…', 'Research only. A BTC …', 'A high USDC APY caug…', 'Research only. A friend …',
  'Research only. I saw SO…', 'Find three liquid crypto …', 'A high USDC lending A…', 'Show whether ETH has …',
  'Prepare a monitor plan …', 'I am researching Aave b…', 'Compare BTC perpetual…'];
const NEW = [                                        // [sidebar title, inserted at]
  ['Build my morning briefin…', 1.62],                // Home suggestion: Build my morning briefing board
  ['Which coins moved unusu…', 3.42],                 // Playbooks › Research › Movers scan
  ['On Hyperliquid, do whal…', 4.02],                 // Playbooks › Research › Whales vs retail
  ['Across the market, rank…', 4.50],                 // Playbooks › Research › Funding rate board
  ['Watch SOL: alert me whe…', 4.88],                 // Playbooks › Watch › Drawdown alert
];
const PRESS = [3.20, 3.82, 4.32, 4.72];               // New chat pressed before each of the next four
const DONE = 6.15;                                    // the first one finishes
const ROW = 48;
const FULL = 'Build my morning briefing board';
const NC = { x: 104, y: 128 };

$('.recent').innerHTML = NEW.map(([s]) => '<div class="item n">' + s + '<i class="dot"></i></div>').join('')
  + OLD.map(s => '<div class="item o">' + s + '</div>').join('');
const NROWS = $$('.recent .n'), OROWS = $$('.recent .o');

function recent(t) {
  const e = NEW.map(([, at]) => E.enter(k(t, at, .35)));
  NROWS.forEach((el, i) => {
    let above = 0; NEW.forEach((_, j) => { if (j > i) above += e[j]; });
    el.style.transform = 'translateY(' + ROW * above + 'px) translateX(' + -14 * (1 - e[i]) + 'px)';
    el.style.opacity = e[i];
    const newest = NEW.reduce((n, [, at], j) => (t >= at ? j : n), -1);
    el.style.background = i === newest ? '#1c1c1c' : 'transparent';
    const dot = el.querySelector('.dot');
    const on = k(t, NEW[i][1] + .12, .2), off = i === 0 ? k(t, DONE, .3, E.quad) : 0;
    dot.style.opacity = on * (1 - off) * (.72 + .28 * Math.sin(2 * Math.PI * 1.1 * t + i));
    el.style.color = i === 0 && t >= DONE ? '#ffffff' : '';
  });
  const shift = e.reduce((a, b) => a + b, 0);
  OROWS.forEach((el, m) => { el.style.transform = 'translateY(' + ROW * (m + shift) + 'px)'; });
}

function composer(t) {
  const u = k(t, .15, 1.1), count = t < .15 ? 0 : Math.round(FULL.length * (1 - Math.cos(Math.PI * u)) / 2);
  const typedNow = t < 1.55 ? FULL.slice(0, count) : '';
  $('.txt').textContent = typedNow;
  $('.ph').style.opacity = typedNow ? 0 : 1;
  $('.caret').style.opacity = t < 1.55 && count < FULL.length ? 1 : 0;
  const press = t < 1.42 ? 1 : t < 1.487 ? lerp(1, .87, (t - 1.42) / .067) : lerp(.87, 1, clamp((t - 1.487) / .25));
  $('.send').style.transform = 'scale(' + press + ')';
  const g = k(t, 1.5, .25, E.quad);
  $('.bloom').style.opacity = t < 1.6 ? g : 0;
  $('.bloom').style.background = 'radial-gradient(80% 170% at 60% 96%, rgba(198,243,60,.24) 0%, transparent 66%)';
}

function views(t) {
  const inChat = t >= 1.6 && t < 3.24, f = k(t, 2.95, .35, E.cam);   // the main column softens once the camera is on Recent
  [['.home', !inChat], ['.chat', inChat]].forEach(([sel, on]) => {
    $(sel).style.opacity = on ? 1 - .62 * f : 0;
    $(sel).style.filter = on && f > .01 ? 'blur(' + 4.5 * f + 'px)' : 'none';
  });
  const b = k(t, 1.6, .45, E.enter);
  $('.bubble').style.transform = 'scale(' + (.84 + .16 * b) + ')'; $('.bubble').style.opacity = b;
  $('.th-head').style.opacity = k(t, 1.75, .4, E.enter);
  $('.th-time').textContent = Math.max(1, Math.round((t - 1.75) * 3)) + 's';
}

function pointer(t) {
  const p = $('.pointer'), arrive = k(t, 2.95, .25, E.cam), leave = k(t, 5.1, .35, E.enter);
  let press = 0; PRESS.forEach(at => { if (t >= at && t < at + .32) press = t < at + .07 ? (t - at) / .07 : 1 - (t - at - .07) / .25; });
  const x = lerp(520, NC.x, arrive) + 240 * leave, y = lerp(420, NC.y, arrive) + 160 * leave;
  p.style.opacity = t < 2.9 || t > 5.45 ? 0 : Math.min(k(t, 2.9, .12), 1 - leave);
  p.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (1 - .12 * press) + ')';
  let flash = 0; PRESS.forEach(at => { flash = Math.max(flash, k(t, at, .06) * (1 - k(t, at + .12, .3))); });
  $('.nc').style.background = 'rgba(255,255,255,' + .09 * flash + ')';
}

function camera(t) {
  const type = shot(1.42, 1010, 500), chat = shot(1.42, 1010, 420);
  const side = s => shot(s, 470, 420);
  const first = shot(2.5, 384, 531);                  // the first request's row, after four newer ones pushed it down
  if (t < 1.6) return type;                           // composer and greeting, typing
  if (t < 2.95) return chat;                          // hard cut at send: the request and its Thinking
  if (t < 3.3) return mix(chat, side(1.6), k(t, 2.95, .35, E.cam));
  if (t < 5.35) return side(1.6 + .06 * k(t, 3.3, 2.05));
  if (t < 5.85) return mix(side(1.66), first, k(t, 5.35, .5, E.cam));
  return first;                                       // its dot goes out at DONE
}

const SOFT = $$('.topbar');
function depth(t) { focus(SOFT, k(t, 2.95, .35, E.cam), t); }

const TA = makeTitle($$('.ta span'), [1.95, 2.13, 2.31, 2.49], .38, 30);
const TD = makeTitle($$('.td span'), [6.5, 6.68, 6.86, 7.04, 7.22], .38, 30);
function titles(t) {
  const d = k(t, 1.85, .3, E.enter) * (1 - k(t, 2.92, .25, E.quad)) + k(t, 6.38, .35, E.enter);
  $('.dim').style.opacity = .8 * d;
  $('.cam').style.filter = d > .01 ? 'blur(' + 7 * d + 'px)' : 'none';
  const ta = $('.ta'), td = $('.td');
  if (t >= 1.8 && t < 3.2) { ta.style.display = 'block'; titleAt(TA, t); ta.style.opacity = 1 - k(t, 2.86, .2, E.quad); } else ta.style.display = 'none';
  if (t >= 6.4) { td.style.display = 'block'; titleAt(TD, t); } else td.style.display = 'none';
}

return frame => {
  const t = frame / FPS;
  applyFonts();
  recent(t); composer(t); views(t); pointer(t);
  setCam(camera(t));
  depth(t);
  titles(t);
};
