// MOJO launch film · scene: chats. The sidebar selection jumps from one real conversation to the next,
// faster each time; every chat has its own answer already there (10-03 web app, verbatim). Whip, title.
// Runs after common.client.js.

const RECENT = ['Draw a BTC 1 hour char…', 'New chat', 'Research only. A BTC …', 'A high USDC APY caug…', 'Research only. A friend …',
  'Research only. I saw SO…', 'Find three liquid crypto …', 'A high USDC lending A…', 'Show whether ETH has …', 'Prepare a monitor plan …',
  'I am researching Aave b…', 'Compare BTC perpetual…'];
$('.recent').insertAdjacentHTML('beforeend', RECENT.map(s => '<div class="item">' + s + '</div>').join(''));

// BTC 1h sparkline for the chart chat (same real candles as the opening)
const spark = (() => { const c = data.candles.slice(-90).map(x => x[3]), lo = Math.min(...c), hi = Math.max(...c);
  return 'M' + c.map((v, i) => (i / (c.length - 1) * 500).toFixed(1) + ' ' + (84 - (v - lo) / (hi - lo) * 76).toFixed(1)).join(' L'); })();
// ETH rebased line, traced from the 10-03 chart card
const eth = 'M0 50 L28 60 L60 58 L95 62 L130 60 L155 38 L190 48 L230 44 L262 52 L300 56 L330 62 L370 62 L398 54 L425 72 L460 68 L482 40 L520 38 L545 12 L575 14 L600 22 L620 22';

const CHATS = [
  { sel: 0, head: 'Draw a BTC 1 hour chart: Bollinger, MAs, Fibonacci, support/resistance, with volume, MACD…',
    body: '<div class="bub">Draw a BTC 1 hour chart: Bollinger, MAs, Fibonacci, support/resistance, with volume, MACD and RSI below</div>'
      + '<div class="th">Thought for 55s · 6 steps ›</div><div class="ans"><p>The chart is up — 300 hourly BTC candles from Hyperliquid, with everything you asked for laid over it.</p></div>'
      + '<div class="ccard"><div class="chd"><span class="lg"></span>BTC/USD Perp — 1H<em>$84,807.5</em></div><svg viewBox="0 0 500 90" preserveAspectRatio="none"><path d="' + spark + '" fill="none" stroke="#C6F33C" stroke-width="2.4"/></svg></div>' },
  { sel: 2, head: 'Research only. A BTC move caught my eye. Was the last complete 24 hour move mostly sp…',
    body: '<div class="bub">spot led or mostly leverage led. Under 90 words. No new data or chart.</div><div class="ans"><ul>'
      + '<li><b>Price</b> (Binance spot 1h candles, ccxt; observed 19:40 UTC): same 24h interval — 24 Sep 19:00 → 25 Sep 19:00 UTC, last bar still forming.</li>'
      + '<li><b>Open interest</b> (CoinGlass 1h, observed 19:40 UTC): identical hourly bars, same window.</li>'
      + '<li><b>Funding</b> (CoinGlass, 19:40 UTC): snapshot only, not a window; 24h funding unverified.</li>'
      + '<li><b>Liquidations</b> (CoinGlass): hourly rows, $65.88M labelled 24h but covering 20:00 → 19:00 UTC (~23h); bucket semantics and payload as-of time unverified.</li></ul>'
      + '<p><b>Verdict:</b> price and OI align, so leverage unwind is supported, not proven — funding has no window and spot net flow is unobserved.</p></div>' },
  { sel: 3, head: 'A high USDC APY caught my eye, but I do not want to mistake it for a guaranteed return. R…',
    body: '<div class="bub">Keep the same Aave research and do not fetch new data. Rewrite the product answer for a phone screen in exactly three short English lines, no more than 45 words total: where supply yield comes from; why APY moves; when withdrawal may wait. Put only the two official source URLs on a separate fourth line. Do not add market numbers, advice, or any promise.</div>'
      + '<div class="ans"><p>Supply yield comes from borrower interest, net of the reserve factor. APY moves with utilization and governance parameters. Withdrawal can wait when unborrowed liquidity is insufficient.</p>'
      + '<p><a>https://aave.com/docs/aave-v3/overview</a> · <a>https://aave.com/docs/aave-v3/concepts/liquidity-pool</a></p></div>' },
  { sel: 6, head: 'Find three liquid crypto assets worth researching beyond BTC and ETH. Compare their 24 h…',
    body: '<div class="ans"><p><b>Why these three:</b> XRP and SOL carry the deepest liquidity outside BTC/ETH — roughly $6.2—6.7B of 24h turnover each — so they are the most researchable for entry/exit sizing. BNB is the largest by market cap and is already one of your three pairs, so it stays directly actionable. SOL’s max supply field is null (inflationary, no hard cap), not a missing value — every other cell is populated, so nothing is unavailable here.</p>'
      + '<p><b>Sources and timestamps:</b> CoinGecko market data, per-asset <code>last_updated</code> 2026-09-25 17:51:10 UTC; snapshot observed 2026-09-25 17:53:44 UTC (all times UTC). Prices are a reference snapshot, not a tradeable quote — refresh before acting.</p>'
      + '<p>No trade or agent was created; this is read-only research. If you want, I can extend this into a fuller brief on any one of the three (funding, open interest, derivatives positioning) or rank the next tier — Zcash (#9), Dogecoin (#12), HYPE (#11) — which show similar liquidity.</p></div>' },
  { sel: 8, head: 'Show whether ETH has outperformed BTC over the latest complete 30 days available from …',
    body: '<div class="ans"><p>One honest caveat: I can verify the emitted chart artifact (two complete, distinctly labelled 30-point series on a fitted 94—112 axis), not what your client paints. If it still shows a single squeezed line after this, the component genuinely cannot overlay the two series and I\'ll stop there rather than re-issue it — the table above stands as the comparison either way.</p></div>'
      + '<div class="ccard"><div class="chd"><span class="lg"></span>106.81 index (100 = 2026-08-26 close)</div><svg viewBox="0 0 620 90" preserveAspectRatio="none"><path d="' + eth + '" fill="none" stroke="#C6F33C" stroke-width="2.4"/></svg><span class="cchip">ETH (rebased, 2026-08-26 = 100)</span></div>' },
];
$('.views').innerHTML = CHATS.map(c => '<div class="v">' + c.body + '</div>').join('');
const VIEWS = $$('.v'), ITEMS = $$('.recent .item');
const SWITCH = [0, .78, 1.38, 1.88, 2.30];       // faster each time
const T_WHIP = 2.95;

function chats(t) {
  let n = 0; SWITCH.forEach((s, i) => { if (t >= s) n = i; });
  const c = CHATS[n], p = k(t, SWITCH[n], .16, E.enter);
  $('.chat-head').textContent = c.head;
  VIEWS.forEach((v, i) => {
    v.style.opacity = i === n ? p : 0;
    v.style.transform = 'translateY(' + (i === n ? 18 * (1 - p) : 0) + 'px)';
  });
  // the selection slides between rows
  const y = i => ITEMS[i].offsetTop;
  const prev = n > 0 ? CHATS[n - 1].sel : c.sel;
  $('.sel').style.transform = 'translateY(' + lerp(y(prev), y(c.sel), k(t, SWITCH[n], .14, E.enter)) + 'px)';
  ITEMS.forEach((it, i) => { it.style.color = i === c.sel ? '#fff' : ''; });
}
function camera(t) {
  let n = 0; SWITCH.forEach((s, i) => { if (t >= s) n = i; });
  const punch = n > 0 ? .03 * Math.max(0, 1 - (t - SWITCH[n]) / .25) : 0;   // a small kick on every switch
  // the sidebar is the subject: its left edge stays in frame
  const sc = 1.04 + .06 * k(t, 0, T_WHIP) + punch;
  return shot(sc, (960 - 12) / sc, 560);
}

const OUT = makeOutro({ at: T_WHIP, words: [3.39, 3.65, 3.91, 4.17, 4.43] });

return frame => {
  const t = frame / FPS;
  applyFonts();
  chats(t);
  setCam(camera(t), whip(t, T_WHIP), true);
  outroAt(OUT, t);
};
