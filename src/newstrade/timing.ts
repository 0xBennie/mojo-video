export const FPS = 30;
export const BEAT_FRAMES = 15;
const LEN = {
    storm: 75,
    spot: 75,
    read: 90,
    tap: 60,
    placed: 45,
    logo: 90,
} as const;
type Key = keyof typeof LEN;
const ORDER: Key[] = ["storm", "spot", "read", "tap", "placed", "logo"];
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
    storm: { title: 2, cards: [8, 20, 30, 38, 45, 52, 60], dim: 62 },
    spot: { title: 6, outline: 10, mark: 18, callout: 30, chips: [38, 44] },
    read: { title: 4, press: 8, panel: 20, typeFrom: 24, typeTo: 52, tiles: [52, 57, 62, 67] },
    tap: { title: 0, amount: 8, button: 14, press: 45 },
    placed: { drop: 0, burst: 8 },
    logo: { snap: 6 },
} as const;
