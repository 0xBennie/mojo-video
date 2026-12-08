import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { V2 } from "./copy";
import { COL, TAB, Eye, Burst, ramp, roll, money, Chequer, Plate, IN3, EXPO } from "./kit";
import { SANS, NUM, M, clamp, flex, SKEW, lerp, track, MBlur, Floor, TitleBar, CARD_W, CARD_H, RacerCard, Coin, TOK, type Tok, Glass, typed, AgentCard, Tap, Tile, } from "./Cards";
import { shot, PRODUCT_BLOCKS, type BlockKey } from "./timing";
const rel = (b: BlockKey, n: number | string) => shot(n).from - shot(PRODUCT_BLOCKS[b][0]).from;
const blockLen = (b: BlockKey) => { const ns = PRODUCT_BLOCKS[b]; const l = shot(ns[ns.length - 1]); return l.from + l.dur - shot(ns[0]).from; };
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const Headlight: React.FC<{
    len?: number;
}> = ({ len = 7 }) => {
    const f = useCurrentFrame();
    if (f > len + 1)
        return null;
    const r = ramp(f, 0, len, 140, 1500, IN3);
    return (<AbsoluteFill style={{ zIndex: 50 }}>
      <AbsoluteFill style={{ background: COL.night, opacity: f < len ? 1 : 0 }}/>
      <div style={{ position: "absolute", left: 960 - r, top: 540 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, #FFFFFF 0%, #FFF8E2 60%, #F6F7F2 100%)", boxShadow: "0 0 200px 80px rgba(255,248,226,.8)" }}/>
    </AbsoluteFill>);
};
const GRID = { cols: 10, rows: 10, w: 100, h: 57, gx: 14, gy: 14 };
const GW = GRID.cols * GRID.w + (GRID.cols - 1) * GRID.gx;
const GH = GRID.rows * GRID.h + (GRID.rows - 1) * GRID.gy;
const GC = { x: 960, y: 1560 };
const tileWorld = (c: number, r: number) => ({ x: GC.x - GW / 2 + c * (GRID.w + GRID.gx) + GRID.w / 2, y: GC.y - GH / 2 + r * (GRID.h + GRID.gy) + GRID.h / 2 });
const TGT = { c: 5, r: 4 };
const P = tileWorld(TGT.c, TGT.r);
const DIVE = CARD_W / GRID.w;
const WIN = { x: 200, y: 220, w: 1520, h: 820 };
const INNER: Tok[] = [TOK.btc, TOK.eth, TOK.sol];
const OUTER: Tok[] = [TOK.nvda, TOK.tsla, TOK.aapl, TOK.meta, TOK.amzn, TOK.msft, TOK.googl, TOK.nflx];
export const IntroScene: React.FC = () => {
    const f = useCurrentFrame();
    const T = { s10: rel("intro", 10), s11: rel("intro", 11), s12: rel("intro", 12), s12b: rel("intro", "12b"), s13: rel("intro", 13), s14: rel("intro", 14), end: blockLen("intro") };
    const diveEnd = T.s11 - 2;
    const camKeys = [
        [0, 960, 540, Math.log(1.1)], [24, 960, 540, Math.log(1.02)], [T.s10 - 16, 960, 540, 0],
        [T.s10 + 4, 960, GC.y - 70, 0], [T.s10 + 28, 960, GC.y - 70, Math.log(1.03)],
        [diveEnd, P.x, P.y - 70 / DIVE, Math.log(DIVE)],
    ];
    const cam = (g: number) => { const [x, y, lz] = track(camKeys, g); return { x, y, z: Math.exp(lz) }; };
    const c0 = cam(f), c1 = cam(f - 1);
    const toScreen = (w: {
        x: number;
        y: number;
    }, c = c0) => ({ x: (w.x - c.x) * c.z + 960, y: (w.y - c.y) * c.z + 540 });
    const worldOn = f < diveEnd + 2;
    const cardKeys = [[diveEnd, 960, 610, 1], [T.s11 + 42, 960, 612, 1.03], [T.s12 + 20, 960, 628, 0.84], [T.s12b + 2, 960, 645, 0.72], [T.s12b + 30, 960, 652, 0.6], [T.s12b + 40, 960, 652, 0.6]];
    let card = { x: 0, y: 0, s: 0 };
    if (f < diveEnd) {
        const p = toScreen(P);
        card = { x: p.x, y: p.y, s: (c0.z * GRID.w) / CARD_W };
    }
    else {
        const [x, y, s] = track(cardKeys, f);
        card = { x, y, s };
    }
    const amount = roll(f, T.s11 + 4, T.s11 + 28, 100);
    const morphA = T.s12b + 38, morphB = morphA + 18;
    const morph = ramp(f, morphA, morphB, 0, 1, INOUT);
    const cardVis = f < morphA + 8;
    const ringR = 470 * card.s;
    const tilt = ramp(f, T.s12b, T.s12b + 16, 0, 1, INOUT);
    const ringOp = ramp(f, T.s12, T.s12 + 8) * (1 - ramp(f, T.s12b + 6, T.s12b + 18));
    const lit = ramp(f, T.s12 + 4, T.s12 + 32, 0, 21, (x) => x);
    const t12b = (f - T.s12b) / 30;
    const exitC = ramp(f, morphA - 6, morphA + 8, 0, 1, IN3);
    const FLIPS: Record<string, number> = { NVDA: 16, BTC: 21, TSLA: 26, AAPL: 31 };
    const sweep = ramp(f, T.s12b + 24, T.s12b + 40, -300, 2200, (x) => x);
    const coins = f < T.s12b - 6 || f > morphA + 10 ? [] : [
        ...INNER.map((tok, i) => ({ tok, ring: 0, i, n: INNER.length })),
        ...OUTER.map((tok, i) => ({ tok, ring: 1, i, n: OUTER.length })),
    ].map(({ tok, ring, i, n }, k) => {
        const R = (ring ? 640 : 380) * (1 + 1.6 * exitC);
        const p = Easing.out(Easing.cubic)(interpolate(f, [T.s12b + k * 0.9 - 6, T.s12b + k * 0.9 + 14], [0, 1], clamp));
        const a = (i / n) * Math.PI * 2 + 0.6 + t12b * (ring ? -0.5 : 0.75) + (1 - p) * 2.4 * (ring ? -1 : 1);
        const r = R * (1 + 0.9 * (1 - p));
        const depth = Math.sin(a);
        const x = card.x + r * Math.cos(a), y = card.y + r * 0.36 * depth;
        const fa = FLIPS[tok.ticker];
        const flip = fa === undefined ? 0 : ramp(f, T.s12b + fa, T.s12b + fa + 9, 0, 1, Easing.bezier(0.45, 0, 0.2, 1));
        return { tok, ring, x, y, depth, p, flip, glint: Math.max(0, 1 - Math.abs(x - sweep) / 160), key: `${ring}-${i}`, fade: 1 - exitC };
    }).sort((a, b) => a.depth - b.depth);
    const coin = (it: (typeof coins)[number], front: boolean) => {
        if ((it.depth >= 0) !== front || it.p <= 0)
            return null;
        const sc = (it.ring ? 0.8 : 0.95) * (0.72 + 0.34 * (it.depth + 1) / 2) * (0.6 + 0.4 * it.p);
        return (<div key={it.key} style={{ position: "absolute", left: it.x, top: it.y, transform: `translate(-50%, -50%) scale(${sc})`,
                opacity: Math.min(1, it.p * 1.6) * (0.6 + 0.4 * (it.depth + 1) / 2) * it.fade, filter: it.depth < -0.35 ? `blur(${((-it.depth - 0.35) * 5).toFixed(1)}px)` : undefined }}>
        <Coin t={it.tok} size={230} flip={it.flip} glint={it.glint}/>
      </div>);
    };
    const box = {
        x: lerp(card.x - (CARD_W * card.s) / 2, WIN.x, morph), y: lerp(card.y - (CARD_H * card.s) / 2, WIN.y, morph),
        w: lerp(CARD_W * card.s, WIN.w, morph), h: lerp(CARD_H * card.s, WIN.h, morph), r: lerp(48 * card.s, 40, morph),
    };
    const winOut = ramp(f, T.s14, T.s14 + 14, 0, 1, INOUT);
    const winIn = ramp(f, morphB - 4, morphB + 6);
    const s13 = T.s13;
    const typeA = morphB + 2, typeB = typeA + 20, send = typeB + 2, cardUp = send + 2, launch = cardUp + 16;
    const agKeys = [[cardUp, 960, 700, 1], [cardUp + 12, 960, 510, 1], [T.s14 - 8, 960, 505, 1.03], [T.s14, 960, 500, 1.04], [T.s14 + 18, 960, 215, 1.15], [T.end - 12, 960, 212, 1.16]];
    const [agX, agY0, agS] = track(agKeys, f);
    const drop = (g: number) => ramp(g, T.end - 12, T.end, 0, 1300, IN3);
    const agY = agY0 + drop(f);
    const vDrop = drop(f) - drop(f - 1);
    const pnl = interpolate(f, [T.s14 + 6, T.s14 + 18, T.s14 + 30, T.end], [4.2, 7.85, 6.1, 6.6], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
    const t = f / 30;
    const props: {
        el: React.ReactNode;
        x: number;
        y: number;
        r: number;
    }[] = [
        { el: <Glass kind="flag" size={230}/>, x: -640, y: -300, r: -14 },
        { el: <Glass kind="trophy" size={220}/>, x: 650, y: -310, r: 10 },
        { el: <Coin t={TOK.btc} size={180}/>, x: -560, y: 300, r: -8 },
        { el: <Coin t={TOK.nvda} size={180}/>, x: 590, y: 290, r: 8 },
    ];
    const ring = ramp(f, 5, 24);
    const word = ramp(f, 6, 17);
    const W = 290;
    return (<Floor>
      {worldOn && (<MBlur id="intro-cam" vx={(c1.x - c0.x) * c0.z} vy={(c1.y - c0.y) * c0.z}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(960px, 540px) scale(${c0.z}) translate(${-c0.x}px, ${-c0.y}px)` }}>
            {f >= 5 && ring < 1 && (<div style={{ position: "absolute", left: 960 - (90 + ring * 760), top: 540 - (90 + ring * 760), width: (90 + ring * 760) * 2, height: (90 + ring * 760) * 2, borderRadius: "50%",
                    border: `${(1 - ring) * 46 + 4}px solid ${COL.lime}`, opacity: 1 - ring * 0.9, boxShadow: `0 0 80px ${COL.lime}, inset 0 0 80px ${COL.lime}`, boxSizing: "border-box" }}/>)}
            {props.map((p, i) => {
                const q = ramp(f, 6 + i, 20 + i);
                return <div key={i} style={{ position: "absolute", left: 960 + p.x * q, top: 540 + p.y * q + Math.sin(t * 2 + i) * 10, transform: `translate(-50%, -50%) scale(${0.3 + 0.7 * q}) rotate(${p.r + Math.sin(t * 1.4 + i) * 6}deg)`, opacity: Math.min(1, q * 2) }}>{p.el}</div>;
            })}
            <div style={{ position: "absolute", left: 0, width: 1920, top: 540 - W / 2, height: W, ...flex(), opacity: Math.min(1, word * 2) }}>
              <div style={{ ...flex(), fontFamily: NUM, fontWeight: 800, fontSize: W, lineHeight: 1, color: COL.ink, letterSpacing: 2, transform: `scale(${0.25 + 0.75 * word})`, filter: word < 0.95 ? `blur(${(1 - word) * 18}px)` : undefined }}>
                <span style={{ display: "inline-block", width: W * 0.74, marginRight: 14 }}><Eye size={W * 0.74} weight={10}/></span>VERDRIVE
              </div>
            </div>
            {Array.from({ length: GRID.cols * GRID.rows }, (_, i) => {
                const c = i % GRID.cols, r = Math.floor(i / GRID.cols), w = tileWorld(c, r);
                const isT = c === TGT.c && r === TGT.r;
                const op = isT ? 1 - ramp(f, diveEnd - 14, diveEnd - 8) : 1 - ramp(f, diveEnd - 16, diveEnd - 2);
                if (op <= 0)
                    return null;
                return <div key={i} style={{ position: "absolute", left: w.x - GRID.w / 2, top: w.y - GRID.h / 2, opacity: op }}><Tile w={GRID.w} h={GRID.h} on={f >= T.s10 - 6 + (c + r) * 1.3}/></div>;
            })}
          </div>
        </MBlur>)}
      {f < 30 && <Burst at={5} len={20}/>}

      
      {ringOp > 0 && (<svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: ringOp }}>
          <g transform={`translate(${card.x} ${card.y}) scale(1 ${lerp(1, 0.36, tilt)})`}>
            {Array.from({ length: 21 }, (_, i) => {
                const R = lerp(ringR, 380, tilt), seg = 360 / 21;
                const a0 = (-90 + i * seg + 1.6) * Math.PI / 180, a1 = (-90 + (i + 1) * seg - 1.6) * Math.PI / 180;
                const pp = Math.max(0, Math.min(1, lit - i));
                const head = pp > 0 && lit - i < 1.6;
                return <path key={i} d={`M ${Math.cos(a0) * R} ${Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R}`} fill="none" strokeWidth={38 * Math.max(0.6, card.s)} stroke={pp > 0 ? (head ? COL.lime : COL.ink) : "rgba(18,18,17,.09)"} style={head ? { filter: `drop-shadow(0 0 16px ${COL.lime})` } : undefined}/>;
            })}
          </g>
        </svg>)}

      {coins.map((it) => coin(it, false))}

      
      {f >= morphA && winOut < 1 && (<div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.r, background: morph < 1 ? COL.card : M.page, overflow: "hidden",
                boxShadow: "0 70px 140px rgba(40,52,8,.35), 0 0 0 2px rgba(255,255,255,.06) inset", opacity: 1 - winOut, transform: `translateY(${winOut * 60 + track([[morphB, 0], [T.s14, -10]], f)[0]}px) scale(${1 - winOut * 0.06})` }}>
          <div style={{ opacity: winIn }}>
            <div style={{ position: "absolute", left: 70, right: 70, top: 56, borderRadius: 44, background: M.input, padding: "40px 150px 40px 48px", fontFamily: '"SF Pro Text", -apple-system, sans-serif', fontSize: 46, lineHeight: 1.35, color: M.text, minHeight: 62 }}>
              {typed(V2.prompt, f, typeA, typeB) || <span style={{ color: "#6A6A6A" }}>Ask Mojo</span>}
              {f < send && <span style={{ display: "inline-block", width: 4, height: 50, marginLeft: 4, verticalAlign: "-12%", background: M.text, opacity: Math.floor(f / 6) % 2 ? 0 : 1 }}/>}
              <div style={{ position: "absolute", right: 30, top: "50%", marginTop: -42, width: 84, height: 84, borderRadius: 42, background: M.send, ...flex(), fontSize: 46, fontWeight: 800, color: "#111" }}>↑</div>
            </div>
          </div>
        </div>)}

      
      {f >= diveEnd - 14 && cardVis && (<div style={{ position: "absolute", left: card.x, top: card.y, transform: `translate(-50%, -50%) scale(${card.s})`, opacity: ramp(f, diveEnd - 14, diveEnd - 8) * (1 - ramp(f, morphA, morphA + 7)) }}>
          <RacerCard plate="#07" amount={amount} fuel={amount / 100} glow={ramp(f, T.s11 + 26, T.s11 + 32) * (1 - ramp(f, T.s11 + 34, T.s11 + 46))}/>
        </div>)}

      {coins.map((it) => coin(it, true))}

      
      {f >= cardUp && (<MBlur id="intro-agent" vx={0} vy={vDrop}>
          <div style={{ position: "absolute", left: agX, top: agY, transform: `translateX(-50%) scale(${agS})`, transformOrigin: "50% 0", opacity: ramp(f, cardUp, cardUp + 6) }}>
            <AgentCard exec={ramp(f, launch + 4, launch + 10)} press={f >= launch && f < launch + 4 ? 1 : 0} pnl={pnl} pnlIn={ramp(f, T.s14 + 6, T.s14 + 14)}/>
          </div>
          <div style={{ position: "absolute", left: 400, top: 790 + drop(f), ...flex("column"), alignItems: "flex-start", gap: 22 }}>
            {V2.does.map((l, i) => {
                const p = ramp(f, T.s14 + 12 + i * 4, T.s14 + 20 + i * 4);
                return (<div key={l} style={{ ...flex(), gap: 26, fontFamily: SANS, fontWeight: 700, fontSize: 52, color: COL.ink, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
                  <span style={{ width: 52, height: 52, borderRadius: 26, background: COL.ink, color: COL.lime, ...flex(), fontSize: 36, fontWeight: 900 }}>✓</span>{l}
                </div>);
            })}
          </div>
        </MBlur>)}
      <Tap at={send} x={WIN.x + WIN.w - 70 - 30 - 42} y={WIN.y + 56 + 71}/>
      <Tap at={launch} x={770} y={816}/>

      <TitleBar end={T.end - 10} items={[
            [T.s10, V2.traders], [T.s11, V2.each], [T.s12, V2.days], [T.s12b, V2.grid, 96], [s13, V2.call], [launch + 2, V2.drives], [T.s14, V2.approve, 96],
        ]}/>
      <Headlight />
    </Floor>);
};
export const RulesScene: React.FC = () => {
    const f = useCurrentFrame();
    const s23 = rel("rules", 23), end = blockLen("rules");
    const TS = 112;
    const hand = s23 + 4;
    const [wy, ws] = track([[4, 470, 1.08], [13, 540, 1], [s23 - 8, 545, 0.98], [hand, 60 + (TS * 1.25) / 2, TS / 230]], f);
    const line = ramp(f, 10, 22, -1, 1, (x) => x);
    const [cy, cs, ct] = track([[s23 - 4, 1350, 0.8, 35], [s23 + 14, 560, 1.05, 0], [end - 14, 566, 1.07, 0]], f);
    const zoomIn = ramp(f, end - 12, end, 0, 1, IN3);
    const v = 100 - roll(f, s23 + 16, s23 + 46, 100);
    const shut = ramp(f, s23 + 47, s23 + 52), grey = ramp(f, s23 + 50, s23 + 56), stamp = s23 + 54;
    return (<Floor>
      {f < hand && (<div style={{ position: "absolute", left: 0, right: 0, top: wy, height: 0, ...flex(), zIndex: 31, opacity: ramp(f, 4, 9) }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 230, letterSpacing: -6, color: COL.ink, whiteSpace: "nowrap", transform: `scale(${ws})`, lineHeight: 1 }}>{V2.oneRule}</div>
        </div>)}
      {f < s23 && <div style={{ position: "absolute", top: 720, left: 960 + line * 1300 - 700, width: 1400, height: 30, borderRadius: 15, background: `linear-gradient(90deg, rgba(205,245,70,0), ${COL.lime} 40%, ${COL.lime})`, boxShadow: `0 0 30px ${COL.lime}`, filter: "blur(1px)" }}/>}
      <AbsoluteFill style={{ transform: `scale(${1 + zoomIn * 1.6})`, transformOrigin: `960px ${cy}px`, filter: zoomIn > 0.05 ? `blur(${(zoomIn * 16).toFixed(1)}px)` : undefined }}>
        <AbsoluteFill style={{ perspective: 1600 }}>
          {f >= s23 - 4 && (<div style={{ position: "absolute", left: 960, top: cy, transform: `translate(-50%, -50%) rotateX(${ct}deg) scale(${cs})` }}>
              <RacerCard plate="#37" amount={v} fuel={v / 100} shut={shut} grey={grey * 0.85} red={v <= 20}/>
              {f >= stamp && (<div style={{ position: "absolute", left: "50%", top: "50%", fontFamily: NUM, fontWeight: 800, fontSize: 220, lineHeight: 1, color: COL.red, border: `14px solid ${COL.red}`, padding: "10px 40px 0",
                    borderRadius: 24, background: "rgba(246,247,242,.82)", transform: `translate(-50%, -50%) rotate(-9deg) scale(${ramp(f, stamp, stamp + 5, 2.2, 1)})`, opacity: ramp(f, stamp, stamp + 3) }}>OUT</div>)}
            </div>)}
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 870, ...flex(), height: 160, overflow: "hidden" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 120, color: COL.red, letterSpacing: -2, transform: `translateY(${(1 - ramp(f, stamp + 4, stamp + 12)) * 100}%)` }}>{V2.out}</div>
        </div>
      </AbsoluteFill>
      <TitleBar items={[[hand, V2.oneRule, TS, true], [hand + 4, V2.hitZero, TS]]}/>
      <Headlight len={6}/>
    </Floor>);
};
const LB: {
    car: string;
    tok: Tok;
    roi: number;
}[] = [
    { car: "#21", tok: TOK.btc, roi: 142.7 }, { car: "#63", tok: TOK.sol, roi: 118.5 }, { car: "#12", tok: TOK.tsla, roi: 96.3 },
    { car: "#88", tok: TOK.eth, roi: 71.0 }, { car: "#07", tok: TOK.nvda, roi: 64.4 }, { car: "#45", tok: TOK.aapl, roi: 38.1 },
    { car: "#37", tok: TOK.sol, roi: -61 }, { car: "#19", tok: TOK.meta, roi: 12.6 },
];
const PH = { w: 470, h: 850, x: 960 - 235, y: 212 };
const ROW = 88;
const PODIUM = [
    { place: "2", img: "whoop", h: 330, x: 960 - 540, d: 3, ih: 230 },
    { place: "1", img: "iphone-duo", h: 430, x: 960, d: 0, ih: 320 },
    { place: "3", img: "whoop", h: 260, x: 960 + 540, d: 6, ih: 210 },
];
const AWARD_PHOTOS = ["dji-mic-mini", "mx-master-4", "jbl-flip-7", "airpods"];
export const RewardsScene: React.FC = () => {
    const f = useCurrentFrame();
    const s33 = rel("rewards", 33), s34 = rel("rewards", 34), s35 = rel("rewards", 35), end = blockLen("rewards");
    const fly = ramp(f, 0, 16);
    const fall = (g: number) => ramp(g, s33 - 6, s33 + 12, 0, 1150, IN3);
    const vFall = fall(f) - fall(f - 1);
    const p07 = 4 - ramp(f, 16, 42, 0, 4, Easing.bezier(0.45, 0, 0.3, 1));
    const out = ramp(f, 40, 50);
    const posOf = (i: number) => i === 4 ? p07 : i < 4 ? i + Math.max(0, Math.min(1, i + 1 - p07)) : i === 6 ? 6 + out : i === 7 ? 7 - out : i;
    const lift = s33 - 8;
    const sweep = ramp(f, 0, 7, -1, 1.4, (x) => x);
    const rowRect = { cx: 960, cy: PH.y + 14 + 112 + (ROW - 10) / 2, w: PH.w - 56, h: ROW - 10 };
    const [bx, by, bw, bh] = track([[lift, rowRect.cx, rowRect.cy, rowRect.w, rowRect.h], [lift + 11, 905, 300, 350, 150], [lift + 22, 850, 1080 - 430 - 86, 304, 172]], f);
    const cardIn = ramp(f, lift + 10, lift + 20);
    const podX = (g: number) => ramp(g, s34 - 8, s34 + 4, 0, -2300, IN3);
    const awX = (g: number) => ramp(g, s34 - 6, s34 + 8, 2300, 0, EXPO);
    const vPod = podX(f) - podX(f - 1), vAw = awX(f) - awX(f - 1);
    const gather = ramp(f, s35 - 6, s35 + 6, 0, 1, IN3);
    const merge = ramp(f, s35 + 26, s35 + 36, 0, 1, IN3);
    const big = ramp(f, s35 + 34, s35 + 42);
    const streak = ramp(f, end - 12, end, 0, 1, IN3);
    const G = { w: 64, h: 40, g: 10 };
    const left0 = 960 - (10 * G.w + 9 * G.g) / 2, top0 = 600 - (10 * G.h + 9 * G.g) / 2;
    return (<Floor>
      
      {f < s33 + 14 && (<MBlur id="rw-phone" vx={0} vy={vFall}>
          <AbsoluteFill style={{ perspective: 1800 }}>
            <div style={{
                position: "absolute", left: PH.x, top: PH.y, width: PH.w, height: PH.h, borderRadius: 64, background: "#0A0A0A", padding: 14, boxSizing: "border-box",
                boxShadow: "0 80px 150px rgba(40,52,8,.42), 0 0 0 3px #2a2b27",
                transform: `translateY(${(1 - fly) * 340 + fall(f)}px) rotateX(${(1 - fly) * 55}deg) rotateZ(${(1 - fly) * -28 + fall(f) / 120}deg) scale(${1 + (1 - fly) * 1.9})`,
            }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 52, background: M.page, overflow: "hidden", position: "relative" }}>
                <div style={{ position: "absolute", left: 30, right: 30, top: 34, ...flex(), justifyContent: "space-between" }}>
                  <span style={{ fontFamily: NUM, fontWeight: 800, fontSize: 48, color: M.text, letterSpacing: 1 }}>OVERDRIVE</span>
                  <span style={{ width: 24, height: 24, borderRadius: 12, background: COL.red, opacity: 0.55 + 0.45 * Math.sin(f / 3), boxShadow: `0 0 18px ${COL.red}` }}/>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 112 }}>
                  {LB.map((r, i) => {
                if (i === 4 && f >= lift)
                    return null;
                const pos = posOf(i), isOut = r.roi < 0, lead = i === 4 && pos < 0.5;
                const jitter = Math.sin(f / 4 + i * 1.7) * 0.8;
                const roi = i === 4 ? 64.4 + (4 - p07) * 30 + jitter : isOut ? -61 - out * 39 : r.roi + jitter;
                return (<div key={r.car} style={{ position: "absolute", left: 14, right: 14, top: pos * ROW, height: ROW - 10, borderRadius: 22, ...flex(), justifyContent: "flex-start", gap: 16, padding: "0 18px",
                        background: lead ? "rgba(205,245,70,.16)" : isOut && out > 0 ? `rgba(255,77,63,${0.18 * out})` : "rgba(255,255,255,.03)",
                        boxShadow: lead ? `inset 0 0 0 3px ${COL.lime}` : undefined, zIndex: i === 4 ? 2 : 1 }}>
                        <div style={{ width: 40, fontFamily: NUM, fontWeight: 800, fontSize: 46, color: lead ? COL.lime : "#cfd0c6", ...TAB }}>{isOut && out > 0.5 ? "–" : Math.round(pos) + 1}</div>
                        <Coin t={r.tok} size={60}/>
                        <Plate n={r.car} size={40} tone={i === 4 ? "lime" : "dark"} style={{ background: i === 4 ? COL.lime : "#2a2b27", color: i === 4 ? COL.ink : COL.lime }}/>
                        <div style={{ flex: 1, textAlign: "right", fontFamily: NUM, fontWeight: 800, fontSize: 46, color: isOut ? COL.red : COL.lime, ...TAB }}>{isOut && out > 0.9 ? "OUT" : `${roi >= 0 ? "+" : ""}${roi.toFixed(1)}%`}</div>
                      </div>);
            })}
                </div>
              </div>
            </div>
          </AbsoluteFill>
        </MBlur>)}

      
      {f >= s33 - 4 && f < s34 + 6 && (<MBlur id="rw-pod" vx={vPod} vy={0}>
          <AbsoluteFill style={{ transform: `translateX(${podX(f)}px)` }}>
            {PODIUM.map((b) => {
                const p = ramp(f, s33 - 2 + b.d, s33 + 14 + b.d, 0, 1, EXPO);
                const top = 1080 - b.h * p;
                return (<React.Fragment key={b.place}>
                  <div style={{ position: "absolute", left: b.x - 250, width: 500, top, height: b.h + 20, background: COL.ink, borderRadius: "22px 22px 0 0", overflow: "hidden", ...flex("column"), justifyContent: "flex-start", paddingTop: 34 }}>
                    <Chequer w={500} rows={1} cell={22} dark={COL.lime} style={{ position: "absolute", top: 0, left: 0 }}/>
                    <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 210, lineHeight: 1, color: COL.lime, ...SKEW }}>{b.place}</div>
                  </div>
                  <Img src={staticFile(`overdrive/prizes/${b.img}.png`)} style={{ position: "absolute", left: b.place === "1" ? b.x + 10 : b.x - 120, top: top - b.ih - 10, height: b.ih, width: b.place === "1" ? 220 : 240, objectFit: "contain",
                        opacity: ramp(f, s33 + 6 + b.d, s33 + 14 + b.d), filter: "drop-shadow(0 30px 40px rgba(40,52,8,.35))" }}/>
                </React.Fragment>);
            })}
            {f >= lift && (<div style={{ position: "absolute", left: bx - bw / 2, top: by - bh / 2, width: bw, height: bh, borderRadius: lerp(22, 19, cardIn), background: COL.card, overflow: "hidden",
                    boxShadow: `inset 0 0 0 ${3 * (1 - cardIn)}px ${COL.lime}, 0 30px 60px rgba(40,52,8,.3), 0 0 ${60 * ramp(f, lift + 22, lift + 28) * (1 - ramp(f, lift + 30, lift + 44))}px rgba(205,245,70,.8)` }}>
                <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", ...flex(), gap: 16, opacity: 1 - ramp(f, lift, lift + 6) }}>
                  <Coin t={TOK.nvda} size={60}/><Plate n="#07" size={40} tone="lime"/>
                </div>
                <div style={{ position: "absolute", left: bw / 2, top: bh / 2, transform: `translate(-50%, -50%) scale(${bw / CARD_W})`, opacity: cardIn }}>
                  <RacerCard plate="#07" amount={100} fuel={1}/>
                </div>
              </div>)}
          </AbsoluteFill>
        </MBlur>)}
      {f >= s33 && f < s34 + 2 && <div style={{ position: "absolute", left: 0, right: 0, top: 200, ...flex(), fontFamily: SANS, fontWeight: 700, fontSize: 48, color: "#55564f", opacity: ramp(f, s33 + 12, s33 + 20) * (1 - ramp(f, s34 - 10, s34 - 4)) }}>{V2.rest}</div>}

      
      {f >= s34 - 6 && gather < 1 && (<MBlur id="rw-aw" vx={vAw} vy={0}>
          <AbsoluteFill style={{ transform: `translateX(${awX(f)}px)` }}>
            <div style={{ position: "absolute", left: 90, top: 760, transform: `rotate(${-12 + Math.sin(f / 18) * 8}deg)`, opacity: 0.9 * (1 - gather) }}><Glass kind="trophy" size={300}/></div>
            <div style={{ position: "absolute", right: 90, top: 250, transform: `rotate(${10 + Math.sin(f / 20 + 1) * 8}deg)`, opacity: 0.9 * (1 - gather) }}><Glass kind="trophy" size={260}/></div>
            <AbsoluteFill style={{ ...flex(), gap: 36, paddingTop: 140 }}>
              {V2.awardList.map((award, i) => {
                const k = ramp(f, s34 + 8 + i * 8, s34 + 20 + i * 8, 0, 1, Easing.bezier(0.45, 0, 0.2, 1));
                const cx = Math.cos(k * Math.PI), front = cx < 0;
                const gx = (1.5 - i) * 436 * gather;
                return (<div key={award} style={{ width: 400, height: 610, borderRadius: 34, position: "relative", overflow: "hidden", transform: `translateX(${gx}px) scale(${1 - 0.75 * gather}) scaleX(${Math.max(0.04, Math.abs(cx)).toFixed(3)})`,
                        background: front ? COL.card : COL.ink, boxShadow: "0 40px 80px rgba(40,52,8,.3)", ...flex("column"), justifyContent: "flex-start", gap: 26, padding: "40px 30px", boxSizing: "border-box", opacity: 1 - ramp(f, s35, s35 + 6) }}>
                    <Chequer w={400} rows={1} cell={20} dark={COL.lime} style={{ position: "absolute", top: 0, left: 0 }}/>
                    {front ? (<>
                        <div style={{ width: 340, height: 330, borderRadius: 24, background: "#F5F5F7", ...flex(), marginTop: 10 }}>
                          <Img src={staticFile(`overdrive/prizes/${AWARD_PHOTOS[i]}.png`)} style={{ maxWidth: 290, maxHeight: 280, objectFit: "contain" }}/>
                        </div>
                        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, lineHeight: 1.08, color: COL.lime, textAlign: "center", letterSpacing: -1 }}>{award}</div>
                      </>) : (<div style={{ flex: 1, ...flex(), gap: 14 }}><Eye size={110} color={COL.lime} weight={7}/><Eye size={110} color={COL.lime} weight={7}/></div>)}
                  </div>);
            })}
            </AbsoluteFill>
          </AbsoluteFill>
        </MBlur>)}

      
      {f >= s35 - 2 && (<AbsoluteFill style={{ opacity: 1 - streak }}>
          {Array.from({ length: 100 }, (_, i) => {
                const col = i % 10, row = Math.floor(i / 10);
                const a = (i * 137.5) * Math.PI / 180;
                const p = ramp(f, s35 - 2 + (i % 17) * 0.8, s35 + 12 + (i % 17) * 0.8);
                const tx = left0 + col * (G.w + G.g), ty = top0 + row * (G.h + G.g);
                const sx = 960 + Math.cos(a) * 1500, sy = 600 + Math.sin(a) * 1000;
                const x = lerp(sx, tx, p), y = lerp(sy, ty, p);
                return (<div key={i} style={{ position: "absolute", left: lerp(x, 960 - G.w / 2, merge), top: lerp(y, 600 - G.h / 2, merge), opacity: (1 - big) * Math.min(1, p * 2) }}>
                <Tile w={G.w} h={G.h} eye={16}/>
              </div>);
            })}
          <AbsoluteFill style={{ ...flex(), paddingTop: 80 }}>
            {big < 1 && f >= s35 + 18 && <div style={{ position: "absolute", fontFamily: NUM, fontWeight: 800, fontSize: 210, color: COL.ink, ...TAB, ...SKEW, opacity: ramp(f, s35 + 18, s35 + 24) * (1 - big), background: "rgba(246,247,242,.85)", padding: "0 40px", borderRadius: 30 }}>100 × $100</div>}
            {big > 0 && <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 380, lineHeight: 1, color: COL.ink, ...TAB, ...SKEW, transform: `scale(${(1.25 - 0.25 * big) * (1 + streak * 0.6)})`, opacity: big,
                    textShadow: `0 0 ${60 * ramp(f, s35 + 40, s35 + 46) * (1 - ramp(f, s35 + 46, s35 + 56))}px rgba(205,245,70,.9)` }}>{money(10000)}</div>}
          </AbsoluteFill>
        </AbsoluteFill>)}
      {streak > 0 && Array.from({ length: 9 }, (_, i) => (<div key={i} style={{ position: "absolute", top: 200 + i * 90, left: -400 + (i % 3) * 200, height: 14 + (i % 2) * 8, borderRadius: 10, width: 400 + streak * 2400, background: i % 2 ? COL.lime : "#FFF8E2",
                boxShadow: `0 0 24px ${i % 2 ? COL.lime : "#FFF8E2"}`, opacity: streak, transform: `translateX(${streak * 600}px)` }}/>))}

      <TitleBar end={end - 10} items={[[0, V2.live], [s33, V2.top10], [s34, V2.awards], [s35, V2.capital, 84]]}/>
      {sweep < 1.4 && (<div style={{ position: "absolute", top: -200, left: sweep * 1920, width: 500, height: 1500, transform: "rotate(18deg)", zIndex: 45, opacity: 0.9 }}>
          <Chequer w={500} rows={70} cell={50}/>
        </div>)}
    </Floor>);
};
export const SCENES: Record<BlockKey, React.FC> = { intro: IntroScene, rules: RulesScene, rewards: RewardsScene };
