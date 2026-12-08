export const FPS = 30;
export const STORY_FRAMES = 1654;
export const DURATION = 1324;
export const TIME_SCALE = STORY_FRAMES / DURATION;
const out = (storyFrame: number): number => Math.round(storyFrame / TIME_SCALE);
export const sec = (f: number): number => f / FPS;
export const frames = (s: number): number => Math.round(s * FPS);
export const SEGMENTS = [
    { id: "intro", label: "Intro", from: out(0), to: out(334), refSec: [0.0, 11.13] },
    { id: "demo", label: "Demo", from: out(334), to: out(572), refSec: [11.13, 19.05] },
    { id: "proof", label: "Proof", from: out(572), to: out(690), refSec: [19.05, 23.0] },
    { id: "feature", label: "Features", from: out(690), to: out(865), refSec: [23.0, 28.82] },
    { id: "cases", label: "Use cases", from: out(865), to: out(1259), refSec: [28.82, 41.96] },
    { id: "outro", label: "Outro", from: out(1259), to: DURATION, refSec: [41.96, 55.13] },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const ACCENT_BLOCKS: readonly (readonly [
    number,
    number
])[] = [
    [out(0), out(300)],
    [out(768), out(864)],
    [out(1259), out(1395)],
] as const;
export const isAccent = (f: number): boolean => ACCENT_BLOCKS.some(([a, b]) => f >= a && f < b);
export const HARD_CUTS: readonly number[] = [288, 334, 768, 863, 1195, 1259].map(out) as unknown as readonly number[];
export const PUSH = { start: 270, cut: 334, resolved: 378 } as const;
export const LOGO_BUILD = { start: 9, snap: 72, shrink: 78, settled: 120 } as const;
export const LOGO_UNBUILD = { start: 1395, fade: 1412, unDraw: 1458, hold: 1500 } as const;
export const URL_HOLD = { in: 1500, silent: 1542 } as const;
export const segmentAt = (f: number) => SEGMENTS.find((s) => f >= s.from && f < s.to) ?? SEGMENTS[SEGMENTS.length - 1]!;
