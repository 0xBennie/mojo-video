export const FPS = 30;
export const CUT = 564;
export const OUTRO = 105;
export const DURATION = CUT + OUTRO;
export const BEAT = {
    send: 60,
    think: 84,
    answer: 222,
    tap: 403,
    panel: 475,
} as const;
export const CAM = [
    { f: 0, z: 1, x: 960, y: 540 },
    { f: 8, z: 1, x: 960, y: 540 },
    { f: 34, z: 2.75, x: 861, y: 491 },
    { f: 64, z: 2.9, x: 861, y: 491 },
    { f: 92, z: 2.5, x: 860, y: 330 },
    { f: 214, z: 2.65, x: 860, y: 420 },
    { f: 240, z: 2.1, x: 860, y: 500 },
    { f: 350, z: 2.2, x: 860, y: 520 },
    { f: 378, z: 2.4, x: 728, y: 850 },
    { f: 476, z: 2.55, x: 728, y: 850 },
    { f: 500, z: 2.0, x: 1920, y: 280 },
    { f: CUT, z: 2.0, x: 1920, y: 600 },
] as const;
export const PT = { launch: { x: 669, y: 931 } } as const;
