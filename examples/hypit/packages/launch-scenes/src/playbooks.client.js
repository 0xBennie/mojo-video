// MOJO launch film · scene 03: Playbooks. The real cards from the 10-03 web app (Research, Charts,
// Boards, Watch), stacked like a book and riffled page by page, faster and faster; the category chip
// follows the card on top. The deck settles, dims, and the title builds over it. Runs after common.client.js.

// ---------- the cards, verbatim; {…} marks the lime mono tokens the app highlights ----------
const CARDS = [
  ['Research', 'Movers scan', '24H · movers', { bars: [['PEPE', .84], ['WIF', .6], ['SUI', .36]] }, 'Which coins moved unusually today? List them and explain why'],
  ['Research', 'Whales vs retail', 'BTC · positioning', { bars: [['Whales', .82], ['Retail', .38]], mark: .5 }, 'On Hyperliquid, do whales and retail see {BTC} the same way?'],
  ['Research', 'Rate-cut odds', 'cut odds · 62%', { line: [[0, 138], [40, 131], [72, 134], [110, 112], [148, 118], [190, 82], [228, 90], [268, 54], [300, 47]], dot: 'end' }, 'What Yes probability does Polymarket give a Fed rate cut this year, and is i…'],
  ['Research', 'Funding rate board', 'APR > 15%', { bars: [['TAO', .92], ['WIF', .7], ['ORDI', .52], ['SEI', .28]] }, 'Across the market, rank perp contracts with annualized funding…'],
  ['Research', 'Crowding score', 'BTC · crowding 74', { hist: [.34, .42, .4, .52, .58, .62, .7, .78, .95] }, 'Score how crowded {BTC} is: funding rate, long/short ratio and liquidation…'],
  ['Research', 'Sector rotation', 'Privacy coins · rotat…', { bars: [['Leading', .85], ['Lagging', .55], ['Overheated', .7]] }, 'Over the past {7 days}, who leads, who lags and who is overheated in…'],
  ['Charts', 'Technical chart', 'BTC · 1 hour', { candles: [[30, 110, 96, 1], [75, 96, 84, 1], [120, 76, 62, 1], [165, 88, 76, 0], [210, 60, 46, 1], [255, 44, 30, 1]] }, 'Draw a {BTC} {1 hour} chart: Bollinger, MAs, Fibonacci, support/resistance,…'],
  ['Charts', 'Liquidation heat map', 'BTC · 4 hours', { hist: [.3, .38, .34, .46, .5, .56, .62, .68, .9] }, 'Draw {BTC} {4 hours} candles with the {Binance, OKX, Bybit} liquidation…'],
  ['Charts', 'Spot vs perp CVD', 'BTC · 1 hour', { two: [[[0, 62], [300, 128]], [[0, 120], [120, 92], [300, 40]]] }, 'Draw {BTC} {1 hour} candles with {Coinbase} spot CVD and {Binance}…'],
  ['Charts', 'OI vs price divergence', 'BTC · 4 hours', { two: [[[0, 108], [300, 96]], [[0, 122], [150, 84], [300, 38]]] }, 'Draw {BTC} {4 hours} candles with {Binance, OKX, Bybit} open interes…'],
  ['Boards', 'Morning board', 'daily 8 am', { bars: [['Prices', .85], ['Funding', .6], ['Holdings', .72]] }, 'My morning board at {8 am}: majors and {BTC, ETH, SOL, BNB, XRP},…'],
  ['Boards', 'Positions board', 'every 30 minutes', { bars: [['Exposure', .82], ['P&L', .5], ['Funding', .62]] }, 'My positions board every {30 minutes}: exposure, unrealized…'],
  ['Boards', 'Cross-venue spread radar', 'BTC, ETH, SOL · payba…', { bars: [['CEX', .85], ['on-chain', .5], ['my size', .38]] }, 'Watch funding arbitrage on {BTC, ETH, SOL} across…'],
  ['Boards', 'Memecoin board', 'Solana, BSC, Monad · …', { bars: [['smart money', .85], ['holders', .55], ['safety', .4]] }, 'Every {30 minutes}: graduation progress on {Solana, BSC, Monad}…'],
  ['Watch', 'Drawdown alert', 'SOL · every 10 minute…', { line: [[0, 128], [55, 72], [108, 22], [168, 94], [200, 106], [300, 120]], dot: 4, peak: 22 }, 'Watch {SOL}: alert me when it falls more than {5%} from its high'],
  ['Watch', 'Moves with news', 'BTC · 30 minutes · > …', { line: [[0, 120], [58, 110], [92, 126], [148, 104], [180, 58], [220, 100], [300, 84]], dot: 4 }, 'Check {BTC} every {30 minutes}; if it moves more than {5%}, search the ne…'],
  ['Watch', 'Tweet monitor', '@cz_binance', { tweet: 'BTC or new listings' }, 'Monitor new posts from {@cz_binance} and notify me only when they mentio…'],
  ['Watch', 'Large on-chain transfers', 'ETH · 30 minutes', { transfer: '> $10M' }, 'Every {30 minutes}, scan {ETH} for large transfers and push me anythin…'],
];
const CATS = ['Research', 'Charts', 'Boards', 'Watch', 'Trade', 'Review'];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const desc = s => esc(s).replace(/\{([^}]+)\}/g, '<em>$1</em>');
function viz(v) {
  if (v.bars) return '<div class="bars">' + v.bars.map(([l, f]) => '<div class="bar"><b>' + esc(l) + '</b><u><i style="width:' + f * 100 + '%"></i></u></div>').join('') + '</div>'
    + (v.mark ? '<svg class="mark" style="position:absolute;left:' + (26 + 112 + 166 * v.mark) + 'px;top:80px" width="2" height="74"><line x1="1" y1="0" x2="1" y2="74" stroke="#555" stroke-dasharray="2 4"/></svg>' : '');
  const S = inner => '<div class="viz"><svg viewBox="0 0 300 150" preserveAspectRatio="none">' + inner + '</svg></div>';
  const pts = a => a.map(p => p.join(',')).join(' ');
  if (v.line) {
    const d = v.dot === 'end' ? v.line[v.line.length - 1] : v.line[v.dot];
    return S((v.peak !== undefined ? '<line x1="108" x2="300" y1="' + v.peak + '" y2="' + v.peak + '" stroke="#444" stroke-dasharray="3 5"/>' : '<line x1="0" x2="300" y1="150" y2="150" stroke="#333"/>')
      + '<polyline points="' + pts(v.line) + '" fill="none" stroke="#e8e8e8" stroke-width="2.2"/>'
      + '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="4.5" fill="' + (v.peak !== undefined ? '#EE4047' : '#f2f2f2') + '"/>');
  }
  if (v.hist) return S(v.hist.map((h, i) => '<rect x="' + (12 + i * 31) + '" y="' + (150 - h * 140) + '" width="17" height="' + h * 140 + '" fill="' + (i === v.hist.length - 1 ? '#f2f2f2' : '#5e5e5e') + '"/>').join(''));
  if (v.candles) return S(v.candles.map(([x, hi, lo, upC]) => '<line x1="' + x + '" x2="' + x + '" y1="' + (hi - 14) + '" y2="' + (lo + 14) + '" stroke="#bdbdbd" stroke-width="1.6"/><rect x="' + (x - 7) + '" y="' + lo + '" width="14" height="' + (hi - lo) + '" fill="' + (upC ? '#f2f2f2' : '#777') + '"/>').join(''));
  if (v.two) return S('<polyline points="' + pts(v.two[0]) + '" fill="none" stroke="#777" stroke-width="2"/><polyline points="' + pts(v.two[1]) + '" fill="none" stroke="#f0f0f0" stroke-width="2.2"/>');
  if (v.tweet) return '<div class="tw">' + esc(v.tweet) + '</div>';
  if (v.transfer) return S('<text x="150" y="40" text-anchor="middle" fill="#d8d8d8" font-size="16" style="font-family:var(--fm)">' + esc(v.transfer) + '</text>'
    + '<line x1="34" x2="262" y1="90" y2="90" stroke="#d8d8d8" stroke-width="1.6"/><path d="M256 84 L266 90 L256 96" fill="none" stroke="#d8d8d8" stroke-width="1.6"/>'
    + '<circle cx="28" cy="90" r="4" fill="#f2f2f2"/><circle cx="272" cy="90" r="4" fill="#f2f2f2"/>'
    + '<text x="28" y="128" text-anchor="middle" fill="#d8d8d8" font-size="15" style="font-family:var(--fm)">Wallet</text><text x="272" y="128" text-anchor="middle" fill="#d8d8d8" font-size="15" style="font-family:var(--fm)">Exchange</text>');
  return '';
}
$('.deck').innerHTML = CARDS.map(([cat, title, eb, v, d]) =>
  '<div class="page"><div class="face front"><div class="cl"><div class="ct">' + esc(title) + '</div><div class="cd">' + desc(d) + '</div></div>'
  + '<div class="cr"><div class="eb">' + esc(eb) + '</div>' + viz(v) + '</div><div class="shade"></div></div>'
  + '<div class="face back"><svg class="bwm" viewBox="0 0 248 103"><g class="wm"></g></svg><div class="shade"></div></div></div>').join('');
$$('.bwm .wm').forEach(g => { g.innerHTML = WM.map(d => '<path d="' + d + '"/>').join(''); });
const PAGES = $$('.page');

// ---------- the riffle: slow at first, accelerating, easing into the last card ----------
const GAPS = [.55, .46, .38, .31, .26, .22, .19, .17, .15, .14, .13, .13, .13, .14, .16, .20];
const FLIPS = []; { let at = .85; for (let j = 0; j < PAGES.length - 1; j++) { const gap = GAPS[j] === undefined ? .3 : GAPS[j]; FLIPS.push({ at, dur: Math.min(.62, Math.max(.26, gap * 1.35)) }); at += gap; } }
const T_SETTLE = FLIPS[FLIPS.length - 1].at + FLIPS[FLIPS.length - 1].dur;
function riffle(t) {
  const started = FLIPS.filter(f => t >= f.at).length;
  // the closed deck sits centred; as pages turn it slides so the spine reaches the middle (an open book)
  const open = k(t, FLIPS[0].at, 1.1, E.cam);
  const dx = lerp(-390, 0, open);
  $('.deck').style.transform = 'translateX(' + dx + 'px) rotateX(9deg) rotateY(' + lerp(-9, 5, k(t, 0, T_SETTLE + .8)) + 'deg)';
  $('.pb-head').style.transform = 'translateX(' + (dx + 390) + 'px)';   // the header rides above the page that is face up
  $('.deck').style.transformOrigin = '960px 565px';
  PAGES.forEach((pg, j) => {
    const f = FLIPS[j], p = f && t >= f.at ? E.flip(clamp((t - f.at) / f.dur)) : 0;
    let y, z, show;
    if (!f || t < f.at) { const r = j - started; y = Math.min(r, 5) * 3; z = -r * 1.2; show = r <= 5; }            // right pile, top card first
    else { const r = started - 1 - j; y = Math.min(r, 5) * 3; z = -r * 1.2 + 46 * Math.sin(Math.PI * p); show = r <= 5; }   // turning, then left pile
    pg.style.visibility = show ? '' : 'hidden';   // '' not 'visible' — see setCam
    pg.style.transform = 'translate3d(0,' + y + 'px,' + z + 'px) rotateY(' + -180 * p + 'deg)';
    const [front, back] = pg.querySelectorAll('.shade');
    front.style.opacity = .62 * clamp(p * 2);
    back.style.opacity = .62 * (1 - clamp((p - .5) * 2)) + .25;
  });
  // the category chip follows the card on top
  const top = Math.min(started, PAGES.length - 1), cat = CATS.indexOf(CARDS[top][0]);
  let x = 0; CARDS.forEach((c, j) => {
    if (j === 0 || c[0] === CARDS[j - 1][0]) return;
    const f = FLIPS[j - 1]; x += 130 * k(t, f.at + f.dur * .5, .28, E.enter) * (CATS.indexOf(c[0]) - CATS.indexOf(CARDS[j - 1][0]));
  });
  $('.cats .hl').style.transform = 'translateX(' + x + 'px)';
  $$('.cats span').forEach((s, i) => s.classList.toggle('on', i === cat));
  $('.book').style.opacity = k(t, .05, .4, E.enter);
  $('.book').style.transform = 'translateY(' + 40 * (1 - k(t, .05, .55, E.enter)) + 'px)';
}

// ---------- camera: a slow push through the riffle, then onto the last card ----------
function camera(t) {
  // closer than the full room: the cards carry the scene, the header stays just inside the top edge
  // the camera follows the face-up page: centred on the closed deck, then on the right-hand page once the book is open
  const cx = 960 + 390 * k(t, FLIPS[0].at, 1.1, E.cam);
  const drift = shot(1.28 + .1 * k(t, 0, T_SETTLE), cx, 470);
  return mix(drift, shot(1.55, 1350, 560), k(t, T_SETTLE - .1, .6, E.cam));
}

const T_DIM = T_SETTLE + .55;
const OUT = makeOutro({ at: T_DIM, over: true, words: [T_DIM + .16, T_DIM + .42, T_DIM + .68, T_DIM + .94] });

return frame => {
  const t = frame / FPS;
  applyFonts();
  entrances(t); riffle(t);
  setCam(camera(t));
  outroAt(OUT, t);
};
