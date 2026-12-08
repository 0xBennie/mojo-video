import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, continueRender, delayRender, cancelRender, } from "remotion";
export const FPS = 30;
export const DURATION = 810;
const C = {
    bg: "#121211", bubble: "#2A2A28", text: "#ECECE8", muted: "#8E8E88", dim: "#5C5C58",
    line: "#2C2C2A", lime: "#CDF546", teal: "#2FE0C0", card: "#1C1C1B", ink: "#121211", ink2: "#4A4A44",
} as const;
const UI = '-apple-system, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif';
const CAP = '"Big Shoulders", "Helvetica Neue", sans-serif';
if (typeof window !== "undefined") {
    const handle = delayRender("tpthirds fonts");
    const face = new FontFace("Big Shoulders", `url(${staticFile("newstrade/fonts/BigShouldersDisplay.ttf")})`, { weight: "100 900" });
    face.load()
        .then((f) => { (document.fonts as unknown as {
        add: (x: FontFace) => void;
    }).add(f); continueRender(handle); })
        .catch((e) => cancelRender(e));
}
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, b: number, from = 0, to = 1, easing = EXPO) => interpolate(f, [a, b], [from, to], { ...clamp, easing });
const VX = 182, VY = 52, VW = 1556, VH = 878;
const COL_X = 200, COL_W = 1150;
const PROMPT = "I'm up on my NVDA long. Take profit in thirds: sell 1/3 at +10%, another 1/3 at +20%, and protect the last third with a stop at my entry.";
const STEPS: {
    t: number;
    text: string;
    card?: boolean;
}[] = [
    { t: 135, text: "Checked your current positions" },
    { t: 165, text: "Analyzed recent candlestick data for xyz:NVDA", card: true },
    { t: 215, text: "Loading available capabilities for Price trigger, Close position, Stop loss" },
    { t: 250, text: "Compiling the strategy card: NVDA Take Profit in Thirds" },
];
const INTRO = "I've built your exit plan, but nothing runs until you approve it.";
const BULLETS: [
    string,
    string
][] = [
    ["First third:", "when NVDA is 10% above your entry, sell 1/3 of the position."],
    ["Second third:", "at +20% from entry, sell another 1/3."],
    ["Last third:", "after the first sell, the stop moves to your entry price."],
    ["Prices used:", "NVDA is the 24/7 NVDA perpetual on Hyperliquid, so it can trigger when the US stock market is closed."],
];
const CAPTIONS: {
    from: number;
    l1: string;
    l2: string;
}[] = [
    { from: 0, l1: "TAKE PROFIT IN THIRDS", l2: "JUST TELL MOJO YOUR EXIT PLAN" },
    { from: 125, l1: "MOJO CHECKS YOUR POSITION FIRST", l2: "THEN TURNS YOUR WORDS INTO EXIT RULES" },
    { from: 300, l1: "THREE EXITS, ONE PLAN", l2: "SELL AT +10% AND +20%, THEN A STOP AT YOUR ENTRY" },
    { from: 465, l1: "YOUR EXIT PLAN, READY FOR REVIEW", l2: "NOTHING RUNS UNTIL YOU LAUNCH IT" },
    { from: 620, l1: "LAUNCH IT, MOJO WATCHES THE PRICE", l2: "TRACK EVERY STEP IN THE AGENT PANEL" },
];
const Eyes: React.FC<{
    size: number;
    color?: string;
}> = ({ size, color = C.text }) => (<svg width={size * 1.6} height={size} viewBox="0 0 32 20">
    <circle cx="9" cy="10" r="7.5" fill="none" stroke={color} strokeWidth="2"/>
    <circle cx="23" cy="10" r="7.5" fill="none" stroke={color} strokeWidth="2"/>
    <circle cx="11" cy="7" r="2" fill={color}/><circle cx="25" cy="7" r="2" fill={color}/>
  </svg>);
const Check: React.FC = () => (<svg width="22" height="22" viewBox="0 0 22 22" style={{ flex: "none" }}>
    <path d="M5 11.5l4 4 8-9" fill="none" stroke={C.lime} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>);
const Spinner: React.FC<{
    f: number;
    size?: number;
    color?: string;
}> = ({ f, size = 22, color = C.ink }) => (<svg width={size} height={size} viewBox="0 0 22 22" style={{ transform: `rotate(${f * 14}deg)` }}>
    <circle cx="11" cy="11" r="8" fill="none" stroke={color} strokeOpacity=".25" strokeWidth="2.6"/>
    <path d="M11 3a8 8 0 0 1 8 8" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round"/>
  </svg>);
const Cursor: React.FC<{
    x: number;
    y: number;
    press: number;
    hand?: boolean;
}> = ({ x, y, press, hand }) => (<div style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - press * 0.12})`, transformOrigin: "0 0", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.5))" }}>
    {hand ? (<svg width="40" height="46" viewBox="0 0 26 30">
        <path d="M9 2.5a2 2 0 0 1 4 0V12l1-.2a2 2 0 0 1 2.2 1.5l.1.6 1-.2a2 2 0 0 1 2.3 1.6l.1.5.9-.1a2 2 0 0 1 2.3 1.8V22a7 7 0 0 1-7 7h-3.2a7 7 0 0 1-5.6-2.8L2.6 20a2 2 0 0 1 3-2.7L9 20.5z" fill="#fff" stroke="#000" strokeWidth="1.4"/>
      </svg>) : (<svg width="34" height="44" viewBox="0 0 20 26">
        <path d="M1.5 1.5v20l5-5 3.5 7.5 3-1.4-3.4-7.3h7z" fill="#fff" stroke="#000" strokeWidth="1.4" strokeLinejoin="round"/>
      </svg>)}
  </div>);
const Greeting: React.FC<{
    f: number;
}> = ({ f }) => {
    const typed = PROMPT.slice(0, Math.max(0, Math.floor((f - 18) * 1.75)));
    const out = ramp(f, 112, 126);
    const sendLit = typed.length > 0;
    return (<div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
      <div style={{ position: "absolute", left: 300, top: 170, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 58, height: 58, borderRadius: 29, background: "#3A3A38", display: "grid", placeItems: "center" }}><Eyes size={22}/></div>
        <div style={{ color: C.text, fontSize: 40, fontWeight: 600 }}>Hi, what would you like to invest in today?</div>
      </div>
      <div style={{ position: "absolute", left: 300, top: 260, width: 960, minHeight: 200, background: C.bubble, borderRadius: 24, padding: "28px 32px 70px", boxSizing: "border-box" }}>
        <div style={{ color: typed ? C.text : C.muted, fontSize: 29, lineHeight: 1.5 }}>
          {typed || "Ask Mojo"}
          {f % 30 < 18 && f > 15 && f < 112 ? <span style={{ borderLeft: `2px solid ${C.text}`, marginLeft: 2 }}/> : null}
        </div>
        <div style={{ position: "absolute", right: 24, bottom: 20, width: 46, height: 46, borderRadius: 23, background: sendLit ? C.lime : "#4A4A46", display: "grid", placeItems: "center" }}>
          <svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 17V5M5.5 10.5L11 5l5.5 5.5" fill="none" stroke={C.ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
      </div>
      {["Draw a BTC technical chart", "Watch large on-chain transfers", "Find odds arbitrage opportunities", "Build my morning briefing board"].map((s, i) => (<div key={s} style={{ position: "absolute", left: 320, top: 520 + i * 62, color: C.muted, fontSize: 26 }}>{s}</div>))}
    </div>);
};
const Y = { bubble: 30, think: 290, steps: 350, intro: 790, bullets: 880, card: 1330, tip: 1645 };
const BULLET_H = [92, 92, 92, 132];
const Chat: React.FC<{
    f: number;
}> = ({ f }) => {
    const enter = ramp(f, 112, 132);
    const thought = f >= 300;
    const words = [INTRO, ...BULLETS.map(([a, b]) => a + " " + b)].join(" ").split(" ");
    let shown = Math.max(0, Math.floor((f - 300) * 1.3));
    const take = (s: string) => {
        const w = s.split(" ");
        const n = Math.min(w.length, shown);
        shown -= n;
        return w.slice(0, n).join(" ");
    };
    void words;
    const intro = take(INTRO);
    const bullets = BULLETS.map(([a, b]) => { const t = take(a + " " + b); return [t.slice(0, a.length), t.slice(a.length)]; });
    const cardIn = ramp(f, 455, 478);
    const tip = ramp(f, 480, 496) * (1 - ramp(f, 612, 622));
    const press = ramp(f, 640, 644) * (1 - ramp(f, 648, 654));
    const loading = f >= 646 && f < 690;
    const running = f >= 690;
    return (<div style={{ position: "absolute", left: COL_X, top: 0, width: COL_W, opacity: enter }}>
      
      <div style={{ position: "absolute", right: 0, top: Y.bubble + (1 - enter) * 30, width: 820, background: C.bubble, borderRadius: 24, padding: "24px 30px", boxSizing: "border-box", color: C.text, fontSize: 29, lineHeight: 1.5 }}>{PROMPT}</div>
      
      <div style={{ position: "absolute", left: 0, top: Y.think, display: "flex", alignItems: "center", gap: 14, color: C.muted, fontSize: 27 }}>
        <Eyes size={20} color={C.muted}/>
        <span>{thought ? "Thought for 14s · 4 steps" : `Thinking ${Math.max(1, Math.floor((f - 125) / 15))}s`}</span>
      </div>
      <div style={{ position: "absolute", left: 18, top: Y.steps, borderLeft: `2px solid ${C.line}`, paddingLeft: 30 }}>
        {STEPS.map((s, i) => {
            const o = ramp(f, s.t, s.t + 12);
            const done = f > s.t + 22;
            const top = i === 0 ? 0 : i === 1 ? 58 : i === 2 ? 250 : 308;
            return (<div key={i} style={{ position: "absolute", top, opacity: o, width: 1100 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: done ? C.text : C.muted, fontSize: 27, whiteSpace: "nowrap" }}>
                {done ? <Check /> : <span style={{ width: 22, textAlign: "center", color: C.lime }}>•</span>}
                {s.text}
              </div>
              {s.card ? (<div style={{ marginTop: 14, marginLeft: 34, width: 470, border: `1.5px solid ${C.line}`, borderRadius: 14, padding: "14px 22px", display: "flex", gap: 46, opacity: ramp(f, s.t + 14, s.t + 26) }}>
                  {[["Market", "NVDA/USDC"], ["Timeframe", "1h"], ["Candles", "25"]].map(([k, v]) => (<div key={k}><div style={{ color: C.dim, fontSize: 20 }}>{k}</div><div style={{ color: C.text, fontSize: 30, marginTop: 4 }}>{v}</div></div>))}
                </div>) : null}
              {i === 3 ? (<div style={{ marginTop: 10, marginLeft: 34, color: C.muted, fontSize: 24, opacity: ramp(f, 278, 290) }}>Strategy card ready · 3 exit steps</div>) : null}
            </div>);
        })}
      </div>
      
      <div style={{ position: "absolute", left: 0, top: Y.intro, width: COL_W, color: C.text, fontSize: 30, lineHeight: 1.5 }}>{intro}</div>
      {bullets.map(([a, b], i) => (<div key={i} style={{ position: "absolute", left: 0, top: Y.bullets + BULLET_H.slice(0, i).reduce((s, h) => s + h, 0), width: COL_W, display: "flex", gap: 16, color: C.text, fontSize: 30, lineHeight: 1.5, opacity: a ? 1 : 0 }}>
          <span style={{ color: C.text }}>•</span>
          <span><b>{a}</b>{b}</span>
        </div>))}
      
      <div style={{ position: "absolute", left: 0, top: Y.card + (1 - cardIn) * 30, opacity: cardIn, width: 620, background: C.card, borderRadius: 26, padding: "28px 32px", boxSizing: "border-box", boxShadow: tip > 0.01 ? `0 0 0 ${3 * tip}px ${C.lime}` : "none" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 }}>
          <span style={{ color: C.teal, fontWeight: 600 }}>Trade Agent</span>
          <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
            
            <Img src={staticFile("tpthirds/hyperliquid-wordmark.svg")} style={{ height: 22 }}/>
            <span style={{ color: C.muted }}>Share</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 20, alignItems: "flex-start" }}>
          <div style={{ width: 60, height: 60, borderRadius: 30, background: C.teal, display: "grid", placeItems: "center", flex: "none" }}><Eyes size={22} color={C.ink}/></div>
          <div>
            <div style={{ color: C.text, fontSize: 32, fontWeight: 700 }}>NVDA Take Profit in Thirds</div>
            <div style={{ color: C.muted, fontSize: 23, marginTop: 8 }}>Price trigger · Partial close · Stop loss</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 28 }}>
          {running ? (<div style={{ flex: 1, height: 64, borderRadius: 32, background: "rgba(47,224,192,.16)", color: C.teal, fontSize: 26, fontWeight: 600, display: "grid", placeItems: "center" }}>Executing…  ›</div>) : (<>
              <div style={{ width: 330, height: 64, borderRadius: 32, background: loading ? "#BDBDB8" : "#fff", color: C.ink, fontSize: 26, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${1 - press * 0.04})` }}>
                Launch now {loading ? <Spinner f={f}/> : null}
              </div>
              <div style={{ width: 170, height: 64, borderRadius: 32, background: "#333331", color: C.text, fontSize: 26, fontWeight: 600, display: "grid", placeItems: "center" }}>Details</div>
            </>)}
        </div>
      </div>
      
      <div style={{ position: "absolute", left: 110, top: Y.tip, width: 420, opacity: tip, transform: `translateY(${(1 - tip) * 12}px)`, background: C.lime, borderRadius: 20, padding: "24px 28px", boxSizing: "border-box", color: "#2E3A08" }}>
        <div style={{ position: "absolute", left: 90, top: -12, width: 24, height: 24, background: C.lime, transform: "rotate(45deg)" }}/>
        <div style={{ fontSize: 28, fontWeight: 700, color: C.ink }}>Review, then launch</div>
        <div style={{ fontSize: 23, lineHeight: 1.45, marginTop: 10 }}>Check the conditions and actions. To change anything, just tell Mojo.</div>
        <div style={{ fontSize: 23, lineHeight: 1.45, marginTop: 10 }}>Once approved, the Agent keeps running as planned.</div>
      </div>
    </div>);
};
const PLAN: [
    string,
    string
][] = [
    ["Sell 1/3 at +10% from entry", "Waiting"],
    ["Sell 1/3 at +20% from entry", "Waiting"],
    ["Move stop to entry", "After first sell"],
];
const Panel: React.FC<{
    f: number;
}> = ({ f }) => {
    const o = ramp(f, 700, 722);
    return (<div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 600, background: "#171716", borderLeft: `1.5px solid ${C.line}`, transform: `translateX(${(1 - o) * 620}px)`, padding: "40px 40px", boxSizing: "border-box" }}>
      <div style={{ color: C.text, fontSize: 32, fontWeight: 700 }}>NVDA Take Profit in Thirds</div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 18, padding: "8px 18px", borderRadius: 20, background: "rgba(47,224,192,.14)", color: C.teal, fontSize: 23 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: C.teal }}/> Running
      </div>
      <div style={{ color: C.text, fontSize: 28, fontWeight: 700, marginTop: 50 }}>Execution plan</div>
      {PLAN.map(([a, b], i) => {
            const r = ramp(f, 728 + i * 10, 742 + i * 10);
            return (<div key={a} style={{ display: "flex", gap: 18, marginTop: 30, opacity: r, transform: `translateX(${(1 - r) * 20}px)` }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, border: `2.5px solid ${C.teal}`, marginTop: 9, flex: "none" }}/>
            <div>
              <div style={{ color: C.text, fontSize: 28 }}>{a}</div>
              <div style={{ color: C.muted, fontSize: 23, marginTop: 6 }}>{b}</div>
            </div>
          </div>);
        })}
    </div>);
};
const scrollAt = (f: number) => interpolate(f, [125, 290, 330, 450, 462, 500, 690, 720], [0, 0, 90, 640, 640, 1010, 1010, 1010], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const Window: React.FC<{
    f: number;
}> = ({ f }) => {
    const sc = scrollAt(f);
    const cardTopOnScreen = Y.card - sc;
    const btnX = COL_X + 32 + 165, btnY = cardTopOnScreen + 28 + 24 + 20 + 60 + 28 + 32;
    const cx = interpolate(f, [560, 630], [VW - 260, btnX + 120], { ...clamp, easing: EXPO });
    const cy = interpolate(f, [560, 630], [VH - 120, btnY + 14], { ...clamp, easing: EXPO });
    const press = ramp(f, 640, 644) * (1 - ramp(f, 648, 654));
    return (<div style={{ position: "absolute", left: VX, top: VY, width: VW, height: VH, borderRadius: 22, overflow: "hidden", background: C.bg, boxShadow: "0 30px 70px rgba(40,52,8,.28), 0 8px 18px rgba(40,52,8,.16)", fontFamily: UI }}>
      {f < 130 ? <Greeting f={f}/> : null}
      <div style={{ position: "absolute", left: 0, top: -sc, width: VW }}>{f >= 108 ? <Chat f={f}/> : null}</div>
      {f >= 700 ? <Panel f={f}/> : null}
      {f >= 560 && f < 700 ? <Cursor x={cx} y={cy} press={press} hand={f > 610}/> : null}
    </div>);
};
const Captions: React.FC<{
    f: number;
}> = ({ f }) => {
    const i = CAPTIONS.findLastIndex((c) => c.from <= f);
    const c = CAPTIONS[i];
    const next = CAPTIONS[i + 1];
    const inO = i === 0 ? 1 : ramp(f, c.from, c.from + 8);
    const outO = next ? 1 - ramp(f, next.from - 8, next.from) : 1;
    return (<div style={{ position: "absolute", left: 0, right: 0, top: VY + VH, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, opacity: Math.min(inO, outO), fontFamily: CAP, fontWeight: 700 }}>
      <div style={{ color: C.ink, fontSize: 50, lineHeight: 1.05 }}>{c.l1}</div>
      <div style={{ color: C.ink2, fontSize: 40, lineHeight: 1.05 }}>{c.l2}</div>
    </div>);
};
export const TakeProfitThirds: React.FC = () => {
    const f = useCurrentFrame();
    return (<AbsoluteFill style={{ background: "#F3F4EF" }}>
      <Img src={staticFile("tpthirds/plate.png")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080 }}/>
      <Window f={f}/>
      <Captions f={f}/>
    </AbsoluteFill>);
};
