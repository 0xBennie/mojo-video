import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Ground, LIME, WHITE } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { EASE, tw, mixColor, clamp01, lerp, qbez } from "../../motion/smooth";
import { SC, BEAT } from "./timing";
import { GREETING, PROMPT, SUGGESTIONS, THINKING } from "./copy";
const W = 1920;
const H = 1080;
const UI = '"SF Pro Text", -apple-system, "Helvetica Neue", Arial, sans-serif';
const INK = "#111111";
const SUB = "#8C8C87";
const BOX = "#1F1F1D";
const CARD = "#161614";
const LINE = "rgba(255,255,255,.09)";
const AVATAR = "#E0E0E0";
const COL = 1350;
const LEFT = (W - COL) / 2;
const GREET_Y = 150;
const BOX_Y = 290;
const BOX_H = 190;
const CARD_Y = 530;
const ROW_H = 92;
const BUBBLE_SHIFT0 = -151;
const rise = (f: number, at: number, dur = 24) => tw(f, at, at + dur, EASE.outExpo);
const Words: React.FC<{
    f: number;
    at: number;
    text: string;
    gap?: number;
}> = ({ f, at, text, gap = 3 }) => (<span>
    {text.split(" ").map((w, i) => {
        const p = tw(f, at + i * gap, at + i * gap + 6, EASE.outCubic);
        return (<span key={i} style={{ display: "inline-block", opacity: p, filter: p < 0.999 ? `blur(${(8 * (1 - p)).toFixed(2)}px)` : undefined, transform: `translateY(${(1 - p) * 8}px)`, marginRight: "0.26em" }}>{w}</span>);
    })}
  </span>);
const Avatar: React.FC<{
    size: number;
    draw: number;
}> = ({ size, draw }) => (<div style={{ width: size, height: size, borderRadius: size / 2, background: AVATAR, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
    <svg width={size * 0.66} height={size * 0.33} viewBox="0 0 40 20" aria-hidden>
      {[10, 30].map((cx) => (<circle key={cx} cx={cx} cy="10" r="8" fill="none" stroke={INK} strokeWidth="2.2" strokeDasharray={Math.PI * 16} strokeDashoffset={Math.PI * 16 * (1 - draw)} transform={`rotate(-90 ${cx} 10)`}/>))}
      {[13, 33].map((cx) => <circle key={cx} cx={cx} cy="7.5" r={2.6 * clamp01((draw - 0.7) / 0.3)} fill={INK}/>)}
    </svg>
  </div>);
const SendButton: React.FC<{
    lit: number;
    press: number;
}> = ({ lit, press }) => (<div style={{ width: 60, height: 60, borderRadius: 30, background: mixColor(lit, "#2A2A28", LIME), display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.06 * press})` }}>
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={mixColor(lit, SUB, INK)} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
  </div>);
const Arrow: React.FC = () => (<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#5A5A56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>);
const Cursor: React.FC<{
    x: number;
    y: number;
    press: number;
    opacity: number;
}> = ({ x, y, press, opacity }) => (<svg width="54" height="70" viewBox="0 0 20 26" style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${1 - 0.08 * press})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,.5))" }} aria-hidden>
    <path d="M1 1l0 20 5-5 3.5 8 3.5-1.5-3.5-7.5h6.5z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round"/>
  </svg>);
const Tap: React.FC<{
    f: number;
    at: number;
    x: number;
    y: number;
}> = ({ f, at, x, y }) => {
    const g = f - at;
    if (g < -6 || g > 16)
        return null;
    const pre = tw(g, -6, 0, EASE.inOutCubic);
    const r = g < 0 ? 0 : g / 16;
    const fade = 1 - ease(g, 6, 16);
    return (<>
      <div style={{ position: "absolute", left: x, top: y, width: 150, height: 150, borderRadius: 999, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`, background: "radial-gradient(circle, rgba(205,245,70,.85) 0%, rgba(205,245,70,.25) 35%, rgba(205,245,70,0) 70%)", opacity: pre * fade, mixBlendMode: "screen" }}/>
      {r > 0 && <div style={{ position: "absolute", left: x, top: y, width: 50 + 160 * r, height: 50 + 160 * r, borderRadius: 999, border: `4px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)" }}/>}
    </>);
};
const typedCount = (f: number) => {
    const p = clamp01((f - BEAT.typeFrom) / (BEAT.typeTo - BEAT.typeFrom));
    const wobble = 0.035 * Math.sin(p * 31) + 0.03 * Math.sin(p * 13 + 1);
    return Math.round(clamp01(p + wobble * p * (1 - p)) * PROMPT.length);
};
const Home: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT;
    const eyes = tw(f, B.eyes, B.eyes + 18, EASE.outCubic);
    const box = rise(f, B.box);
    const card = rise(f, B.card);
    const n = typedCount(f);
    const typed = PROMPT.slice(0, n);
    const lit = tw(f, B.typeFrom, B.typeFrom + 8, EASE.outCubic);
    const caretOn = f >= B.box + 10 && f < B.send && Math.floor((f - B.box) / 15) % 2 === 0;
    const press = Math.sin(Math.PI * clamp01((f - B.click + 2) / 8)) * (f >= B.click - 2 && f <= B.click + 6 ? 1 : 0);
    const sent = tw(f, B.send, B.send + 26, EASE.inOutQuart);
    const think = rise(f, B.think, 18);
    const push = tw(f, B.push, SC.home.dur, EASE.inCubic);
    const zoom = 1 + 0.012 * clamp01(f / SC.home.dur) + 0.3 * push;
    const sendX = LEFT + COL - 40 - 30;
    const sendY = BOX_Y + BOX_H - 40 - 30;
    const cp = tw(f, B.cursorIn, B.cursorAt, EASE.outQuint);
    const [cx, cy] = qbez([W + 60, H + 40] as const, [sendX + 260, sendY + 320] as const, [sendX - 4, sendY - 2] as const, cp);
    const cursorOut = tw(f, B.send + 6, B.send + 20, EASE.inCubic);
    const homeShift = -140 * sent;
    const bubbleY = lerp(BOX_Y + 40, 120, sent);
    const bubbleX = lerp(BUBBLE_SHIFT0, 0, sent);
    return (<AbsoluteFill style={{ fontFamily: UI, color: WHITE, transform: `scale(${zoom})`, transformOrigin: `${W / 2}px ${BOX_Y + 60}px`, opacity: 1 - tw(f, SC.home.dur - 14, SC.home.dur - 2, EASE.inCubic) }}>
      
      <div style={{ position: "absolute", left: LEFT, width: COL, top: 0, transform: `translateY(${homeShift}px)`, opacity: 1 - sent }}>
        <div style={{ position: "absolute", top: GREET_Y, left: 0, display: "flex", alignItems: "center", gap: 44, whiteSpace: "nowrap" }}>
          <Avatar size={84} draw={eyes}/>
          <div style={{ fontSize: 60, fontWeight: 700, letterSpacing: -0.5 }}><Words f={f} at={B.greet} text={GREETING}/></div>
        </div>
        <div style={{ position: "absolute", top: BOX_Y, left: 0, width: COL, height: BOX_H, borderRadius: 36, background: BOX, boxSizing: "border-box", padding: "40px 120px 40px 40px", opacity: box, transform: `translateY(${(1 - box) * 40}px)`, fontSize: 40, lineHeight: 1.3, color: WHITE, whiteSpace: "nowrap" }}>
          <span style={{ opacity: f >= B.send ? 0 : 1 }}>{typed}</span>
          <span style={{ display: "inline-block", width: 3, height: 44, background: WHITE, verticalAlign: "-8px", marginLeft: 2, opacity: caretOn ? 1 : 0 }}/>
          <div style={{ position: "absolute", right: 40, bottom: 40 }}><SendButton lit={lit} press={press}/></div>
        </div>
        <div style={{ position: "absolute", top: CARD_Y, left: 0, width: COL, borderRadius: 36, background: CARD, border: `1.5px solid ${LINE}`, boxSizing: "border-box", padding: "10px 40px", opacity: card, transform: `translateY(${(1 - card) * 48}px)` }}>
          {SUGGESTIONS.map((s, i) => {
            const p = rise(f, B.rows[i], 20);
            return (<div key={s.text} style={{ height: ROW_H, display: "flex", alignItems: "center", gap: 26, borderTop: i ? `1.5px solid ${LINE}` : "none", opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
                <span style={{ fontSize: 38, width: 48, textAlign: "center" }}>{s.icon}</span>
                <span style={{ fontSize: 38, flex: 1, whiteSpace: "nowrap" }}>{s.text}</span>
                <Arrow />
              </div>);
        })}
        </div>
      </div>

      
      {f >= B.send && (<div style={{ position: "absolute", left: 0, top: 0, width: W }}>
          <div style={{ position: "absolute", right: LEFT, top: bubbleY, transform: `translateX(${bubbleX}px)`, background: mixColor(sent, "rgba(31,31,29,0)", BOX), borderRadius: 36, padding: `${lerp(0, 30, sent)}px ${lerp(0, 40, sent)}px`, fontSize: 40, lineHeight: 1.3, color: WHITE, whiteSpace: "nowrap" }}>{PROMPT}</div>
          <div style={{ position: "absolute", left: LEFT, top: 320, display: "flex", alignItems: "center", gap: 30, opacity: think, transform: `translateY(${(1 - think) * 16}px)` }}>
            <Avatar size={72} draw={1}/>
            <span style={{ fontSize: 42, color: "#C9C9C4" }}>{THINKING}</span>
            <Dots f={f - B.think}/>
          </div>
        </div>)}

      <Cursor x={cx} y={cy} press={press} opacity={cp > 0.02 ? 1 - cursorOut : 0}/>
      <Tap f={f} at={B.click} x={sendX} y={sendY}/>
    </AbsoluteFill>);
};
const Dots: React.FC<{
    f: number;
}> = ({ f }) => (<span style={{ display: "inline-flex", gap: 10, marginLeft: 4 }}>
    {[0, 1, 2].map((i) => (<span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: SUB, opacity: 0.5 + 0.5 * Math.max(0, Math.sin((f - i * 6) / 7)), display: "inline-block" }}/>))}
  </span>);
const Stage: React.FC = () => <Ground f={Math.floor(useCurrentFrame())} glow={0.6}/>;
const Outro: React.FC = () => {
    const f = useCurrentFrame();
    return <AbsoluteFill style={{ opacity: ease(f, 0, 12) }}><OffthreadVideo src={staticFile("endings/mojo-dark-ending-silent.mp4")} muted/></AbsoluteFill>;
};
export const HomeMockFilm: React.FC = () => (<AbsoluteFill style={{ background: "#121211" }}>
    <Sequence durationInFrames={SC.outro.from + 12}><Stage /></Sequence>
    <Sequence from={SC.outro.from} durationInFrames={SC.outro.dur}><Outro /></Sequence>
    <Sequence durationInFrames={SC.outro.from + 12}>
      <CameraMotionBlur shutterAngle={180} samples={6}><Home /></CameraMotionBlur>
    </Sequence>
  </AbsoluteFill>);
