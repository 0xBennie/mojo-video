export const CODE = "JYHV";
export const LINK = `mojo.trade/download-en/?code=${CODE}`;
export const TICKERS = [
    { t: "NVDA", n: "Nvidia", logo: "nvidia.svg", bg: "#76B900" },
    { t: "TSLA", n: "Tesla", logo: "tesla.svg", bg: "#E31937" },
    { t: "AAPL", n: "Apple", logo: "apple.svg", bg: "#2A2A2C" },
    { t: "MSFT", n: "Microsoft", logo: "microsoft.svg", bg: "#F4F4F2" },
    { t: "GOOGL", n: "Alphabet", logo: "google.svg", bg: "#F4F4F2" },
    { t: "AMZN", n: "Amazon", logo: "amazon.svg", bg: "#FF9900" },
    { t: "META", n: "Meta", logo: "meta.svg", bg: "#0866FF" },
    { t: "NFLX", n: "Netflix", logo: "netflix.svg", bg: "#E50914" },
    { t: "AMD", n: "AMD", logo: "amd.svg", bg: "#ED1C24" },
    { t: "AVGO", n: "Broadcom", logo: "broadcom.svg", bg: "#CC092F" },
    { t: "COIN", n: "Coinbase", logo: "coinbase.png", bg: "#0052FF" },
    { t: "MSTR", n: "Strategy", logo: "microstrategy.svg", bg: "#D9232E" },
    { t: "HOOD", n: "Robinhood", logo: "robinhood.svg", bg: "#2A2A2C" },
    { t: "CRCL", n: "Circle", logo: "circle.svg", bg: "#7B6AD8" },
    { t: "PLTR", n: "Palantir", logo: "palantir.svg", bg: "#2A2A2C" },
    { t: "RDDT", n: "Reddit", logo: "reddit.svg", bg: "#FF4500" },
] as const;
export type Ticker = (typeof TICKERS)[number];
export const OPEN = { tag: "Mojo affiliate program", pre: "Earn up to", big: "70%", post: "of your referrals' trading fees" } as const;
export const LOOP = {
    l1: "They trade.", l2: "Up to 70% of the fee goes to you",
    l1b: "Every trade.", l2b: "Every friend. Every month.",
    friend: "Your friend", trade: "TSLA perps",
} as const;
export const PATHS = {
    l1: "Two paths.", l2: "More referrals, bigger rewards",
    cards: [
        { name: "Taster", tag: "Trade and share in public", rows: ["20% of your referrals' fees", "10 to 20% subscription commission", "Plan reimbursed when you hit the bar", "Affiliate badge on X"] },
        { name: "BD Partner", tag: "Bring traders in one by one", rows: ["40%, up to 70% as Top Partner", "Top Partner base pay $500 to $3,000", "Your own earnings dashboard", "Monthly leaderboard"] },
    ],
} as const;
export const PERPS = { line1: "~100 US stock perps", line2: "Trading 24/7" } as const;
export const PROMPT = "Buy $200 of TSLA perps";
export const VENUES = [
    { big: "4", word: "exchanges", logos: ["binance.png", "okx.png", "bybit.png", "bitget.png"] },
    { big: "500+", word: "DEXs", logos: ["chain-ethereum.png", "chain-solana.png", "chain-bnb-chain.png", "chain-base.png", "chain-arbitrum.png", "chain-polygon.png"] },
    { big: "~100", word: "US stocks", logos: ["nvidia.svg", "tesla.svg", "apple.svg", "netflix.svg"] },
    { big: "No", word: "KYC", logos: ["google.svg", "x.svg", "apple.svg"] },
] as const;
export const ONE = { line1: "One sentence.", line2: "Any trade." } as const;
export const SHARE = { line1: "Share your code", line2: "X, Telegram, your group, your stream" } as const;
export const POST = `Trading with an agent now. Say what you want, Mojo watches and executes. Sign up with my code ${CODE}`;
export const LEVELS = [
    { name: "Taster", pct: 20 },
    { name: "BD Partner", pct: 40 },
    { name: "Top Partner", pct: 70 },
] as const;
export const MONTH = { fees: 7800, rate: 70, commission: 5460, base: 1000, total: 6460 } as const;
export const PAY = { line1: "One Top Partner month", line2: "Paid in USDT or USDC by the 10th" } as const;
export const CTA = { line1: "Become a", line2: "Mojo affiliate", url: "mojo.trade/affiliate", apply: ["Apply as a Taster", "Apply as a BD Partner"] } as const;
