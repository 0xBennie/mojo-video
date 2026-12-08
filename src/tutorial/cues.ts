import { FPS, SEG, BEAT, DURATION } from "./timing.ts";
type Ev = {
    at: number;
    sound: string;
    gain: number;
    pan?: number;
    rate?: number;
    len?: number;
};
const t = (seg: keyof typeof SEG, f: number) => +((SEG[seg].from + f) / FPS).toFixed(3);
const ev: Ev[] = [];
const add = (e: Ev) => ev.push(e);
add({ at: t("hook", BEAT.hook.title), sound: "impact", gain: -15, len: 0.9 });
add({ at: t("hook", BEAT.hook.card), sound: "pop", gain: -14, pan: 0.3, rate: 1.1 });
for (const k of ["open", "pick", "send", "think", "result"] as const) {
    add({ at: t(k, 0), sound: "whoosh", gain: -13, pan: 0.25 });
}
add({ at: t("open", BEAT.open.tap), sound: "click", gain: -7, pan: -0.3 });
add({ at: t("pick", BEAT.pick.tap), sound: "click", gain: -7, pan: -0.35 });
add({ at: t("send", BEAT.send.card), sound: "pop", gain: -14, pan: 0.3 });
add({ at: t("send", BEAT.send.tap), sound: "click", gain: -6, pan: -0.25 });
for (let f = 10, i = 0; f < SEG.think.dur - 10; f += 9, i++) {
    add({ at: t("think", f), sound: `keypress${(i % 3) + 1}`, gain: -26, pan: -0.3, rate: 0.95 + ((i * 7) % 5) * 0.03 });
}
add({ at: t("result", 0), sound: "impact", gain: -8, len: 1.4 });
add({ at: t("result", BEAT.result.card), sound: "pluck", gain: -14, rate: 1.0, len: 1.2 });
add({ at: t("result", BEAT.result.card), sound: "pop", gain: -15, pan: 0.3, rate: 1.2 });
add({ at: t("outro", BEAT.outro.snap), sound: "impact", gain: -10, len: 2.6 });
add({ at: t("outro", BEAT.outro.snap), sound: "pluck", gain: -17, rate: 0.75, len: 2.2 });
const design = {
    fps: FPS,
    duration: +(DURATION / FPS).toFixed(3),
    stopdown: { from: t("result", 0) - 0.28, to: t("result", 0), depth_db: -16 },
    music_fade: { from: t("outro", BEAT.outro.snap), to: +(DURATION / FPS).toFixed(3) },
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
