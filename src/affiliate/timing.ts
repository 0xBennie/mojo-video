export const FPS = 30;
export const MOVE = 22;
const LEN = {
    open: 104,
    share: 144,
    loop: 196,
    stocks: 212,
    paths: 128,
    pay: 142,
    cta: 108,
    outro: 105,
} as const;
export type Key = keyof typeof LEN;
export const ORDER: Key[] = ["open", "share", "loop", "stocks", "paths", "pay", "cta", "outro"];
const OVERLAP: Record<Exclude<Key, "outro">, number> = { open: 12, share: MOVE, loop: MOVE, stocks: MOVE, paths: 14, pay: MOVE, cta: 12 };
export const SC = (() => {
    let at = 0;
    const out = {} as Record<Key, {
        from: number;
        dur: number;
    }>;
    for (const k of ORDER) {
        out[k] = { from: at, dur: LEN[k] };
        at += LEN[k] - (k === "outro" ? 0 : OVERLAP[k]);
    }
    return out;
})();
export const DURATION = SC.outro.from + LEN.outro;
export const BEAT = {
    open: { typeEnd: 14, out: 17, name1: 23, name2: 26, through: 52, big: 61, pre: 64, post: 65, drift: 64, push: 84 },
    share: { roll: 8, copy: 42, lift: 50, post: 56, line2: 62, typeFrom: 62, typeTo: 90, tapPost: 100, chip: 112 },
    loop: { title: 10, land: 24, signup: 36, morph: 50, confirm: 65, fee: 69, split: 80, jar: 94, many: 110, emit: 118 },
    stocks: { count: 8, line2: 18, swap: 72, one: 82, bar: 80, typeFrom: 96, typeTo: 120, send: 124, tiles: [128, 134, 140, 146] as const, any: 132, us: 154 },
    paths: { t1: 8, t2: 16, rows: 24, rowGap: 8, push: 104 },
    pay: { t1: 8, t2: 16, fees: 6, wallet: 10, rate: 30, commission: 44, base: 64 },
    cta: { l1: 0, l2: 12, apply: 2, code: 10, reel: 16 },
} as const;
