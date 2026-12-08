import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { V2 } from "./copy";
import { COL, TAB, Eye, Grain, ramp, money, Chequer, Plate } from "./kit";
export const SANS = '"SF Pro Display", -apple-system, "Helvetica Neue", Arial, sans-serif';
export const UI = '"SF Pro Text", -apple-system, "Helvetica Neue", Arial, sans-serif';
export const NUM = '"Advent Pro", "SF Pro Display", sans-serif';
export const M = { page: "#101010", card: "#181818", line: "#262626", input: "#1D1D1D", send: "#CDFD61", sub: "#8A8A8A", text: "#EDEDED", exec: "#223430" };
export const TEAL = "#34D9C3";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const flex = (dir: "row" | "column" = "row"): React.CSSProperties => ({ display: "flex", flexDirection: dir, alignItems: "center", justifyContent: "center" });
export const SKEW: React.CSSProperties = { display: "inline-block", transform: "skewX(-7deg)" };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export type K = number[];
export const track = (keys: K[], f: number): number[] => {
    const n = keys.length;
    if (f <= keys[0][0])
        return keys[0].slice(1);
    if (f >= keys[n - 1][0])
        return keys[n - 1].slice(1);
    let i = 0;
    while (f > keys[i + 1][0])
        i++;
    const slope = (a: number, d: number) => (keys[a + 1][d] - keys[a][d]) / (keys[a + 1][0] - keys[a][0]);
    const tan = (k: number, d: number) => {
        if (k === 0 || k === n - 1)
            return 0;
        const s0 = slope(k - 1, d), s1 = slope(k, d);
        return s0 * s1 <= 0 ? 0 : 2 / (1 / s0 + 1 / s1);
    };
    const h = keys[i + 1][0] - keys[i][0], t = (f - keys[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return keys[0].slice(1).map((_, j) => {
        const d = j + 1;
        return (2 * t3 - 3 * t2 + 1) * keys[i][d] + (t3 - 2 * t2 + t) * tan(i, d) * h + (-2 * t3 + 3 * t2) * keys[i + 1][d] + (t3 - t2) * tan(i + 1, d) * h;
    });
};
export const MBlur: React.FC<{
    id: string;
    vx: number;
    vy: number;
    children: React.ReactNode;
}> = ({ id, vx, vy, children }) => {
    const sx = Math.min(40, Math.abs(vx) * 0.45), sy = Math.min(40, Math.abs(vy) * 0.45);
    if (sx < 0.6 && sy < 0.6)
        return <AbsoluteFill>{children}</AbsoluteFill>;
    return (<>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${sx.toFixed(1)} ${sy.toFixed(1)}`}/></filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </>);
};
export const Floor: React.FC<{
    children?: React.ReactNode;
}> = ({ children }) => (<AbsoluteFill style={{ background: COL.paper, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(75% 42% at 50% 112%, rgba(205,245,70,.95) 0%, rgba(205,245,70,.5) 42%, rgba(205,245,70,0) 76%)" }}/>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(205,245,70,.3) 0%, rgba(205,245,70,0) 34%)" }}/>
    {children}
    <Grain opacity={0.05}/>
  </AbsoluteFill>);
export type TitleItem = [
    number,
    string,
    number?,
    boolean?
];
export const TitleBar: React.FC<{
    items: TitleItem[];
    end?: number;
    y?: number;
}> = ({ items, end, y = 60 }) => {
    const f = useCurrentFrame();
    const idx = items.reduce((a, it, i) => (f >= it[0] ? i : a), -1);
    if (idx < 0)
        return null;
    const line = (it: TitleItem, shift: number, key: string) => {
        const size = it[2] ?? 104;
        return (<div key={key} style={{ position: "absolute", left: 0, right: 0, top: y, height: size * 1.3, overflow: "hidden", display: "flex", justifyContent: "center", zIndex: 30 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.25, color: COL.ink, letterSpacing: -2, whiteSpace: "nowrap", transform: `translateY(${shift * 100}%)` }}>{it[1]}</div>
      </div>);
    };
    const cur = items[idx];
    const p = cur[3] ? 1 : ramp(f, cur[0], cur[0] + 9);
    const q = end === undefined ? 0 : ramp(f, end, end + 8);
    const out: React.ReactNode[] = [];
    if (p < 1 && idx > 0)
        out.push(line(items[idx - 1], -p, "prev"));
    if (q < 1)
        out.push(line(cur, (1 - p) - q, "cur"));
    return <>{out}</>;
};
export const CARD_W = 760, CARD_H = 430;
export const RacerCard: React.FC<{
    plate: string;
    amount?: number;
    fuel?: number;
    shut?: number;
    grey?: number;
    red?: boolean;
    glow?: number;
    content?: number;
}> = ({ plate, amount = 0, fuel = 0, shut = 0, grey = 0, red = false, glow = 0, content = 1 }) => {
    const hot = red ? COL.red : COL.lime;
    return (<div style={{
            width: CARD_W, height: CARD_H, borderRadius: 48, background: COL.card, position: "relative", overflow: "hidden",
            boxShadow: `0 60px 120px rgba(40,52,8,.35), 0 0 ${90 * glow}px rgba(205,245,70,${0.75 * glow})`, filter: grey > 0 ? `grayscale(${grey})` : undefined,
        }}>
      <div style={{ opacity: content }}>
        <Chequer w={CARD_W} rows={1} cell={22} dark={COL.lime} style={{ position: "absolute", top: 0, left: 0, opacity: 0.9 }}/>
        <div style={{ position: "absolute", left: 50, top: 66 }}><Plate n={plate} size={76} tone="lime"/></div>
        <div style={{ position: "absolute", right: 46, top: 52, ...flex(), gap: 16 }}>
          <Eye size={118} color={COL.lime} close={shut} weight={7}/><Eye size={118} color={COL.lime} close={shut} weight={7}/>
        </div>
        <div style={{ position: "absolute", left: 50, top: 190, fontFamily: NUM, fontWeight: 800, fontSize: 150, lineHeight: 1, color: hot, ...TAB, ...SKEW }}>{money(Math.round(amount))}</div>
        <div style={{ position: "absolute", left: 50, top: CARD_H - 78, width: CARD_W - 100, height: 34, borderRadius: 17, border: "4px solid #3a3b37", padding: 5, boxSizing: "border-box" }}>
          <div style={{ width: `${Math.max(fuel * 100, fuel > 0 ? 2 : 0)}%`, height: "100%", borderRadius: 12, background: hot, boxShadow: fuel > 0 ? `0 0 18px ${hot}` : undefined }}/>
        </div>
      </div>
    </div>);
};
export type Tok = {
    logo: string;
    ticker: string;
};
export const Coin: React.FC<{
    t: Tok;
    size: number;
    flip?: number;
    glint?: number;
}> = ({ t, size, flip = 0, glint = 0 }) => {
    const cx = Math.cos(flip * Math.PI);
    const back = cx < 0;
    const tk = Math.round(size * 0.3);
    const rim = Math.round(size * 0.085);
    return (<div style={{ width: size, height: size, position: "relative", transform: `scaleX(${Math.max(0.08, Math.abs(cx)).toFixed(3)})`, filter: "drop-shadow(0 18px 26px rgba(40,52,8,.28))" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "repeating-conic-gradient(#E9D898 0deg 5deg, #A88A3C 5deg 10deg)", boxShadow: "inset 0 0 0 3px rgba(80,60,10,.35)" }}/>
      <div style={{
            position: "absolute", inset: rim, borderRadius: "50%", ...flex(), overflow: "hidden",
            background: back ? `radial-gradient(circle at 35% 30%, #2a2b27 0%, ${COL.ink} 70%)` : "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #EEEDE6 75%)",
            boxShadow: "inset 0 -6px 14px rgba(0,0,0,.12)",
        }}>
        {back
            ? <span style={{ fontFamily: NUM, fontWeight: 800, fontSize: tk, color: COL.lime, letterSpacing: 1 }}>{t.ticker}</span>
            : <Img src={staticFile(t.logo)} style={{ width: "58%", height: "58%", objectFit: "contain" }}/>}
        {glint > 0 && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,${0.9 * glint}) 50%, rgba(255,255,255,0) 70%)` }}/>}
      </div>
    </div>);
};
export const TOK = {
    btc: { logo: "overdrive/logos/bitcoin.svg", ticker: "BTC" }, eth: { logo: "overdrive/logos/ethereum.svg", ticker: "ETH" }, sol: { logo: "overdrive/logos/solana.svg", ticker: "SOL" },
    nvda: { logo: "take/logos/nvidia-eye.svg", ticker: "NVDA" }, tsla: { logo: "take/logos/tesla-t.svg", ticker: "TSLA" }, aapl: { logo: "take/logos/apple.svg", ticker: "AAPL" },
    meta: { logo: "take/logos/meta.svg", ticker: "META" }, amzn: { logo: "take/logos/amazon.svg", ticker: "AMZN" }, msft: { logo: "take/logos/microsoft.svg", ticker: "MSFT" },
    googl: { logo: "take/logos/google.svg", ticker: "GOOGL" }, nflx: { logo: "take/logos/netflix.svg", ticker: "NFLX" },
} satisfies Record<string, Tok>;
export const Glass: React.FC<{
    kind: "flag" | "trophy";
    size: number;
}> = ({ kind, size }) => (<svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", filter: "drop-shadow(0 22px 30px rgba(120,150,20,.35))" }}>
    <defs>
      <linearGradient id={`gl-${kind}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3FFC2" stopOpacity=".95"/><stop offset=".55" stopColor="#CDF546" stopOpacity=".75"/><stop offset="1" stopColor="#9DC21C" stopOpacity=".9"/></linearGradient>
    </defs>
    {kind === "flag" ? (<g>
        <rect x="14" y="8" width="6" height="88" rx="3" fill={`url(#gl-${kind})`}/>
        <path d="M20 10 C40 4 55 18 86 10 L86 52 C55 60 40 46 20 52 Z" fill={`url(#gl-${kind})`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.5"/>
        {[0, 1, 2, 3].map((i) => [0, 1].map((j) => (i + j) % 2 ? null : <rect key={`${i}${j}`} x={24 + i * 15} y={16 + j * 16} width="14" height="14" fill="#121211" opacity=".55" transform={`skewY(${-3 + i * 2})`}/>))}
      </g>) : (<g fill={`url(#gl-${kind})`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.5">
        <path d="M28 10 H72 V36 C72 52 62 62 50 62 C38 62 28 52 28 36 Z"/>
        <path d="M28 18 H14 C14 34 22 40 30 40" fill="none" strokeWidth="5" stroke="#CDF546"/>
        <path d="M72 18 H86 C86 34 78 40 70 40" fill="none" strokeWidth="5" stroke="#CDF546"/>
        <rect x="45" y="62" width="10" height="16"/><rect x="32" y="78" width="36" height="12" rx="3"/>
      </g>)}
    <path d="M30 16 Q34 30 30 44" stroke="#fff" strokeOpacity=".8" strokeWidth="3" fill="none" strokeLinecap="round"/>
  </svg>);
export const typed = (s: string, f: number, a: number, b: number) => s.slice(0, Math.round(s.length * interpolate(f, [a, b], [0, 1], clamp)));
export const AgentCard: React.FC<{
    exec: number;
    press?: number;
    w?: number;
    pnl?: number;
    pnlIn?: number;
}> = ({ exec, press = 0, w = 1100, pnl = 0, pnlIn = 0 }) => (<div style={{ width: w, padding: "38px 46px 46px", borderRadius: 44, background: M.card, border: `2px solid ${M.line}`, fontFamily: UI, color: M.text, boxSizing: "border-box", boxShadow: "0 50px 110px rgba(0,0,0,.35)", position: "relative" }}>
    <div style={{ ...flex(), justifyContent: "space-between", fontSize: 38, marginBottom: 30 }}>
      <span style={{ color: TEAL, fontWeight: 600 }}>{V2.agent.label}</span>
      <Plate n="#07" size={52} tone="lime"/>
    </div>
    <div style={{ ...flex(), justifyContent: "flex-start", gap: 28, marginBottom: 40 }}>
      <div style={{ width: 104, height: 104, borderRadius: 52, background: "#FFFFFF", ...flex(), flex: "none" }}><Img src={staticFile(TOK.nvda.logo)} style={{ width: 64, height: 64, objectFit: "contain" }}/></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 52, fontWeight: 700, whiteSpace: "nowrap" }}>{V2.agent.title}</div>
        <div style={{ fontSize: 38, color: M.sub, marginTop: 6 }}>{V2.agent.sub}</div>
      </div>
      {pnlIn > 0 && <div style={{ flex: "none", fontFamily: NUM, fontWeight: 800, fontSize: 112, lineHeight: 1, color: COL.lime, opacity: pnlIn, transform: `translateY(${(1 - pnlIn) * 30}px) skewX(-7deg)`, ...TAB }}>{`+$${pnl.toFixed(2)}`}</div>}
    </div>
    {exec < 0.5
        ? <div style={{ ...flex(), gap: 24 }}>
          <div style={{ flex: 1.6, height: 96, borderRadius: 48, background: press > 0 ? "#BDBDBD" : "#FFFFFF", color: "#111", fontSize: 42, fontWeight: 600, ...flex() }}>Launch now</div>
          <div style={{ flex: 1, height: 96, borderRadius: 48, background: "#2A2A2A", fontSize: 42, fontWeight: 600, ...flex() }}>Details</div>
        </div>
        : <div style={{ height: 96, borderRadius: 48, background: M.exec, color: TEAL, fontSize: 42, fontWeight: 700, ...flex(), opacity: exec, boxShadow: `0 0 ${44 * exec}px rgba(52,217,195,${0.5 * exec})` }}>Executing… ›</div>}
  </div>);
export const Tap: React.FC<{
    at: number;
    x: number;
    y: number;
}> = ({ at, x, y }) => {
    const f = useCurrentFrame();
    if (f < at || f > at + 10)
        return null;
    const p = (f - at) / 10;
    return <div style={{ position: "absolute", left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: "50%", border: `8px solid ${COL.lime}`, transform: `scale(${0.6 + p * 1.6})`, opacity: 1 - p, boxShadow: `0 0 40px ${COL.lime}`, zIndex: 40 }}/>;
};
export const Tile: React.FC<{
    w: number;
    h: number;
    on?: boolean;
    eye?: number;
}> = ({ w, h, on = true, eye = 24 }) => (<div style={{ width: w, height: h, borderRadius: 12, background: on ? COL.card : "rgba(18,18,17,.07)", ...flex(), gap: 6, boxShadow: on ? "0 10px 18px rgba(40,52,8,.22)" : undefined }}>
    <Eye size={eye} color={on ? COL.lime : "rgba(18,18,17,.22)"} weight={7}/><Eye size={eye} color={on ? COL.lime : "rgba(18,18,17,.22)"} weight={7}/>
  </div>);
