const REC = "ScreenRecording_10-22-2026 01-33-54_1.MP4";
export const TITLES = {
    alert: { parts: ["5 Traders Bought", "6 Minutes Ago."], src: `${REC} @8.5s “5 traders Buy $9.1K · JONATHAN · 6m”` },
    who: { parts: ["Track On-Chain", "Smart Money."], src: `${REC} @29.4s “Who's in this coin · Tracked traders holding 7”，持仓标签 SMART_TRADER` },
    holders: { parts: ["Named Holders,", "With Labels."], src: `${REC} @17s Named(7)，SMART_TRADER / Sniper 标签` },
    health: { parts: ["Run The", "Health Check."], src: `${REC} @20.4s Health check` },
    check: { parts: ["Check The Coin", "Before You Buy."], src: `${REC} @20.4s Health check；@22.5s 买卖条与 24h trader activity` },
    flow: { parts: ["Tracked Traders:", "7 Buys, 0 Sells."], src: `${REC} @22.5s “24h trader activity · Buy 7 · $23.4K · Sell 0”` },
    buy: { parts: ["Buy $10", "Right Here."], src: `${REC} @36.6s 代币页里的 Market Buy 面板` },
    thesis: { parts: ["MOJO Trades", "On-Chain."], src: `${REC} @38.7s “Order submitted”；JONATHAN 是 Solana 代币，面板注明 “Needs gathering from other chains”` },
    close: { parts: ["Spot On-Chain Moves", "As They Happen."], src: `${REC} @8.5s 提醒带分钟级时间（6m）；用户描述 Alerts 为实时` },
} as const;
