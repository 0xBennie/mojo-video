export type Lang = "en" | "zh";
const REC = "ScreenRecording_10-26-2026 03-05-17_1.MP4";
export const TITLES = {
    hook: { en: ["Saw A Strategy", "On X?"], zh: ["在 X 上看到", "一个好策略？"], src: "用户 10/26 原话：复制任意一个推特上面的策略" },
    send: { en: ["Send It", "To MOJO."], zh: ["直接发给", "MOJO。"], src: `${REC} @23–25s 粘贴链接并输入 “check the post and copy the same strategy”` },
    math: { en: ["One Company.", "Two Prices."], zh: ["同一家公司，", "两个价格。"], src: `${REC} @129–135s Ratio（1 股韩股 = 10 份 ADR）、Premium formula、Current premium 44.97%` },
    card: { en: ["One Message.", "One Strategy."], zh: ["一句话，", "一个策略。"], src: `${REC} @123s 策略卡` },
    close: { en: ["Any Strategy On X.", "Send It To MOJO."], zh: ["X 上的任何策略，", "都可以发给 MOJO。"], src: "全片主张" },
} as const;
export const STRATEGY = {
    en: { label: "", lines: ["SK hynix: US ADR vs Korean share", "≥ 45%: short ADR, long Korea", "≤ 35%: close both legs"] },
    zh: { label: "一条策略推文", lines: ["海力士：美股 ADR 对韩股", "溢价 ≥ 45%：空 ADR，多韩股", "溢价 ≤ 35%：两边一起平"] },
    src: "原帖 x.com/0xVeryBigOrange/status/2114160069751505070 的规则：ADR 相对韩股溢价 45% 空 ADR 多韩股，回到 35% 平",
} as const;
export const RECEIPTS = {
    en: [
        { head: "Read the post", sub: "Strategy rules extracted" },
        { head: "Found both legs", sub: "xyz:SKHY $139.92 · xyz:SKHX $965.20" },
        { head: "Checked your wallet", sub: "Funds on Arbitrum, BNB Chain, Ethereum" },
        { head: "Confirmed the ratio", sub: "1 Korean share = 10 ADRs" },
        { head: "Built the strategy", sub: "SK hynix ADR premium reversion" },
    ],
    zh: [
        { head: "读懂原帖", sub: "提取出策略规则" },
        { head: "找到两条腿", sub: "xyz:SKHY $139.92 · xyz:SKHX $965.20" },
        { head: "查了你的钱包", sub: "资金在 Arbitrum、BNB Chain、Ethereum" },
        { head: "核实换股比例", sub: "1 股韩股 = 10 份 ADR" },
        { head: "生成策略", sub: "SK hynix ADR premium reversion" },
    ],
    src: [
        `${REC} @26–31s Fetching live data / Searched X / Reading x.com`,
        `${REC} @36.5s 行情表 xyz:SKHX $965.20、xyz:SKHY $139.92`,
        `${REC} @38s Checked your current portfolio balances（Arbitrum、BNB Chain、Ethereum）`,
        `${REC} @129s Checks · Ratio: one Korean share equals 10 ADRs`,
        `${REC} @117s Strategy card ready: SK hynix ADR premium reversion`,
    ],
} as const;
export const THOUGHT = { seconds: 96, steps: 15 } as const;
export const MATH = {
    adr: 139.92, kr: 965.2, ratio: 10, premium: 44.97, entry: 45, exit: 35,
    en: {
        adrMkt: "US ADR ×10", krMkt: "KOREA ×1", adrCalc: "", krCalc: "",
        premium: "premium", open: "At 45%", short: "Short ADR", long: "Long Korea", ifClose: "If it narrows to 35%", close: "Close both legs",
        hl: "mark prices for both legs", every: "Checked every 10 minutes",
    },
    zh: {
        adrMkt: "美股 ADR ×10", krMkt: "韩股 ×1", adrCalc: "", krCalc: "",
        premium: "溢价", open: "到 45%", short: "空 ADR", long: "多韩股", ifClose: "如果缩到 35%", close: "两边一起平",
        hl: "两条腿都用标记价", every: "每 10 分钟检查一次",
    },
} as const;
export const APPROVE = { en: "Nothing runs until you approve it.", zh: "你确认之前，什么都不会执行。" } as const;
