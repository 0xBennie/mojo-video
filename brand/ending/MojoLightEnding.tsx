import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, interpolate, Easing } from "remotion";
import { LOGO_PATHS } from "../logoPaths";
import { F } from "../theme";
import { ENDING_FPS, ENDING_BEAT } from "./timing";
const W = 1920;
const H = 1080;
const THEMES = {
    light: { bg: "#f6f6f2", ink: "#1d1d1f", url: "#55555a" },
    dark: { bg: "#121211", ink: "#CDF546", url: "#8C8C87" },
} as const;
export type EndingTheme = keyof typeof THEMES;
const LOGO_W = 600;
const VB_W = 248;
const VB_H = 103;
const U = LOGO_W / VB_W;
const EYES = [
    { ring: 1, cx: 113.87, cy: 51.98, pupil: { x: 112.384, y: 36.8 } },
    { ring: 2, cx: 210.98, cy: 51.98, pupil: { x: 211.584, y: 36.8 } },
] as const;
const PUPIL_R = 4.8;
const MID = { x: (EYES[0].cx + EYES[1].cx) / 2, y: EYES[0].cy };
const EYES_SCALE = 1.45;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
const pop = (f: number, at: number, damping = 12, stiffness = 200) => f < at ? 0 : spring({ frame: f - at, fps: ENDING_FPS, config: { damping, stiffness, mass: 0.8 } });
const pupilOffset = (f: number) => {
    const [a, b] = ENDING_BEAT.looks;
    const k1 = ease(f, a, a + 5);
    const k2 = ease(f, b, b + 5);
    const k3 = ease(f, ENDING_BEAT.assemble, ENDING_BEAT.assemble + 8);
    return { x: -11 * k1 + 22 * k2 - 11 * k3, y: 12 * k1 - 12 * k3 };
};
const blinkY = (f: number) => {
    const t = (f - ENDING_BEAT.blink) / 5;
    if (t <= 0 || t >= 1)
        return 1;
    return 1 - 0.88 * Math.sin(t * Math.PI);
};
export const MojoLightEnding: React.FC<{
    url?: string;
    theme?: EndingTheme;
}> = ({ url = "app.mojo.trade", theme = "light" }) => {
    const f = useCurrentFrame();
    const { bg: BG, ink: INK, url: URL_INK } = THEMES[theme];
    const b = ENDING_BEAT;
    const join = pop(f, b.assemble, 15, 170);
    const gScale = EYES_SCALE * (1 - join) + join;
    const gDx = (VB_W / 2 - MID.x) * (1 - join);
    const p = pupilOffset(f);
    const blink = blinkY(f);
    const mIn = {
        transform: `translate(${-70 * (1 - join)}px, 0)`,
        opacity: Math.min(1, join * 1.6),
        filter: join < 0.98 ? `blur(${(1 - join) * 10}px)` : undefined,
    };
    const jPop = pop(f, b.assemble + 3, 11, 220);
    const jIn = {
        transform: `translate(0, ${36 * (1 - jPop)}px)`,
        opacity: Math.min(1, jPop * 1.8),
        filter: jPop < 0.98 ? `blur(${(1 - jPop) * 8}px)` : undefined,
    };
    const urlIn = ease(f, b.url, b.url + 12);
    return (<AbsoluteFill style={{ background: BG }}>
      <svg width={LOGO_W} height={VB_H * U} viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ position: "absolute", left: (W - LOGO_W) / 2, top: H * 0.46 - (VB_H * U) / 2, overflow: "visible" }}>
        <g style={mIn}><path d={LOGO_PATHS[0]} fill={INK}/></g>
        <g style={jIn}><path d={LOGO_PATHS[3]} fill={INK}/></g>
        <g transform={`translate(${MID.x + gDx} ${MID.y}) scale(${gScale}) translate(${-MID.x} ${-MID.y})`}>
          {EYES.map((e, i) => {
            const s = Math.max(0.0001, pop(f, b.pop[i], 11, 220));
            return (<g key={i} transform={`translate(${e.cx} ${e.cy}) scale(${s} ${s * blink}) translate(${-e.cx} ${-e.cy})`}>
                <path d={LOGO_PATHS[e.ring]} fill={INK}/>
                <circle cx={e.pupil.x + p.x} cy={e.pupil.y + p.y} r={PUPIL_R} fill={INK}/>
              </g>);
        })}
        </g>
      </svg>
      <div style={{
            position: "absolute", left: 0, right: 0, top: H * 0.85, textAlign: "center",
            fontFamily: F.display, fontSize: 30, fontWeight: 500, color: URL_INK, letterSpacing: 0.2,
            opacity: urlIn, transform: `translateY(${(1 - urlIn) * 10}px)`,
        }}>{url}</div>
    </AbsoluteFill>);
};
