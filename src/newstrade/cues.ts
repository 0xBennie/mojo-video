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
const cards = BEAT.storm.cards;
cards.slice(0, -1).forEach((f, i) => add({ at: t("storm", f), sound: "pop", gain: -17, pan: 0.35, rate: 0.9 + i * 0.06 }));
add({ at: t("storm", cards[cards.length - 1]), sound: "impact", gain: -15, pan: 0.3, len: 0.9 });
add({ at: t("storm", cards[cards.length - 1]), sound: "pop", gain: -12, pan: 0.3, rate: 1.3 });
add({ at: t("spot", 8), sound: "whoosh", gain: -11, pan: 0.2 });
add({ at: t("spot", BEAT.spot.mark + 4), sound: "whoosh", gain: -19, rate: 1.4 });
add({ at: t("spot", BEAT.spot.callout), sound: "click", gain: -17 });
BEAT.spot.chips.forEach((f, i) => add({ at: t("spot", f), sound: "pop", gain: -13, pan: i ? 0.15 : -0.1, rate: 1.1 + 0.1 * i }));
add({ at: t("read", BEAT.read.press), sound: "click", gain: -8 });
add({ at: t("read", BEAT.read.panel + 4), sound: "whoosh", gain: -13, pan: 0.35 });
for (let f = BEAT.read.typeFrom, i = 0; f < BEAT.read.typeTo; f += 3, i++) {
    add({ at: t("read", f), sound: `keypress${(i % 3) + 1}`, gain: -25, pan: 0.3, rate: 0.95 + ((i * 7) % 5) * 0.03 });
}
BEAT.read.tiles.forEach((f, i) => add({ at: t("read", f), sound: "pop", gain: -18, pan: 0.15 + 0.12 * i, rate: 1.0 + 0.12 * i }));
add({ at: t("tap", 0), sound: "whoosh", gain: -11 });
add({ at: t("tap", BEAT.tap.amount), sound: "impact", gain: -13, len: 0.8 });
add({ at: t("tap", BEAT.tap.button), sound: "pop", gain: -16, rate: 0.95 });
add({ at: t("tap", BEAT.tap.press), sound: "click", gain: -6 });
add({ at: t("placed", 0), sound: "impact", gain: -7, len: 1.4 });
add({ at: t("placed", BEAT.placed.burst), sound: "pluck", gain: -13, rate: 1.0, len: 1.2 });
add({ at: t("placed", BEAT.placed.burst + 2), sound: "pop", gain: -15, pan: 0.3, rate: 1.2 });
add({ at: t("logo", BEAT.logo.snap), sound: "impact", gain: -10, len: 2.6 });
add({ at: t("logo", BEAT.logo.snap), sound: "pluck", gain: -17, rate: 0.75, len: 2.2 });
const design = {
    fps: FPS,
    duration: +(DURATION / FPS).toFixed(3),
    stopdown: { from: t("placed", 0) - 0.28, to: t("placed", 0), depth_db: -16 },
    music_fade: { from: t("logo", BEAT.logo.snap), to: +(DURATION / FPS).toFixed(3) },
    events: ev,
};
console.log(JSON.stringify(design, null, 1));
