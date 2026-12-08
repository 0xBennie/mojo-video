import { FPS, SEG, DURATION } from "./timing.ts";
import { ENDING_BEAT as EB } from "../../brand/ending/timing.ts";
import { readFileSync } from "node:fs";
import { multipleCrossings } from "./curve.ts";
const DATA = JSON.parse(readFileSync(new URL("./candles.json", import.meta.url), "utf8"));
const N = DATA.candles.length;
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
add({ at: t(4), sound: "impact", gain: -14, len: 1.0 });
add({ at: t(14), sound: "pop", gain: -16, rate: 1.1 });
add({ at: t(8), sound: "pop", gain: -15, pan: 0.3, rate: 0.9 });
add({ at: t(20), sound: "whoosh", gain: -22, pan: 0.3, rate: 1.6 });
add({ at: t(SEG.grow.from - 6), sound: "whoosh", gain: -15 });
add({ at: t(SEG.grow.from + 4), sound: "click", gain: -14 });
for (let f = SEG.grow.from + 4, i = 0; f < SEG.grow.from + SEG.grow.dur - 6; f += 14 - Math.min(6, Math.floor(i / 6)), i++) {
    add({ at: t(f), sound: `keypress${(i % 3) + 1}`, gain: -28, pan: 0.25, rate: 0.95 + ((i * 7) % 5) * 0.03 });
}
[1, 1000, 10000, 100000].forEach((lv, k) => {
    const m = String(DATA.cross[String(lv)]).slice(0, 7);
    const i = DATA.candles.findIndex((c: {
        m: string;
    }) => c.m === m);
    const at = SEG.grow.from + ((i - 0.4) / (N - 1)) * SEG.grow.dur;
    add({ at: t(at), sound: k === 3 ? "pluck" : "pop", gain: k === 3 ? -13 : -15, pan: -0.2 + k * 0.15, rate: 1 + k * 0.06, len: k === 3 ? 1.2 : undefined });
});
multipleCrossings(DATA.candles, DATA.first.p, DATA.last.p, SEG, SEG.title.from).forEach((c: {
    f: number;
}, i: number) => {
    add({ at: t(c.f), sound: "pluck", gain: -14 + i * 0.5, pan: 0.35, rate: 0.85 + i * 0.1, len: 0.8 });
});
add({ at: t(SEG.now.from), sound: "click", gain: -12, pan: 0.3 });
add({ at: t(SEG.title.from), sound: "whoosh", gain: -13, rate: 0.9 });
add({ at: t(SEG.title.from + 4), sound: "impact", gain: -10, len: 1.4 });
const o = (f: number) => t(SEG.outro.from + f);
EB.pop.forEach((f: number, i: number) => add({ at: o(f), sound: "pop", gain: -11, pan: i ? 0.2 : -0.2, rate: i ? 1.0 : 0.9 }));
EB.looks.forEach((f: number, i: number) => add({ at: o(f), sound: "click", gain: -21, pan: i ? 0.3 : -0.3, rate: 1.15 }));
add({ at: o(EB.blink + 2), sound: "pop", gain: -20, rate: 1.4 });
add({ at: o(EB.assemble + 5), sound: "whoosh", gain: -12 });
add({ at: o(EB.settle), sound: "impact", gain: -8, len: +((DURATION - SEG.outro.from - EB.settle) / FPS).toFixed(3) });
const design = {
    fps: FPS,
    duration: +(DURATION / FPS).toFixed(3),
    music_width_db: 5,
    music_duck: { from: t(SEG.outro.from) - 0.1, depth_db: -7, ramp: 0.25 },
    music_fade: { from: o(EB.settle), to: +(DURATION / FPS).toFixed(3) },
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
