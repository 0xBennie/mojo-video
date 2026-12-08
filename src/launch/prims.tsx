import React from "react";
import { F } from "../../brand/theme";
import type { Field } from "./palette";
export { ease, easeInOut, drift, breathe } from "../../motion/easing";
export { RollNumber, TypeLine, Grain, Glow } from "../../motion/components";
export { LogoMark } from "../../brand/LogoMark";
export const Pill: React.FC<{
    label: string;
    scale: number;
    blur: number;
    bg: string;
    fg: string;
    size: number;
}> = ({ label, scale, blur, bg, fg, size }) => (<div style={{
        transform: `scale(${scale})`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        background: bg,
        color: fg,
        borderRadius: 999,
        padding: `${size * 0.42}px ${size * 1.05}px`,
        fontFamily: F.display,
        fontSize: size,
        fontWeight: 500,
        letterSpacing: -0.4,
        whiteSpace: "nowrap",
        lineHeight: 1,
    } as React.CSSProperties}>
    {label}
  </div>);
export const Handles: React.FC<{
    w: number;
    h: number;
    color: string;
    op: number;
}> = ({ w, h, color, op }) => {
    const s = 7;
    const pts: [
        number,
        number
    ][] = [
        [0, 0], [w / 2, 0], [w, 0],
        [0, h / 2], [w, h / 2],
        [0, h], [w / 2, h], [w, h],
    ];
    return (<>
      {pts.map(([x, y], i) => (<div key={i} style={{
                position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s,
                background: "transparent", border: `1.4px solid ${color}`, opacity: op, borderRadius: 1,
            }}/>))}
    </>);
};
export const Node: React.FC<{
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    field: Field;
    accentColor: string;
    op: number;
    selected: boolean;
}> = ({ x, y, w, h, label, field, accentColor, op, selected }) => (<div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: op }}>
    <div style={{
        position: "absolute", inset: 0,
        border: `1.4px solid ${accentColor}`, borderRadius: 10,
        background: "transparent",
    }}/>
    <div style={{
        position: "absolute", left: 0, top: -30, fontFamily: F.mono, fontSize: 22,
        color: accentColor, letterSpacing: 0.3, whiteSpace: "nowrap",
    }}>{label}</div>
    <div style={{
        position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: F.mono, fontSize: 13, color: field.sub,
    }}/>
    {selected && <Handles w={w} h={h} color={accentColor} op={op}/>}
  </div>);
export const Wire: React.FC<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    grow: number;
    flow?: number;
}> = ({ x1, y1, x2, y2, color, grow, flow = 0 }) => {
    const dx = (x2 - x1) * 0.45;
    const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    return (<svg style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={1.3} strokeDasharray="5 5" pathLength={1} strokeDashoffset={-flow * 0.35} opacity={grow > 0.02 ? 1 : 0} style={{ clipPath: `inset(0 ${(1 - grow) * 100}% 0 0)` }}/>
    </svg>);
};
export const Glyph: React.FC<{
    kind: number;
    w: number;
    h: number;
    color: string;
    sub: string;
}> = ({ kind, w, h, color, sub, }) => {
    const pad = 16;
    const iw = w - pad * 2, ih = h - pad * 2;
    const bars = (n: number, fn: (i: number) => number) => Array.from({ length: n }, (_, i) => (<rect key={i} x={pad + (i * iw) / n + 1.5} y={pad + ih * (1 - fn(i))} width={iw / n - 3} height={ih * fn(i)} fill={color} opacity={0.55} rx={1}/>));
    return (<svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      {kind === 0 && (<polyline fill="none" stroke={color} strokeWidth={2} points={Array.from({ length: 22 }, (_, i) => `${pad + (i * iw) / 21},${pad + ih * (0.72 - 0.45 * (i / 21) + 0.16 * Math.sin(i * 1.7))}`).join(" ")}/>)}
      {kind === 1 && (<>
          <line x1={pad} y1={pad + ih / 2} x2={pad + iw} y2={pad + ih / 2} stroke={sub} strokeWidth={1}/>
          {Array.from({ length: 14 }, (_, i) => {
                const v = Math.sin(i * 1.1) * 0.4;
                return <rect key={i} x={pad + (i * iw) / 14 + 2} y={pad + ih / 2 - (v > 0 ? ih / 2 * v : 0)} width={iw / 14 - 4} height={Math.abs(v) * ih / 2} fill={color} opacity={0.5} rx={1}/>;
            })}
        </>)}
      {kind === 2 && (Array.from({ length: 4 }, (_, i) => (<rect key={i} x={pad} y={pad + i * (ih / 4) + 4} width={iw * (0.9 - i * 0.17)} height={ih / 4 - 12} fill={color} opacity={0.30 - i * 0.05} rx={2}/>)))}
      {kind === 3 && (<>
          <rect x={pad} y={pad + ih * 0.34} width={iw} height={ih * 0.32} fill="none" stroke={sub} strokeWidth={1} rx={3}/>
          <rect x={pad} y={pad + ih * 0.34} width={iw * 0.62} height={ih * 0.32} fill={color} opacity={0.5} rx={3}/>
        </>)}
      {kind >= 4 && bars(18, (i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.9)))}
    </svg>);
};
export const PainWall: React.FC<{
    items: readonly string[];
    color: string;
    op: number;
}> = ({ items, color, op }) => (<div style={{ position: "absolute", inset: 0, opacity: op, overflow: "hidden" }}>
    {items.map((t, i) => {
        const row = i % 4, col = Math.floor(i / 4);
        const top = row < 2
            ? 10 + row * 15 + ((i * 7) % 4)
            : 62 + (row - 2) * 15 + ((i * 7) % 4);
        return (<div key={i} style={{
                position: "absolute",
                left: `${5 + col * 46 + ((i * 13) % 7)}%`,
                top: `${top}%`,
                fontFamily: F.mono, fontSize: 24, color, whiteSpace: "nowrap",
                opacity: 0.55 + ((i * 17) % 35) / 100,
            }}>{t}</div>);
    })}
  </div>);
