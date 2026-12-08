import { FPS, CUT, DURATION, BEAT, CAM } from "./timing.ts";
import { ENDING_BEAT as EB } from "../../brand/ending/timing.ts";
type Ev = {
    at: number;
    sound: string;
    gain: number;
    pan?: number;
    rate?: number;
    len?: number;
};
const t = (f: number) => +(f / FPS).toFixed(3);
const ev: Ev[] = [];
const add = (e: Ev) => ev.push(e);
add({ at: t(2), sound: "whoosh", gain: -16, rate: 0.9 });
add({ at: t(14), sound: "pop", gain: -18 });
for (const i of [1, 3, 5, 9])
    add({ at: t(CAM[i].f), sound: "whoosh", gain: -20, rate: 1.2 });
add({ at: t(BEAT.send), sound: "click", gain: -9 });
add({ at: t(BEAT.send + 2), sound: "pop", gain: -16, rate: 1.1 });
for (let f = BEAT.think + 6, i = 0; f < BEAT.answer - 6; f += 12, i++) {
    add({ at: t(f), sound: `keypress${(i % 3) + 1}`, gain: -29, pan: 0.2, rate: 0.95 + ((i * 7) % 5) * 0.03 });
}
add({ at: t(BEAT.answer), sound: "pluck", gain: -16, len: 1.0 });
add({ at: t(BEAT.split), sound: "whoosh", gain: -15, pan: 0.3, rate: 0.95 });
BEAT.items.forEach((f: number, i: number) => add({ at: t(f), sound: i === 5 ? "pluck" : "pop", gain: i === 5 ? -15 : -17, pan: -0.3, rate: 1 + i * 0.04, len: i === 5 ? 1.0 : undefined }));
add({ at: t(BEAT.tap), sound: "click", gain: -8, pan: -0.15 });
add({ at: t(BEAT.panel), sound: "pop", gain: -14, pan: 0.3 });
add({ at: t(BEAT.panel + 2), sound: "pluck", gain: -15, pan: 0.3, rate: 1.12, len: 1.2 });
const o = (f: number) => t(CUT + f);
EB.pop.forEach((f: number, i: number) => add({ at: o(f), sound: "pop", gain: -11, pan: i ? 0.2 : -0.2, rate: i ? 1.0 : 0.9 }));
EB.looks.forEach((f: number, i: number) => add({ at: o(f), sound: "click", gain: -21, pan: i ? 0.3 : -0.3, rate: 1.15 }));
add({ at: o(EB.blink + 2), sound: "pop", gain: -20, rate: 1.4 });
add({ at: o(EB.assemble + 5), sound: "whoosh", gain: -12 });
add({ at: o(EB.settle), sound: "impact", gain: -8, len: +((DURATION - CUT - EB.settle) / FPS).toFixed(3) });
const design = {
    fps: FPS,
    duration: +(DURATION / FPS).toFixed(3),
    music_width_db: 5,
    music_duck: { from: t(CUT) - 0.1, depth_db: -7, ramp: 0.25 },
    music_fade: { from: t(CUT) + 0.2, to: t(CUT) + 2.2 },
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
