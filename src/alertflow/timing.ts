export const FPS = 30;
const LEN = {
    alert: 90,
    who: 105,
    holders: 90,
    health: 90,
    flow: 90,
    buy: 210,
    outro: 105,
} as const;
type Key = keyof typeof LEN;
const ORDER: Key[] = ["alert", "who", "holders", "health", "flow", "buy", "outro"];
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
    alert: { title: 2, card: 14, tap: 88 },
    who: { title: 2, card: 12 },
    holders: { title: 2, card: 14 },
    health: { title: 2, card: 12 },
    flow: { title: 2, card: 12 },
    buy: { title: 2, card: 8, tap: 34, toast: 89, close: 139 },
} as const;
