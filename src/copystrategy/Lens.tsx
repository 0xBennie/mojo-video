import React from "react";
import { staticFile } from "remotion";
import { ease, easeInOut } from "../../motion/easing";
const MAP = "copystrategy/lens-map.png";
const SCALE = { r: 0.15, g: 0.135, b: 0.12 } as const;
const PAD = 0.2;
export const LensDefs: React.FC = () => (<svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="lens" x={-PAD} y={-PAD} width={1 + 2 * PAD} height={1 + 2 * PAD} primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feImage href={staticFile(MAP)} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={SCALE.r} xChannelSelector="R" yChannelSelector="G" result="dr"/>
        <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={SCALE.g} xChannelSelector="R" yChannelSelector="G" result="dg"/>
        <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={SCALE.b} xChannelSelector="R" yChannelSelector="G" result="db"/>
        <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
        <feBlend in="r" in2="g" mode="screen" result="rg"/>
        <feBlend in="rg" in2="b" mode="screen"/>
      </filter>
    </defs>
  </svg>);
export const Lens: React.FC<{
    f: number;
    cx: number;
    cy: number;
    r: number;
    zoom: number;
    enter: number;
    exit: number;
    ground?: string;
    render: () => React.ReactNode;
}> = ({ f, cx, cy, r, zoom, enter, exit, ground = "#121211", render }) => {
    const IN = 7, OUT = 5;
    if (f < enter || f > exit + OUT)
        return null;
    const pin = easeInOut(f, enter, enter + IN);
    const pout = ease(f, exit, exit + OUT);
    const z = 1 + (zoom - 1) * pin * (1 - pout);
    const settle = f < enter + IN + 6 ? 1 + 0.025 * Math.sin(((f - enter - IN) / 6) * Math.PI) * (f > enter + IN ? 1 : 0) : 1;
    const size = (0.86 + 0.14 * pin) * settle * (1 - 0.1 * pout);
    const blur = 7 * (1 - ease(f, enter, enter + 5)) + 6 * pout;
    const op = f > exit ? 1 - pout : 1;
    const d = r * 2;
    return (<div style={{ position: "absolute", left: cx - r, top: cy - r, width: d, height: d, opacity: op }}>
      
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${50 * size}% at 50% 50%)`, background: ground, isolation: "isolate" }}>
        
        <div style={{ position: "absolute", inset: 0, filter: "url(#lens)" }}>
          <div style={{
            position: "absolute", left: -(cx - r), top: -(cy - r), width: 1920, height: 1080,
            transform: `scale(${z})`, transformOrigin: `${cx}px ${cy}px`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        }}>
            {render()}
          </div>
        </div>
        
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle closest-side, rgba(0,0,0,0) ${70 * size}%, rgba(0,0,0,.30) ${88 * size}%, rgba(0,0,0,.70) ${100 * size}%, rgba(0,0,0,0) ${100 * size + 0.1}%)` }}/>
        
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(55% 35% at 32% 16%, rgba(255,255,255,.12) 0%, rgba(255,255,255,0) 70%)" }}/>
      </div>
      
      <div style={{ position: "absolute", left: "50%", top: "50%", width: d * size, height: d * size, transform: "translate(-50%, -50%)", borderRadius: "50%", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.28), 0 50px 120px rgba(0,0,0,.5)" }}/>
    </div>);
};
