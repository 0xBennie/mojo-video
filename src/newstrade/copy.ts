const REC = "产品录屏素材/新闻交易.mp4";
export type Headline = {
    source: string;
    time: string;
    text: string;
    dot: string;
    src: string;
};
export const FEED: Headline[] = [
    { source: "Bloomberg", time: "13:30", dot: "#f5c400", src: `${REC} @1s`,
        text: "Goldman Sachs says Middle East war has driven oil shipping costs up about sevenfold in a year." },
    { source: "The Wolf Of All Streets", time: "13:30", dot: "#c9c9cf", src: `${REC} @1s`,
        text: "Chainlink, Hedera, Aptos, Ava Labs and Stellar urge the SEC to codify its digital commodity framework." },
    { source: "Reuters", time: "13:31", dot: "#ff6a2b", src: `${REC} @1s`,
        text: "Samsung and SK Hynix are upgrading their China factories to meet AI demand." },
    { source: "TheNewsCrypto", time: "13:31", dot: "#2bc4a8", src: `${REC} @1s`,
        text: "Blockchain.com and Binance US seek US approval to launch prediction markets." },
    { source: "Nikkei Asia", time: "13:33", dot: "#3aa0ff", src: `${REC} @1s`,
        text: "CATL shares fell 10% as 'de-CATLization' tests China's battery giant." },
    { source: "Mohamed A. El-Erian", time: "13:33", dot: "#e8e8ea", src: `${REC} @1s`,
        text: "El-Erian notes Middle East oil exports surpassed prewar levels, yet Brent remains $109." },
];
export const HERO = {
    source: "Cointelegraph", time: "13:30", dot: "#9aa0a8",
    pre: "NEAR Protocol launched ",
    mark: "NEAR Business",
    post: ", a private multisig treasury for teams.",
    src: `${REC} @9.5s`,
};
export const COUNT = {
    n: FEED.length + 1,
    label: "Headlines Since 13:30",
    src: `${REC} @1s 新闻流，13:30 到 13:33 共可见 8 条，片中用 7 条`,
};
export const CHIPS = {
    sentiment: { label: "Bullish", src: `${REC} @9.5s` },
    token: { label: "NEAR  $5.01  +4.48%", src: `${REC} @9.5s` },
};
export const READ_TEXT = {
    text: "At the 05:33 UTC sample, NEAR traded at $5.022, up 4.80% over 24 hours.",
    src: `${REC} @9.5s 解读卡`,
};
export const METRICS = [
    { label: "Rel. Vol", value: 1.7, prefix: "", suffix: "x", src: `${REC} @9.5s` },
    { label: "CVD", value: 6.5, prefix: "+", suffix: "M", src: `${REC} @9.5s` },
    { label: "OI", value: 9.5, prefix: "+", suffix: "%", src: `${REC} @9.5s` },
    { label: "Whale", value: 4.2, prefix: "+", suffix: "M", src: `${REC} @9.5s` },
];
export const LINES = {
    spot: ["MOJO Tags", "The Token."],
    read: ["Tap For", "The Read."],
    tap: ["Buy From", "The Same Card."],
    amount: { label: "$10", src: `${REC} @20s 下单金额` },
    orderType: { label: "Market Buy · NEAR", src: `${REC} @12s 下单弹窗 Order Type Market/Buy` },
    buy: "Buy",
    placed: { label: "Order placed", src: `${REC} @23.5s 顶部提示` },
};
