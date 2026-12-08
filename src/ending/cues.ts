import { ENDING_FPS, ENDING_FRAMES, ENDING_BEAT as B } from "../../brand/ending/timing.ts";
const t = (f: number) => +(f / ENDING_FPS).toFixed(3);
const events = [
    ...B.pop.map((f, i) => ({ at: t(f), sound: "pop", gain: -10, pan: i ? 0.2 : -0.2, rate: i ? 1.0 : 0.9 })),
    ...B.looks.map((f, i) => ({ at: t(f), sound: "click", gain: -21, pan: i ? 0.3 : -0.3, rate: 1.15 })),
    { at: t(B.blink + 2), sound: "pop", gain: -20, rate: 1.4 },
    { at: t(B.assemble + 5), sound: "whoosh", gain: -11 },
];
console.log(JSON.stringify({ fps: ENDING_FPS, duration: t(ENDING_FRAMES), events }, null, 1));
