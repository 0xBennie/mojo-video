export const FPS = 30;
const LEN = {
    hook: 75,
    open: 60,
    pick: 90,
    send: 90,
    think: 120,
    result: 165,
    outro: 90,
} as const;
type Key = keyof typeof LEN;
const ORDER: Key[] = ["hook", "open", "pick", "send", "think", "result", "outro"];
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
export const PHONE_FRAMES = SEG.outro.from;
export const BEAT = {
    hook: { title: 2, card: 14 },
    open: { title: 2, tap: 25 },
    pick: { title: 2, tap: 82 },
    send: { title: 2, card: 12, tap: 76 },
    think: { title: 2 },
    result: { title: 2, card: 62 },
    outro: { snap: 6 },
} as const;
