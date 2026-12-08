import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LogoMark } from "../../brand/LogoMark";
import { Ground, LIME, WHITE, CARD, DISPLAY } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { Rise } from "../../motion/components";
import { SEG, BEAT, PHONE_FRAMES } from "./timing";
import { TITLES } from "./copy";
const PHONE_SRC = "tutorial-crowding/phone-edit.mp4";
const SRC_W = 1320;
const SRC_H = 2702;
const SCREEN = { h: 920, cx: 620, cy: 540 };
const K = SCREEN.h / SRC_H;
const SCREEN_W = SRC_W * K;
const SCREEN_L = SCREEN.cx - SCREEN_W / 2;
const SCREEN_T = SCREEN.cy - SCREEN.h / 2;
const toStage = (sx: number, sy: number) => ({ x: SCREEN_L + sx * K, y: SCREEN_T + sy * K });
const TITLE_X = 1000;
type Crop = {
    x: number;
    y: number;
    w: number;
    h: number;
};
const CROP = {
    score: { x: 50, y: 840, w: 1220, h: 240 },
    coin: { x: 50, y: 860, w: 660, h: 250 },
    table: { x: 50, y: 1120, w: 1220, h: 1000 },
} satisfies Record<string, Crop>;
const TAP = {
    playbooks: { x: 145, y: 1555 },
    crowding: { x: 370, y: 1095 },
    send: { x: 1170, y: 2352 },
};
const Phone: React.FC = () => {
    const f = useCurrentFrame();
    const bob = Math.sin(f / 38) * 5;
    return (<div style={{
            position: "absolute", left: SCREEN_L - 13, top: SCREEN_T - 13 + bob,
            width: SCREEN_W + 26, height: SCREEN.h + 26, borderRadius: 66, boxSizing: "border-box",
            background: "#0b0b0a", border: "2px solid rgba(255,255,255,.14)", padding: 11,
            boxShadow: "0 60px 120px rgba(0,0,0,.6), 0 0 0 1px rgba(0,0,0,.6)",
        }}>
      <div style={{ width: SCREEN_W, height: SCREEN.h, borderRadius: 54, overflow: "hidden", background: "#000" }}>
        <OffthreadVideo src={staticFile(PHONE_SRC)} muted style={{ width: SCREEN_W, height: SCREEN.h, display: "block" }}/>
      </div>
    </div>);
};
const Title: React.FC<{
    parts: readonly [
        string,
        string
    ];
    at: number;
    dur: number;
    top: number;
}> = ({ parts, at, dur, top }) => {
    const f = useCurrentFrame();
    const out = 1 - ease(f, dur - 4, dur);
    return (<div style={{
            position: "absolute", left: TITLE_X, top, opacity: out,
            fontFamily: DISPLAY, fontWeight: 800, fontSize: 124, lineHeight: 1.02, letterSpacing: 1, textTransform: "uppercase",
        }}>
      <div><Rise f={f} at={at} style={{ color: LIME }}>{parts[0]}</Rise></div>
      <div><Rise f={f} at={at + 3} style={{ color: WHITE }}>{parts[1]}</Rise></div>
    </div>);
};
const CropCard: React.FC<{
    crop: Crop;
    cardW: number;
    left: number;
    top: number;
    at: number;
    dur: number;
    segFrom: number;
}> = ({ crop, cardW, left, top, at, dur, segFrom, }) => {
    const f = useCurrentFrame();
    const p = ease(f, at, at + 10);
    const line = ease(f, at + 4, at + 14);
    const out = 1 - ease(f, dur - 4, dur);
    if (p <= 0)
        return null;
    const s = cardW / crop.w;
    const cardH = crop.h * s;
    const from = toStage(crop.x + crop.w - 30, crop.y + crop.h / 2);
    const to = { x: left, y: top + cardH / 2 };
    return (<div style={{ opacity: out }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M${from.x},${from.y} C${from.x + 120},${from.y} ${to.x - 120},${to.y} ${to.x},${to.y}`} fill="none" stroke={LIME} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line}/>
        <circle cx={from.x} cy={from.y} r={7} fill={LIME} opacity={line > 0 ? 1 : 0}/>
      </svg>
      <div style={{
            position: "absolute", left, top, width: cardW, height: cardH, overflow: "hidden",
            borderRadius: 22, border: `2.5px solid ${LIME}`, background: CARD, boxSizing: "content-box",
            opacity: p, transform: `translateX(${(1 - p) * 40}px) scale(${0.96 + 0.04 * p})`, transformOrigin: "left center",
            boxShadow: "0 40px 90px rgba(0,0,0,.55)",
        }}>
        <div style={{ position: "absolute", left: -crop.x * s, top: -crop.y * s, width: SRC_W * s, height: SRC_H * s }}>
          
          <Sequence from={-segFrom} layout="none">
            <OffthreadVideo src={staticFile(PHONE_SRC)} muted style={{ width: SRC_W * s, height: SRC_H * s, display: "block" }}/>
          </Sequence>
        </div>
      </div>
    </div>);
};
const TapGlow: React.FC<{
    sx: number;
    sy: number;
    at: number;
}> = ({ sx, sy, at }) => {
    const f = useCurrentFrame();
    if (f < at - 8 || f > at + 16)
        return null;
    const { x, y } = toStage(sx, sy);
    const pre = ease(f, at - 8, at);
    const r = f < at ? 0 : (f - at) / 16;
    const fade = 1 - ease(f, at + 6, at + 16);
    return (<>
      <div style={{
            position: "absolute", left: x, top: y, width: 120, height: 120, borderRadius: 999, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`,
            background: "radial-gradient(circle, rgba(205,245,70,.85) 0%, rgba(205,245,70,.35) 35%, rgba(205,245,70,0) 70%)",
            opacity: pre * fade, mixBlendMode: "screen",
        }}/>
      {r > 0 && (<div style={{
                position: "absolute", left: x, top: y, width: 40 + 160 * r, height: 40 + 160 * r, borderRadius: 999,
                border: `3px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)",
            }}/>)}
    </>);
};
const TOP_WITH_CARD = 150;
const TOP_CENTER = 400;
const Section: React.FC<{
    k: Exclude<keyof typeof SEG, "outro">;
    children?: React.ReactNode;
    withCard?: boolean;
}> = ({ k, children, withCard }) => (<>
    <Title parts={TITLES[k].parts as unknown as [
    string,
    string
]} at={BEAT[k].title} dur={SEG[k].dur} top={withCard ? TOP_WITH_CARD : TOP_CENTER}/>
    {children}
  </>);
const Outro: React.FC = () => (<AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
    <OffthreadVideo src={staticFile("newstrade/classic-outro.mp4")} muted style={{ height: 1080, width: "auto" }}/>
  </AbsoluteFill>);
const Bug: React.FC = () => (<div style={{ position: "absolute", left: 56, top: 44, opacity: 0.92 }}>
    <LogoMark draw={1} solid color={WHITE} guideColor={WHITE} guides={0} width={150}/>
  </div>);
const Stage: React.FC = () => {
    const f = useCurrentFrame();
    return <Ground f={f}/>;
};
export const TutorialFilm: React.FC = () => (<AbsoluteFill style={{ background: "#121211" }}>
    <Sequence durationInFrames={PHONE_FRAMES}>
      <Stage />
      <Phone />
      <Bug />
    </Sequence>

    <Sequence from={SEG.hook.from} durationInFrames={SEG.hook.dur}>
        <Section k="hook" withCard>
          <CropCard crop={CROP.score} cardW={800} left={TITLE_X} top={470} at={BEAT.hook.card} dur={SEG.hook.dur} segFrom={SEG.hook.from}/>
        </Section>
    </Sequence>
    <Sequence from={SEG.open.from} durationInFrames={SEG.open.dur}>
      <Section k="open"><TapGlow sx={TAP.playbooks.x} sy={TAP.playbooks.y} at={BEAT.open.tap}/></Section>
    </Sequence>
    <Sequence from={SEG.pick.from} durationInFrames={SEG.pick.dur}>
      <Section k="pick"><TapGlow sx={TAP.crowding.x} sy={TAP.crowding.y} at={BEAT.pick.tap}/></Section>
    </Sequence>
    <Sequence from={SEG.send.from} durationInFrames={SEG.send.dur}>
        <Section k="send" withCard>
          <CropCard crop={CROP.coin} cardW={620} left={TITLE_X} top={500} at={BEAT.send.card} dur={SEG.send.dur} segFrom={SEG.send.from}/>
          <TapGlow sx={TAP.send.x} sy={TAP.send.y} at={BEAT.send.tap}/>
        </Section>
    </Sequence>
    <Sequence from={SEG.think.from} durationInFrames={SEG.think.dur}>
      <Section k="think"/>
    </Sequence>
    <Sequence from={SEG.result.from} durationInFrames={SEG.result.dur}>
        <Section k="result" withCard>
          <CropCard crop={CROP.table} cardW={660} left={TITLE_X} top={420} at={BEAT.result.card} dur={SEG.result.dur + 8} segFrom={SEG.result.from}/>
        </Section>
    </Sequence>
    <Sequence from={SEG.outro.from} durationInFrames={SEG.outro.dur}>
      <Outro />
    </Sequence>
  </AbsoluteFill>);
