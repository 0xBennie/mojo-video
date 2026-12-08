const REC = "for you 推荐币对展示.mp4";
export type Lang = "en" | "zh";
type T = {
    en: readonly [
        string,
        string
    ];
    zh: readonly [
        string,
        string
    ];
    src: string;
};
export const TITLES: Record<string, T> = {
    pick: { en: ["MOJO Picks", "For You."], zh: ["MOJO", "为你挑出的币"], src: `${REC} @0–3s For You 卡片 PHA 9.3 Bullish` },
    feed: { en: ["The X Feed,", "Pulled Right In."], zh: ["X 上的讨论，", "直接拉进来"], src: `${REC} @9–12s News 标签，条目标 Social，带作者、粉丝数、时间` },
    source: { en: ["One Tap", "To The Source."], zh: ["一点", "就是原帖"], src: `${REC} @12.6s 点击 → x.com/0xJeff；@35.5s 点击 → x.com/EleveResearch` },
    score: { en: ["Scored On", "Volume And Flow."], zh: ["按成交量和资金流", "打分"], src: `${REC} @3–6s Rel. Vol 2.5x · CVD +0.1M · OI +5.7% · Whale` },
    ask: { en: ["Ask For", "A Plan."], zh: ["一句话", "要计划"], src: `${REC} @122s “Help me analyze the price of $PHA and provide specific trading suggestions.”` },
    search: { en: ["MOJO Searches X", "And The News."], zh: ["再去搜", "X 和新闻"], src: `${REC} @131s “Searched X, Google News, and ForesightNews for Phala Network PHA”` },
    plan: { en: ["Entry, Stop,", "Targets."], zh: ["入场、止损、", "目标"], src: `${REC} @160–175s Plan A/B/C 表` },
    chart: { en: ["Levels,", "On The Chart."], zh: ["价位", "直接标在图上"], src: `${REC} @228–245s Entry 0.058 · Stop 0.055 · First target 0.0665 · Resistance 0.070` },
};
