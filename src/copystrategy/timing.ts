export const FPS = 30;
const LEN = {
    hook: 105,
    send: 90,
    work: 240,
    math: 180,
    card: 180,
    close: 105,
    outro: 105,
} as const;
export type Key = keyof typeof LEN;
const ORDER: Key[] = ["hook", "send", "work", "math", "card", "close", "outro"];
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
export const PE = { sent: 51, table: 84, compose: 129, prices: 189, compile: 249, card: 324 } as const;
export const BEAT = {
    hook: { card: 4, lines: 16, lens: 46 },
    send: { tap: 48 },
    work: { cards: [6, 20, 60, 120, 200] as const },
    math: { tiles: 4, rise: 18, riseEnd: 48, open: 58, converge: 100, convergeEnd: 136, close: 140 },
    card: { lens: 12, push: 66, pushEnd: 74 },
    close: { pull: 0, pullEnd: 9 },
} as const;
