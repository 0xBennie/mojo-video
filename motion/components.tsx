import React from "react";
import { ease } from "./easing";
import { TABULAR } from "./text";
export const Rise: React.FC<{
    f: number;
    at: number;
    dur?: number;
    children: React.ReactNode;
    style?: React.CSSProperties;
}> = ({ f, at, dur = 9, children, style, }) => {
    const p = ease(f, at, at + dur);
    return (<span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.04em", ...style }}>
      <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)` }}>{children}</span>
    </span>);
};
export const Centered: React.FC<{
    x: number;
    y: number;
    children: React.ReactNode;
    style?: React.CSSProperties;
}> = ({ x, y, children, style, }) => (<div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", ...style }}>{children}</div>);
export const Touch: React.FC<{
    x: number;
    y: number;
    press: number;
    ripple: number;
    color: string;
    opacity?: number;
}> = ({ x, y, press, ripple, color, opacity = 1, }) => (<>
    {ripple > 0 && ripple < 1 && (<div style={{
            position: "absolute", left: x, top: y, width: 60 + 340 * ripple, height: 60 + 340 * ripple, borderRadius: 999,
            border: `${6 * (1 - ripple)}px solid ${color}`, opacity: 1 - ripple, transform: "translate(-50%, -50%)",
        }}/>)}
    <div style={{
        position: "absolute", left: x, top: y, width: 58, height: 58, borderRadius: 999, opacity,
        background: "rgba(255,255,255,.9)", boxShadow: "0 8px 24px rgba(0,0,0,.45)",
        transform: `translate(-50%, -50%) scale(${1 - 0.22 * press})`,
    }}/>
  </>);
export const RollNumber: React.FC<{
    frame: number;
    a: number;
    b: number;
    from: number;
    to: number;
    prefix?: string;
    suffix?: string;
    style?: React.CSSProperties;
}> = ({ frame, a, b, from, to, prefix = "", suffix = "", style }) => {
    const v = Math.round(ease(frame, a, b, from, to));
    return <span style={{ ...TABULAR, ...style }}>{prefix}{v}{suffix}</span>;
};
export const TypeLine: React.FC<{
    frame: number;
    a: number;
    b: number;
    text: string;
    style?: React.CSSProperties;
}> = ({ frame, a, b, text, style }) => {
    const n = Math.round(ease(frame, a, b, 0, text.length));
    return <span style={style}>{text.slice(0, n)}</span>;
};
export const Grain: React.FC<{
    color: string;
    opacity?: number;
    frame: number;
}> = ({ color, opacity = 0.05, frame, }) => (<>
    <div style={{
        position: "absolute", inset: "-4%",
        backgroundImage: `radial-gradient(${color} 0.7px, transparent 0.7px)`,
        backgroundSize: "3px 3px",
        backgroundPosition: `${(frame * 0.7) % 3}px ${(frame * 0.43) % 3}px`,
        opacity,
    }}/>
    <div style={{
        position: "absolute", inset: "-4%",
        backgroundImage: `radial-gradient(${color} 0.6px, transparent 0.6px)`,
        backgroundSize: "5px 5px",
        backgroundPosition: `${(-frame * 0.51) % 5}px ${(frame * 0.31) % 5}px`,
        opacity: opacity * 0.75,
    }}/>
  </>);
export const Glow: React.FC<{
    color: string;
    amount: number;
}> = ({ color, amount }) => (<div style={{
        position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)",
        width: "150%", height: "62%",
        background: `radial-gradient(ellipse at 50% 100%, ${color} 0%, transparent 62%)`,
        opacity: amount,
    }}/>);
