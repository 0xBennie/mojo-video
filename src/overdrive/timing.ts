import board from "./frames.json";
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export type Shot = {
    n: number | string;
    act: number;
    t0: number;
    t1: number;
};
export const SHOTS = (board.shots as Shot[]).map((s) => ({
    ...s,
    from: Math.round(s.t0 * FPS),
    dur: Math.round(s.t1 * FPS) - Math.round(s.t0 * FPS),
}));
export const DURATION = Math.round(board.meta.length_s * FPS);
export const shot = (n: number | string) => SHOTS.find((s) => s.n === n)!;
export const PRODUCT_BLOCKS = {
    intro: [9, 10, 11, 12, "12b", 13, 14],
    rules: [22, 23],
    rewards: [32, 33, 34, 35],
} as const;
export type BlockKey = keyof typeof PRODUCT_BLOCKS;
export const blockRange = (k: BlockKey) => {
    const ns = PRODUCT_BLOCKS[k];
    const first = shot(ns[0]);
    const last = shot(ns[ns.length - 1]);
    return { from: first.from, dur: last.from + last.dur - first.from };
};
