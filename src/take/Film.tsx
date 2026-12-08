import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { LogoMark } from "../../brand/LogoMark";
import { LIME, DISPLAY } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { SEG, BEAT, type Key } from "./timing";
import { TAKE, OTHER_TAKES, EVERYONE, REPLY, GREETING, PROMPT, STEPS, ANSWER, CARD, RULES, CALLBACK, SLEEP, TAKE_LOGO, OTHER_LOGOS, ORBIT_LINE, ORBIT_PILL, ORBIT_LOGOS, } from "./copy";
const UI = '"SF Pro Text", -apple-system, "Helvetica Neue", Arial, sans-serif';
const INK = "#121211";
const TEAL = "#34D9C3";
const M = { page: "#101010", card: "#181818", line: "#262626", bubble: "#282828", input: "#1D1D1D", send: "#CDFD61", sub: "#8A8A8A", text: "#EDEDED", exec: "#223430" };
const seg = (k: Key, f: number) => f - SEG[k].from;
const typed = (s: string, f: number, a: number, b: number) => s.slice(0, Math.round(s.length * interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
const Cursor: React.FC<{
    f: number;
    color?: string;
    h?: number;
}> = ({ f, color = INK, h = 56 }) => (<span style={{ display: "inline-block", width: 4, height: h, marginLeft: 4, verticalAlign: "-10%", background: color, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}/>);
const Backdrop: React.FC = () => {
    const f = useCurrentFrame();
    const t = f / 30;
    const blob = (cx: number, cy: number, r: number, sp: number, ph: number, rgba: string, size: number) => {
        const x = cx + r * Math.cos(t * sp + ph), y = cy + r * 0.7 * Math.sin(t * sp + ph);
        return `radial-gradient(${size}px ${size * 0.8}px at ${x}% ${y}%, ${rgba} 0%, rgba(255,255,255,0) 70%)`;
    };
    return (<AbsoluteFill style={{ background: "linear-gradient(160deg, #F8F9F4 0%, #F1F2F6 55%, #F6F7F1 100%)" }}>
      <AbsoluteFill style={{
            background: [
                blob(18, 22, 6, 0.35, 0, "rgba(205,245,70,.42)", 1100),
                blob(84, 18, 5, 0.28, 2.1, "rgba(150,166,255,.30)", 1000),
                blob(66, 92, 7, 0.32, 4.0, "rgba(110,226,205,.26)", 1200),
            ].join(","),
        }}/>
      <AbsoluteFill style={{
            backgroundImage: "radial-gradient(rgba(18,18,17,.07) 1.6px, transparent 1.8px)", backgroundSize: "44px 44px",
            backgroundPosition: `${(t * 4) % 44}px 0px`,
            WebkitMaskImage: "radial-gradient(ellipse 70% 65% at 50% 50%, #000 30%, transparent 100%)",
            maskImage: "radial-gradient(ellipse 70% 65% at 50% 50%, #000 30%, transparent 100%)",
        }}/>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "multiply" }}>
        <filter id="take-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
        <rect width="100%" height="100%" filter="url(#take-grain)"/>
      </svg>
    </AbsoluteFill>);
};
const Eyes: React.FC<{
    size: number;
    color: string;
}> = ({ size, color }) => (<svg width={size} height={size * 0.5} viewBox="0 0 40 20" aria-hidden>
    <circle cx="10" cy="10" r="8.2" fill="none" stroke={color} strokeWidth="2.2"/>
    <circle cx="30" cy="10" r="8.2" fill="none" stroke={color} strokeWidth="2.2"/>
    <circle cx="13" cy="7.5" r="2.6" fill={color}/>
    <circle cx="33" cy="7.5" r="2.6" fill={color}/>
  </svg>);
type Logo = {
    src: string;
    tag: string;
} | null;
const Post: React.FC<{
    who: "you" | "mojo";
    text: React.ReactNode;
    w?: number;
    style?: React.CSSProperties;
    logo?: Logo;
    logoIn?: number;
}> = ({ who, text, w = 1080, style, logo, logoIn = 1 }) => (<div style={{
        width: w, padding: "40px 48px 48px", borderRadius: 34, background: "#FFFFFF", boxSizing: "border-box",
        boxShadow: "0 40px 90px rgba(40,52,8,.18), 0 0 0 1px rgba(29,29,31,.08)", fontFamily: UI, color: INK, ...style,
    }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 26 }}>
      {who === "you"
        ? <div style={{ width: 80, height: 80, borderRadius: 40, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800 }}>Y</div>
        : <div style={{ width: 80, height: 80, borderRadius: 40, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}><Eyes size={54} color={LIME}/></div>}
      <div style={{ lineHeight: 1.15 }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>{who === "you" ? "You" : "MOJO"}</div>
        <div style={{ fontSize: 36, color: "#6B6F66" }}>{who === "you" ? "@you · now" : "@MojoAI_HQ · now"}</div>
      </div>
      <div style={{ marginLeft: "auto", fontSize: 44, fontWeight: 800 }}>𝕏</div>
    </div>
    <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.18, letterSpacing: -0.5 }}>{text}</div>
    {logo && (<div style={{ display: "inline-flex", alignItems: "center", gap: 20, marginTop: 26, padding: "14px 26px", borderRadius: 999, background: "#F1F2EE", opacity: logoIn, transform: `translateY(${(1 - logoIn) * 16}px)` }}>
        <Img src={staticFile(logo.src)} style={{ height: 46, maxWidth: 220, objectFit: "contain" }}/>
        <span style={{ fontSize: 40, fontWeight: 700 }}>{logo.tag}</span>
      </div>)}
  </div>);
const OTHER_POS = [
    { x: 90, y: 120, r: -5, from: [-900, -200] },
    { x: 1150, y: 90, r: 4, from: [900, -300] },
    { x: 60, y: 690, r: 3, from: [-800, 400] },
    { x: 1180, y: 700, r: -4, from: [900, 400] },
] as const;
const TakeField: React.FC<{
    f: number;
}> = ({ f }) => {
    const st = f - SEG.stack.from;
    const whip = ease(f, SEG.stack.from + BEAT.stack.whip, SEG.stack.from + BEAT.stack.whip + 10);
    const inEvery = f >= SEG.everyone.from;
    const blur = inEvery ? 14 : 30 * Math.sin(Math.PI * Math.min(1, whip));
    const shift = inEvery ? 0 : -500 * whip;
    const out = ease(f, SEG.everyone.from + SEG.everyone.dur - 8, SEG.everyone.from + SEG.everyone.dur);
    const main = typed(TAKE, f, BEAT.take.typeFrom, BEAT.take.typeTo);
    return (<AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateX(${shift}px) scale(${inEvery ? 1.06 : 1})`, opacity: (inEvery ? 0.55 : 1) * (1 - out) }}>
      {OTHER_TAKES.map((t, i) => {
            const p = st < 0 ? 0 : ease(st, i * 5, i * 5 + 16);
            const o = OTHER_POS[i];
            return (<div key={t} style={{ position: "absolute", left: o.x + o.from[0] * (1 - p), top: o.y + o.from[1] * (1 - p), transform: `rotate(${o.r}deg) scale(0.62)`, transformOrigin: "0 0", opacity: p }}>
            <Post who="you" text={t} w={1000} logo={OTHER_LOGOS[i]}/>
          </div>);
        })}
      <div style={{ position: "absolute", left: 420, top: 360, transform: `scale(${f < SEG.stack.from ? 1 + 0.0006 * f : 1.06 - 0.06 * ease(st, 0, 14)})`, transformOrigin: "center" }}>
        <Post who="you" text={<>{main}{f < SEG.stack.from && <Cursor f={f}/>}</>} logo={TAKE_LOGO} logoIn={ease(f, BEAT.take.typeTo - 6, BEAT.take.typeTo + 6)}/>
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", top: -40, bottom: -40, width: 220, left: -300 + 1700 * ease(f, BEAT.take.typeTo + 4, BEAT.take.typeTo + 24), transform: "skewX(-18deg)", background: "linear-gradient(90deg, rgba(205,245,70,0), rgba(205,245,70,.45), rgba(205,245,70,0))" }}/>
        </div>
      </div>
    </AbsoluteFill>);
};
const BigLine: React.FC<{
    text: string;
    color?: string;
    size?: number;
    y?: number;
}> = ({ text, color = INK, size = 170, y = 0 }) => {
    const f = useCurrentFrame();
    const p = ease(f, 0, 10);
    const punch = 1 + 0.18 * (1 - ease(f, 0, 14));
    return (<AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{
            fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, color, textTransform: "uppercase", whiteSpace: "nowrap",
            transform: `translateY(${y}px) scale(${punch})`, opacity: p, filter: `blur(${(1 - p) * 10}px)`,
        }}>{text}</div>
    </AbsoluteFill>);
};
const Reply: React.FC = () => {
    const f = useCurrentFrame();
    const p = ease(f, 0, 12);
    const out = ease(f, BEAT.reply.exit, SEG.reply.dur);
    return (<div style={{
            position: "absolute", left: 420, top: 380, opacity: p, filter: out > 0.02 ? `blur(${24 * out}px)` : undefined,
            transform: `translateY(${(1 - p) * 70 - 260 * out}px) scale(${1 + 0.08 * out})`,
        }}>
      <Post who="mojo" text={<>{typed(REPLY, f, BEAT.reply.typeFrom, BEAT.reply.typeTo)}{f < BEAT.reply.typeTo + 6 && <Cursor f={f}/>}</>}/>
    </div>);
};
const WIN = { x: 210, y: 100, w: 1500, h: 900 };
const Home: React.FC<{
    f: number;
}> = ({ f }) => {
    const a = seg("ask", f);
    const out = ease(a, BEAT.ask.send + 6, BEAT.ask.send + 16);
    return (<div style={{ position: "absolute", left: 130, top: 250, width: 1240, opacity: 1 - out, transform: `translateY(${-40 * out}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginBottom: 46 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "#E5E5E5", display: "flex", alignItems: "center", justifyContent: "center" }}><Eyes size={64} color="#222"/></div>
        <div style={{ fontSize: 54, fontWeight: 700, color: M.text, whiteSpace: "nowrap" }}>{GREETING}</div>
      </div>
      <div style={{ position: "relative", borderRadius: 40, background: M.input, padding: "44px 48px 110px", fontSize: 42, lineHeight: 1.4, color: M.text, minHeight: 120 }}>
        {typed(PROMPT, a, BEAT.ask.typeFrom, BEAT.ask.typeTo) || <span style={{ color: "#6A6A6A" }}>Ask Mojo</span>}
        {a >= BEAT.ask.typeFrom && <Cursor f={a} color={M.text} h={48}/>}
        <div style={{ position: "absolute", right: 34, bottom: 30, width: 76, height: 76, borderRadius: 38, background: M.send, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, color: "#111" }}>↑</div>
      </div>
    </div>);
};
const Chat: React.FC<{
    f: number;
}> = ({ f }) => {
    const t = seg("think", f);
    const c = seg("card", f);
    const bub = ease(t, 0, 14);
    const head = ease(t, BEAT.think.header, BEAT.think.header + 10);
    const thought = c >= BEAT.card.answer;
    return (<div style={{ position: "absolute", inset: 0, fontFamily: UI, color: M.text }}>
      <div style={{
            position: "absolute", right: 110, top: 70 + (1 - bub) * 300, maxWidth: 1000, padding: "30px 40px", borderRadius: 40, background: M.bubble,
            fontSize: 40, lineHeight: 1.4, opacity: bub,
        }}>{PROMPT}</div>
      <div style={{ position: "absolute", left: 110, top: 330, opacity: head }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38, color: M.sub, marginBottom: 26 }}>
          <Eyes size={52} color={M.sub}/>{thought ? "Thought for 41s · 4 steps" : "Thinking"}
        </div>
        <div style={{ borderLeft: `3px solid ${M.line}`, paddingLeft: 34, marginLeft: 12, height: 300 * (1 - ease(c, 0, 10)), overflow: "hidden" }}>
          {STEPS.map((s, i) => {
            const at = BEAT.think.rows[i];
            const p = ease(t, at, at + 10) * (1 - ease(c, 0, 8));
            const ok = t >= at + 12;
            return (<div key={s} style={{ display: "flex", alignItems: "center", gap: 20, height: 72, fontSize: 40, fontWeight: 600, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
                <span style={{ color: ok ? LIME : M.sub, fontWeight: 800, width: 34 }}>{ok ? "✓" : "·"}</span>{s}
              </div>);
        })}
        </div>
      </div>
    </div>);
};
export const MonitorCard: React.FC<{
    exec: number;
    press?: number;
}> = ({ exec, press = 0 }) => (<div style={{ width: 860, padding: "38px 44px 44px", borderRadius: 44, background: M.card, border: `2px solid ${M.line}`, fontFamily: UI, color: M.text, boxSizing: "border-box", boxShadow: "0 50px 110px rgba(0,0,0,.35)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 36, marginBottom: 30 }}>
      <span style={{ color: TEAL, fontWeight: 600 }}>{CARD.label}</span><span style={{ color: M.sub }}>Share ⇪</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 40 }}>
      <div style={{ width: 92, height: 92, borderRadius: 46, background: TEAL, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Eyes size={60} color="#0E1B19"/></div>
      <div>
        <div style={{ fontSize: 48, fontWeight: 700 }}>{CARD.title}</div>
        <div style={{ fontSize: 36, color: M.sub, marginTop: 6 }}>{CARD.sub}</div>
      </div>
    </div>
    {exec < 0.5
        ? <div style={{ display: "flex", gap: 22 }}>
          <div style={{ flex: 1.6, height: 92, borderRadius: 46, background: press > 0 ? "#BDBDBD" : "#FFFFFF", color: "#111", fontSize: 40, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>Launch now</div>
          <div style={{ flex: 1, height: 92, borderRadius: 46, background: "#2A2A2A", fontSize: 40, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>Details</div>
        </div>
        : <div style={{ height: 92, borderRadius: 46, background: M.exec, color: TEAL, fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: exec, boxShadow: `0 0 ${40 * exec}px rgba(52,217,195,${0.45 * exec})` }}>Executing… ›</div>}
  </div>);
const CARD_AT = { x: 110, y: 500 };
const LAUNCH_AT = { x: CARD_AT.x + 290, y: CARD_AT.y + 300 };
const Answer: React.FC<{
    f: number;
}> = ({ f }) => {
    const c = seg("card", f);
    if (c < 0)
        return null;
    const a = ease(c, BEAT.card.answer, BEAT.card.answer + 10);
    const d = ease(c, BEAT.card.drop, BEAT.card.drop + 14);
    const l = seg("launch", f);
    return (<>
      <div style={{ position: "absolute", left: 110, top: 410, fontFamily: UI, fontSize: 42, color: M.text, opacity: a }}>{ANSWER}</div>
      <div style={{ position: "absolute", left: CARD_AT.x, top: CARD_AT.y - 50 * (1 - d), opacity: d, transform: `scale(${0.96 + 0.04 * d})`, transformOrigin: "left top" }}>
        <MonitorCard exec={l >= BEAT.launch.exec ? ease(l, BEAT.launch.exec, BEAT.launch.exec + 6) : 0} press={l >= BEAT.launch.tap - 2 && l < BEAT.launch.exec ? 1 : 0}/>
      </div>
    </>);
};
const CAM: {
    f: number;
    z: number;
    x: number;
    y: number;
}[] = [
    { f: SEG.ask.from, z: 1, x: 750, y: 450 },
    { f: SEG.ask.from + 30, z: 1.12, x: 750, y: 470 },
    { f: SEG.think.from, z: 1.16, x: 750, y: 470 },
    { f: SEG.think.from + 20, z: 1.15, x: 745, y: 400 },
    { f: SEG.card.from, z: 1.2, x: 745, y: 470 },
    { f: SEG.card.from + 30, z: 1.1, x: 650, y: 600 },
    { f: SEG.launch.from, z: 1.1, x: 650, y: 620 },
    { f: SEG.launch.from + 20, z: 1.65, x: 560, y: 720 },
    { f: SEG.callback.from, z: 1.72, x: 560, y: 720 },
];
const camAt = (f: number) => {
    let i = 0;
    while (i < CAM.length - 2 && f >= CAM[i + 1].f)
        i++;
    const a = CAM[i], b = CAM[i + 1];
    const t = interpolate(f, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    return { z: a.z + (b.z - a.z) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
};
const MojoWindow: React.FC = () => {
    const f = useCurrentFrame() + SEG.ask.from;
    const { z, x, y } = camAt(f);
    const inP = ease(f, SEG.ask.from, SEG.ask.from + 18);
    const shift = ease(f, SEG.card.from + BEAT.card.shift, SEG.card.from + BEAT.card.shift + 16) * (1 - ease(f, SEG.launch.from, SEG.launch.from + 18));
    const out = ease(f, SEG.callback.from - 2, SEG.callback.from + 8);
    const tx = WIN.w / 2 - x * z, ty = WIN.h / 2 - y * z;
    return (<div style={{
            position: "absolute", left: WIN.x + 360 * shift, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 36, overflow: "hidden", background: M.page,
            boxShadow: "0 50px 120px rgba(40,52,8,.25), 0 0 0 1px rgba(29,29,31,.12)",
            opacity: inP * (1 - out),
            transform: `perspective(2200px) rotateX(${(1 - inP) * 18}deg) translateY(${(1 - inP) * 120}px) scale(${(0.9 + 0.1 * inP) * (1 - 0.2 * shift) * (1 - 0.1 * out)})`,
            filter: (1 - inP) * 16 + out * 18 > 0.3 ? `blur(${(1 - inP) * 16 + out * 18}px)` : undefined,
        }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: WIN.w, height: WIN.h, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})`, fontFamily: UI }}>
        {f < SEG.think.from + 12 && <Home f={f}/>}
        {f >= SEG.think.from && <Chat f={f}/>}
        <Answer f={f}/>
      </div>
    </div>);
};
const winToScreen = (f: number, px: number, py: number) => {
    const { z, x, y } = camAt(f);
    return { x: WIN.x + WIN.w / 2 + (px - x) * z, y: WIN.y + WIN.h / 2 + (py - y) * z };
};
const Rules: React.FC = () => {
    const f = useCurrentFrame() + SEG.card.from;
    const c = seg("card", f);
    const out = ease(f, SEG.launch.from, SEG.launch.from + 12);
    return (<>
      {RULES.map((r, i) => {
            const at = BEAT.card.chips[i];
            const lin = interpolate(c, [at, at + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            if (lin <= 0)
                return null;
            const p = Easing.out(Easing.back(1.7))(lin);
            const fromX = 760, fromY = 760;
            const toX = 70, toY = 330 + i * 150;
            const arc = -180 * Math.sin(Math.PI * Math.min(1, lin));
            return (<div key={r} style={{
                    position: "absolute", left: fromX + (toX - fromX) * p, top: fromY + (toY - fromY) * p + arc, opacity: Math.min(1, lin * 2) * (1 - out),
                    transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - Math.min(1, lin)) * -10}deg) translateX(${-60 * out}px)`, transformOrigin: "left center",
                    display: "flex", alignItems: "center", gap: 22, padding: "24px 38px 24px 26px", borderRadius: 999, background: "#FFFFFF",
                    boxShadow: "0 24px 60px rgba(40,52,8,.18), 0 0 0 1px rgba(29,29,31,.08)", fontFamily: UI, fontSize: 46, fontWeight: 700, color: INK, whiteSpace: "nowrap",
                }}>
            <span style={{ width: 58, height: 58, borderRadius: 29, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900 }}>✓</span>{r}
          </div>);
        })}
    </>);
};
const Callback: React.FC = () => {
    const f = useCurrentFrame();
    const sw = BEAT.callback.swap;
    const p = ease(f, 0, 12);
    const out = ease(f, SEG.callback.dur - 6, SEG.callback.dur);
    const flipA = interpolate(f, [sw - 8, sw], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
    const flipB = interpolate(f, [sw, sw + 10], [-90, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
    const swapped = f >= sw;
    const t1 = 1 - ease(f, sw - 6, sw), t2 = ease(f, sw, sw + 8);
    const line = (txt: React.ReactNode, vis: number) => (<div style={{ position: "absolute", left: 110, top: 440, fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, lineHeight: 1, textTransform: "uppercase", whiteSpace: "nowrap", color: INK, opacity: vis, transform: `translateY(${(1 - vis) * 30}px)` }}>{txt}</div>);
    return (<AbsoluteFill style={{ opacity: 1 - out }}>
      {line(CALLBACK[0], p * t1)}
      {line(<>Now an <span style={{ background: LIME, padding: "0 16px" }}>agent.</span></>, t2)}
      <div style={{ position: "absolute", left: 1000, top: 330, perspective: 2400 }}>
        {!swapped
            ? <div style={{ transform: `translateY(${(1 - p) * 60}px) rotateY(${flipA}deg) scale(0.8)`, transformOrigin: "center", opacity: p }}><Post who="you" text={TAKE} w={1000} logo={TAKE_LOGO}/></div>
            : <div style={{ transform: `rotateY(${flipB}deg) scale(0.95)`, transformOrigin: "center" }}><MonitorCard exec={1}/></div>}
      </div>
    </AbsoluteFill>);
};
const ORBIT_C = { x: 590, y: 560 };
const Orbit: React.FC = () => {
    const f = useCurrentFrame();
    const t = f / 30;
    const core = 0.35 + 0.65 * Easing.out(Easing.back(1.8))(interpolate(f, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const inner = ORBIT_LOGOS.filter((l) => l.kind === "icon");
    const outer = ORBIT_LOGOS.filter((l) => l.kind === "word");
    const items = [
        ...inner.map((l, i) => ({ l, ring: 0, i, n: inner.length })),
        ...outer.map((l, i) => ({ l, ring: 1, i, n: outer.length })),
    ].map(({ l, ring, i, n }, k) => {
        const R = ring ? 445 : 260;
        const sp = ring ? -0.45 : 0.7;
        const p = Easing.out(Easing.cubic)(interpolate(f, [k * 1.4 - 6, k * 1.4 + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
        const a = (i / n) * Math.PI * 2 + t * sp + (1 - p) * 2.6 * (ring ? -1 : 1);
        const r = R * (1 + 1.1 * (1 - p));
        const depth = Math.sin(a);
        return { l, ring, x: ORBIT_C.x + r * Math.cos(a), y: ORBIT_C.y + r * 0.52 * depth, depth, p, k };
    }).sort((a, b) => a.depth - b.depth);
    const lineP = ease(f, BEAT.orbit.line, BEAT.orbit.line + 12);
    const pillP = Easing.out(Easing.back(1.5))(interpolate(f, [BEAT.orbit.pill, BEAT.orbit.pill + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const pillTyped = typed(ORBIT_PILL, f, BEAT.orbit.pill + 6, BEAT.orbit.pill + 22);
    const drawBubble = (it: (typeof items)[number], front: boolean) => {
        if ((it.depth >= 0) !== front || it.p <= 0)
            return null;
        const sc = 0.78 + 0.28 * (it.depth + 1) / 2;
        const icon = it.l.kind === "icon";
        return (<div key={it.l.f} style={{
                position: "absolute", left: it.x, top: it.y, transform: `translate(-50%, -50%) scale(${sc * (0.6 + 0.4 * it.p)})`,
                opacity: Math.min(1, it.p * 1.5) * (0.55 + 0.45 * (it.depth + 1) / 2), filter: it.depth < -0.4 ? `blur(${(-it.depth - 0.4) * 4}px)` : undefined,
                width: icon ? 132 : 240, height: icon ? 132 : 96, borderRadius: 999, background: "#FFFFFF",
                boxShadow: "0 18px 40px rgba(40,52,8,.16), 0 0 0 1px rgba(29,29,31,.06)", display: "flex", alignItems: "center", justifyContent: "center",
            }}>
        <Img src={staticFile(`take/logos/${it.l.f}.svg`)} style={{ width: icon ? 78 : 180, height: icon ? 78 : 52, objectFit: "contain" }}/>
      </div>);
    };
    return (<AbsoluteFill>
      {items.map((it) => drawBubble(it, false))}
      <div style={{
            position: "absolute", left: ORBIT_C.x, top: ORBIT_C.y, width: 240, height: 240, borderRadius: 120, background: INK, transform: `translate(-50%, -50%) scale(${core})`,
            display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 14px rgba(205,245,70,.25), 0 40px 90px rgba(18,18,17,.35)",
        }}><Eyes size={160} color={LIME}/></div>
      {items.map((it) => drawBubble(it, true))}
      <div style={{ position: "absolute", left: 1240, top: 360, fontFamily: DISPLAY, fontWeight: 800, fontSize: 160, lineHeight: 1, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", opacity: lineP, transform: `translateY(${(1 - lineP) * 30}px)` }}>{ORBIT_LINE}</div>
      <div style={{
            position: "absolute", left: 1240, top: 560, width: 560, height: 124, borderRadius: 62, background: "#FFFFFF", padding: "0 18px 0 44px", boxSizing: "border-box",
            display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 30px 70px rgba(40,52,8,.18), 0 0 0 1px rgba(29,29,31,.08)",
            fontFamily: UI, fontSize: 60, fontWeight: 700, color: INK, opacity: Math.min(1, pillP), transform: `scale(${0.8 + 0.2 * pillP})`, transformOrigin: "left center",
        }}>
        <span>{pillTyped}{f < BEAT.orbit.pill + 30 && <Cursor f={f} h={56}/>}</span>
        <span style={{ width: 88, height: 88, borderRadius: 44, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, fontWeight: 900 }}>↑</span>
      </div>
    </AbsoluteFill>);
};
const Sleep: React.FC = () => {
    const f = useCurrentFrame();
    const dark = ease(f, 0, 14);
    const l1 = ease(f, 8, 18);
    const l2 = ease(f, BEAT.sleep.line2 + 4, BEAT.sleep.line2 + 16);
    return (<AbsoluteFill style={{ background: `rgba(14,16,10,${0.94 * dark})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1.02 }}>
        <div style={{ fontSize: 170, color: "#F4F4F2", opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>{SLEEP[0]}</div>
        <div style={{ fontSize: 170, color: LIME, opacity: l2, transform: `translateY(${(1 - l2) * 30}px)` }}>{SLEEP[1]}</div>
      </div>
      <div style={{ position: "absolute", bottom: 90, opacity: l2 * 0.95 }}>
        <LogoMark draw={1} solid color="#F4F4F2" guideColor="#F4F4F2" guides={0} width={170}/>
      </div>
    </AbsoluteFill>);
};
const Field: React.FC = () => <TakeField f={useCurrentFrame()}/>;
export const TakeFilm: React.FC = () => (<AbsoluteFill style={{ background: "#f6f7f2" }}>
    <Sequence durationInFrames={SEG.outro.from}><Backdrop /></Sequence>
    <Sequence durationInFrames={SEG.everyone.from + SEG.everyone.dur}><Field /></Sequence>
    <Sequence from={SEG.everyone.from} durationInFrames={SEG.everyone.dur}>
      <BigLine text={EVERYONE}/>
    </Sequence>
    <Sequence from={SEG.reply.from} durationInFrames={SEG.reply.dur}><Reply /></Sequence>
    <Sequence from={SEG.ask.from} durationInFrames={SEG.callback.from - SEG.ask.from + 10}><MojoWindow /></Sequence>
    <Sequence from={SEG.card.from} durationInFrames={SEG.card.dur + 14}><Rules /></Sequence>
    <Sequence from={SEG.ask.from} durationInFrames={SEG.callback.from - SEG.ask.from}>
      <TapGlowAt />
    </Sequence>
    <Sequence from={SEG.callback.from} durationInFrames={SEG.callback.dur}><Callback /></Sequence>
    <Sequence from={SEG.orbit.from} durationInFrames={SEG.orbit.dur + 14}><Orbit /></Sequence>
    <Sequence from={SEG.sleep.from} durationInFrames={SEG.sleep.dur}><Sleep /></Sequence>
    <Sequence from={SEG.outro.from} durationInFrames={SEG.outro.dur}>
      <OffthreadVideo src={staticFile("endings/mojo-light-ending-silent.mp4")} muted/>
    </Sequence>
  </AbsoluteFill>);
const TapGlowAt: React.FC = () => {
    const f = useCurrentFrame() + SEG.ask.from;
    return (<AbsoluteFill>
      <TapGlowAbs f={f} at={SEG.ask.from + BEAT.ask.send} px={130 + 1240 - 34 - 38} py={250 + 96 + 46 + 120 + 70}/>
      <TapGlowAbs f={f} at={SEG.launch.from + BEAT.launch.tap} px={LAUNCH_AT.x} py={LAUNCH_AT.y}/>
    </AbsoluteFill>);
};
const TapGlowAbs: React.FC<{
    f: number;
    at: number;
    px: number;
    py: number;
}> = ({ f, at, px, py }) => {
    const g = f - at;
    if (g < -8 || g > 16)
        return null;
    const { x, y } = winToScreen(f, px, py);
    const pre = ease(g, -8, 0);
    const r = g < 0 ? 0 : g / 16;
    const fade = 1 - ease(g, 6, 16);
    return (<>
      <div style={{ position: "absolute", left: x, top: y, width: 170, height: 170, borderRadius: 999, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`, background: "radial-gradient(circle, rgba(205,245,70,.9) 0%, rgba(205,245,70,.35) 35%, rgba(205,245,70,0) 70%)", opacity: pre * fade, mixBlendMode: "screen" }}/>
      {r > 0 && <div style={{ position: "absolute", left: x, top: y, width: 60 + 220 * r, height: 60 + 220 * r, borderRadius: 999, border: `5px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)" }}/>}
    </>);
};
