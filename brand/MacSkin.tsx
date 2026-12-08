import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig, } from "remotion";
import { LOGO_PATHS } from "./logoPaths";
import { C, F } from "./theme";
export const SLOT = { x: 146, y: 110, w: 1628, h: 916, radius: 22 } as const;
const MENU_H = 30;
export type MacSkinProps = {
    src?: string;
    kind?: "image" | "video";
    zoomFrom?: number;
    zoomTo?: number;
    focusX?: number;
    focusY?: number;
    date?: string;
    time?: string;
};
const MojoWordmark: React.FC<{
    height: number;
    color: string;
}> = ({ height, color }) => (<svg height={height} width={(height * 244) / 88} viewBox="2 15 244 88" aria-hidden>
    {LOGO_PATHS.map((d) => <path key={d.slice(0, 16)} d={d} fill={color}/>)}
  </svg>);
const Wifi: React.FC = () => (<svg width="19" height="14" viewBox="0 0 19 14" aria-hidden>
    <path d="M9.5 13.2 6.6 10a4.2 4.2 0 0 1 5.8 0z" fill={MENU_INK}/>
    <path d="M4.4 7.7a7.3 7.3 0 0 1 10.2 0l-1.5 1.6a5.1 5.1 0 0 0-7.2 0z" fill={MENU_INK}/>
    <path d="M1.9 5.1a10.9 10.9 0 0 1 15.2 0l-1.5 1.6a8.7 8.7 0 0 0-12.2 0z" fill={MENU_INK}/>
  </svg>);
const Battery: React.FC = () => (<svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
    <rect x="0.6" y="0.6" width="22.8" height="11.8" rx="3.4" fill="none" stroke={MENU_INK} strokeOpacity=".45" strokeWidth="1.2"/>
    <rect x="2.4" y="2.4" width="17.2" height="8.2" rx="1.8" fill={MENU_INK}/>
    <path d="M25 4.4c1 .3 1.6 1.1 1.6 2.1s-.6 1.8-1.6 2.1z" fill={MENU_INK} fillOpacity=".45"/>
  </svg>);
const MENU_INK = "#1d1d1f";
export const menuClock = (now: Date = new Date()) => {
    const date = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Hong_Kong", weekday: "short", month: "short", day: "numeric" })
        .format(now).replace(",", "");
    return { date, time: "9:41 AM" };
};
const MenuBar: React.FC<{
    date: string;
    time: string;
}> = ({ date, time }) => (<div style={{
        position: "absolute", left: 0, top: 0, right: 0, height: MENU_H,
        display: "flex", alignItems: "center", padding: "0 22px",
        background: "rgba(255,255,255,.42)",
        borderBottom: "1px solid rgba(29,29,31,.05)",
        fontFamily: F.display, fontSize: 15, color: MENU_INK, letterSpacing: -0.1,
    }}>
    <MojoWordmark height={21} color={MENU_INK}/>
    {["File", "Edit", "View", "Window", "Help"].map((t) => (<span key={t} style={{ marginLeft: 26, fontWeight: 500 }}>{t}</span>))}
    <div style={{ flex: 1 }}/>
    <Wifi />
    <span style={{ width: 22 }}/>
    <Battery />
    <span style={{ marginLeft: 22, fontWeight: 500 }}>{date}</span>
    <span style={{ marginLeft: 14, fontWeight: 500 }}>{time}</span>
  </div>);
const Backdrop: React.FC = () => (<AbsoluteFill style={{ background: "#f6f7f2" }}>
    <AbsoluteFill style={{
        background: [
            "radial-gradient(60% 75% at 0% 0%, rgba(205,245,70,.55) 0%, rgba(205,245,70,0) 70%)",
            "radial-gradient(55% 70% at 100% 100%, rgba(205,245,70,.62) 0%, rgba(205,245,70,0) 72%)",
            "radial-gradient(40% 55% at 0% 100%, rgba(205,245,70,.28) 0%, rgba(205,245,70,0) 70%)",
            "radial-gradient(45% 50% at 100% 0%, rgba(232,236,226,.9) 0%, rgba(232,236,226,0) 70%)",
        ].join(","),
    }}/>
    
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "multiply" }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)"/>
    </svg>
  </AbsoluteFill>);
export const MacSkin: React.FC<MacSkinProps> = ({ src = "", kind = "image", zoomFrom = 1, zoomTo = 1, focusX = 0.5, focusY = 0.5, date, time, }) => {
    const clock = menuClock();
    date = date || clock.date;
    time = time || clock.time;
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();
    const zoom = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [zoomFrom, zoomTo], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
    });
    const media: React.CSSProperties = {
        width: "100%", height: "100%", objectFit: "cover",
        objectPosition: `${focusX * 100}% ${focusY * 100}%`,
        transform: `scale(${zoom})`, transformOrigin: `${focusX * 100}% ${focusY * 100}%`,
    };
    return (<AbsoluteFill>
      <Backdrop />
      <MenuBar date={date} time={time}/>
      {src && <div style={{
                position: "absolute", left: SLOT.x, top: SLOT.y, width: SLOT.w, height: SLOT.h,
                borderRadius: SLOT.radius, overflow: "hidden", background: C.bg,
                boxShadow: "0 40px 90px rgba(40,52,8,.22), 0 12px 28px rgba(40,52,8,.14), 0 0 0 1px rgba(29,29,31,.10)",
            }}>
        {kind === "image" && <Img src={staticFile(src)} style={media}/>}
        {kind === "video" && <OffthreadVideo src={staticFile(src)} style={media} muted/>}
        
        <div style={{ position: "absolute", inset: 0, borderRadius: SLOT.radius, boxShadow: `inset 0 0 0 1px ${C.hairline}`, pointerEvents: "none" }}/>
      </div>}
    </AbsoluteFill>);
};
