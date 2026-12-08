import React from "react";
import { AbsoluteFill, staticFile, delayRender, continueRender, cancelRender } from "remotion";
import { C } from "./theme";
const W = 1920;
const H = 1080;
export const GROUND = "#121211";
export const LIME = C.lime;
const BLUE_GLOW = "26,73,248";
export const WHITE = "#F4F4F2";
export const GREY = "#8C8C87";
export const CARD = "#1B1B1A";
export const DARK = "#0A0C07";
export const DISPLAY = '"Big Shoulders Display", Impact, sans-serif';
export const MONO = '"SF Mono", ui-monospace, Menlo, monospace';
if (typeof window !== "undefined") {
    const handle = delayRender("mojo stage fonts");
    new FontFace("Big Shoulders Display", `url(${staticFile("newstrade/fonts/BigShouldersDisplay.ttf")})`, { weight: "100 900" })
        .load()
        .then((f) => {
        (document.fonts as unknown as {
            add: (x: FontFace) => void;
        }).add(f);
        continueRender(handle);
    })
        .catch((e) => cancelRender(e));
}
export const Ground: React.FC<{
    f: number;
    glow?: number;
}> = ({ f, glow = 1 }) => (<AbsoluteFill>
    <AbsoluteFill style={{
        background: [
            `radial-gradient(75% 45% at 50% 118%, rgba(${BLUE_GLOW},${0.55 * glow}) 0%, rgba(${BLUE_GLOW},0) 70%)`,
            "radial-gradient(120% 95% at 50% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)",
            `linear-gradient(180deg, #161615 0%, ${GROUND} 60%)`,
        ].join(", "),
    }}/>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "screen" }}>
      <filter id={`grain-${f % 6}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6}/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width={W} height={H} filter={`url(#grain-${f % 6})`}/>
    </svg>
  </AbsoluteFill>);
