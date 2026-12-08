import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Ground, LIME, WHITE, DISPLAY, MONO } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { EASE, tw, mixColor, clamp01, lerp, qbez, camMove } from "../../motion/smooth";
import { MOVE, SC, BEAT } from "./timing";
import { CODE, LINK, TICKERS, OPEN, LOOP, PATHS, PERPS, PROMPT, VENUES, ONE, SHARE, POST, MONTH, PAY, CTA, type Ticker } from "./copy";
const W = 1920;
const H = 1080;
const UI = '"SF Pro Text", -apple-system, "Helvetica Neue", Arial, sans-serif';
const INK = "#111111";
const PANEL = "#1A1A19";
const EDGE = "#30302D";
const SUB = "#8C8C87";
const DONE_BG = "#2E3A12";
const logo = (f: string) => staticFile(`affiliate/logos/${f}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const isTile = (f: string) => f.endsWith(".png");
const rise = (f: number, at: number, dur = 18) => tw(f, at, at + dur, EASE.outExpo);
const bumpOf = (f: number, at: number) => Math.min(tw(f, at - 1, at + 2, EASE.outCubic), 1 - tw(f, at + 2, at + 16, EASE.outCubic));
const pressAt = (f: number, at: number) => 0.05 * Math.sin(Math.PI * clamp01((f - at + 2) / 8));
const btnStyle = (f: number, at: number): React.CSSProperties => {
    const p = tw(f, at, at + 6, EASE.inOutCubic);
    return { background: mixColor(p, LIME, DONE_BG), color: mixColor(p, INK, LIME), border: `3px solid ${LIME}`, transform: `scale(${1 - pressAt(f, at)})` };
};
const Swap: React.FC<{
    f: number;
    at: number;
    a: string;
    b: string;
}> = ({ f, at, a, b }) => {
    const p = tw(f, at, at + 7, EASE.inOutCubic);
    const cell: React.CSSProperties = { gridArea: "1 / 1", textAlign: "center", whiteSpace: "nowrap" };
    return (<span style={{ display: "inline-grid", overflow: "hidden", lineHeight: 1.3, justifyItems: "center" }}>
      <span style={{ ...cell, transform: `translateY(${-p * 110}%)`, opacity: 1 - p }}>{a}</span>
      <span style={{ ...cell, transform: `translateY(${(1 - p) * 110}%)`, opacity: p }}>{b}</span>
    </span>);
};
const RollLabel: React.FC<{
    pos: number;
    items: string[];
}> = ({ pos, items }) => (<span style={{ display: "block", height: "1.3em", overflow: "hidden", lineHeight: "1.3em" }}>
    <span style={{ display: "block", transform: `translateY(${-pos * 1.3}em)` }}>
      {items.map((t) => <span key={t} style={{ display: "block", textAlign: "center", whiteSpace: "nowrap" }}>{t}</span>)}
    </span>
  </span>);
const Mask: React.FC<{
    p: number;
    q?: number;
    children: React.ReactNode;
    style?: React.CSSProperties;
}> = ({ p, q = 0, children, style }) => (<div style={{ overflow: "hidden", paddingBottom: "0.06em", ...style }}>
    <div style={{ transform: `translateY(${(1 - p) * 110 - q * 150}%)` }}>{children}</div>
  </div>);
const Eyes: React.FC<{
    size: number;
    color: string;
}> = ({ size, color }) => (<svg width={size} height={size * 0.5} viewBox="0 0 40 20" aria-hidden>
    <circle cx="10" cy="10" r="8.2" fill="none" stroke={color} strokeWidth="2.2"/>
    <circle cx="30" cy="10" r="8.2" fill="none" stroke={color} strokeWidth="2.2"/>
    <circle cx="13" cy="7.5" r="2.6" fill={color}/>
    <circle cx="33" cy="7.5" r="2.6" fill={color}/>
  </svg>);
const Tap: React.FC<{
    f: number;
    at: number;
    x: number;
    y: number;
}> = ({ f, at, x, y }) => {
    const g = f - at;
    if (g < -8 || g > 16)
        return null;
    const pre = ease(g, -8, 0);
    const r = g < 0 ? 0 : g / 16;
    const fade = 1 - ease(g, 6, 16);
    return (<>
      <div style={{ position: "absolute", left: x, top: y, width: 180, height: 180, borderRadius: 999, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`, background: "radial-gradient(circle, rgba(205,245,70,.9) 0%, rgba(205,245,70,.3) 35%, rgba(205,245,70,0) 70%)", opacity: pre * fade, mixBlendMode: "screen" }}/>
      {r > 0 && <div style={{ position: "absolute", left: x, top: y, width: 60 + 240 * r, height: 60 + 240 * r, borderRadius: 999, border: `5px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)" }}/>}
    </>);
};
const Shock: React.FC<{
    f: number;
    at: number;
    x: number;
    y: number;
    size?: number;
}> = ({ f, at, x, y, size = 600 }) => {
    const g = f - at;
    if (g < 0 || g > 20)
        return null;
    const p = ease(g, 0, 20);
    const up = tw(g, 0, 6, EASE.inOutCubic);
    return (<>
      <div style={{ position: "absolute", left: x, top: y, width: size * p, height: size * p, borderRadius: 999, border: `${8 * (1 - p)}px solid ${LIME}`, opacity: (1 - p) * up, transform: "translate(-50%, -50%)" }}/>
      <div style={{ position: "absolute", left: x, top: y, width: size * 0.9, height: size * 0.9, borderRadius: 999, transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(205,245,70,.16) 0%, rgba(205,245,70,0) 60%)", opacity: (1 - ease(g, 6, 20)) * up, mixBlendMode: "screen" }}/>
    </>);
};
const LogoDot: React.FC<{
    file: string;
    bg?: string;
    size: number;
    ring?: string;
}> = ({ file, bg = "#1F1F1E", size, ring = "#121211" }) => (<div style={{ width: size, height: size, borderRadius: size, background: isTile(file) ? "#000" : bg, border: `${Math.max(3, size * 0.05)}px solid ${ring}`, boxSizing: "border-box", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
    <Img src={logo(file)} style={isTile(file) ? { width: "100%", height: "100%", objectFit: "cover" } : { width: size * 0.54, height: size * 0.54, objectFit: "contain" }}/>
  </div>);
const PILL_W = 410;
const PILL_H = 108;
const Pill: React.FC<{
    t: Ticker;
    hot?: number;
}> = ({ t, hot = 0 }) => (<div style={{
        width: PILL_W, height: PILL_H, borderRadius: PILL_H, background: PANEL, border: `3px solid ${mixColor(hot * 1.5, EDGE, LIME)}`, boxSizing: "border-box",
        display: "flex", alignItems: "center", gap: 20, padding: "0 30px 0 14px", flex: "none",
        boxShadow: hot > 0.02 ? `0 0 ${60 * hot}px rgba(205,245,70,${0.45 * hot})` : "0 20px 50px rgba(0,0,0,.45)",
    }}>
    <LogoDot file={t.logo} bg={t.bg} size={80} ring={PANEL}/>
    <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 60, color: WHITE, letterSpacing: 1, lineHeight: 1 }}>{t.t}</span>
    <span style={{ fontFamily: UI, fontSize: 38, color: SUB, whiteSpace: "nowrap" }}>{t.n}</span>
  </div>);
const Title: React.FC<{
    f: number;
    l1: string;
    l2?: string;
    at1?: number;
    at2?: number;
    out?: number;
    size1?: number;
    size2?: number;
    top?: number;
}> = ({ f, l1, l2, at1 = 2, at2 = 12, out, size1 = 120, size2 = 62, top = 64, }) => {
    if (out !== undefined && f > out + 32)
        return null;
    const words = (s: string, at: number, gap: number, row: number) => s.split(" ").map((w, i) => {
        const p = tw(f, at + i * gap, at + i * gap + 20, EASE.outExpo);
        const q = out === undefined ? 0 : tw(f, out + row * 2 + i, out + row * 2 + i + 10, EASE.inCubic);
        return (<span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", padding: "0 0.12em 0.06em" }}>
        <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110 - q * 150}%)` }}>{w}</span>
      </span>);
    });
    return (<div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1 }}>
      {l1 && <div style={{ fontSize: size1, color: LIME, whiteSpace: "nowrap" }}>{words(l1, at1, 3, 0)}</div>}
      {l2 && <div style={{ fontSize: size2, color: WHITE, whiteSpace: "nowrap", marginTop: 4 }}>{words(l2, at2, 2, 1)}</div>}
    </div>);
};
const REEL = "QXZ7K2MBWR5TNP";
const Reel: React.FC<{
    f: number;
    at: number;
    text: string;
    style: React.CSSProperties;
    flash?: boolean;
}> = ({ f, at, text, style, flash = true }) => (<span style={{ ...style, display: "inline-flex", verticalAlign: "top" }}>
    {text.split("").map((ch, i) => {
        const s = at + i * 4, e = s + 12 + i * 2;
        const p = tw(f, s, e, EASE.outQuint);
        const strip = [ch, ...Array.from({ length: 6 }, (_, k) => REEL[(i * 5 + k * 3) % REEL.length])];
        const hot = flash ? Math.min(tw(f, e - 1, e + 1, EASE.outCubic), 1 - tw(f, e + 1, e + 12, EASE.outCubic)) : 0;
        return (<span key={i} style={{ display: "inline-block", width: "0.66em", height: "1.1em", overflow: "hidden", position: "relative", opacity: tw(f, s - 3, s + 2, EASE.outCubic) }}>
          <span style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-(1 - p) * (strip.length - 1) * 1.1}em)`, color: hot > 0.01 ? mixColor(hot, WHITE, LIME) : undefined }}>
            {strip.map((c, k) => <span key={k} style={{ display: "block", height: "1.1em", lineHeight: "1.1em", textAlign: "center" }}>{c}</span>)}
          </span>
        </span>);
    })}
  </span>);
type Mv = {
    x: number;
    y: number;
    rx: number;
    ry: number;
    s: number;
    o: number;
    ox: number;
    oy: number;
};
const STILL: Mv = { x: 0, y: 0, rx: 0, ry: 0, s: 1, o: 1, ox: W / 2, oy: H / 2 };
const SWING = 4;
const GAP = 140;
const DOWN = [0, 1] as const;
const UP = [0, -1] as const;
const RIGHT = [1, 0] as const;
const swing = (f: number, start: number, dir: readonly [
    number,
    number
], incoming: boolean): Mv => {
    const o = camMove(f, start, MOVE, dir, [W + GAP, H + GAP], incoming);
    const sw = Math.sin(Math.PI * tw(f, start, start + MOVE, EASE.inOutQuart));
    return { ...STILL, x: o.x, y: o.y, rx: dir[1] * SWING * sw, ry: -dir[0] * SWING * sw };
};
const Rig: React.FC<{
    mv: Mv;
    children: React.ReactNode;
}> = ({ mv, children }) => (<AbsoluteFill style={{
        transform: `perspective(2600px) rotateX(${mv.rx}deg) rotateY(${mv.ry}deg) translate(${mv.x}px, ${mv.y}px) scale(${mv.s})`,
        transformOrigin: `${mv.ox}px ${mv.oy}px`, opacity: mv.o,
    }}>{children}</AbsoluteFill>);
type Cam = {
    x?: number;
    y?: number;
    s?: number;
    ox?: number;
    oy?: number;
};
const World: React.FC<{
    cam: Cam;
    children: React.ReactNode;
}> = ({ cam, children }) => (<AbsoluteFill style={{ transform: `translate(${cam.x ?? 0}px, ${cam.y ?? 0}px) scale(${cam.s ?? 1})`, transformOrigin: `${cam.ox ?? W / 2}px ${cam.oy ?? H / 2}px` }}>{children}</AbsoluteFill>);
const camPoint = (c: Cam, p: {
    x: number;
    y: number;
}) => {
    const s = c.s ?? 1, ox = c.ox ?? W / 2, oy = c.oy ?? H / 2;
    return { x: ox + s * (p.x - ox) + (c.x ?? 0), y: oy + s * (p.y - oy) + (c.y ?? 0) };
};
const INTRO = "Introducing";
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz0123456789&%#";
const TypeIn: React.FC<{
    f: number;
    end: number;
    fade: number;
    style: React.CSSProperties;
}> = ({ f, end, fade, style }) => {
    const n = Math.min(INTRO.length, Math.floor(interpolate(f, [0, end], [1, INTRO.length + 0.999], clamp)));
    const typing = n < INTRO.length;
    const ghost = typing ? GLYPHS[Math.floor(random(`g${Math.floor(f)}`) * GLYPHS.length)] : "";
    const on = typing || Math.floor((f - end) / 8) % 2 === 0;
    return (<span style={{ ...style, display: "inline-flex", alignItems: "center", whiteSpace: "pre" }}>
      {INTRO.slice(0, n)}
      {ghost && <span style={{ opacity: 0.5 }}>{ghost}</span>}
      <span style={{ display: "inline-block", width: "0.07em", height: "1.02em", marginLeft: "0.08em", background: LIME, opacity: (on ? 1 : 0) * (1 - fade) }}/>
    </span>);
};
const Shine: React.FC<{
    p: number;
    base: string;
    children: React.ReactNode;
}> = ({ p, base, children }) => {
    const x = lerp(-30, 130, clamp01(p));
    return (<span style={{
            display: "inline-block", padding: "0 0.04em", color: "transparent", WebkitTextFillColor: "transparent",
            backgroundImage: `linear-gradient(100deg, ${base} ${x - 16}%, #FBFFE8 ${x}%, ${base} ${x + 16}%)`, WebkitBackgroundClip: "text", backgroundClip: "text",
        }}>{children}</span>);
};
const FLYERS = 40;
const Flyer: React.FC<{
    f: number;
    i: number;
    front: boolean;
}> = ({ f, i, front }) => {
    const s = i * 1.25 + 20;
    const dur = 32;
    const p = interpolate(f, [s, s + dur], [0, 1], clamp);
    if (f < s || p >= 1)
        return null;
    const z = lerp(-2200, 900, Easing.in(Easing.quad)(p));
    if (front !== z > 0)
        return null;
    if (front && i > 4)
        return null;
    const ang = random(`a${i}`) * Math.PI * 2;
    const rad = i <= 4 ? 660 + random(`r${i}`) * 240 : 260 + random(`r${i}`) * 520;
    const x = Math.cos(ang) * rad * 1.25, y = Math.sin(ang) * rad * 0.7;
    const zPrev = lerp(-2200, 900, Easing.in(Easing.quad)(Math.max(0, p - 1 / dur)));
    const v = z - zPrev;
    const coin = i % 3 === 0;
    return (<div style={{
            position: "absolute", left: W / 2 - (coin ? 75 : PILL_W / 2), top: H / 2 - (coin ? 75 : PILL_H / 2),
            transform: `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${(random(`z${i}`) - 0.5) * 24}deg) scale(1.7)`,
            opacity: ease(p, 0, 0.12) * (1 - ease(z, 500, 900)) * (i > 4 ? 1 - ease(z, -650, -40) : 1), filter: v > 60 ? `blur(${Math.min(14, (v - 60) * 0.05)}px)` : undefined,
        }}>
      {coin
            ? <div style={{ width: 150, height: 150, borderRadius: 150, background: LIME, border: "8px solid #E6FF8A", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, color: INK, boxShadow: "0 0 50px rgba(205,245,70,.5)" }}>$</div>
            : <Pill t={TICKERS[i % TICKERS.length]}/>}
    </div>);
};
const ZERO = { x: 913, y: 543 };
const Open: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.open;
    const L = SC.open.dur;
    const gone = tw(f, B.out, B.out + 9, EASE.inCubic);
    const n1 = rise(f, B.name1, 22), n2 = rise(f, B.name2, 22);
    const shine = interpolate(f, [B.name1 + 6, B.name1 + 28], [0, 1], clamp);
    const through = tw(f, B.through, B.through + 10, EASE.inCubic);
    const thruS = 1 + 5 * through * through;
    const big = rise(f, B.big - 4, 22);
    const pre = rise(f, B.pre, 18), post = rise(f, B.post, 18);
    const lineFade = 1 - interpolate(f, [B.push - 2, B.push + 8], [0, 1], clamp);
    const drift = 1 + 0.025 * tw(f, B.drift, B.push, EASE.inOutCubic);
    const t = clamp01((f - B.push) / (L - B.push));
    const push = Math.exp(Math.log(46) * Math.pow(t, 1.35));
    const k = drift * push;
    const hollow = interpolate(f, [B.push - 10, B.push + 8], [0, 1], clamp);
    const stroke = (3.2 * tw(f, B.push - 10, B.push - 4, EASE.outCubic)) / k;
    const flyFade = 1 - interpolate(f, [B.push - 8, B.push + 8], [0, 1], clamp);
    const layer = (front: boolean) => (<AbsoluteFill style={{ perspective: 1000, perspectiveOrigin: "50% 50%", opacity: flyFade }}>
      {Array.from({ length: FLYERS }, (_, i) => <Flyer key={i} f={f} i={i} front={front}/>)}
    </AbsoluteFill>);
    const D: React.CSSProperties = { fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap", position: "absolute", left: 0, right: 0, textAlign: "center" };
    return (<AbsoluteFill style={{ opacity: 1 - tw(f, L - 11, L - 2, EASE.inCubic) }}>
      <World cam={{ s: k, ox: ZERO.x, oy: ZERO.y }}>
        {layer(false)}
        {through < 1 && (<AbsoluteFill style={{ transform: `scale(${thruS})`, transformOrigin: "50% 48%", opacity: (1 - through) / (thruS * thruS), filter: through > 0 ? `blur(${(18 * through).toFixed(2)}px)` : undefined }}>
            {gone < 1 && (<div style={{ position: "absolute", left: 0, right: 0, top: 462, textAlign: "center" }}>
                <Mask p={1} q={gone}><TypeIn f={f} end={B.typeEnd} fade={gone} style={{ fontFamily: UI, fontWeight: 500, fontSize: 130, color: WHITE, letterSpacing: -1, lineHeight: 1.2 }}/></Mask>
              </div>)}
            <div style={{ ...D, top: 340, fontSize: 190 }}><Mask p={n1}><Shine p={shine} base={LIME}>Mojo affiliate</Shine></Mask></div>
            <div style={{ ...D, top: 532, fontSize: 190 }}><Mask p={n2}><Shine p={shine - 0.12} base={WHITE}>Program</Shine></Mask></div>
          </AbsoluteFill>)}
        {f >= B.big - 5 && (<>
            <div style={{ ...D, top: 150, fontSize: 120, color: WHITE, transform: `translateY(${(1 - pre) * -60}px)`, opacity: Math.min(1, pre * 1.5) * lineFade }}>{OPEN.pre}</div>
            <div style={{
                ...D, top: 270, fontSize: 500, color: `rgba(205,245,70,${1 - hollow})`, WebkitTextStroke: stroke > 0.001 ? `${stroke.toFixed(3)}px ${LIME}` : undefined,
                textShadow: `0 0 ${100 * (1 - ease(f, B.big, B.big + 24))}px rgba(205,245,70,${0.7 * (1 - hollow)})`,
                transform: `scale(${0.35 + 0.65 * big})`, opacity: tw(f, B.big - 5, B.big - 1, EASE.outCubic),
            }}>{OPEN.big}</div>
            <div style={{ ...D, top: 820, fontSize: 76, color: WHITE, transform: `translateY(${(1 - post) * 60}px)`, opacity: Math.min(1, post * 1.5) * lineFade }}>{OPEN.post}</div>
          </>)}
        {layer(true)}
        <Shock f={f} at={B.big} x={W / 2} y={530} size={1400}/>
      </World>
    </AbsoluteFill>);
};
const CARD = { w: 940, h: 560, y: 650 };
const POSTB = { x: 1300, y: 640, w: 1040 };
const CODE_IN_POST = { x: 1205, y: 692 };
const POST_BTN = { x: 1636, y: 844 };
const shareCam = (f: number): Cam => ({
    x: -90 * tw(f, BEAT.share.lift, BEAT.share.typeTo, EASE.inOutCubic),
    s: 1 + 0.025 * tw(f, BEAT.share.typeFrom, SC.share.dur, EASE.inOutCubic),
    ox: POSTB.x, oy: POSTB.y,
});
const PostText: React.FC<{
    shown: string;
}> = ({ shown }) => {
    const i = POST.indexOf(CODE);
    if (shown.length <= i)
        return <>{shown}</>;
    return <>{shown.slice(0, i)}<span style={{ background: LIME, color: INK, padding: "0 10px", borderRadius: 8 }}>{shown.slice(i)}</span></>;
};
const chipStyle: React.CSSProperties = {
    position: "absolute", padding: "16px 36px", borderRadius: 999, background: LIME, color: INK, fontFamily: MONO, fontWeight: 800, fontSize: 80, letterSpacing: 4,
    boxShadow: "0 30px 80px rgba(205,245,70,.45)", whiteSpace: "nowrap",
};
const Share: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.share;
    const L = SC.share.dur;
    const cardIn = rise(f, 0, 26);
    const away = rise(f, B.lift + 2, 26);
    const postIn = rise(f, B.post, 26);
    const typed = POST.slice(0, Math.round(interpolate(f, [B.typeFrom, B.typeTo], [0, POST.length], clamp)));
    const cardX = lerp(W / 2, 480, away), cardS = lerp(1, 0.72, away);
    const chipT = tw(f, B.lift, B.typeTo - 2, EASE.inOutCubic);
    const chip0 = { x: W / 2 - 120, y: CARD.y - 30 };
    const chipX = lerp(chip0.x, CODE_IN_POST.x, chipT), chipY = lerp(chip0.y, CODE_IN_POST.y, chipT) - 260 * Math.sin(Math.PI * chipT);
    const chipO = Math.min(tw(f, B.lift, B.lift + 4, EASE.outCubic), 1 - tw(f, B.typeTo - 7, B.typeTo - 1, EASE.inCubic));
    const mv = f >= L - MOVE ? swing(f, L - MOVE, DOWN, false) : { ...STILL, s: lerp(0.88, 1, tw(f, 0, 30, EASE.outQuint)) };
    return (<Rig mv={mv}>
      <World cam={shareCam(f)}>
        
        <div style={{
            position: "absolute", left: cardX - CARD.w / 2, top: CARD.y - CARD.h / 2, width: CARD.w, height: CARD.h, borderRadius: 48, background: PANEL,
            border: `3px solid ${EDGE}`, boxSizing: "border-box", padding: "44px 52px", fontFamily: UI, color: WHITE,
            transform: `translateY(${(1 - cardIn) * 70}px) scale(${cardS})`, opacity: Math.min(1, cardIn * 1.5) * (1 - 0.55 * away),
            boxShadow: "0 60px 140px rgba(0,0,0,.6)", filter: away > 0.01 ? `blur(${(4 * away).toFixed(2)}px)` : undefined,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Eyes size={76} color={LIME}/>
            <div style={{ fontSize: 46, fontWeight: 700 }}>Invite friends</div>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 210, fontWeight: 800, lineHeight: 1.1, margin: "20px 0 4px", letterSpacing: 4 }}>
            <Reel f={f} at={B.roll} text={CODE} style={{}}/>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 36, color: SUB, whiteSpace: "nowrap" }}>{LINK}</div>
          <div style={{
            position: "absolute", left: 52, right: 52, bottom: 44, height: 104, borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 700,
            ...btnStyle(f, B.copy),
        }}><Swap f={f} at={B.copy} a="Copy invitation" b="✓ Copied"/></div>
        </div>
        <Tap f={f} at={B.copy} x={W / 2} y={CARD.y + CARD.h / 2 - 44 - 52}/>
        
        {postIn > 0 && (<div style={{
                position: "absolute", left: POSTB.x - POSTB.w / 2, top: POSTB.y - 250, width: POSTB.w, padding: "40px 48px", borderRadius: 44, background: PANEL,
                border: `3px solid ${mixColor(tw(f, B.tapPost, B.tapPost + 6, EASE.inOutCubic), EDGE, LIME)}`, boxSizing: "border-box", fontFamily: UI, color: WHITE,
                transform: `translateX(${(1 - postIn) * 700}px) rotate(${(1 - postIn) * 4}deg)`, opacity: Math.min(1, postIn * 2), boxShadow: "0 60px 140px rgba(0,0,0,.6)",
            }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 24 }}>
              <div style={{ width: 84, height: 84, borderRadius: 42, background: LIME, display: "flex", alignItems: "center", justifyContent: "center" }}><Eyes size={56} color={INK}/></div>
              <div style={{ lineHeight: 1.15 }}>
                <div style={{ fontSize: 40, fontWeight: 700 }}>You</div>
                <div style={{ fontSize: 36, color: SUB }}>@you</div>
              </div>
              <Img src={logo("x.svg")} style={{ marginLeft: "auto", height: 50 }}/>
            </div>
            <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, minHeight: 240 }}><PostText shown={typed}/></div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <div style={{
                height: 92, padding: "0 50px", borderRadius: 46, display: "flex", alignItems: "center", fontSize: 42, fontWeight: 700, whiteSpace: "nowrap",
                ...btnStyle(f, B.tapPost),
            }}><Swap f={f} at={B.tapPost} a="Post" b="✓ Posted"/></div>
            </div>
          </div>)}
        <Tap f={f} at={B.tapPost} x={POST_BTN.x} y={POST_BTN.y}/>
        <Shock f={f} at={B.tapPost + 2} x={POSTB.x} y={POSTB.y} size={1500}/>
        {chipO > 0 && (<div style={{ ...chipStyle, left: chipX, top: chipY, transform: `translate(-50%, -50%) scale(${lerp(1.2, 0.7, chipT)}) rotate(${-10 * Math.sin(Math.PI * chipT)}deg)`, opacity: chipO }}>{CODE}</div>)}
      </World>
      <Title f={f} l1={SHARE.line1} l2={SHARE.line2} at1={6} at2={B.line2} size1={120} size2={64} top={48}/>
    </Rig>);
};
const JAR = { x: 1480, y: 640, w: 520, h: 600 };
const FRIEND = { x: 540, y: 650, w: 720, h: 470 };
const JAR_IN = { x: JAR.x, y: JAR.y + 60 };
const FIELD = { x: 381, y: 682 };
const loopCam = (f: number): Cam => {
    const B = BEAT.loop;
    const out = tw(f, B.many - 6, B.many + 30, EASE.inOutCubic);
    return {
        x: lerp(60, -50, tw(f, B.fee - 4, B.jar + 4, EASE.inOutCubic)) * (1 - out),
        s: 1 - 0.06 * out - 0.008 * tw(f, B.many + 30, SC.loop.dur, EASE.inOutCubic),
        ox: 1010, oy: 640,
    };
};
const Jar: React.FC<{
    f: number;
    fill: number;
    bump: number;
}> = ({ f, fill, bump }) => {
    const innerH = 380;
    const lvl = innerH * Math.min(1, fill);
    const wave = (k: number) => 10 * Math.sin(f * 0.18 + k);
    return (<div style={{
            position: "absolute", left: JAR.x - JAR.w / 2, top: JAR.y - JAR.h / 2, width: JAR.w, height: JAR.h, borderRadius: 52, background: PANEL,
            border: `4px solid ${mixColor(bump * 1.6, EDGE, LIME)}`, boxSizing: "border-box", padding: "40px 44px", fontFamily: UI, color: WHITE,
            transform: `scale(${1 + 0.05 * bump})`, boxShadow: `0 60px 140px rgba(0,0,0,.6), 0 0 ${110 * bump}px rgba(205,245,70,${0.45 * bump})`,
        }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 88, height: 88, borderRadius: 44, background: LIME, display: "flex", alignItems: "center", justifyContent: "center" }}><Eyes size={58} color={INK}/></div>
        <div style={{ fontSize: 48, fontWeight: 700 }}>You</div>
      </div>
      <div style={{ position: "absolute", left: 44, right: 44, bottom: 44, height: innerH, borderRadius: 34, background: "#121211", border: `3px solid ${EDGE}`, overflow: "hidden" }}>
        <svg width="100%" height={innerH} viewBox={`0 0 400 ${innerH}`} preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: 0 }}>
          <defs><linearGradient id="jarFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8FF5A"/><stop offset="1" stopColor="#7FA51F"/></linearGradient></defs>
          <path d={`M0 ${innerH - lvl + wave(0)} C 120 ${innerH - lvl + wave(1.5)}, 280 ${innerH - lvl + wave(3)}, 400 ${innerH - lvl + wave(4.5)} L400 ${innerH} L0 ${innerH} Z`} fill="url(#jarFill)"/>
        </svg>
      </div>
    </div>);
};
const FRIENDS = 9;
const FRIEND_AT = [[330, 430], [580, 380], [820, 470], [250, 650], [500, 620], [760, 700], [360, 870], [620, 850], [860, 920]] as const;
const friendPos = (i: number) => ({ x: FRIEND_AT[i][0], y: FRIEND_AT[i][1] });
const Loop: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.loop;
    const L = SC.loop.dur;
    const morph = tw(f, B.morph, B.morph + 10, EASE.inOutCubic);
    const leave = tw(f, B.many - 8, B.many + 8, EASE.inOutCubic);
    const shown = tw(f, B.land + 1, B.land + 5, EASE.outCubic);
    const done = lerp(tw(f, B.signup, B.signup + 6, EASE.inOutCubic), tw(f, B.confirm, B.confirm + 6, EASE.inOutCubic), morph);
    const press = Math.max(pressAt(f, B.signup), pressAt(f, B.confirm));
    const labelPos = tw(f, B.signup, B.signup + 7, EASE.inOutCubic) + tw(f, B.morph, B.morph + 8, EASE.inOutCubic) + tw(f, B.confirm, B.confirm + 7, EASE.inOutCubic);
    const btn = { x: FRIEND.x, y: FRIEND.y + FRIEND.h / 2 - 44 - 50 };
    const mid = { x: 1010, y: 560 };
    const feeP = tw(f, B.fee, B.split, EASE.outCubic);
    const feeX = lerp(btn.x, mid.x, feeP), feeY = lerp(btn.y, mid.y, feeP) - 140 * Math.sin(Math.PI * feeP);
    const cut = tw(f, B.split, B.jar, EASE.inOutCubic);
    const EMIT = Array.from({ length: 12 }, (_, k) => ({ at: B.emit + k * 4, from: k % FRIENDS }));
    const fill = 0.06 + 0.16 * tw(f, B.jar - 2, B.jar + 10, EASE.outCubic) + EMIT.reduce((s, e) => s + 0.06 * tw(f, e.at + 12, e.at + 22, EASE.outCubic), 0);
    const bump = Math.max(bumpOf(f, B.jar), ...EMIT.map((e) => bumpOf(f, e.at + 14)));
    const mv = f < MOVE ? swing(f, 0, DOWN, true) : f >= L - MOVE ? swing(f, L - MOVE, DOWN, false) : STILL;
    return (<Rig mv={mv}>
      <World cam={loopCam(f)}>
        <Jar f={f} fill={fill} bump={bump}/>
        
        {leave < 1 && (<div style={{
                position: "absolute", left: FRIEND.x - FRIEND.w / 2, top: FRIEND.y - FRIEND.h / 2, width: FRIEND.w, height: FRIEND.h, background: PANEL,
                border: `3px solid ${EDGE}`, boxSizing: "border-box", padding: "40px 48px", fontFamily: UI, color: WHITE,
                transform: `translate(${(FRIEND_AT[4][0] - FRIEND.x) * leave}px, ${(FRIEND_AT[4][1] - FRIEND.y) * leave}px) scale(${1 - 0.85 * leave})`,
                opacity: 1 - ease(leave, 0.55, 1), boxShadow: "0 60px 140px rgba(0,0,0,.6)", borderRadius: 48 + 160 * leave,
            }}>
            <div style={{ position: "absolute", inset: "40px 48px", opacity: 1 - morph }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 84, height: 84, borderRadius: 42, background: "#2A2A2C", border: "3px solid #45453F", display: "flex", alignItems: "center", justifyContent: "center" }}><Eyes size={54} color="#B4B4AC"/></div>
                <div style={{ fontSize: 46, fontWeight: 700 }}>{LOOP.friend}</div>
              </div>
              <div style={{ fontSize: 38, color: SUB, marginTop: 26 }}>Invite code</div>
              <div style={{ marginTop: 10, height: 120, borderRadius: 28, border: `3px solid ${mixColor(tw(f, B.signup, B.signup + 6, EASE.inOutCubic), "#4A4A46", LIME)}`, display: "flex", alignItems: "center", padding: "0 30px", fontFamily: MONO, fontWeight: 800, fontSize: 92, letterSpacing: 6 }}>
                <span style={{ opacity: shown }}>{CODE}</span>
              </div>
            </div>
            <div style={{ position: "absolute", inset: "40px 48px", opacity: morph }}>
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <LogoDot file="tesla.svg" bg="#E31937" size={110} ring={PANEL}/>
                <div>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, lineHeight: 1, textTransform: "uppercase" }}>{LOOP.trade}</div>
                  <div style={{ fontSize: 40, color: SUB, marginTop: 6 }}>Your friend · Long</div>
                </div>
              </div>
              <svg width={624} height={130} viewBox="0 0 624 130" style={{ position: "absolute", left: 0, top: 150 }}>
                <path d="M0 110 L60 96 L110 102 L170 78 L230 84 L290 60 L350 66 L410 40 L470 48 L530 22 L624 12" fill="none" stroke={LIME} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="900" strokeDashoffset={900 * (1 - tw(f, B.morph + 4, B.confirm + 4, EASE.inOutCubic))}/>
              </svg>
            </div>
            <div style={{
                position: "absolute", left: 48, right: 48, bottom: 44, height: 100, borderRadius: 50, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 700,
                background: mixColor(done, LIME, DONE_BG), color: mixColor(done, INK, LIME), border: `3px solid ${LIME}`, transform: `scale(${1 - press})`,
            }}><div style={{ width: "100%" }}><RollLabel pos={labelPos} items={["Sign up", "✓ Joined", "Confirm", "✓ Filled"]}/></div></div>
          </div>)}
        <Tap f={f} at={B.signup} x={btn.x} y={btn.y}/>
        <Tap f={f} at={B.confirm} x={btn.x} y={btn.y}/>
        
        {f >= B.fee - 2 && f < B.split + 7 && (<div style={{
                position: "absolute", left: feeX, top: feeY, opacity: Math.min(tw(f, B.fee - 2, B.fee + 2, EASE.outCubic), 1 - ease(f, B.split, B.split + 7)),
                transform: `translate(-50%, -50%) scale(${(0.4 + 0.6 * rise(f, B.fee, 16)) * (1 + 0.6 * ease(f, B.split, B.split + 7))})`,
                width: 200, height: 200, borderRadius: 200, background: "#151514", border: `8px solid ${LIME}`, boxSizing: "border-box",
                display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 72, color: WHITE, boxShadow: "0 0 60px rgba(205,245,70,.4)",
            }}>FEE</div>)}
        
        {f >= B.split - 1 && cut < 1 && (<>
            <div style={{
                position: "absolute", left: lerp(mid.x, JAR_IN.x, cut), top: lerp(mid.y, JAR_IN.y, cut) - 160 * Math.sin(Math.PI * cut), opacity: Math.min(tw(f, B.split - 1, B.split + 3, EASE.outCubic), 1 - ease(cut, 0.7, 1)),
                transform: `translate(-50%, -50%) scale(${(1.15 - 0.6 * ease(cut, 0.5, 1)) * (0.3 + 0.7 * rise(f, B.split, 14))}) rotate(${-8 * Math.sin(Math.PI * cut)}deg)`,
                padding: "18px 40px", borderRadius: 999, background: LIME, color: INK, fontFamily: DISPLAY, fontWeight: 800, fontSize: 80, lineHeight: 1, whiteSpace: "nowrap", boxShadow: "0 24px 70px rgba(205,245,70,.5)",
            }}>Up to 70%</div>
            <div style={{
                position: "absolute", left: mid.x - 120 * cut, top: mid.y + 260 * cut, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * rise(f, B.split, 14)})`, opacity: Math.min(1 - cut, ease(f, B.split, B.split + 3)),
                padding: "14px 32px", borderRadius: 999, background: "#2A2A2C", color: SUB, fontFamily: DISPLAY, fontWeight: 800, fontSize: 56, lineHeight: 1,
            }}>MOJO</div>
          </>)}
        <Shock f={f} at={B.split} x={mid.x} y={mid.y} size={700}/>
        
        {Array.from({ length: FRIENDS }, (_, i) => {
            const p = i === 4 ? ease(f, B.many + 2, B.many + 8) : rise(f, B.many - 2 + Math.abs(i - 4) * 1.8, 18);
            if (p <= 0)
                return null;
            const q = friendPos(i);
            const size = 104;
            return (<div key={i} style={{
                    position: "absolute", left: q.x - size / 2, top: q.y - size / 2, width: size, height: size, borderRadius: size,
                    background: ["#2A2A2C", "#26301A", "#1F2A3A", "#3A2626"][i % 4], border: `3px solid ${i % 3 === 0 ? LIME : "#45453F"}`, boxSizing: "border-box",
                    display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, opacity: Math.min(1, p * 2),
                }}><Eyes size={64} color={i % 3 === 0 ? LIME : "#B4B4AC"}/></div>);
        })}
        {EMIT.map((e, k) => {
            const t = (f - e.at) / 14;
            if (t < 0 || t > 1)
                return null;
            const q = friendPos(e.from);
            const p = Easing.inOut(Easing.cubic)(t);
            const tk = TICKERS[(k * 5) % TICKERS.length];
            return (<div key={k} style={{
                    position: "absolute", left: lerp(q.x + 60, JAR_IN.x, p), top: lerp(q.y, JAR_IN.y, p) - 120 * Math.sin(Math.PI * t), transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * ease(t, 0, 0.25)})`,
                    display: "flex", alignItems: "center", gap: 10, padding: "8px 22px 8px 8px", borderRadius: 999, background: LIME, opacity: Math.min(ease(t, 0, 0.15), 1 - ease(t, 0.85, 1)),
                    boxShadow: "0 16px 50px rgba(205,245,70,.45)",
                }}>
              <LogoDot file={tk.logo} bg={tk.bg} size={56} ring={LIME}/>
              <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, color: INK, lineHeight: 1 }}>+FEE</span>
            </div>);
        })}
      </World>
      <Title f={f} l1={`They sign up with ${CODE}`} at1={B.title} out={B.morph - 2} size1={120} top={52}/>
      <Title f={f} l1={LOOP.l1} l2={LOOP.l2} at1={B.morph + 8} at2={B.confirm} out={B.many - 6} size1={120} size2={66} top={52}/>
      <Title f={f} l1={LOOP.l1b} l2={LOOP.l2b} at1={B.many + 8} at2={B.many + 16} size1={120} size2={66} top={52}/>
    </Rig>);
};
const CHIP_DUR = 44;
const Chip: React.FC = () => {
    const f = useCurrentFrame();
    const a = camPoint(shareCam(BEAT.share.chip), CODE_IN_POST);
    const b = camPoint(loopCam(BEAT.loop.land), FIELD);
    const lift = tw(f, 0, 8, EASE.outCubic);
    const t = tw(f, 6, 34, EASE.inOutCubic);
    const [x, y] = qbez([a.x, a.y], [920, 980], [b.x, b.y], t);
    const land = tw(f, 33, 38, EASE.inOutCubic);
    const o = Math.min(tw(f, 0, 3, EASE.outCubic), 1 - land);
    if (o <= 0)
        return null;
    return (<div style={{ ...chipStyle, left: x, top: y, transform: `translate(-50%, -50%) scale(${lerp(0.7, 1.16, lift) * lerp(1, 0.94, land)}) rotate(${-8 * Math.sin(Math.PI * t)}deg)`, opacity: o }}>{CODE}</div>);
};
const ROWS = 5;
const PlaneRows: React.FC<{
    f: number;
    hotEvery?: number;
}> = ({ f, hotEvery = 0 }) => {
    const period = TICKERS.length * (PILL_W + 30);
    return (<>
      {Array.from({ length: ROWS }, (_, r) => {
            const speed = (r % 2 ? -1 : 1) * (7 + r * 1.3);
            const x = ((((f * speed + r * 517) % period) + period) % period) - period;
            return (<div key={r} style={{ position: "absolute", left: 0, top: r * (PILL_H + 34), display: "flex", gap: 30, transform: `translateX(${x}px)` }}>
            {[0, 1, 2].flatMap((k) => TICKERS.map((t, i) => {
                    const idx = (i + r * 5) % TICKERS.length;
                    let hot = 0;
                    if (hotEvery) {
                        const slot = Math.floor(f / hotEvery);
                        const pick = Math.floor(random(`hot${slot}`) * TICKERS.length);
                        const rowPick = Math.floor(random(`row${slot}`) * ROWS);
                        const g = f - slot * hotEvery;
                        if (pick === idx && rowPick === r && k === 1)
                            hot = Math.min(tw(g, 0, 3, EASE.outCubic), 1 - tw(g, 4, hotEvery, EASE.inOutCubic));
                    }
                    return <Pill key={`${k}-${i}`} t={TICKERS[idx]} hot={hot}/>;
                }))}
          </div>);
        })}
    </>);
};
const Plane: React.FC<{
    f: number;
    pitch: number;
    blur: number;
    dim: number;
}> = ({ f, pitch, blur, dim }) => (<AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 30%", opacity: dim, filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
    <div style={{
        position: "absolute", left: W / 2 - 1900, top: 560, width: 3800, height: ROWS * (PILL_H + 34),
        transform: `rotateX(${pitch}deg) rotateZ(-6deg) scale(1.05)`, transformOrigin: "50% 0%",
        WebkitMaskImage: "linear-gradient(90deg, transparent 12%, #000 30%, #000 70%, transparent 88%)",
    }}>
      <PlaneRows f={f} hotEvery={10}/>
    </div>
  </AbsoluteFill>);
const BAR = { w: 1120, h: 132 };
const TILE = { w: 860, h: 250 };
const DOT = 84, STEP = 50;
const SLOTS = [[500, 618], [1420, 618], [500, 890], [1420, 890]] as const;
const VenueTile: React.FC<{
    v: (typeof VENUES)[number];
    hot: number;
    lit: number;
}> = ({ v, hot, lit }) => (<div style={{
        width: TILE.w, height: TILE.h, borderRadius: 40, background: PANEL, border: `3px solid ${mixColor(Math.max(lit, hot * 1.5), EDGE, LIME)}`, boxSizing: "border-box",
        padding: "0 40px", display: "flex", alignItems: "center", gap: 30, overflow: "hidden",
        boxShadow: `0 40px 100px rgba(0,0,0,.55)${hot > 0.03 ? `, 0 0 ${90 * hot}px rgba(205,245,70,${0.5 * hot})` : ""}`,
    }}>
    <div style={{ display: "flex", flex: "none", width: DOT + (v.logos.length - 1) * STEP }}>
      {v.logos.map((l, i) => (<div key={l} style={{ marginLeft: i ? STEP - DOT : 0, zIndex: 10 - i }}>
          <LogoDot file={l} size={DOT} ring={PANEL} bg={l === "nvidia.svg" ? "#76B900" : l === "tesla.svg" ? "#E31937" : l === "netflix.svg" ? "#E50914" : l === "google.svg" ? "#F4F4F2" : "#2A2A2C"}/>
        </div>))}
    </div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 18 }}>
      <span style={{ fontSize: 124, color: WHITE }}>{v.big}</span>
      <span style={{ fontSize: 66, color: LIME }}>{v.word}</span>
    </div>
  </div>);
const Stocks: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.stocks;
    const L = SC.stocks.dur;
    const pitch = lerp(64, 40, tw(f, 0, MOVE, EASE.inOutQuart));
    const focus = tw(f, B.swap + 4, B.swap + 26, EASE.inOutCubic);
    const n = Math.round(tw(f, B.count, B.count + 24, EASE.outCubic, 0, 100));
    const l1 = tw(f, B.count - 2, B.count + 18, EASE.outExpo), q1 = tw(f, B.swap, B.swap + 10, EASE.inCubic);
    const typed = PROMPT.slice(0, Math.round(interpolate(f, [B.typeFrom, B.typeTo], [0, PROMPT.length], clamp)));
    const sent = tw(f, B.send, B.send + 6, EASE.inOutCubic);
    const barIn = rise(f, B.bar, 22);
    const barRise = tw(f, B.send + 2, B.send + 22, EASE.outQuint);
    const barY = lerp(560, 372, barRise) + (1 - barIn) * 50, barS = lerp(1, 0.86, barRise) * lerp(0.96, 1, barIn);
    const caret = f < B.send + 2 && Math.floor(f / 7) % 2 === 0;
    const press = tw(f, B.send - 1, B.send + 2, EASE.outCubic) * (1 - tw(f, B.send + 3, B.send + 9, EASE.inOutCubic));
    const sendX = W / 2 + (BAR.w / 2 - 74) * barS, sendY = barY;
    const mv = f < MOVE ? swing(f, 0, DOWN, true) : f >= L - MOVE ? swing(f, L - MOVE, RIGHT, false) : STILL;
    const cam: Cam = { s: 1 + 0.03 * tw(f, MOVE, B.swap, EASE.inOutCubic) - 0.03 * tw(f, B.swap + 4, B.tiles[0], EASE.inOutCubic) + 0.015 * tw(f, B.tiles[3], L - MOVE, EASE.inOutCubic), ox: W / 2, oy: 740 };
    return (<Rig mv={mv}>
      <World cam={cam}>
        <Plane f={f} pitch={pitch} blur={7 * focus} dim={1 - 0.68 * focus}/>
        {barIn > 0 && (<div style={{
                position: "absolute", left: W / 2 - BAR.w / 2, top: barY - BAR.h / 2, width: BAR.w, height: BAR.h, borderRadius: BAR.h, background: PANEL,
                border: `3px solid ${mixColor(sent, "#4A4A46", EDGE)}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 26, padding: "0 20px 0 40px",
                transform: `scale(${barS})`, opacity: Math.min(1, barIn * 1.5), boxShadow: "0 40px 100px rgba(0,0,0,.55)", fontFamily: UI,
            }}>
            <Eyes size={84} color={LIME}/>
            <div style={{ fontSize: 52, color: WHITE, fontWeight: 500, whiteSpace: "nowrap", flex: 1 }}>
              {typed}{caret && <span style={{ display: "inline-block", width: 4, height: 54, marginLeft: 4, verticalAlign: "-12%", background: WHITE }}/>}
            </div>
            <div style={{ width: 96, height: 96, borderRadius: 96, background: mixColor(press, LIME, "#B9DE3E"), display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.1 * press})` }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
            </div>
          </div>)}
        <Tap f={f} at={B.send} x={sendX} y={sendY}/>
        
        {VENUES.map((v, i) => {
            const at = B.tiles[i];
            if (f < at)
                return null;
            const p = tw(f, at, at + 22, EASE.outQuint);
            const [tx, ty] = SLOTS[i];
            const x = lerp(W / 2, tx, p), y = lerp(barY, ty, p);
            const hot = 1 - ease(f, at + 4, at + 22);
            const us = i === 2;
            const em = us ? tw(f, B.us, B.us + 14, EASE.outQuint) : 0;
            return (<div key={v.word} style={{
                    position: "absolute", left: x - TILE.w / 2, top: y - TILE.h / 2,
                    transform: `scale(${(0.25 + 0.75 * p) * (1 + 0.05 * em)}) rotate(${(1 - p) * (i % 2 ? 10 : -10)}deg)`,
                    opacity: tw(f, at, at + 6, EASE.outCubic), zIndex: us ? 5 : 1,
                }}><VenueTile v={v} hot={Math.max(hot, 0.6 * em)} lit={us ? tw(f, B.us, B.us + 6, EASE.inOutCubic) : 0}/></div>);
        })}
        <Shock f={f} at={B.us} x={SLOTS[2][0]} y={SLOTS[2][1]} size={1100}/>
      </World>
      
      {f < B.swap + 14 && (<div style={{ position: "absolute", left: 0, right: 0, top: 64, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1 }}>
          <Mask p={l1} q={q1}>
            <div style={{ fontSize: 150, color: LIME, whiteSpace: "nowrap" }}>
              <span style={{ display: "inline-block", minWidth: "2.3em", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>~{n}</span>{" "}
              {PERPS.line1.replace("~100 ", "")}
            </div>
          </Mask>
        </div>)}
      <Title f={f} l1="" l2={PERPS.line2} at2={B.line2} out={B.swap + 2} size2={110} top={232}/>
      <Title f={f} l1={ONE.line1} l2={ONE.line2} at1={B.one} at2={B.any} size1={110} size2={96} top={48}/>
    </Rig>);
};
const PATH_CARD = { w: 840, h: 700, y: 662 };
const ZP = { x: 1389, y: 586 };
const Paths: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.paths;
    const L = SC.paths.dur;
    const zt = clamp01((f - B.push) / (L - B.push));
    const zoom = Math.exp(Math.log(6) * Math.pow(zt, 1.7));
    const lean = 1 + 0.035 * tw(f, 30, B.push + 6, EASE.inOutCubic);
    const mv = f < MOVE ? swing(f, 0, RIGHT, true) : { ...STILL, s: lean * zoom, ox: ZP.x, oy: ZP.y, o: 1 - interpolate(f, [L - 16, L - 6], [0, 1], clamp) };
    return (<Rig mv={mv}>
      {PATHS.cards.map((c, k) => {
            const cx = k === 0 ? 510 : 1410;
            return (<div key={c.name} style={{
                    position: "absolute", left: cx - PATH_CARD.w / 2, top: PATH_CARD.y - PATH_CARD.h / 2, width: PATH_CARD.w, height: PATH_CARD.h,
                    borderRadius: 48, background: PANEL, border: `4px solid ${k === 1 ? LIME : EDGE}`, boxSizing: "border-box", padding: "44px 52px",
                    boxShadow: `0 60px 140px rgba(0,0,0,.6)${k === 1 ? ", 0 0 70px rgba(205,245,70,.18)" : ""}`, fontFamily: UI, color: WHITE,
                }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 116, lineHeight: 1, color: LIME, textTransform: "uppercase" }}>{c.name}</div>
            <div style={{ fontSize: 40, color: SUB, marginTop: 10 }}>{c.tag}</div>
            <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 22 }}>
              {c.rows.map((r, i) => {
                    const at = B.rows + i * B.rowGap + k * 4;
                    const q = rise(f, at, 18);
                    const hot = k === 1 && i === 0 ? tw(f, at + 10, at + 16, EASE.inOutCubic) : 0;
                    return (<div key={r} style={{ display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, q * 1.5), transform: `translateX(${(1 - q) * 60}px)` }}>
                    <div style={{ width: 52, height: 52, borderRadius: 52, background: LIME, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.5 + 0.5 * q})` }}>
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                    </div>
                    <span style={{ fontSize: 42, fontWeight: 650, lineHeight: 1.15, color: mixColor(hot, WHITE, LIME) }}>{r}</span>
                  </div>);
                })}
            </div>
          </div>);
        })}
      <Title f={f} l1={PATHS.l1} l2={PATHS.l2} at1={B.t1} at2={B.t2} size1={120} size2={66} top={40}/>
    </Rig>);
};
const WALLET = { x: 1080, y: 330, w: 720, h: 560 };
const COIN_TO = { x: WALLET.x + WALLET.w / 2, y: WALLET.y + 330 };
const Coin: React.FC<{
    f: number;
    at: number;
    x0: number;
    y0: number;
    label: string;
}> = ({ f, at, x0, y0, label }) => {
    const lin = interpolate(f, [at, at + 18], [0, 1], clamp);
    if (f < at - 4 || lin >= 1)
        return null;
    const born = ease(f, at - 4, at);
    const p = Easing.inOut(Easing.cubic)(lin);
    const x = lerp(x0, COIN_TO.x, p), y = lerp(y0, COIN_TO.y, p) - 220 * Math.sin(Math.PI * lin);
    return (<div style={{
            position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * born) * (1 - 0.3 * p)}) rotate(${-8 * Math.sin(Math.PI * lin)}deg)`, opacity: born * (1 - ease(lin, 0.88, 1)),
            padding: "18px 38px", borderRadius: 999, background: LIME, color: INK, fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, lineHeight: 1, whiteSpace: "nowrap",
            boxShadow: "0 24px 70px rgba(205,245,70,.45)",
        }}>{label}</div>);
};
const Pay: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.pay;
    const L = SC.pay.dur;
    const zin = tw(f, 0, 26, EASE.outCubic);
    const mv = f >= L - MOVE ? swing(f, L - MOVE, UP, false) : { ...STILL, s: lerp(0.78, 1, zin), ox: ZP.x, oy: ZP.y, o: interpolate(f, [0, 12], [0, 1], clamp) };
    const fees = rise(f, B.fees, 22);
    const walletIn = rise(f, B.wallet, 22);
    const stamp = tw(f, B.rate, B.rate + 12, EASE.outExpo);
    const c1 = B.commission + 18, c2 = B.base + 18;
    const value = f < c1 ? 0 : f < c2 ? lerp(0, MONTH.commission, tw(f, c1, c1 + 10, EASE.outCubic)) : lerp(MONTH.commission, MONTH.total, tw(f, c2, c2 + 12, EASE.outCubic));
    const bump = Math.max(bumpOf(f, c1), bumpOf(f, c2));
    const lit = tw(f, c2, c2 + 8, EASE.inOutCubic);
    const cam: Cam = { x: lerp(50, -60, tw(f, B.commission - 4, c2 + 2, EASE.inOutCubic)), s: 1 + 0.03 * tw(f, c2, L - MOVE, EASE.inOutCubic), ox: WALLET.x + WALLET.w / 2, oy: WALLET.y + WALLET.h / 2 };
    return (<Rig mv={mv}>
      <World cam={cam}>
        
        <div style={{ position: "absolute", left: 130, top: 360, transform: `translateX(${(1 - fees) * -160}px)`, opacity: Math.min(1, fees * 1.5) }}>
          <div style={{ padding: "36px 48px", borderRadius: 44, background: PANEL, border: `3px solid ${EDGE}`, boxShadow: "0 50px 120px rgba(0,0,0,.55)" }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 200, color: WHITE, lineHeight: 1 }}>{money(MONTH.fees)}</div>
            <div style={{ fontFamily: UI, fontSize: 44, fontWeight: 600, color: SUB, marginTop: 10, whiteSpace: "nowrap" }}>in fees from your referrals</div>
          </div>
        </div>
        {f >= B.rate - 1 && (<div style={{
                position: "absolute", left: 560, top: 720, transform: `scale(${1.7 - 0.7 * stamp}) rotate(${-6 - 10 * (1 - stamp)}deg)`, transformOrigin: "left center",
                opacity: tw(f, B.rate - 1, B.rate + 3, EASE.outCubic), padding: "8px 34px", border: `8px solid ${LIME}`, borderRadius: 24,
                fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, color: LIME, lineHeight: 1, whiteSpace: "nowrap",
            }}>× {MONTH.rate}%</div>)}
        
        <div style={{
            position: "absolute", left: WALLET.x, top: WALLET.y, width: WALLET.w, height: WALLET.h, borderRadius: 48, background: PANEL, boxSizing: "border-box",
            border: `4px solid ${mixColor(Math.max(lit, bump * 1.6), EDGE, LIME)}`, padding: "46px 52px", display: "flex", flexDirection: "column", fontFamily: UI, color: WHITE,
            transform: `translateX(${(1 - walletIn) * 160}px) scale(${1 + 0.05 * bump})`, opacity: Math.min(1, walletIn * 1.5),
            boxShadow: `0 60px 140px rgba(0,0,0,.6), 0 0 ${110 * bump}px rgba(205,245,70,${0.45 * bump})`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 88, height: 88, borderRadius: 44, background: LIME, display: "flex", alignItems: "center", justifyContent: "center" }}><Eyes size={58} color={INK}/></div>
            <div style={{ fontSize: 46, fontWeight: 700 }}>Paid this month</div>
          </div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 210, color: LIME, lineHeight: 1, marginTop: "auto", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{money(value)}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 18, fontSize: 38, fontWeight: 600, color: SUB, whiteSpace: "nowrap", lineHeight: 1.2 }}>
            <span style={{ opacity: lerp(0.25, 1, tw(f, c1, c1 + 6, EASE.outCubic)) }}>{money(MONTH.commission)} commission</span>
            <span style={{ opacity: lerp(0.25, 1, tw(f, c2, c2 + 6, EASE.outCubic)) }}>+ {money(MONTH.base)} base pay</span>
          </div>
        </div>
        <Coin f={f} at={B.commission} x0={760} y0={330} label={`+${money(MONTH.commission)}`}/>
        <Coin f={f} at={B.base} x0={1660} y0={150} label={`+${money(MONTH.base)} base pay`}/>
        <Shock f={f} at={c2 + 4} x={COIN_TO.x} y={COIN_TO.y} size={1300}/>
      </World>
      <Title f={f} l1={PAY.line1} l2={PAY.line2} at1={B.t1} at2={B.t2} size1={116} size2={64} top={48}/>
    </Rig>);
};
const Cta: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.cta;
    const L = SC.cta.dur;
    const a = rise(f, B.l1, 20), b = rise(f, B.l2, 30);
    const btn = (k: number) => rise(f, B.apply + k * 5, 20);
    const code = rise(f, B.code, 20);
    const mv = f < MOVE ? swing(f, 0, UP, true) : STILL;
    const out = tw(f, L - 14, L - 2, EASE.inCubic);
    return (<Rig mv={{ ...mv, o: 1 - out }}>
      <World cam={{ s: 1 + 0.035 * tw(f, 0, L, EASE.outCubic), oy: 600 }}>
        <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 30%", opacity: 0.28, filter: "blur(3px)" }}>
          <div style={{ position: "absolute", left: W / 2 - 1900, top: 600, width: 3800, transform: "rotateX(40deg) rotateZ(-6deg)", transformOrigin: "50% 0%", WebkitMaskImage: "linear-gradient(90deg, transparent 12%, #000 30%, #000 70%, transparent 88%)" }}>
            <PlaneRows f={f + 400}/>
          </div>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 30 }}>
          {CTA.apply.map((t, k) => (<div key={t} style={{
                height: 124, padding: "0 56px", borderRadius: 62, display: "flex", alignItems: "center", gap: 18, fontFamily: UI, fontWeight: 700, fontSize: 52, whiteSpace: "nowrap",
                background: k === 0 ? LIME : "#2A2E1C", color: k === 0 ? INK : WHITE, border: k === 0 ? "none" : `3px solid ${EDGE}`,
                transform: `translateY(${(1 - btn(k)) * 90}px) scale(${0.85 + 0.15 * btn(k)})`, opacity: Math.min(1, btn(k) * 1.6),
            }}>{t} <span style={{ fontSize: 52 }}>→</span></div>))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `translateY(${(1 - code) * 70}px)`, opacity: Math.min(1, code * 1.5) }}>
          <div style={{ height: 110, padding: "0 46px", borderRadius: 55, border: `4px solid ${LIME}`, background: "rgba(18,18,17,.85)", display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 50, color: WHITE }}>{CTA.url}</div>
          <div style={{ height: 110, padding: "0 46px", borderRadius: 55, background: LIME, display: "flex", alignItems: "center", gap: 22, fontFamily: DISPLAY, fontWeight: 800, fontSize: 70, color: INK, textTransform: "uppercase" }}>
            Code <span style={{ fontFamily: MONO, fontSize: 64, letterSpacing: 2 }}>{CODE}</span>
          </div>
        </div>
      </World>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 0.96 }}>
        <div style={{ fontSize: 140, color: LIME, transform: `translateY(${(1 - a) * 60}px)`, opacity: Math.min(1, a * 1.5) }}>{CTA.line1}</div>
        <div style={{ fontSize: 230, color: WHITE, transform: `scale(${1.25 - 0.25 * b})`, opacity: Math.min(1, b * 1.6), filter: b < 0.999 ? `blur(${(12 * (1 - b)).toFixed(2)}px)` : undefined }}>{CTA.line2}</div>
      </div>
    </Rig>);
};
const on = (k: keyof typeof SC) => ({ from: SC[k].from, durationInFrames: SC[k].dur });
const Body: React.FC = () => (<AbsoluteFill>
    <Sequence {...on("open")}><Open /></Sequence>
    <Sequence {...on("share")}><Share /></Sequence>
    <Sequence {...on("loop")}><Loop /></Sequence>
    <Sequence {...on("stocks")}><Stocks /></Sequence>
    <Sequence {...on("paths")}><Paths /></Sequence>
    <Sequence {...on("pay")}><Pay /></Sequence>
    <Sequence {...on("cta")}><Cta /></Sequence>
    <Sequence from={SC.share.from + BEAT.share.chip} durationInFrames={CHIP_DUR}><Chip /></Sequence>
  </AbsoluteFill>);
const Stage: React.FC = () => <Ground f={Math.floor(useCurrentFrame())}/>;
const Outro: React.FC = () => {
    const f = useCurrentFrame();
    return <AbsoluteFill style={{ opacity: ease(f, 0, 12) }}><OffthreadVideo src={staticFile("endings/mojo-dark-ending-silent.mp4")} muted/></AbsoluteFill>;
};
export const AffiliateFilm: React.FC = () => (<AbsoluteFill style={{ background: "#121211" }}>
    <Sequence durationInFrames={SC.outro.from + 12}><Stage /></Sequence>
    <Sequence from={SC.outro.from} durationInFrames={SC.outro.dur}><Outro /></Sequence>
    <Sequence durationInFrames={SC.outro.from + 12}>
      <CameraMotionBlur shutterAngle={180} samples={8}><Body /></CameraMotionBlur>
    </Sequence>
  </AbsoluteFill>);
