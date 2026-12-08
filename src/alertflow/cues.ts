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
const t = (seg: keyof typeof SEG, f: number) => +((SEG[seg].from + f) / FPS).toFixed(3);
const ev: Ev[] = [];
const add = (e: Ev) => ev.push(e);
add({ at: t("alert", BEAT.alert.title), sound: "impact", gain: -16, len: 0.9 });
const steps = ["alert", "who", "holders", "health", "flow", "buy"] as const;
steps.forEach((k, i) => {
    if (i > 0)
        add({ at: t(k, 0), sound: "whoosh", gain: -13, pan: 0.25 });
    add({ at: t(k, BEAT[k].card), sound: "pop", gain: -15, pan: 0.3, rate: 0.95 + 0.04 * i });
});
add({ at: t("alert", BEAT.alert.tap), sound: "click", gain: -7, pan: -0.35 });
add({ at: t("buy", BEAT.buy.tap), sound: "click", gain: -6, pan: -0.35 });
add({ at: t("buy", BEAT.buy.toast), sound: "impact", gain: -8, len: 1.4 });
add({ at: t("buy", BEAT.buy.toast), sound: "pluck", gain: -14, len: 1.2 });
add({ at: t("buy", BEAT.buy.close), sound: "impact", gain: -14, len: 1.0 });
const o = (f: number) => t("outro", f);
EB.pop.forEach((f: number, i: number) => add({ at: o(f), sound: "pop", gain: -11, pan: i ? 0.2 : -0.2, rate: i ? 1.0 : 0.9 }));
EB.looks.forEach((f: number, i: number) => add({ at: o(f), sound: "click", gain: -21, pan: i ? 0.3 : -0.3, rate: 1.15 }));
add({ at: o(EB.blink + 2), sound: "pop", gain: -20, rate: 1.4 });
add({ at: o(EB.assemble + 5), sound: "whoosh", gain: -12 });
add({ at: o(EB.settle), sound: "impact", gain: -8, len: +(DURATION / FPS - (SEG.outro.from + EB.settle) / FPS).toFixed(3) });
const design = {
    fps: FPS,
    duration: +(DURATION / FPS).toFixed(3),
    stopdown: { from: t("buy", BEAT.buy.toast) - 0.28, to: t("buy", BEAT.buy.toast), depth_db: -16 },
    music_duck: { from: t("outro", 0) - 0.1, depth_db: -7, ramp: 0.25 },
    music_fade: { from: t("outro", EB.settle), to: +(DURATION / FPS).toFixed(3) },
    music_width_db: 5,
    music_offset_s: 0.08,
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
