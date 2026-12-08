import { FPS, SEG, BEAT, DURATION } from "./timing.ts";
import { ENDING_BEAT as EB } from "../../brand/ending/timing.ts";
type Ev = {
    at: number;
    sound: string;
    gain: number;
    pan?: number;
    rate?: number;
    len?: number;
};
type K = keyof typeof SEG;
const t = (k: K, f: number) => +((SEG[k].from + f) / FPS).toFixed(3);
const ev: Ev[] = [];
const add = (e: Ev) => ev.push(e);
add({ at: t("pick", 2), sound: "impact", gain: -16, len: 0.9 });
for (const k of ["feed", "score", "ask", "search", "plan", "chart"] as const)
    add({ at: t(k, 0), sound: "whoosh", gain: -14, pan: 0.2 });
add({ at: t("feed", BEAT.feed.push + 36), sound: "pop", gain: -16, pan: -0.2, rate: 1.05 });
add({ at: t("plan", BEAT.plan.push + 36), sound: "pop", gain: -16, pan: 0.2, rate: 1.1 });
add({ at: t("source", BEAT.source.tap1), sound: "click", gain: -8, pan: -0.3 });
add({ at: t("source", BEAT.source.card1 + 4), sound: "whoosh", gain: -15, pan: 0.4, rate: 1.2 });
add({ at: t("source", BEAT.source.tap2), sound: "click", gain: -8, pan: -0.3 });
add({ at: t("source", BEAT.source.card2 + 4), sound: "whoosh", gain: -15, pan: 0.4, rate: 1.2 });
add({ at: t("ask", 15), sound: "pop", gain: -15, pan: 0.2 });
for (let f = 8, i = 0; f < SEG.search.dur - 8; f += 9, i++) {
    add({ at: t("search", f), sound: `keypress${(i % 3) + 1}`, gain: -27, pan: 0.25, rate: 0.95 + ((i * 7) % 5) * 0.03 });
}
add({ at: t("chart", 57), sound: "pluck", gain: -15, len: 1.2 });
add({ at: t("chart", 57), sound: "pop", gain: -16, pan: -0.3, rate: 1.2 });
const o = (f: number) => t("outro", f);
EB.pop.forEach((f: number, i: number) => add({ at: o(f), sound: "pop", gain: -11, pan: i ? 0.2 : -0.2, rate: i ? 1.0 : 0.9 }));
EB.looks.forEach((f: number, i: number) => add({ at: o(f), sound: "click", gain: -21, pan: i ? 0.3 : -0.3, rate: 1.15 }));
add({ at: o(EB.blink + 2), sound: "pop", gain: -20, rate: 1.4 });
add({ at: o(EB.assemble + 5), sound: "whoosh", gain: -12 });
add({ at: o(EB.settle), sound: "impact", gain: -8, len: +((DURATION - SEG.outro.from - EB.settle) / FPS).toFixed(3) });
const design = {
    fps: FPS,
    duration: +(DURATION / FPS).toFixed(3),
    music_width_db: 5,
    music_duck: { from: t("outro", 0) - 0.1, depth_db: -7, ramp: 0.25 },
    music_fade: { from: t("outro", EB.settle), to: +(DURATION / FPS).toFixed(3) },
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
