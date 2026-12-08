import React from "react";
import { staticFile } from "remotion";
import { C, F, TABULAR } from "./theme";
import { formatUsd, formatDay } from "./format";
import { axisLabelRect, headBubbleRect, pillRect, pillStalk, type Layout, type PillAnchor } from "./geom";
const pillBase = (L: Layout): React.CSSProperties => ({
    position: "absolute",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
    gap: Math.round(9 * L.ts),
    background: C.panel,
    border: `1px solid ${C.limeSoft}`,
    borderRadius: 999,
    padding: `${Math.round(9 * L.ts)}px ${L.pillPadX}px`,
    boxShadow: `0 ${Math.round(6 * L.s)}px ${Math.round(20 * L.s)}px rgba(0,0,0,.6)`,
    fontFamily: F.mono,
    lineHeight: 1,
    whiteSpace: "nowrap",
    backdropFilter: "blur(6px)",
    ...TABULAR,
});
export const MilestonePill: React.FC<{
    L: Layout;
    x: number;
    y: number;
    label: string;
    enter: number;
    tone?: "lime" | "dim";
    anchor?: PillAnchor;
    topAtLeast?: number;
}> = ({ L, x, y, label, enter, tone = "lime", anchor = "upLeft", topAtLeast }) => {
    const stalk = pillStalk(L);
    const arm = L.pillArm;
    const col = tone === "lime" ? C.lime : C.textMuted;
    const edge = tone === "lime" ? C.limeSoft : C.dimSoft;
    const dot = Math.round(9 * L.s);
    const box = pillRect(L, x, y, anchor, label, topAtLeast);
    return (<div style={{ opacity: enter, transform: `translateY(${(1 - enter) * 12}px)` }}>
      {anchor === "upLeft" || anchor === "bottom" ? (<div style={{
                position: "absolute", left: x - 1,
                top: anchor === "upLeft" ? y - stalk : y, width: 2, height: stalk,
                background: `linear-gradient(${anchor === "upLeft" ? 180 : 0}deg, ${edge}, transparent)`,
            }}/>) : (<div style={{
                position: "absolute", left: x, top: y - 1, width: arm, height: 2, background: edge,
            }}/>)}
      <div style={{
            position: "absolute", left: x - dot / 2, top: y - dot / 2, width: dot, height: dot,
            borderRadius: 999, background: col,
        }}/>
      
      <div style={{
            ...pillBase(L),
            left: box.left, top: box.top, width: box.width, height: box.height,
            border: `1px solid ${edge}`,
            fontSize: L.fs.pill, fontWeight: 700, color: col,
        }}>{label}</div>
    </div>);
};
export const HeadBubble: React.FC<{
    L: Layout;
    x: number;
    y: number;
    enter: number;
}> = ({ L, x, y, enter }) => {
    const r = L.headR;
    const box = headBubbleRect(L, x, y);
    const cy = box.top + r;
    return (<div style={{ opacity: enter }}>
      <div style={{
            position: "absolute", left: x - 1, top: cy, width: 2, height: Math.max(0, y - cy),
            background: `linear-gradient(180deg, ${C.limeSoft}, transparent)`,
        }}/>
      <div style={{
            position: "absolute", left: x - r * 0.16, top: y - r * 0.16,
            width: r * 0.32, height: r * 0.32, borderRadius: 999, background: C.lime,
            boxShadow: `0 0 ${Math.round(14 * L.s)}px rgba(205,245,70,.7)`,
        }}/>
      <div style={{
            position: "absolute", left: box.left, top: box.top, width: box.width, height: box.height,
            borderRadius: 999, overflow: "hidden",
            border: `${Math.round(3.5 * L.s)}px solid ${C.lime}`,
            boxShadow: `0 0 0 ${Math.round(7 * L.s)}px rgba(205,245,70,.13), 0 ${Math.round(10 * L.s)}px ${Math.round(30 * L.s)}px rgba(0,0,0,.55)`,
            transform: `scale(${0.82 + enter * 0.18})`,
            transformOrigin: "center",
        }}>
        <img src={staticFile("token-logo.jpg")} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
      </div>
    </div>);
};
export const Header: React.FC<{
    L: Layout;
    name: string;
    symbol: string;
    value: number;
    subPrefix: string | null;
    gain: {
        text: string;
        color: string;
    };
    titleIn: number;
    valueIn: number;
    brandIn: number;
    flashing: boolean;
}> = ({ L, name, symbol, value, subPrefix, gain, titleIn, valueIn, brandIn, flashing }) => (<>
    <div style={{
        position: "absolute", left: L.px, top: L.headerTop,
        opacity: titleIn, transform: `translateY(${(1 - titleIn) * 14}px)`,
        display: "flex", alignItems: "center", gap: Math.round(14 * L.ts),
    }}>
      <img src={staticFile("token-logo.jpg")} alt="" style={{
        width: Math.round(46 * L.ts), height: Math.round(46 * L.ts),
        borderRadius: 999, objectFit: "cover", border: `1px solid ${C.hairlineStrong}`,
    }}/>
      <span style={{ fontFamily: F.display, fontSize: L.fs.name, fontWeight: 800, color: C.textPrimary, letterSpacing: -0.5 }}>
        {name} Market Cap
      </span>
      <span style={{ fontFamily: F.mono, fontSize: L.fs.ticker, color: C.textFaint, letterSpacing: 1 }}>
        ${symbol}
      </span>
    </div>

    <div style={{
        position: "absolute", left: L.px, top: L.headerTop + Math.round(66 * L.ts),
        opacity: valueIn, transform: `translateY(${(1 - valueIn) * 18}px)`,
    }}>
      <div style={{
        fontFamily: F.display, fontSize: L.fs.big, fontWeight: 800,
        letterSpacing: Math.round(-3.5 * L.ts), lineHeight: 1,
        color: flashing ? C.lime : C.textPrimary, ...TABULAR,
    }}>{formatUsd(value)}</div>
      <div style={{
        display: "flex", alignItems: "baseline", gap: Math.round(14 * L.ts),
        marginTop: Math.round(14 * L.ts),
    }}>
        {subPrefix && (<span style={{
            fontFamily: F.mono, fontSize: L.fs.sub, color: C.textSecondary,
            letterSpacing: 0.8, ...TABULAR,
        }}>{subPrefix} ·</span>)}
        <span style={{
        fontFamily: F.display, fontSize: L.fs.gain, fontWeight: 800,
        letterSpacing: Math.round(-1.2 * L.ts), color: gain.color, ...TABULAR,
    }}>{gain.text}</span>
      </div>
    </div>

    <div style={{
        position: "absolute", right: L.px, top: L.headerTop,
        opacity: brandIn, display: "flex", alignItems: "center", gap: Math.round(12 * L.ts),
    }}>
      <img src={staticFile("mojo-logo.png")} alt="MOJO" style={{ height: Math.round(40 * L.ts), width: "auto" }}/>
      <span style={{
        fontFamily: F.mono, fontSize: L.fs.brand, color: C.textMuted, letterSpacing: 0.5,
    }}>@MojoAI_HQ</span>
    </div>
  </>);
export const XAxis: React.FC<{
    L: Layout;
    ticks: number[];
    sx: (t: number) => number;
    fadeIn: number;
}> = ({ L, ticks, sx, fadeIn }) => (<div style={{ opacity: fadeIn }}>
    {ticks.map((t) => {
        const box = axisLabelRect(L, formatDay(t), sx(t));
        return (<div key={t} style={{
                position: "absolute", left: box.left, top: box.top,
                fontFamily: F.mono, fontSize: L.fs.axis, color: C.textFaint, ...TABULAR,
            }}>{formatDay(t)}</div>);
    })}
  </div>);
