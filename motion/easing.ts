import type React from "react";
import { interpolate, Easing } from "remotion";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (f: number, a: number, b: number, from = 0, to = 1): number => interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
export const easeInOut = (f: number, a: number, b: number, from = 0, to = 1): number => interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const drift = (f: number, from: number, span: number, amp = 1): React.CSSProperties => {
    const p = Math.min(1, Math.max(0, (f - from) / span));
    const sc = 1 + 0.022 * amp * p;
    const dx = 14 * amp * Math.sin(p * 1.15);
    const dy = -9 * amp * p;
    return { transform: `scale(${sc}) translate(${dx}px, ${dy}px)`, transformOrigin: "50% 55%" };
};
export const breathe = (f: number, period = 97, depth = 0.16): number => 1 - depth * 0.5 * (1 - Math.cos((f / period) * Math.PI * 2));
