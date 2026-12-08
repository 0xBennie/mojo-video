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
add({ at: t("hook", 2), sound: "impact", gain: -16, len: 0.9 });
add({ at: t("hook", BEAT.hook.card), sound: "whoosh", gain: -16, pan: 0.3, rate: 1.1 });
for (const [k, f] of [["hook", BEAT.hook.lens], ["send", 6], ["card", BEAT.card.lens]] as const) {
    add({ at: t(k, f), sound: "pop", gain: -14, pan: 0.25, rate: 0.9 });
    add({ at: t(k, f), sound: "whoosh", gain: -20, pan: 0.25, rate: 1.4 });
}
for (const k of ["send", "work", "math", "card"] as const)
    add({ at: t(k, 0), sound: "whoosh", gain: -14, pan: 0.2 });
add({ at: t("send", BEAT.send.tap), sound: "click", gain: -8, pan: 0.3 });
BEAT.work.cards.forEach((f, i) => {
    add({ at: t("work", f + 10), sound: i === 4 ? "pluck" : "pop", gain: i === 4 ? -15 : -17, pan: -0.25, rate: 1 + i * 0.05, len: i === 4 ? 1.0 : undefined });
});
for (let f = 20, i = 0; f < SEG.work.dur - 20; f += 12, i++) {
    add({ at: t("work", f), sound: `keypress${(i % 3) + 1}`, gain: -29, pan: 0.35, rate: 0.95 + ((i * 7) % 5) * 0.03 });
}
add({ at: t("math", BEAT.math.tiles), sound: "pop", gain: -16, pan: -0.25 });
add({ at: t("math", BEAT.math.tiles + 4), sound: "pop", gain: -16, pan: 0.25, rate: 1.05 });
add({ at: t("math", BEAT.math.rise), sound: "whoosh", gain: -17, rate: 0.85 });
add({ at: t("math", BEAT.math.riseEnd), sound: "impact", gain: -15, len: 0.6 });
add({ at: t("math", BEAT.math.open), sound: "click", gain: -12, pan: -0.25 });
add({ at: t("math", BEAT.math.open + 6), sound: "click", gain: -12, pan: 0.25, rate: 1.1 });
add({ at: t("math", BEAT.math.converge), sound: "whoosh", gain: -18, rate: 1.1 });
add({ at: t("math", BEAT.math.close), sound: "pluck", gain: -14, len: 1.2 });
add({ at: t("card", BEAT.card.push), sound: "whoosh", gain: -12, rate: 1.3 });
add({ at: t("card", BEAT.card.pushEnd), sound: "pop", gain: -16, rate: 1.1 });
add({ at: t("close", 0), sound: "whoosh", gain: -13, rate: 1.2 });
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
