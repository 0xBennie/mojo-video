import { interpolate, interpolateColors, Easing } from "remotion";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const EASE = {
    outExpo: Easing.bezier(0.16, 1, 0.3, 1),
    outQuint: Easing.bezier(0.22, 1, 0.36, 1),
    outCubic: Easing.bezier(0.33, 1, 0.68, 1),
    inExpo: Easing.bezier(0.7, 0, 0.84, 0),
    inCubic: Easing.bezier(0.32, 0, 0.67, 0),
    inOutQuart: Easing.bezier(0.76, 0, 0.24, 1),
    inOutCubic: Easing.bezier(0.65, 0, 0.35, 1),
};
export const tw = (f: number, a: number, b: number, easing: (t: number) => number = EASE.outExpo, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { ...clamp, easing });
export const mixColor = (p: number, a: string, b: string) => interpolateColors(clamp01(p), [0, 1], [a, b]);
export const life = (f: number, a: number, b: number, inDur = 12, outDur = 10) => Math.min(tw(f, a, a + inDur, EASE.outCubic), 1 - tw(f, b - outDur, b, EASE.inCubic));
export const qbez = (p0: readonly [
    number,
    number
], p1: readonly [
    number,
    number
], p2: readonly [
    number,
    number
], t: number): [
    number,
    number
] => {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};
export const camMove = (f: number, start: number, dur: number, dir: readonly [
    number,
    number
], dist: readonly [
    number,
    number
], incoming: boolean) => {
    const e = tw(f, start, start + dur, EASE.inOutQuart);
    const k = incoming ? e - 1 : e;
    return { x: -dir[0] * dist[0] * k, y: -dir[1] * dist[1] * k };
};
export const pushThrough = (f: number, start: number, dur: number, maxScale = 40) => Math.exp(Math.log(maxScale) * tw(f, start, start + dur, EASE.inCubic));
