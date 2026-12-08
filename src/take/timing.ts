export const FPS = 30;
const LEN = {
    take: 105,
    stack: 45,
    everyone: 45,
    reply: 60,
    ask: 75,
    think: 150,
    card: 150,
    launch: 60,
    callback: 90,
    orbit: 105,
    sleep: 90,
    outro: 105,
} as const;
export type Key = keyof typeof LEN;
const ORDER: Key[] = ["take", "stack", "everyone", "reply", "ask", "think", "card", "launch", "callback", "orbit", "sleep", "outro"];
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
export const BEAT = {
    take: { typeFrom: 6, typeTo: 60 },
    stack: { whip: 33 },
    reply: { typeFrom: 8, typeTo: 42, exit: 52 },
    ask: { typeFrom: 14, typeTo: 56, send: 63 },
    think: { bubble: 0, header: 14, rows: [28, 56, 84, 112] as const },
    card: { answer: 0, drop: 14, shift: 40, chips: [52, 70, 88] as const },
    launch: { push: 0, tap: 30, exec: 34 },
    callback: { swap: 45 },
    orbit: { line: 30, pill: 44 },
    sleep: { line2: 18 },
} as const;
