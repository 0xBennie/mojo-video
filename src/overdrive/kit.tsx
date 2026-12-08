import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, continueRender, delayRender, cancelRender, } from "remotion";
import type { Lang } from "./copy";
export const COL = {
    paper: "#F6F7F2", ink: "#121211", card: "#1B1B1A", lime: "#CDF546",
    warm: "#FFF6D6", red: "#FF4D3F", grey: "#8C8C87", night: "#0B0C0E",
} as const;
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const IN3 = Easing.bezier(0.32, 0, 0.67, 0);
if (typeof window !== "undefined") {
    const handle = delayRender("overdrive fonts");
    const faces = [
        new FontFace("Advent Pro", `url(${staticFile("overdrive/fonts/AdventPro.ttf")})`, { weight: "100 900", stretch: "75% 125%" }),
        new FontFace("Atkinson Mono", `url(${staticFile("overdrive/fonts/AtkinsonHyperlegibleMono.ttf")})`, { weight: "200 800" }),
    ];
    Promise.all(faces.map((f) => f.load()))
        .then((fs) => { fs.forEach((f) => (document.fonts as unknown as {
        add: (x: FontFace) => void;
    }).add(f)); continueRender(handle); })
        .catch((e) => cancelRender(e));
}
export const display = (lang: Lang) => (lang === "zh" ? '"PingFang SC", "Advent Pro", sans-serif' : '"Advent Pro", "PingFang SC", sans-serif');
export const MONO = '"Atkinson Mono", "PingFang SC", monospace';
export const TAB: React.CSSProperties = { fontVariantNumeric: "tabular-nums lining-nums", fontFeatureSettings: '"tnum" 1' };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, easing = EXPO) => interpolate(f, [a, b], [from, to], { ...clamp, easing });
export const Stage: React.FC<{
    seed?: number;
    children?: React.ReactNode;
}> = ({ seed = 0, children }) => {
    const f = useCurrentFrame();
    const t = (f + seed * 37) / 30;
    const bx = (p: number, a: number) => p + Math.sin(t * 0.7 + a) * 6;
    return (<AbsoluteFill style={{ background: COL.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{
            background: [
                `radial-gradient(55% 70% at ${bx(0, 1)}% ${bx(0, 2)}%, rgba(205,245,70,.62) 0%, rgba(205,245,70,0) 70%)`,
                `radial-gradient(60% 75% at ${bx(100, 3)}% ${bx(100, 4)}%, rgba(205,245,70,.72) 0%, rgba(205,245,70,0) 72%)`,
                `radial-gradient(40% 55% at ${bx(0, 5)}% 100%, rgba(205,245,70,.32) 0%, rgba(205,245,70,0) 70%)`,
            ].join(","),
        }}/>
      {children}
      <Grain />
    </AbsoluteFill>);
};
export const Grain: React.FC<{
    opacity?: number;
}> = ({ opacity = 0.07 }) => {
    const f = useCurrentFrame();
    return (<AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "multiply" }}>
      <svg width="100%" height="100%">
        <filter id={`g${f % 4}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 4}/></filter>
        <rect width="100%" height="100%" filter={`url(#g${f % 4})`}/>
      </svg>
    </AbsoluteFill>);
};
type Key = [
    number,
    number,
    number?,
    number?,
    number?
];
export const Cam: React.FC<{
    dur: number;
    keys?: Key[];
    whipIn?: boolean;
    whipOut?: boolean | "down" | "zoom";
    children: React.ReactNode;
}> = ({ dur, keys = [[0, 1]], whipIn, whipOut, children }) => {
    const f = useCurrentFrame();
    let s = keys[0][1], x = keys[0][2] ?? 0, y = keys[0][3] ?? 0, r = keys[0][4] ?? 0;
    for (let i = 1; i < keys.length; i++) {
        const [a, b] = [keys[i - 1], keys[i]];
        if (f >= a[0]) {
            const p = ramp(f, a[0], b[0]);
            s = a[1] + (b[1] - a[1]) * p;
            x = (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * p;
            y = (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * p;
            r = (a[4] ?? 0) + ((b[4] ?? 0) - (a[4] ?? 0)) * p;
        }
    }
    let blur = 0;
    if (whipIn) {
        const p = ramp(f, 0, 10);
        x += (1 - p) * 1400;
        blur += (1 - ramp(f, 0, 8)) * 22;
    }
    const OUT = 5;
    if (whipOut) {
        const p = interpolate(f, [dur - OUT, dur], [0, 1], { ...clamp, easing: IN3 });
        if (whipOut === "down") {
            y += p * 1300;
            blur += p * 20;
        }
        else if (whipOut === "zoom") {
            s *= 1 + p * 3.5;
            blur += p * 14;
        }
        else {
            x -= p * 1400;
            blur += p * 22;
        }
    }
    return (<AbsoluteFill style={{
            transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        }}>
      {children}
    </AbsoluteFill>);
};
export const Slam: React.FC<{
    at: number;
    children: React.ReactNode;
    style?: React.CSSProperties;
    from?: number;
    dur?: number;
}> = ({ at, children, style, from = 1.7, dur = 5 }) => {
    const f = useCurrentFrame();
    if (f < at)
        return <span style={{ ...style, opacity: 0 }}>{children}</span>;
    const p = ramp(f, at, at + dur);
    return (<span style={{
            display: "inline-block", ...style,
            transform: `scale(${from + (1 - from) * p})`, filter: p < 0.98 ? `blur(${(1 - p) * 14}px)` : undefined, opacity: Math.min(1, p * 2.5),
        }}>{children}</span>);
};
export const SlamLine: React.FC<{
    text: string;
    at: number;
    gap?: number;
    style?: React.CSSProperties;
    lang: Lang;
}> = ({ text, at, gap = 3, style, lang }) => {
    const words = lang === "zh" ? [text] : text.split(" ");
    return (<span style={{ display: "inline-flex", gap: "0.24em", flexWrap: "wrap", justifyContent: "center", ...style }}>
      {words.map((w, i) => <Slam key={i} at={at + i * gap}>{w}</Slam>)}
    </span>);
};
export const Eye: React.FC<{
    size: number;
    color?: string;
    close?: number;
    fill?: string;
    weight?: number;
}> = ({ size, color = COL.ink, close = 0, fill = "none", weight = 4.9 }) => (<svg width={size} height={size} viewBox="-34 -35 68 70" style={{ display: "block", overflow: "visible" }}>
    <ellipse cx={0} cy={0} rx={31.8} ry={32.4} fill={fill} stroke={color} strokeWidth={weight}/>
    <g transform={`translate(-1.5 -15.2) scale(1 ${1 - close})`}><circle r={4.8 * Math.max(1, weight / 6)} fill={color}/></g>
    {close > 0.6 && <line x1={-18} x2={18} y1={-15} y2={-15} stroke={color} strokeWidth={4} strokeLinecap="round"/>}
  </svg>);
export const Burst: React.FC<{
    at: number;
    len?: number;
    color?: string;
    opacity?: number;
}> = ({ at, len = 18, color = COL.lime, opacity = 0.9 }) => {
    const f = useCurrentFrame();
    const p = ramp(f, at, at + len);
    if (f < at || p >= 1)
        return null;
    const rays = Array.from({ length: 28 }, (_, i) => i);
    return (<AbsoluteFill style={{ pointerEvents: "none", opacity: (1 - p) * opacity }}>
      <svg viewBox="-960 -540 1920 1080" width="100%" height="100%">
        {rays.map((i) => {
            const a = (i / rays.length) * Math.PI * 2 + i * 0.37;
            const r0 = 180 + p * 520, r1 = r0 + 260 + (i % 3) * 120;
            return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={color} strokeWidth={10 - (i % 4) * 2} strokeLinecap="round"/>;
        })}
      </svg>
    </AbsoluteFill>);
};
export const Flash: React.FC<{
    at: number;
    len?: number;
    color?: string;
}> = ({ at, len = 6, color = "#fff" }) => {
    const f = useCurrentFrame();
    const o = interpolate(f, [at, at + 1, at + len], [0, 1, 0], clamp);
    return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }}/> : null;
};
export const roll = (f: number, a: number, b: number, to: number) => Math.round(ramp(f, a, b, 0, to, Easing.bezier(0.2, 0.7, 0.2, 1)));
export const money = (n: number) => "$" + n.toLocaleString("en-US");
export const Halftone: React.FC<{
    at: string;
    size?: number;
    color?: string;
    opacity?: number;
}> = ({ at, size = 900, color = "rgba(18,18,17,.22)", opacity = 1 }) => (<AbsoluteFill style={{
        pointerEvents: "none", opacity,
        backgroundImage: `radial-gradient(${color} 2.2px, transparent 2.6px)`, backgroundSize: "18px 18px",
        WebkitMaskImage: `radial-gradient(${size}px ${size * 0.8}px at ${at}, #000 0%, transparent 70%)`,
        maskImage: `radial-gradient(${size}px ${size * 0.8}px at ${at}, #000 0%, transparent 70%)`,
    }}/>);
export const Chequer: React.FC<{
    w: number;
    rows?: number;
    cell?: number;
    style?: React.CSSProperties;
    dark?: string;
    light?: string;
}> = ({ w, rows = 2, cell = 22, style, dark = COL.ink, light = "transparent" }) => {
    const cols = Math.ceil(w / cell);
    return (<div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, width: cols * cell, ...style }}>
      {Array.from({ length: cols * rows }, (_, i) => <div key={i} style={{ width: cell, height: cell, background: (Math.floor(i / cols) + i) % 2 ? dark : light }}/>)}
    </div>);
};
export const Stripes: React.FC<{
    side: "left" | "right";
    color?: string;
    opacity?: number;
}> = ({ side, color = COL.ink, opacity = 0.9 }) => (<div style={{ position: "absolute", top: -200, [side]: -150, width: 260, height: 1500, transform: `rotate(${side === "left" ? 18 : -18}deg)`, display: "flex", gap: 22, opacity }}>
    <div style={{ width: 70, background: color }}/>
    <div style={{ width: 26, background: color }}/>
  </div>);
export const Pill: React.FC<{
    children: React.ReactNode;
    tone?: "dark" | "lime" | "line" | "red";
    size?: number;
    style?: React.CSSProperties;
}> = ({ children, tone = "dark", size = 26, style }) => {
    const t = { dark: [COL.ink, COL.lime, "none"], lime: [COL.lime, COL.ink, "none"], line: ["transparent", COL.ink, `3px solid ${COL.ink}`], red: [COL.red, "#fff", "none"] }[tone];
    return <span style={{ display: "inline-flex", alignItems: "center", gap: 10, font: `700 ${size}px ${MONO}`, letterSpacing: size * 0.12, textTransform: "uppercase", background: t[0], color: t[1], border: t[2], padding: `${size * 0.34}px ${size * 0.7}px`, borderRadius: 999, whiteSpace: "nowrap", ...style }}>{children}</span>;
};
export const Plate: React.FC<{
    n: string;
    size?: number;
    tone?: "dark" | "lime";
    style?: React.CSSProperties;
}> = ({ n, size = 60, tone = "dark", style }) => (<div style={{
        display: "inline-block", background: tone === "dark" ? COL.ink : COL.lime, color: tone === "dark" ? COL.lime : COL.ink,
        font: `800 ${size}px "Advent Pro"`, lineHeight: 1, padding: `${size * 0.14}px ${size * 0.36}px ${size * 0.1}px`,
        clipPath: "polygon(12% 0, 100% 0, 88% 100%, 0 100%)", transform: "skewX(-6deg)", ...style,
    }}>{n}</div>);
export const Window: React.FC<{
    src: string;
    w: number;
    url?: string;
    crop?: number;
    style?: React.CSSProperties;
    tilt?: [
        number,
        number,
        number
    ];
}> = ({ src, w, url = "app.mojo.trade", crop, style, tilt = [0, 0, 0] }) => (<div style={{ perspective: 1800, ...style }}>
    <div style={{
        width: w, borderRadius: 22, overflow: "hidden", background: "#0e0e0d",
        transform: `rotateX(${tilt[0]}deg) rotateZ(${tilt[1]}deg) rotateY(${tilt[2]}deg)`,
        boxShadow: "0 70px 140px rgba(40,52,8,.32), 0 20px 44px rgba(40,52,8,.2), 0 0 0 1.5px rgba(255,255,255,.07) inset",
    }}>
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", background: "#171716", borderBottom: "1px solid #262624" }}>
        {["#3a3a37", "#3a3a37", "#3a3a37"].map((c, i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: c }}/>)}
        <span style={{ marginLeft: 16, flex: 1, height: 26, borderRadius: 8, background: "#0f0f0e", font: `600 15px ${MONO}`, color: "#8C8C87", display: "flex", alignItems: "center", paddingLeft: 14 }}>{url}</span>
      </div>
      <div style={{ height: crop, overflow: "hidden" }}>
        <Img src={staticFile(`overdrive/ui/${src}`)} style={{ width: "100%", display: "block" }}/>
      </div>
    </div>
  </div>);
export const Icon: React.FC<{
    name: "phone" | "band" | "badge" | "mic" | "mouse" | "speaker" | "buds" | "flag";
    size?: number;
    color?: string;
}> = ({ name, size = 64, color = COL.lime }) => {
    const p: Record<string, React.ReactNode> = {
        phone: <><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></>,
        band: <><rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M9 7l1-5h4l1 5M9 17l1 5h4l1-5"/></>,
        badge: <><path d="M12 2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 15.3 6.8 18l1-5.8L3.6 8.1l5.8-.8z"/></>,
        mic: <><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></>,
        mouse: <><rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/></>,
        speaker: <><rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/></>,
        buds: <><path d="M7 4a3 3 0 0 1 3 3v6a2 2 0 0 1-4 0V7a3 3 0 0 1 1-3zM17 4a3 3 0 0 0-3 3v6a2 2 0 0 0 4 0V7a3 3 0 0 0-1-3z"/><path d="M8 15v5M16 15v5"/></>,
        flag: <><path d="M4 22V3M4 3h14l-3 5 3 5H4"/></>,
    };
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">{p[name]}</svg>;
};
