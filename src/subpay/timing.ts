export const FPS = 30;
export const MOVE = 22;
const LEN = {
    open: 90,
    phone: 210,
    black: 120,
    confirm: 120,
    tail: 96,
    name: 70,
    outro: 105,
} as const;
export type Key = keyof typeof LEN;
export const ORDER: Key[] = ["open", "phone", "black", "confirm", "tail", "name", "outro"];
const OVERLAP: Record<Exclude<Key, "outro">, number> = { open: 14, phone: 0, black: 0, confirm: 0, tail: 0, name: 12 };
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
    open: { typeEnd: 14, out: 18, name1: 24, name2: 28, claim: 60, coin: 20, fade: 76 },
    phone: {
        rise: 0, typeFrom: 22, typeTo: 52, think: 58, lines: [68, 76, 83, 90] as const,
        scroll: 104, card: 112, tapView: 134, push: 142, lit: 162, tapUp: 178, zoom: 192,
    },
    black: { c1: 2, c2: 18, c3: 32, toggle: 44, fill: 56, phone: 84, ground: 104, land: 112 },
    confirm: { t1: 6, t2: 12, details: 6, done: 36, pill: 46, member: 82, zoom: 106 },
    tail: { say: 0, once: 24, andthe: 42, shrink: 56, eyes: 66 },
    name: { feat: 2, now: 30, mark: 50 },
} as const;
