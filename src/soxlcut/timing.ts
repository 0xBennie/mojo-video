export const FPS = 30;
export const CUT = 684;
export const OUTRO = 105;
export const DURATION = CUT + OUTRO;
export const BEAT = {
    send: 51,
    think: 82,
    answer: 302,
    split: 312,
    splitEnd: 342,
    heading: 336,
    items: [356, 396, 436, 476, 516, 556] as const,
    scroll: 554,
    tap: 601,
    panel: 629,
} as const;
export const RIGHT = { x: 980, y: 96, w: 860, h: 930 } as const;
export const CAM = [
    { f: 0, z: 1, x: 960, y: 540 },
    { f: 8, z: 1, x: 960, y: 540 },
    { f: 34, z: 2.0, x: 956, y: 548 },
    { f: 54, z: 2.1, x: 956, y: 548 },
    { f: 84, z: 2.5, x: 860, y: 300 },
    { f: 284, z: 2.65, x: 860, y: 400 },
    { f: 312, z: 1.9, x: 861, y: 460 },
    { f: 342, z: 3.4, x: 861, y: 590 },
    { f: 470, z: 3.4, x: 861, y: 610 },
    { f: 554, z: 3.4, x: 861, y: 640 },
    { f: 584, z: 4.0, x: 750, y: 560 },
    { f: CUT, z: 4.2, x: 750, y: 560 },
] as const;
export const PT = { launch: { x: 663, y: 606 } } as const;
