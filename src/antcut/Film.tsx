import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { MacSkin, SLOT } from "../../brand/MacSkin";
import { LIME } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { CUT, OUTRO, BEAT, CAM, PT } from "./timing";
const W = 1920, H = 1080;
const camera = (f: number) => {
    let i = 0;
    while (i < CAM.length - 2 && f >= CAM[i + 1].f)
        i++;
    const a = CAM[i], b = CAM[i + 1];
    const t = interpolate(f, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const z = a.z + (b.z - a.z) * t;
    const hw = W / z / 2, hh = H / z / 2;
    const x = Math.min(W - hw, Math.max(hw, a.x + (b.x - a.x) * t));
    const y = Math.min(H - hh, Math.max(hh, a.y + (b.y - a.y) * t));
    return { z, x, y };
};
const toScreen = (f: number, px: number, py: number) => {
    const { z, x, y } = camera(f);
    const k = SLOT.w / W;
    return { x: SLOT.x + (SLOT.w / 2 + (px - x) * z * k), y: SLOT.y + (SLOT.h / 2 + (py - y) * z * k) };
};
const Screen: React.FC = () => {
    const f = useCurrentFrame();
    const { z, x, y } = camera(f);
    const rise = ease(f, 0, 16);
    const k = SLOT.w / W;
    return (<div style={{
            position: "absolute", left: SLOT.x, top: SLOT.y + 40 * (1 - rise), width: SLOT.w, height: SLOT.h, opacity: rise,
            borderRadius: SLOT.radius, overflow: "hidden", background: "#111111",
            boxShadow: "0 40px 90px rgba(40,52,8,.22), 0 12px 28px rgba(40,52,8,.14), 0 0 0 1px rgba(29,29,31,.10)",
        }}>
      <div style={{
            position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0",
            transform: `translate(${SLOT.w / 2 - x * z * k}px, ${SLOT.h / 2 - y * z * k}px) scale(${z * k})`,
        }}>
        
        <OffthreadVideo src={staticFile("antcut/cut-hi.mp4")} muted style={{ width: W, height: H, display: "block", objectFit: "fill" }}/>
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: SLOT.radius, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}/>
    </div>);
};
const TapGlow: React.FC<{
    at: number;
    px: number;
    py: number;
}> = ({ at, px, py }) => {
    const f = useCurrentFrame();
    if (f < at - 8 || f > at + 16)
        return null;
    const { x, y } = toScreen(f, px, py);
    const pre = ease(f, at - 8, at);
    const r = f < at ? 0 : (f - at) / 16;
    const fade = 1 - ease(f, at + 6, at + 16);
    return (<>
      <div style={{
            position: "absolute", left: x, top: y, width: 150, height: 150, borderRadius: 999, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`,
            background: "radial-gradient(circle, rgba(205,245,70,.85) 0%, rgba(205,245,70,.35) 35%, rgba(205,245,70,0) 70%)", opacity: pre * fade, mixBlendMode: "screen",
        }}/>
      {r > 0 && <div style={{ position: "absolute", left: x, top: y, width: 50 + 200 * r, height: 50 + 200 * r, borderRadius: 999, border: `4px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)" }}/>}
    </>);
};
export const AntCutFilm: React.FC = () => (<AbsoluteFill style={{ background: "#f6f7f2" }}>
    <Sequence durationInFrames={CUT}>
      <MacSkin />
      <Screen />
      <TapGlow at={BEAT.tap} px={PT.launch.x} py={PT.launch.y}/>
    </Sequence>
    <Sequence from={CUT} durationInFrames={OUTRO}>
      <OffthreadVideo src={staticFile("endings/mojo-light-ending-silent.mp4")} muted/>
    </Sequence>
  </AbsoluteFill>);
