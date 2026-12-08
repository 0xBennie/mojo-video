import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender, cancelRender, } from "remotion";
import { LogoMark } from "../../brand/LogoMark";
import { Ground, LIME, WHITE } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { Rise } from "../../motion/components";
import { SEG, BEAT, PHONE_FRAMES } from "./timing";
import { TITLES } from "./copy";
const TITLE_FONT = '"Advent Pro", "Big Shoulders Display", sans-serif';
if (typeof window !== "undefined") {
    const handle = delayRender("alertflow fonts");
    const face = new FontFace("Advent Pro", `url(${staticFile("alertflow/fonts/AdventPro.ttf")})`, { weight: "100 900", stretch: "75% 125%" });
    face.load()
        .then((f) => {
        (document.fonts as unknown as {
            add: (x: FontFace) => void;
        }).add(f);
        continueRender(handle);
    })
        .catch((e) => cancelRender(e));
}
const PHONE_SRC = "alertflow/phone-edit.mp4";
const SRC_W = 1320;
const SRC_H = 2698;
type Rect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
const med = (y: number): Rect => ({ x: 0, y, w: SRC_W, h: 1350 });
const REGION = {
    wide: { x: 0, y: 0, w: SRC_W, h: SRC_H },
    alerts: med(150),
    token: med(40),
    smart: { x: 0, y: 430, w: 880, h: 260 },
    holders: med(800),
    health: med(760),
    flow: med(1050),
    amount: { x: 0, y: 260, w: 900, h: 420 },
    details: { x: 0, y: 832, w: 1000, h: 850 },
} satisfies Record<string, Rect>;
const BOX = {
    MED: { x: 980, y: 40, w: 880, h: 1000 },
    CU: { x: 960, y: 160, w: 920, h: 760 },
    CU_AMOUNT: { x: 960, y: 270, w: 920, h: 540 },
    RIGHT: { x: 1180, y: 70, w: 620, h: 950 },
} satisfies Record<string, Rect>;
type Move = {
    from: number;
    to: number;
    region: Rect;
    box: Rect;
};
const g = (k: keyof typeof SEG, f: number) => SEG[k].from + f;
const MOVES: Move[] = [
    { from: g("who", 0), to: g("who", 18), region: REGION.token, box: BOX.MED },
    { from: g("who", 30), to: g("who", 75), region: REGION.smart, box: BOX.CU },
    { from: g("holders", 0), to: g("holders", 20), region: REGION.holders, box: BOX.MED },
    { from: g("health", 0), to: g("health", 18), region: REGION.health, box: BOX.MED },
    { from: g("flow", 0), to: g("flow", 18), region: REGION.flow, box: BOX.MED },
    { from: g("buy", 0), to: g("buy", 14), region: REGION.amount, box: BOX.CU_AMOUNT },
    { from: g("buy", 24), to: g("buy", 25), region: REGION.details, box: BOX.CU },
    { from: g("buy", BEAT.buy.toast), to: g("buy", BEAT.buy.toast + 18), region: REGION.wide, box: BOX.RIGHT },
];
const START = { region: REGION.alerts, box: BOX.MED };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
    x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t),
});
const camera = (f: number) => {
    let region = START.region;
    let box = START.box;
    for (const m of MOVES) {
        if (f >= m.to) {
            region = m.region;
            box = m.box;
            continue;
        }
        if (f > m.from) {
            const t = interpolate(f, [m.from, m.to], [0, 1], { easing: Easing.inOut(Easing.cubic) });
            region = lerpRect(region, m.region, t);
            box = lerpRect(box, m.box, t);
        }
        break;
    }
    const s = Math.min(box.w / region.w, box.h / region.h);
    const tx = box.x + box.w / 2 - (region.x + region.w / 2) * s;
    const ty = box.y + box.h / 2 - (region.y + region.h / 2) * s;
    return { s, tx, ty };
};
const Phone: React.FC = () => {
    const f = useCurrentFrame();
    const { s, tx, ty } = camera(f);
    return (<div style={{
            position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H,
            transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0",
            borderRadius: 120, overflow: "hidden", background: "#000",
            boxShadow: "0 0 0 26px #0b0b0a, 0 0 0 30px rgba(255,255,255,.14), 0 120px 240px rgba(0,0,0,.6)",
        }}>
      <OffthreadVideo src={staticFile(PHONE_SRC)} muted style={{ width: SRC_W, height: SRC_H, display: "block" }}/>
    </div>);
};
const BigTitle: React.FC<{
    parts: readonly [
        string,
        string
    ];
    dur: number;
}> = ({ parts, dur }) => {
    const f = useCurrentFrame();
    const out = 1 - ease(f, dur - 4, dur);
    const longest = Math.max(parts[0].length, parts[1].length);
    const size = Math.min(116, 800 / (0.5 * longest));
    return (<div style={{
            position: "absolute", left: 96, top: 400, opacity: out, whiteSpace: "nowrap",
            fontFamily: TITLE_FONT, fontWeight: 600, fontSize: size, lineHeight: 1.04, letterSpacing: 1, textTransform: "uppercase",
        }}>
      <div><Rise f={f} at={2} style={{ color: LIME }}>{parts[0]}</Rise></div>
      <div><Rise f={f} at={5} style={{ color: WHITE }}>{parts[1]}</Rise></div>
    </div>);
};
const TapGlow: React.FC<{
    sx: number;
    sy: number;
    at: number;
    segFrom: number;
}> = ({ sx, sy, at, segFrom }) => {
    const f = useCurrentFrame();
    if (f < at - 8 || f > at + 16)
        return null;
    const { s, tx, ty } = camera(segFrom + f);
    const x = tx + sx * s;
    const y = ty + sy * s;
    const pre = ease(f, at - 8, at);
    const r = f < at ? 0 : (f - at) / 16;
    const fade = 1 - ease(f, at + 6, at + 16);
    return (<>
      <div style={{
            position: "absolute", left: x, top: y, width: 150, height: 150, borderRadius: 999,
            transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`,
            background: "radial-gradient(circle, rgba(205,245,70,.85) 0%, rgba(205,245,70,.35) 35%, rgba(205,245,70,0) 70%)",
            opacity: pre * fade, mixBlendMode: "screen",
        }}/>
      {r > 0 && (<div style={{
                position: "absolute", left: x, top: y, width: 50 + 200 * r, height: 50 + 200 * r, borderRadius: 999,
                border: `4px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)",
            }}/>)}
    </>);
};
const Bug: React.FC = () => (<div style={{ position: "absolute", left: 56, top: 44, opacity: 0.92 }}>
    <LogoMark draw={1} solid color={WHITE} guideColor={WHITE} guides={0} width={140}/>
  </div>);
const Stage: React.FC = () => {
    const f = useCurrentFrame();
    return <Ground f={f}/>;
};
const TAP = { alert: { x: 660, y: 398 }, buy: { x: 660, y: 1599 } };
const TITLE_SPANS = [
    { from: SEG.alert.from, to: SEG.who.from, parts: TITLES.alert.parts },
    { from: SEG.who.from, to: SEG.health.from, parts: TITLES.who.parts },
    { from: SEG.health.from, to: SEG.buy.from, parts: TITLES.check.parts },
    { from: SEG.buy.from, to: g("buy", BEAT.buy.toast), parts: TITLES.buy.parts },
    { from: g("buy", BEAT.buy.toast), to: g("buy", BEAT.buy.close), parts: TITLES.thesis.parts },
    { from: g("buy", BEAT.buy.close), to: SEG.outro.from + 6, parts: TITLES.close.parts },
];
export const AlertFlowFilm: React.FC = () => (<AbsoluteFill style={{ background: "#121211" }}>
    <Sequence durationInFrames={PHONE_FRAMES}>
      <Stage />
      <Phone />
      <Bug />
    </Sequence>

    {TITLE_SPANS.map((t) => (<Sequence key={t.from} from={t.from} durationInFrames={t.to - t.from}>
        <BigTitle parts={t.parts as unknown as [
        string,
        string
    ]} dur={t.to - t.from}/>
      </Sequence>))}
    <Sequence from={SEG.alert.from} durationInFrames={SEG.alert.dur}>
      <TapGlow sx={TAP.alert.x} sy={TAP.alert.y} at={BEAT.alert.tap} segFrom={SEG.alert.from}/>
    </Sequence>
    <Sequence from={SEG.buy.from} durationInFrames={SEG.buy.dur}>
      <TapGlow sx={TAP.buy.x} sy={TAP.buy.y} at={BEAT.buy.tap} segFrom={SEG.buy.from}/>
    </Sequence>

    
    <Sequence from={SEG.outro.from} durationInFrames={SEG.outro.dur}>
      <OffthreadVideo src={staticFile("endings/mojo-dark-ending-silent.mp4")} muted/>
    </Sequence>
  </AbsoluteFill>);
