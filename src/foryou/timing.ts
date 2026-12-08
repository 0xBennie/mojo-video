export const FPS = 30;
const LEN = {
    pick: 90,
    feed: 150,
    source: 120,
    score: 90,
    ask: 75,
    search: 105,
    plan: 135,
    chart: 135,
    outro: 105,
} as const;
export type Key = keyof typeof LEN;
export const ORDER: Key[] = ["pick", "feed", "source", "score", "ask", "search", "plan", "chart", "outro"];
export const SEG = (() => {
    let at = 0;
    const out = {} as Record<Key, {
        from: number;
        dur: number;
    }>;
    for (const k of ORDER) {
        out[k] = { from: at, dur: LEN[k] };
        at += LEN[k];
    }
    return out;
})();
export const DURATION = ORDER.reduce((s, k) => s + LEN[k], 0);
export const DESK_FRAMES = SEG.outro.from;
export const BEAT = {
    feed: { push: 20 },
    source: { tap1: 6, card1: 10, tap2: 62, card2: 66 },
    plan: { push: 0 },
} as const;
