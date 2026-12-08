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
const typing = (k: K, a: number, b: number, gain: number) => {
    for (let f = a, i = 0; f < b; f += 3, i++)
        add({ at: t(k, f), sound: `keypress${(i % 3) + 1}`, gain, pan: ((i % 5) - 2) * 0.06, rate: 0.95 + ((i * 7) % 5) * 0.03 });
};
typing("take", BEAT.take.typeFrom, BEAT.take.typeTo, -24);
add({ at: t("take", BEAT.take.typeTo + 6), sound: "pluck", gain: -17, rate: 1.2, len: 0.8 });
[0, 5, 10, 15].forEach((f, i) => add({ at: t("stack", f), sound: "whoosh", gain: -20, pan: i % 2 ? 0.4 : -0.4, rate: 1.2 + i * 0.05 }));
add({ at: t("stack", BEAT.stack.whip), sound: "whoosh", gain: -12, rate: 0.9 });
add({ at: t("everyone", 0), sound: "impact", gain: -10, len: 1.2 });
add({ at: t("reply", 0), sound: "pop", gain: -14, rate: 0.95 });
typing("reply", BEAT.reply.typeFrom, BEAT.reply.typeTo, -25);
add({ at: t("reply", BEAT.reply.exit), sound: "whoosh", gain: -14, rate: 1.1 });
add({ at: t("ask", 0), sound: "whoosh", gain: -15, rate: 0.85 });
typing("ask", BEAT.ask.typeFrom, BEAT.ask.typeTo, -26);
add({ at: t("ask", BEAT.ask.send), sound: "click", gain: -8 });
BEAT.think.rows.forEach((f: number, i: number) => add({ at: t("think", f + 12), sound: "pop", gain: -17, pan: -0.15, rate: 1 + i * 0.06 }));
add({ at: t("card", BEAT.card.drop), sound: "pop", gain: -13, rate: 0.9 });
add({ at: t("card", BEAT.card.shift), sound: "whoosh", gain: -19, pan: 0.3 });
BEAT.card.chips.forEach((f: number, i: number) => add({ at: t("card", f + 8), sound: "pluck", gain: -16, pan: -0.35, rate: 1 + i * 0.08, len: 0.7 }));
add({ at: t("launch", 0), sound: "whoosh", gain: -15, rate: 1.2 });
add({ at: t("launch", BEAT.launch.tap), sound: "click", gain: -7 });
add({ at: t("launch", BEAT.launch.exec), sound: "pluck", gain: -13, rate: 1.15, len: 1.0 });
add({ at: t("callback", 0), sound: "pop", gain: -15 });
add({ at: t("callback", BEAT.callback.swap - 8), sound: "whoosh", gain: -13, rate: 1.3 });
add({ at: t("callback", BEAT.callback.swap + 2), sound: "impact", gain: -11, len: 0.9 });
add({ at: t("orbit", 0), sound: "whoosh", gain: -12, rate: 0.8 });
add({ at: t("orbit", 4), sound: "pop", gain: -12, rate: 0.85 });
for (let k = 0; k < 17; k += 2)
    add({ at: t("orbit", Math.round(k * 1.6 + 22)), sound: "pop", gain: -24, pan: ((k % 5) - 2) * 0.2, rate: 1.1 + (k % 4) * 0.08 });
add({ at: t("orbit", BEAT.orbit.line), sound: "impact", gain: -12, len: 0.9 });
typing("orbit", BEAT.orbit.pill + 6, BEAT.orbit.pill + 22, -25);
add({ at: t("sleep", 0), sound: "whoosh", gain: -16, rate: 0.7 });
add({ at: t("sleep", BEAT.sleep.line2), sound: "impact", gain: -11, len: 1.4 });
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
    music_fade: { from: o(EB.settle), to: +(DURATION / FPS).toFixed(3) },
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
