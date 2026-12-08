import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender, cancelRender, } from "remotion";
import { MacSkin, SLOT } from "../../brand/MacSkin";
import { LIME } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { CUT, OUTRO, BEAT, CAM, PT, RIGHT } from "./timing";
import { HEADING, ITEMS } from "./copy";
const W = 1920, H = 1080;
const INK = "#121211";
const FONT = '"Advent Pro", sans-serif';
if (typeof window !== "undefined") {
    const handle = delayRender("soxlcut fonts");
    new FontFace("Advent Pro", `url(${staticFile("alertflow/fonts/AdventPro.ttf")})`, { weight: "100 900", stretch: "75% 125%" }).load()
        .then((face) => {
        (document.fonts as unknown as {
            add: (y: FontFace) => void;
        }).add(face);
        continueRender(handle);
    })
        .catch((e) => cancelRender(e));
}
type Rect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const windowAt = (f: number): Rect => {
    const t = interpolate(f, [BEAT.split, BEAT.splitEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    return { x: lerp(SLOT.x, RIGHT.x, t), y: lerp(SLOT.y, RIGHT.y, t), w: lerp(SLOT.w, RIGHT.w, t), h: lerp(SLOT.h, RIGHT.h, t) };
};
const camera = (f: number) => {
    let i = 0;
    while (i < CAM.length - 2 && f >= CAM[i + 1].f)
        i++;
    const a = CAM[i], b = CAM[i + 1];
    const t = interpolate(f, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const win = windowAt(f);
    const z = lerp(a.z, b.z, t);
    const s = (z * win.w) / W;
    const hw = win.w / s / 2, hh = win.h / s / 2;
    const x = Math.min(W - hw, Math.max(hw, lerp(a.x, b.x, t)));
    const y = Math.min(H - hh, Math.max(hh, lerp(a.y, b.y, t)));
    return { s, x, y, win };
};
const toScreen = (f: number, px: number, py: number) => {
    const { s, x, y, win } = camera(f);
    return { x: win.x + win.w / 2 + (px - x) * s, y: win.y + win.h / 2 + (py - y) * s };
};
const activeItem = (f: number) => (f >= BEAT.scroll ? -1 : BEAT.items.filter((x) => x <= f).length - 1);
const Highlights: React.FC<{
    f: number;
}> = ({ f }) => (<>
    {ITEMS.map((it, i) => {
        const at = BEAT.items[i];
        const next = i < ITEMS.length - 1 ? BEAT.items[i + 1] : BEAT.scroll;
        const p = ease(f, at, at + 8) * (1 - ease(f, next, next + 8));
        if (p <= 0)
            return null;
        const { x, y, w, h } = it.hl;
        return (<div key={i} style={{
                position: "absolute", left: x - 6, top: y - 3, width: (w + 12) * (0.4 + 0.6 * ease(f, at, at + 10)), height: h + 6, borderRadius: 6,
                background: "rgba(205,245,70,.16)", boxShadow: `inset 0 0 0 1.5px ${LIME}`, opacity: p,
            }}/>);
    })}
  </>);
const Screen: React.FC = () => {
    const f = useCurrentFrame();
    const { s, x, y, win } = camera(f);
    const rise = ease(f, 0, 16);
    return (<div style={{
            position: "absolute", left: win.x, top: win.y + 40 * (1 - rise), width: win.w, height: win.h, opacity: rise,
            borderRadius: SLOT.radius, overflow: "hidden", background: "#111111",
            boxShadow: "0 40px 90px rgba(40,52,8,.22), 0 12px 28px rgba(40,52,8,.14), 0 0 0 1px rgba(29,29,31,.10)",
        }}>
      <div style={{
            position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0",
            transform: `translate(${win.w / 2 - x * s}px, ${win.h / 2 - y * s}px) scale(${s})`,
        }}>
        
        <OffthreadVideo src={staticFile("soxlcut/cut-hi.mp4")} muted style={{ width: W, height: H, display: "block", objectFit: "fill" }}/>
        <Highlights f={f}/>
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: SLOT.radius, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}/>
    </div>);
};
const Analysis: React.FC = () => {
    const f = useCurrentFrame();
    if (f < BEAT.heading - 2)
        return null;
    const now = activeItem(f);
    const head = ease(f, BEAT.heading, BEAT.heading + 12);
    return (<div style={{ position: "absolute", left: 104, top: 150, width: 820, fontFamily: FONT, color: INK }}>
      <div style={{
            fontSize: 76, fontWeight: 700, lineHeight: 1, letterSpacing: 1, textTransform: "uppercase", marginBottom: 44,
            opacity: head, transform: `translateY(${(1 - head) * 24}px)`,
        }}>{HEADING}</div>
      {ITEMS.map((it, i) => {
            const at = BEAT.items[i];
            const p = ease(f, at, at + 12);
            const on = now === i || (now === -1 && f >= BEAT.scroll && i === ITEMS.length - 1);
            const read = f >= at && !on;
            return (<div key={i} style={{
                    display: "flex", alignItems: "center", gap: 26, height: 104, opacity: p * (read ? 0.42 : 1),
                    transform: `translateX(${(1 - p) * 60}px)`,
                }}>
            <div style={{ width: 8, alignSelf: "stretch", margin: "14px 0", borderRadius: 4, background: on ? LIME : "transparent" }}/>
            <div style={{
                    width: 64, height: 64, borderRadius: 32, flex: "none", display: "flex", alignItems: "center", justifyContent: "center",
                    background: INK, color: LIME, fontSize: 40, fontWeight: 700,
                }}>{i + 1}</div>
            <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: 0.3, whiteSpace: "nowrap" }}>{it.text}</div>
          </div>);
        })}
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
export const SoxlCutFilm: React.FC = () => (<AbsoluteFill style={{ background: "#f6f7f2" }}>
    <Sequence durationInFrames={CUT}>
      <MacSkin />
      <Analysis />
      <Screen />
      <TapGlow at={BEAT.tap} px={PT.launch.x} py={PT.launch.y}/>
    </Sequence>
    <Sequence from={CUT} durationInFrames={OUTRO}>
      <OffthreadVideo src={staticFile("endings/mojo-light-ending-silent.mp4")} muted/>
    </Sequence>
  </AbsoluteFill>);
