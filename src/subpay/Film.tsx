import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, random } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Ground, LIME, WHITE, DISPLAY, MONO } from "../../brand/stage";
import { LogoMark } from "../../brand/LogoMark";
import { ease } from "../../motion/easing";
import { EASE, tw, mixColor, clamp01, lerp } from "../../motion/smooth";
import { SC, BEAT, MOVE } from "./timing";
import { INTRO, OPEN, TITLES, CHAT, PLANS, BILL, RESUME, DETAILS, MEMBER, TAIL, NAME, COINS } from "./copy";
const W = 1920;
const H = 1080;
const UI = '"SF Pro Text", -apple-system, "Helvetica Neue", Arial, sans-serif';
const INK = "#111111";
const SUB = "#8C8C87";
const EDGE = "#30302D";
const SCREEN_BG = "#0F0F0E";
const CARD_BG = "#1C1C1B";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rise = (f: number, at: number, dur = 20) => tw(f, at, at + dur, EASE.outExpo);
const bell = (f: number, at: number) => tw(f, at, at + 30, EASE.inOutQuart);
const pressAt = (f: number, at: number) => 0.05 * Math.sin(Math.PI * clamp01((f - at + 2) / 8));
const Words: React.FC<{
    f: number;
    at: number;
    text: string;
    gap?: number;
    out?: number;
    style?: React.CSSProperties;
}> = ({ f, at, text, gap = 4, out, style }) => (<span style={{ display: "inline", ...style }}>
    {text.split(" ").map((w, i) => {
        const p = tw(f, at + i * gap, at + i * gap + 5, EASE.outCubic);
        const q = out === undefined ? 0 : tw(f, out + i, out + i + 5, EASE.inCubic);
        return (<span key={i} style={{ display: "inline-block", opacity: p * (1 - q), filter: p < 0.999 || q > 0.001 ? `blur(${(8 * (1 - p) + 8 * q).toFixed(2)}px)` : undefined, transform: `translateY(${(1 - p) * 10 - q * 14}px)`, marginRight: "0.28em" }}>{w}</span>);
    })}
  </span>);
const Mask: React.FC<{
    p: number;
    q?: number;
    children: React.ReactNode;
    style?: React.CSSProperties;
}> = ({ p, q = 0, children, style }) => (<div style={{ overflow: "hidden", paddingBottom: "0.06em", ...style }}>
    <div style={{ transform: `translateY(${(1 - p) * 110 - q * 150}%)` }}>{children}</div>
  </div>);
const Side: React.FC<{
    f: number;
    l1: string;
    l2: string;
    at: number;
    out?: number;
}> = ({ f, l1, l2, at, out }) => (<div style={{ position: "absolute", left: 110, top: 400, fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", fontSize: 118, lineHeight: 1.02, whiteSpace: "nowrap" }}>
    <div style={{ color: LIME }}><Words f={f} at={at} text={l1} gap={3} out={out}/></div>
    <div style={{ color: WHITE }}><Words f={f} at={at + 6} text={l2} gap={3} out={out === undefined ? undefined : out + 2}/></div>
  </div>);
const Eyes: React.FC<{
    size: number;
    color: string;
    style?: React.CSSProperties;
}> = ({ size, color, style }) => (<svg width={size} height={size * 0.5} viewBox="0 0 40 20" style={style} aria-hidden>
    <circle cx="10" cy="10" r="8.2" fill="none" stroke={color} strokeWidth="2.2"/>
    <circle cx="30" cy="10" r="8.2" fill="none" stroke={color} strokeWidth="2.2"/>
    <circle cx="13" cy="7.5" r="2.6" fill={color}/>
    <circle cx="33" cy="7.5" r="2.6" fill={color}/>
  </svg>);
const Tap: React.FC<{
    f: number;
    at: number;
    x: number;
    y: number;
    size?: number;
}> = ({ f, at, x, y, size = 160 }) => {
    const g = f - at;
    if (g < -8 || g > 16)
        return null;
    const pre = tw(g, -8, 0, EASE.inOutCubic);
    const r = g < 0 ? 0 : g / 16;
    const fade = 1 - ease(g, 6, 16);
    return (<>
      <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: 999, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`, background: "radial-gradient(circle, rgba(205,245,70,.9) 0%, rgba(205,245,70,.3) 35%, rgba(205,245,70,0) 70%)", opacity: pre * fade, mixBlendMode: "screen" }}/>
      {r > 0 && <div style={{ position: "absolute", left: x, top: y, width: 50 + 180 * r, height: 50 + 180 * r, borderRadius: 999, border: `5px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)" }}/>}
    </>);
};
const PW = 660;
const PH = 1362;
const PHONE = { x: 1400, y: 540, s: 0.8 };
const Shell: React.FC<{
    x: number;
    y: number;
    s: number;
    glow?: number;
    tilt?: number;
    children: React.ReactNode;
}> = ({ x, y, s, glow = 0, tilt = 0, children }) => (<div style={{
        position: "absolute", left: x - PW / 2, top: y - PH / 2, width: PW, height: PH, transform: `perspective(2400px) rotateX(${tilt}deg) scale(${s})`, transformOrigin: "50% 50%",
        borderRadius: 110, overflow: "hidden", background: SCREEN_BG,
        boxShadow: `0 0 0 22px #0b0b0a, 0 0 0 26px rgba(255,255,255,.14), 0 120px 240px rgba(0,0,0,.6), 0 0 ${160 * glow}px rgba(205,245,70,${0.5 * glow}), 0 0 ${320 * glow}px rgba(26,73,248,${0.5 * glow})`,
    }}>{children}</div>);
const TopBar: React.FC<{
    title: string;
    back?: boolean;
    center?: boolean;
}> = ({ title, back, center }) => (<div style={{ height: 150, display: "flex", alignItems: "center", padding: "40px 40px 0", gap: 30, fontFamily: UI, color: WHITE }}>
    {back
        ? <span style={{ fontSize: 48, color: WHITE, width: 60 }}>‹</span>
        : <div style={{ width: 36, display: "flex", flexDirection: "column", gap: 9 }}>{[0, 1, 2].map((i) => <div key={i} style={{ height: 4, borderRadius: 2, background: WHITE, width: i === 1 ? 24 : 36 }}/>)}</div>}
    <span style={{ flex: 1, fontSize: center ? 44 : 38, fontWeight: center ? 700 : 400, color: WHITE, textAlign: center ? "center" : "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: center ? 60 : 0 }}>{title}</span>
    {!back && (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={LIME} strokeWidth="2" strokeLinejoin="round"><path d="M12 2c.5 5 5 9.5 10 10-5 .5-9.5 5-10 10-.5-5-5-9.5-10-10 5-.5 9.5-5 10-10z"/></svg>)}
  </div>);
const BottomBar: React.FC<{
    typing?: boolean;
}> = ({ typing }) => (<div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "0 36px 44px", fontFamily: UI }}>
    <div style={{ height: 110, borderRadius: 60, background: "#1A1A19", display: "flex", alignItems: "center", padding: "0 30px", gap: 22 }}>
      <div style={{ width: 54, height: 54, borderRadius: 27, background: "#2A2A28", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 20, height: 20, borderRadius: 10, border: `3px solid ${SUB}` }}/></div>
      <span style={{ fontSize: 38, color: SUB, flex: 1 }}>{CHAT.ask}</span>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: typing ? WHITE : "#2A2A28", display: "flex", alignItems: "center", justifyContent: "center", color: typing ? INK : SUB, fontSize: 40 }}>{typing ? "■" : "↑"}</div>
    </div>
    <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 20 }}>
      <LogoMark draw={1} solid color={WHITE} guideColor={WHITE} guides={0} width={120}/>
    </div>
  </div>);
const ChatScreen: React.FC<{
    f: number;
}> = ({ f }) => {
    const B = BEAT.phone;
    const think = rise(f, B.think, 14);
    const scroll = -520 * tw(f, B.scroll, B.scroll + 26, EASE.inOutQuart);
    const card = rise(f, B.card, 24);
    const btnP = tw(f, B.tapView, B.tapView + 6, EASE.inOutCubic);
    return (<div style={{ position: "absolute", inset: 0, fontFamily: UI, color: WHITE }}>
      <TopBar title={CHAT.prompt}/>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, bottom: 270, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${scroll}px)`, padding: "40px 36px 0" }}>
          <div style={{ textAlign: "center", fontSize: 36, color: SUB, marginBottom: 30, opacity: tw(f, B.typeFrom - 6, B.typeFrom, EASE.outCubic) }}>Sun 13:28</div>
          <div style={{ marginLeft: 50, background: "#1E1E1D", borderRadius: 44, padding: "30px 36px", fontSize: 40, lineHeight: 1.35, minHeight: 120, opacity: tw(f, B.typeFrom - 4, B.typeFrom, EASE.outCubic) }}>
            <Words f={f} at={B.typeFrom} text={CHAT.prompt} gap={(B.typeTo - B.typeFrom) / 13}/>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 44, opacity: think, transform: `translateY(${(1 - think) * 16}px)` }}>
            <Eyes size={64} color={WHITE}/>
            <span style={{ fontSize: 40, color: "#C9C9C4" }}>{CHAT.thinking}</span>
            <span style={{ fontSize: 36, color: SUB }}>⌄</span>
          </div>
          <div style={{ marginTop: 28, marginLeft: 20, paddingLeft: 36, borderLeft: `3px solid ${EDGE}`, display: "flex", flexDirection: "column", gap: 22 }}>
            {CHAT.lines.map((t, i) => {
            const p = rise(f, B.lines[i], 14);
            const head = i === 0;
            return (<div key={t} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: head ? 38 : 36, color: head ? "#C9C9C4" : SUB, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, paddingLeft: head ? 0 : 40 }}>
                  {head ? <span style={{ color: LIME, fontSize: 38 }}>✓</span> : <span style={{ color: SUB }}>•</span>}
                  <span style={{ fontFamily: head ? UI : MONO, whiteSpace: "nowrap" }}>{t}</span>
                </div>);
        })}
          </div>
          
          <div style={{ marginTop: 60, borderRadius: 44, background: CARD_BG, padding: "34px 36px", opacity: card, transform: `translateY(${(1 - card) * 90}px)`, position: "relative" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ width: 70, height: 70, borderRadius: 35, background: LIME, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"><path d="M12 2c.5 5 5 9.5 10 10-5 .5-9.5 5-10 10-.5-5-5-9.5-10-10 5-.5 9.5-5 10-10z"/></svg>
              </div>
              <div>
                <div style={{ fontSize: 42, fontWeight: 700 }}>{CHAT.card.title}</div>
                <div style={{ fontSize: 36, color: SUB }}>{CHAT.card.sub}</div>
              </div>
            </div>
            <div style={{ marginTop: 30, height: 100, borderRadius: 50, background: mixColor(btnP, LIME, "#2E3A12"), color: mixColor(btnP, INK, LIME), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42, fontWeight: 700, transform: `scale(${1 - pressAt(f, B.tapView)})`, position: "relative" }}>{CHAT.card.btn}<Tap f={f} at={B.tapView} x={(PW - 72 - 72) / 2} y={50} size={200}/></div>
          </div>
        </div>
      </div>
      <BottomBar typing={f < B.card}/>
    </div>);
};
const PlansScreen: React.FC<{
    f: number;
}> = ({ f }) => {
    const B = BEAT.phone;
    const lit = tw(f, B.lit, B.lit + 10, EASE.inOutCubic);
    const btnP = tw(f, B.tapUp, B.tapUp + 6, EASE.inOutCubic);
    return (<div style={{ position: "absolute", inset: 0, fontFamily: UI, color: WHITE }}>
      <TopBar title="" back/>
      <div style={{ padding: "10px 36px 0", textAlign: "center" }}>
        <div style={{ fontSize: 48, fontWeight: 500, letterSpacing: -0.5 }}>{PLANS.h1}</div>
        <div style={{ marginTop: 50, height: 92, borderRadius: 46, background: "#1A1A19", display: "flex", padding: 6 }}>
          <div style={{ flex: 1, borderRadius: 40, background: WHITE, color: INK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 600 }}>{PLANS.monthly}</div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, color: SUB }}>{PLANS.annual}</div>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 40 }}>
          {PLANS.tiers.map((t, i) => {
            const pro = i === 1;
            const hot = pro ? lit : 0;
            return (<div key={t.name} style={{ position: "relative", flex: 1, borderRadius: 36, background: mixColor(hot, "#1A1A19", "#2A3314"), border: `3px solid ${mixColor(hot, EDGE, LIME)}`, padding: "30px 14px 26px", boxShadow: hot > 0.01 ? `0 0 ${50 * hot}px rgba(205,245,70,${0.35 * hot})` : undefined }}>
                <div style={{ fontSize: 40, fontWeight: 700, color: mixColor(hot, WHITE, LIME) }}>{t.name}</div>
                <div style={{ marginTop: 10, fontSize: 36, color: SUB }}><span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 68, color: mixColor(hot, WHITE, LIME) }}>{t.price}</span>/mo</div>
                <div style={{ marginTop: 26, height: 84, borderRadius: 42, background: pro ? mixColor(btnP, LIME, "#2E3A12") : WHITE, color: pro ? mixColor(btnP, INK, LIME) : INK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 700, transform: pro ? `scale(${1 - pressAt(f, B.tapUp)})` : undefined, position: "relative" }}>{PLANS.btn}{pro && <Tap f={f} at={B.tapUp} x={82} y={42} size={180}/>}</div>
                <div style={{ marginTop: 22, fontSize: 36, color: pro ? mixColor(hot, SUB, LIME) : SUB }}>{t.agents}</div>
              </div>);
        })}
        </div>
      </div>
    </div>);
};
const ResumeScreen: React.FC = () => (<div style={{ position: "absolute", inset: 0, fontFamily: UI, color: WHITE }}>
    <TopBar title={RESUME.title} back center/>
    <div style={{ padding: "10px 36px 0" }}>
      <div style={{ borderRadius: 40, border: `2px solid ${EDGE}`, padding: "26px 32px", display: "flex", gap: 22, alignItems: "center", fontSize: 36, color: SUB, lineHeight: 1.3 }}>
        <div style={{ width: 36, height: 36, borderRadius: 18, border: `4px solid ${LIME}`, borderRightColor: "transparent", flex: "none" }}/>
        <span>{RESUME.notice}</span>
      </div>
      <div style={{ textAlign: "center", marginTop: 50, fontSize: 38, color: SUB }}>{BILL.plan}</div>
      <div style={{ textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 140, lineHeight: 1 }}>{BILL.amount}</div>
      <div style={{ marginTop: 40, display: "flex", justifyContent: "space-between", fontSize: 36, color: SUB }}><span>Payment method</span></div>
      <div style={{ marginTop: 20, borderRadius: 36, border: `3px solid ${LIME}`, background: "#1A1F10", padding: "28px 34px", display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, border: `4px solid ${LIME}`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 18, height: 18, borderRadius: 9, background: LIME }}/></div>
        <div><div style={{ fontSize: 40, fontWeight: 600 }}>{BILL.method}</div><div style={{ fontSize: 36, color: SUB }}>{BILL.available}</div></div>
      </div>
      <div style={{ marginTop: 20, borderRadius: 36, border: `2px solid ${EDGE}`, padding: "28px 34px", display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, border: `4px solid ${EDGE}` }}/>
        <div style={{ fontSize: 40, fontWeight: 600 }}>{BILL.card}</div>
      </div>
      <div style={{ marginTop: 44, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div><div style={{ fontSize: 40, fontWeight: 600 }}>{BILL.renew}</div><div style={{ fontSize: 36, color: SUB }}>{BILL.renewSub}</div></div>
        <div style={{ width: 96, height: 56, borderRadius: 28, background: LIME, position: "relative", flex: "none" }}><div style={{ position: "absolute", right: 5, top: 5, width: 46, height: 46, borderRadius: 23, background: "#0F0F0E" }}/></div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 36, right: 36, bottom: 100, height: 104, borderRadius: 52, background: "#55661F", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700, color: "#B9D858" }}>{RESUME.btn}</div>
  </div>);
const DetailsScreen: React.FC<{
    f: number;
}> = ({ f }) => {
    const B = BEAT.confirm;
    const done = tw(f, B.done, B.done + 8, EASE.inOutCubic);
    const amt = Math.round(tw(f, B.done, B.done + 12, EASE.outCubic, 0, 99));
    const pill = rise(f, B.pill, 18);
    const row = (k: string, v: string) => (<div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 38, marginTop: 24 }}><span style={{ color: SUB }}>{k}</span><span style={{ fontFamily: k === "Payment method" ? UI : MONO, fontVariantNumeric: "tabular-nums" }}>{v}</span></div>);
    return (<div style={{ position: "absolute", inset: 0, fontFamily: UI, color: WHITE }}>
      <TopBar title={DETAILS.title} back center/>
      <div style={{ padding: "10px 36px 0" }}>
        <div style={{ height: 100, display: "flex", justifyContent: "center", alignItems: "center", flex: "none" }}>
          <div style={{ padding: "10px 30px", borderRadius: 40, background: LIME, color: INK, fontSize: 36, fontWeight: 700, display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap", opacity: pill, transform: `scale(${0.7 + 0.3 * pill})` }}><span>✓</span>{DETAILS.activated}</div>
        </div>
        <div style={{ textAlign: "center", fontSize: 38, color: SUB }}>{DETAILS.plan}</div>
        <div style={{ textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 140, lineHeight: 1 }}>{DETAILS.amount}</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
          <div style={{ padding: "8px 28px", borderRadius: 30, background: mixColor(done, "#2A2A28", "#2A3314"), color: mixColor(done, SUB, LIME), fontSize: 36, display: "inline-grid", overflow: "hidden" }}>
            <span style={{ gridArea: "1 / 1", transform: `translateY(${-done * 110}%)`, opacity: 1 - done }}>{DETAILS.paying}</span>
            <span style={{ gridArea: "1 / 1", transform: `translateY(${(1 - done) * 110}%)`, opacity: done }}>{DETAILS.completed}</span>
          </div>
        </div>
        <div style={{ height: 2, background: EDGE, margin: "40px 0 16px" }}/>
        {row("Payment method", "Wallet balance")}
        {row("Confirmed", `$${amt}.00`)}
        {row("Remaining due", `$${99 - amt}.00`)}
        <div style={{ height: 2, background: EDGE, margin: "40px 0 30px" }}/>
        <div style={{ fontSize: 38, color: SUB }}>{DETAILS.records}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 28 }}>
          <div style={{ width: 60, height: 60, borderRadius: 30, background: "#26A17B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color: WHITE }}>T</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 600 }}>{DETAILS.rec}</div>
            <div style={{ fontSize: 36, color: mixColor(done, SUB, LIME) }}>{done < 0.5 ? DETAILS.awaiting : DETAILS.confirmed}</div>
          </div>
          <div style={{ textAlign: "right" }}><div style={{ fontFamily: MONO, fontSize: 40 }}>{DETAILS.qty}</div><div style={{ fontFamily: MONO, fontSize: 36, color: SUB }}>$99.00</div></div>
        </div>
      </div>
    </div>);
};
const MemberScreen: React.FC = () => (<div style={{ position: "absolute", inset: 0, fontFamily: UI, color: WHITE }}>
    <TopBar title={MEMBER.title} back center/>
    <div style={{ padding: "10px 36px 0" }}>
      <div style={{ fontSize: 36, color: SUB }}>{MEMBER.current}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
        <span style={{ fontSize: 76, fontWeight: 700 }}>{MEMBER.plan}</span>
        <span style={{ padding: "12px 34px", borderRadius: 40, background: LIME, color: INK, fontSize: 38, fontWeight: 700 }}>{MEMBER.upgrade}</span>
      </div>
      <div style={{ marginTop: 40, borderRadius: 36, background: CARD_BG, padding: "30px 34px", display: "flex", justifyContent: "space-between", fontSize: 40 }}><span>{MEMBER.agents}</span><span style={{ fontFamily: MONO, color: SUB }}>{MEMBER.agentsV}</span></div>
      <div style={{ marginTop: 40, borderRadius: 36, background: CARD_BG, padding: "30px 34px" }}>
        <div style={{ fontSize: 36, color: SUB, marginBottom: 10 }}>{MEMBER.sub}</div>
        {MEMBER.rows.map(([k, v], i) => (<div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 0", borderTop: i ? `2px solid ${EDGE}` : undefined, fontSize: 40 }}>
            <span>{k}</span><span style={{ color: i === 1 ? LIME : SUB, fontSize: 38 }}>{v} ›</span>
          </div>))}
      </div>
    </div>
  </div>);
const Push: React.FC<{
    p: number;
    from: React.ReactNode;
    to: React.ReactNode;
}> = ({ p, from, to }) => (<>
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${-p * 30}%)` }}>{from}<div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.55 * p})` }}/></div>
    {p > 0 && <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - p) * 100}%)`, background: SCREEN_BG, boxShadow: "-40px 0 80px rgba(0,0,0,.5)" }}>{to}</div>}
  </>);
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz0123456789&%#";
const TypeIn: React.FC<{
    f: number;
    end: number;
    fade: number;
    style: React.CSSProperties;
}> = ({ f, end, fade, style }) => {
    const n = Math.min(INTRO.length, Math.floor(interpolate(f, [0, end], [1, INTRO.length + 0.999], clamp)));
    const typing = n < INTRO.length;
    const ghost = typing ? GLYPHS[Math.floor(random(`g${Math.floor(f)}`) * GLYPHS.length)] : "";
    const on = typing || Math.floor((f - end) / 8) % 2 === 0;
    return (<span style={{ ...style, display: "inline-flex", alignItems: "center", whiteSpace: "pre" }}>
      {INTRO.slice(0, n)}
      {ghost && <span style={{ opacity: 0.5 }}>{ghost}</span>}
      <span style={{ display: "inline-block", width: "0.07em", height: "1.02em", marginLeft: "0.08em", background: LIME, opacity: (on ? 1 : 0) * (1 - fade) }}/>
    </span>);
};
const Coin: React.FC<{
    f: number;
    at: number;
}> = ({ f, at }) => {
    const p = tw(f, at, at + 60, EASE.inOutCubic);
    if (p <= 0 || p >= 1)
        return null;
    const x = lerp(1500, 420, p), y = lerp(900, 250, p) + 90 * Math.sin(Math.PI * p);
    const s = lerp(0.35, 1.15, p);
    const lit = tw(p, 0.25, 0.6, EASE.inOutCubic);
    return (<div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${lerp(-20, 10, p)}deg)`, opacity: Math.min(1, p * 6) * (1 - ease(p, 0.86, 1)), filter: `blur(${(6 * (1 - lit)).toFixed(2)}px)` }}>
      <div style={{ width: 220, height: 220, borderRadius: 110, background: mixColor(lit, "#143D2E", "#26A17B"), border: `10px solid ${mixColor(lit, "#1E5A44", "#5FD3A8")}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 86, color: WHITE, boxShadow: `0 0 ${80 * lit}px rgba(38,161,123,${0.6 * lit})` }}>USDT</div>
    </div>);
};
const Open: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.open;
    const L = SC.open.dur;
    const gone = tw(f, B.out, B.out + 9, EASE.inCubic);
    const n1 = rise(f, B.name1, 22), n2 = rise(f, B.name2, 22);
    const claim = rise(f, B.claim, 20);
    const fade = tw(f, B.fade, L - 2, EASE.inCubic);
    const D: React.CSSProperties = { fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap", position: "absolute", left: 0, right: 0, textAlign: "center" };
    return (<AbsoluteFill style={{ opacity: 1 - fade, transform: `translateY(${-fade * 260}px) scale(${1 + 0.06 * fade})`, transformOrigin: "50% 40%" }}>
      <Coin f={f} at={B.coin}/>
      {gone < 1 && (<div style={{ position: "absolute", left: 0, right: 0, top: 462, textAlign: "center" }}>
          <Mask p={1} q={gone}><TypeIn f={f} end={B.typeEnd} fade={gone} style={{ fontFamily: UI, fontWeight: 500, fontSize: 130, color: WHITE, letterSpacing: -1, lineHeight: 1.2 }}/></Mask>
        </div>)}
      <div style={{ ...D, top: 300, fontSize: 200 }}><Mask p={n1}><span style={{ color: LIME }}>{OPEN.l1}</span></Mask></div>
      <div style={{ ...D, top: 500, fontSize: 200 }}><Mask p={n2}><span style={{ color: WHITE }}>{OPEN.l2}</span></Mask></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: UI, fontWeight: 500, fontSize: 60, color: WHITE, opacity: claim, transform: `translateY(${(1 - claim) * 40}px)` }}>{OPEN.claim}</div>
    </AbsoluteFill>);
};
const PhoneScene: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.phone;
    const L = SC.phone.dur;
    const up = bell(f, B.rise);
    const y = lerp(H + PH * PHONE.s * 0.5 + 60, PHONE.y, up);
    const tilt = 14 * (1 - up);
    const push = tw(f, B.push, B.push + 12, EASE.inOutCubic);
    const zoom = 1 + 0.32 * tw(f, B.zoom, L, EASE.inCubic);
    const t1 = rise(f, 26, 1);
    const switchTitle = f >= B.card - 6;
    return (<AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${PHONE.x}px ${PHONE.y - 120}px` }}>
        {t1 > 0 && (switchTitle
            ? <Side f={f} l1={TITLES.plan[0]} l2={TITLES.plan[1]} at={B.card - 2}/>
            : <Side f={f} l1={TITLES.ask[0]} l2={TITLES.ask[1]} at={26} out={B.card - 16}/>)}
        <Shell x={PHONE.x} y={y} s={PHONE.s} tilt={tilt}>
          <Push p={push} from={<ChatScreen f={f}/>} to={<PlansScreen f={f}/>}/>
        </Shell>
      </AbsoluteFill>
    </AbsoluteFill>);
};
const BLACK_W = 940;
const Card: React.FC<{
    f: number;
    at: number;
    y: number;
    h: number;
    children: React.ReactNode;
    fade: number;
}> = ({ f, at, y, h, children, fade }) => {
    const p = tw(f, at, at + 10, EASE.inOutCubic);
    const settle = tw(f, at + 10, at + 22, EASE.outCubic);
    return (<div style={{
            position: "absolute", left: W / 2 - BLACK_W / 2, top: y, width: BLACK_W, height: h, borderRadius: 40, background: "#141413", border: `3px solid ${EDGE}`, boxSizing: "border-box", padding: "0 48px",
            display: "flex", alignItems: "center", fontFamily: UI, color: WHITE, opacity: p * (1 - fade), transform: `translateY(${(1 - p) * -70 + (1 - settle) * 6}px)`, filter: p < 0.999 ? `blur(${(6 * (1 - p)).toFixed(2)}px)` : undefined,
        }}>{children}</div>);
};
const Bubble: React.FC<{
    f: number;
    i: number;
    from: number;
}> = ({ f, i, from }) => {
    const c = COINS[i];
    const depth = 0.45 + 0.55 * random(`d${i}`);
    const dur = 70 + 40 * (1 - depth);
    const p = clamp01((f - from - i * 5) / dur);
    if (p <= 0 || p >= 1)
        return null;
    const y0 = 120 + random(`y${i}`) * 820;
    const x = lerp(-200, W + 200, p);
    const size = 90 + 110 * depth;
    return (<div style={{ position: "absolute", left: x, top: y0 + Math.sin(p * Math.PI * 2 + i) * 40, transform: `translate(-50%, -50%) scale(${depth})`, opacity: Math.min(1, p * 8, (1 - p) * 8) * (0.5 + 0.5 * depth), filter: depth < 0.75 ? `blur(${((0.75 - depth) * 10).toFixed(2)}px)` : undefined, width: size, height: size, borderRadius: size, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 58, color: WHITE, boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>{c.t}</div>);
};
const Black: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.black;
    const toggle = tw(f, B.toggle, B.toggle + 8, EASE.inOutCubic);
    const fill = tw(f, B.fill, B.fill + 14, EASE.inOutQuart);
    const up = bell(f, B.phone);
    const cardsFade = tw(f, B.phone + 6, B.phone + 22, EASE.inCubic);
    const ground = tw(f, B.ground, B.ground + 10, EASE.inOutCubic);
    const glow = Math.min(up, 1 - tw(f, B.land - 10, B.land - 2, EASE.inCubic));
    const y = lerp(H + 700, PHONE.y, up);
    const s = lerp(0.5, PHONE.s, up);
    const x = lerp(W / 2, PHONE.x, tw(f, B.phone + 8, B.land, EASE.inOutQuart));
    return (<AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ground }}/>
      <AbsoluteFill style={{ opacity: 1 - tw(f, B.land - 10, B.land - 1, EASE.inCubic) }}>{Array.from({ length: COINS.length }, (_, i) => <Bubble key={i} f={f} i={i} from={B.phone - 6}/>)}</AbsoluteFill>
      <Card f={f} at={B.c1} y={150} h={190} fade={cardsFade}>
        <span style={{ fontSize: 44, color: SUB }}>{BILL.plan}</span>
        <span style={{ marginLeft: "auto", fontFamily: DISPLAY, fontWeight: 800, fontSize: 130, lineHeight: 1 }}>{BILL.amount}</span>
      </Card>
      <Card f={f} at={B.c2} y={370} h={190} fade={cardsFade}>
        <div style={{ width: 48, height: 48, borderRadius: 24, border: `5px solid ${LIME}`, display: "flex", alignItems: "center", justifyContent: "center", marginRight: 30 }}><div style={{ width: 22, height: 22, borderRadius: 11, background: LIME }}/></div>
        <div><div style={{ fontSize: 56, fontWeight: 700 }}>{BILL.method}</div><div style={{ fontSize: 40, color: SUB }}>{BILL.available}</div></div>
        <div style={{ marginLeft: "auto", fontSize: 40, color: SUB, opacity: 0.6 }}>{BILL.card}</div>
      </Card>
      <Card f={f} at={B.c3} y={590} h={170} fade={cardsFade}>
        <div><div style={{ fontSize: 50, fontWeight: 700 }}>{BILL.renew}</div><div style={{ fontSize: 38, color: SUB }}>{BILL.renewSub}</div></div>
        <div style={{ marginLeft: "auto", width: 120, height: 68, borderRadius: 34, background: mixColor(toggle, "#3A3A38", LIME), position: "relative" }}><div style={{ position: "absolute", top: 6, left: 6 + 52 * toggle, width: 56, height: 56, borderRadius: 28, background: "#0F0F0E" }}/></div>
      </Card>
      
      <div style={{ position: "absolute", left: W / 2 - BLACK_W / 2, top: 810, width: BLACK_W, height: 130, borderRadius: 65, border: `3px solid ${mixColor(tw(f, B.c3 + 10, B.c3 + 18, EASE.outCubic), EDGE, LIME)}`, boxSizing: "border-box", overflow: "hidden", opacity: tw(f, B.c3 + 8, B.c3 + 18, EASE.outCubic) * (1 - cardsFade), transform: `translateY(${(1 - tw(f, B.c3 + 8, B.c3 + 20, EASE.outCubic)) * 30}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: LIME }}/>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UI, fontWeight: 700, fontSize: 54, color: mixColor(tw(fill, 0.35, 0.65, EASE.inOutCubic), WHITE, INK) }}>{BILL.btn}</div>
      </div>
      {up > 0 && (<Shell x={x} y={y} s={s} glow={glow} tilt={10 * (1 - up)}>
          <ResumeScreen />
        </Shell>)}
    </AbsoluteFill>);
};
const Confirm: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.confirm;
    const L = SC.confirm.dur;
    const p1 = tw(f, B.details, B.details + 12, EASE.inOutCubic);
    const p2 = tw(f, B.member, B.member + 12, EASE.inOutCubic);
    const zoom = 1 + 0.34 * tw(f, B.zoom, L, EASE.inCubic);
    const out = tw(f, L - 8, L, EASE.inCubic);
    return (<AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${PHONE.x}px ${PHONE.y - 140}px`, opacity: 1 - out }}>
      <Side f={f} l1={TITLES.confirm[0]} l2={TITLES.confirm[1]} at={B.t1}/>
      <Shell x={PHONE.x} y={PHONE.y} s={PHONE.s}>
        <Push p={p2} from={<Push p={p1} from={<ResumeScreen />} to={<DetailsScreen f={f}/>}/>} to={<MemberScreen />}/>
      </Shell>
    </AbsoluteFill>);
};
const Tail: React.FC = () => {
    const frame = useCurrentFrame();
    const f = frame - 12;
    const plate = tw(frame, 0, 12, EASE.inOutCubic);
    const B = BEAT.tail;
    const T: React.CSSProperties = { fontFamily: UI, fontWeight: 500, color: WHITE, letterSpacing: -1, whiteSpace: "nowrap" };
    const big = tw(f, B.andthe, B.andthe + 9, EASE.outExpo);
    const shrink = tw(f, B.shrink, B.shrink + 14, EASE.inOutCubic);
    const eyes = tw(f, B.eyes, B.eyes + 16, EASE.inOutCubic);
    const hideFirst = tw(f, B.andthe - 4, B.andthe, EASE.inCubic);
    const C: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center", alignItems: "center", transform: "translateY(-50%)" };
    return (<AbsoluteFill style={{ background: `rgba(10,12,7,${plate})` }}>
      {hideFirst < 1 && (<div style={{ position: "absolute", left: 0, right: 0, top: 478, textAlign: "center", ...T, fontSize: 96, opacity: 1 - hideFirst }}>
          <Words f={f} at={B.say} text={TAIL.a} gap={5}/>
          {f >= B.once && <Words f={f} at={B.once} text={TAIL.b}/>}
        </div>)}
      {f >= B.andthe && shrink < 1 && (<div style={C}>
          <span style={{ ...T, fontSize: lerp(200, 96, shrink), display: "inline-block", opacity: big * (1 - shrink), filter: big < 0.999 || shrink > 0.001 ? `blur(${(10 * (1 - big) + 6 * shrink).toFixed(2)}px)` : undefined, transform: `translateY(${(1 - big) * 30}px)` }}>{TAIL.c}</span>
        </div>)}
      {f >= B.shrink && (<div style={{ ...C, opacity: shrink, filter: shrink < 0.999 ? `blur(${(6 * (1 - shrink)).toFixed(2)}px)` : undefined }}>
          <span style={{ ...T, fontSize: 96, paddingRight: "0.28em" }}>{TAIL.c}</span>
          <span style={{ display: "inline-flex", alignItems: "center", width: eyes * 170, justifyContent: "center", overflow: "visible" }}>
            <Eyes size={100} color={WHITE} style={{ opacity: eyes, filter: eyes < 0.999 ? `blur(${(8 * (1 - eyes)).toFixed(2)}px)` : undefined, transform: `scale(${0.6 + 0.4 * eyes})` }}/>
          </span>
          <span style={{ ...T, fontSize: 96 }}><Words f={f} at={B.shrink + 6} text={TAIL.d} gap={3}/></span>
        </div>)}
    </AbsoluteFill>);
};
const Name: React.FC = () => {
    const f = useCurrentFrame();
    const B = BEAT.name;
    const sw1 = tw(f, B.now, B.now + 7, EASE.inOutCubic);
    const sw2 = tw(f, B.mark, B.mark + 7, EASE.inOutCubic);
    const T: React.CSSProperties = { fontFamily: UI, fontWeight: 500, color: WHITE, letterSpacing: -1, whiteSpace: "nowrap", fontSize: 96, position: "absolute", left: 0, right: 0, textAlign: "center" };
    return (<AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 480, height: 130, overflow: "hidden" }}>
        <div style={{ ...T, top: 0, transform: `translateY(${-sw1 * 130}px)`, opacity: 1 - sw1 }}><Words f={f} at={B.feat} text={NAME.feat} gap={4}/></div>
        <div style={{ ...T, top: 0, transform: `translateY(${(1 - sw1) * 130 - sw2 * 130}px)`, opacity: sw1 * (1 - sw2) }}>{NAME.now}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center", transform: `translateY(-50%) translateY(${(1 - sw2) * 60}px)`, opacity: sw2 }}>
        <LogoMark draw={1} solid color={LIME} guideColor={LIME} guides={0} width={520}/>
      </div>
    </AbsoluteFill>);
};
const on = (k: keyof typeof SC) => ({ from: SC[k].from, durationInFrames: SC[k].dur });
const Body: React.FC = () => (<AbsoluteFill>
    <Sequence {...on("open")}><Open /></Sequence>
    <Sequence {...on("phone")}><PhoneScene /></Sequence>
    
    <Sequence from={SC.black.from} durationInFrames={SC.black.dur + 2}><Black /></Sequence>
    <Sequence from={SC.confirm.from} durationInFrames={SC.confirm.dur + 2}><Confirm /></Sequence>
    
    <Sequence from={SC.tail.from - 12} durationInFrames={SC.tail.dur + 12}><Tail /></Sequence>
    <Sequence {...on("name")}><Name /></Sequence>
  </AbsoluteFill>);
const Stage: React.FC = () => <Ground f={Math.floor(useCurrentFrame())}/>;
const Outro: React.FC = () => {
    const f = useCurrentFrame();
    return <AbsoluteFill style={{ opacity: ease(f, 0, 12) }}><OffthreadVideo src={staticFile("endings/mojo-dark-ending-silent.mp4")} muted/></AbsoluteFill>;
};
export const SubpayFilm: React.FC = () => (<AbsoluteFill style={{ background: "#121211" }}>
    <Sequence durationInFrames={SC.outro.from + 12}><Stage /></Sequence>
    <Sequence from={SC.outro.from} durationInFrames={SC.outro.dur}><Outro /></Sequence>
    <Sequence durationInFrames={SC.outro.from + 12}>
      <CameraMotionBlur shutterAngle={180} samples={8}><Body /></CameraMotionBlur>
    </Sequence>
  </AbsoluteFill>);
void MOVE;
