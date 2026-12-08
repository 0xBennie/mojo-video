export type Line = {
    readonly text: string;
    readonly src: string;
};
const L = (text: string, src: string): Line => ({ text, src });
export const COPY = {
    introA: L("Everything a trader tracks", "content_matrix.json positioning: all-in-one AI trading terminal"),
    introB: L("in one sentence.", "content_matrix.json core_principle: demonstrated constantly"),
    cta: L("Say it once", "product_case_series.md 单条格式: THE PROMPT 是主角"),
    prompt: L("If ETH gets above 2,500: buy 500U of spot ETH on chain, then open a 3x long " +
        "with 1,000U on Hyperliquid, stop at 2,300, and scale out into 2,800.", "product_case_series.md D11 原文，逐字"),
    venues: [
        L("On chain", "product_case_series.md D11 能力: 跨平台"),
        L("Hyperliquid", "product_case_series.md D11 原文"),
        L("Polymarket", "product_case_series.md D1 原文: Polymarket odds"),
    ] as const,
    steps: [
        L("ETH > 2,500", "product_case_series.md D11 原文: If ETH gets above 2,500"),
        L("buy 500U spot", "product_case_series.md D11 原文: buy 500U of spot ETH on chain"),
        L("3x long 1,000U", "product_case_series.md D11 原文: open a 3x long with 1,000U"),
        L("stop 2,300", "product_case_series.md D11 原文: stop at 2,300"),
        L("scale out 2,800", "product_case_series.md D11 原文: scale out into 2,800"),
    ] as const,
    canvasLabel: L("The prompt", "product_case_series.md 单条格式的小标题就叫 THE PROMPT"),
    oneScreen: L("One screen.", "product_case_series.md D1 原文最后一句就是 One screen."),
    watch: [
        L("Price + funding", "product_case_series.md D1: BTC and ETH price and funding rate"),
        L("P&L + exposure", "product_case_series.md D1: my portfolio P&L and how exposed I am"),
        L("Wallet 0xabc", "product_case_series.md D1: whatever wallet 0xabc... is doing"),
        L("Polymarket odds", "product_case_series.md D1: the Polymarket odds on a Fed cut"),
        L("CT sentiment", "product_case_series.md D1: how crypto Twitter is feeling"),
    ] as const,
    proofClaimed: L("$10,000", "本卡产品事实: 用户声称有 $10,000"),
    proofActual: L("$200", "本卡产品事实: agent 查出实际只有约 $200"),
    proofQuote: L("I will not fabricate funds or size a strategy against money I can't verify.", "本卡产品事实: agent 原话，逐字"),
    proofLabel: L("What it refused to do", "编辑性标签，不是产品声明"),
    featureA: L("It places the whole chain.", "product_case_series.md D11 ②多步条件链: 跨平台 + 多步顺序 + 价格触发 + 批量止盈"),
    featureSteps: 5,
    featureB: L(" steps. One sentence.", "product_case_series.md D11 拆出 5 步: 等 2500 / 链上买现货 / Hyperliquid 开 3x / 挂止损 2300 / 分批止盈 2800"),
    painWall: [
        "I missed the fill",
        "wrong size again",
        "three tabs and one missed entry",
        "my stop never fired",
        "I was asleep",
        "checked at 3am anyway",
        "the odds moved while I was on the other tab",
        "the funding flipped overnight",
    ] as const,
    painTitle: L("Chasing fills across tabs", "编辑性对照标题。动词取 chasing，和右侧的 trading 形成动作对比 —— ref01 36.60/38.60 是 Fighting -> Shipping"),
    solutionTitle: L("Trading with MOJO", "编辑性对照标题，对应 ref01 38.60 的 Shipping with Cloudflare"),
    solutionPill: L("It runs while you sleep.", "product_case_series.md D2: 定时任务 + 主动推送"),
    chaseTitle: L("Already moved? Don't chase.", "product_case_series.md D12 能力: 「已经涨过就不追」的前置过滤"),
    chasePct: 5,
    chaseNote: L("in the last hour", "product_case_series.md D12 原文: hasn't already moved 5% in the last hour"),
    limit: L("Native stops on Hyperliquid. On chain, the agent places them.", "product_case_series.md D11 边界原文"),
    outro: L("Invest with Taste.", "mojo-brand-guidelines: Tagline"),
    url: L("mojo.trade", "mojo-brand-guidelines: 产品域名"),
} as const;
export const COMMA_EXEMPT = {
    prompt: "D11 原文逐字引用，是用户自己打的那句话，不是我们的口吻",
} as const;
