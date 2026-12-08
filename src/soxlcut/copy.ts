export const HEADING = "What the card does";
export const ITEMS = [
    { text: "Checks SOXL every 10 min", hl: { x: 580, y: 397, w: 560, h: 26 }, src: "Move alert: every 10 minutes it checks SOXL on Hyperliquid (the xyz:SOXL perp)" },
    { text: "Alerts on a 3% move in 1 hour", hl: { x: 580, y: 418, w: 560, h: 37 }, src: "It alerts you if the high-to-low range in that hour exceeds 3%" },
    { text: "Sums up the Fed statement", hl: { x: 580, y: 526, w: 560, h: 64 }, src: "Fed statement: at 18:10 UTC on Oct 28 it searches the news, summarizes the rate decision…" },
    { text: "Then the press conference", hl: { x: 580, y: 592, w: 560, h: 24 }, src: "Press conference: at 19:10 UTC it sends a second summary of what the Fed chair said." },
    { text: "Stops at 19:30 UTC, Oct 28", hl: { x: 580, y: 616, w: 560, h: 24 }, src: "End: the price watch stops at 19:30 UTC on Oct 28 (03:30 HKT on Oct 29)." },
    { text: "Alert only. No trades.", hl: { x: 580, y: 678, w: 296, h: 144 }, src: "The SOXL watch card is ready for you to approve. It places no trades.；卡片 Time plan · Scheduled check · Alert only" },
] as const;
