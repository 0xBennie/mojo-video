import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender, cancelRender, } from "remotion";
import { LogoMark } from "../../brand/LogoMark";
import { Ground, LIME, WHITE, GREY, CARD } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { Rise } from "../../motion/components";
import { SEG, BEAT, type Key } from "./timing";
import { TITLES, STRATEGY, RECEIPTS, MATH, APPROVE, type Lang } from "./copy";
import { Lens, LensDefs } from "./Lens";
const FONT = { en: '"Advent Pro", sans-serif', zh: '"PingFang SC", "Hiragino Sans GB", sans-serif' } as const;
const MONO = '"Atkinson Hyperlegible Mono", "SF Mono", monospace';
if (typeof window !== "undefined") {
    const handle = delayRender("copystrategy fonts");
    Promise.all([
        new FontFace("Advent Pro", `url(${staticFile("alertflow/fonts/AdventPro.ttf")})`, { weight: "100 900", stretch: "75% 125%" }).load(),
        new FontFace("Atkinson Hyperlegible Mono", `url(${staticFile("alertflow/fonts/AtkinsonHyperlegibleMono.ttf")})`, { weight: "200 800" }).load(),
    ])
        .then((faces) => {
        faces.forEach((x) => (document.fonts as unknown as {
            add: (y: FontFace) => void;
        }).add(x));
        continueRender(handle);
    })
        .catch((e) => cancelRender(e));
}
const SRC_W = 1320;
const SRC_H = 2522;
type Rect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
const REGION = {
    send: { x: 0, y: 150, w: SRC_W, h: 1350 },
    work: { x: 0, y: 280, w: SRC_W, h: 1500 },
    cardMed: { x: 0, y: 300, w: SRC_W, h: 1450 },
    cardCU: { x: 40, y: 930, w: 1240, h: 660 },
    wide: { x: 0, y: 0, w: SRC_W, h: SRC_H },
} satisfies Record<string, Rect>;
const BOX = {
    MED: { x: 1000, y: 40, w: 860, h: 1000 },
    OFF: { x: 2100, y: 40, w: 860, h: 1000 },
    CU: { x: 880, y: 250, w: 980, h: 560 },
} satisfies Record<string, Rect>;
type Move = {
    from: number;
    to: number;
    region: Rect;
    box: Rect;
    fast?: boolean;
};
const g = (k: Key, f: number) => SEG[k].from + f;
const MOVES: Move[] = [
    { from: g("work", 0), to: g("work", 20), region: REGION.work, box: BOX.MED },
    { from: g("math", 0), to: g("math", 14), region: REGION.work, box: BOX.OFF },
    { from: g("card", 0), to: g("card", 1), region: REGION.cardMed, box: BOX.OFF },
    { from: g("card", 1), to: g("card", 14), region: REGION.cardMed, box: BOX.MED },
    { from: g("card", BEAT.card.push), to: g("card", BEAT.card.pushEnd), region: REGION.cardCU, box: BOX.CU, fast: true },
    { from: g("close", BEAT.close.pull), to: g("close", BEAT.close.pullEnd), region: REGION.cardMed, box: BOX.MED, fast: true },
    { from: g("close", BEAT.close.pullEnd), to: g("close", 105), region: { x: 40, y: 380, w: 1240, h: 1360 }, box: BOX.MED },
];
const START = { region: REGION.send, box: BOX.MED };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const camera = (f: number) => {
    let region = START.region;
    let box = START.box;
    let blur = 0;
    for (const m of MOVES) {
        if (f >= m.to) {
            region = m.region;
            box = m.box;
            continue;
        }
        if (f > m.from) {
            const p = (f - m.from) / (m.to - m.from);
            const t = m.fast ? Easing.inOut(Easing.cubic)(p) : interpolate(p, [0, 1], [0, 1], { easing: Easing.inOut(Easing.cubic) });
            region = lerpRect(region, m.region, t);
            box = lerpRect(box, m.box, t);
            if (m.fast)
                blur = 7 * Math.sin(Math.PI * p);
        }
        break;
    }
    const s = Math.min(box.w / region.w, box.h / region.h);
    const tx = box.x + box.w / 2 - (region.x + region.w / 2) * s;
    const ty = box.y + box.h / 2 - (region.y + region.h / 2) * s;
    return { s, tx, ty, blur };
};
const toScreen = (f: number, sx: number, sy: number) => {
    const { s, tx, ty } = camera(f);
    return { x: tx + sx * s, y: ty + sy * s };
};
const Phone: React.FC<{
    at: number;
    still?: boolean;
}> = ({ at, still }) => {
    const f = useCurrentFrame() + at;
    const { s, tx, ty, blur } = camera(f);
    return (<div style={{
            position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H,
            transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0",
            borderRadius: 120, overflow: "hidden", background: "#000",
            boxShadow: "0 0 0 26px #0b0b0a, 0 0 0 30px rgba(255,255,255,.14), 0 120px 240px rgba(0,0,0,.6)",
            filter: blur > 0.3 ? `blur(${blur / s / 6}px)` : undefined,
        }}>
      {still
            ? <Img src={staticFile("copystrategy/card-still.png")} style={{ width: SRC_W, height: SRC_H, display: "block" }}/>
            : <OffthreadVideo src={staticFile("copystrategy/phone-edit.mp4")} muted style={{ width: SRC_W, height: SRC_H, display: "block" }}/>}
    </div>);
};
const BigTitle: React.FC<{
    k: Exclude<Key, "work" | "outro">;
    lang: Lang;
    dur: number;
    top?: number;
}> = ({ k, lang, dur, top = 380 }) => {
    const f = useCurrentFrame();
    const out = 1 - ease(f, dur - 5, dur);
    const [a, b] = TITLES[k][lang];
    const zh = lang === "zh";
    const longest = Math.max(a.length, b.length);
    const size = zh ? Math.min(92, 760 / longest) : Math.min(116, 800 / (0.5 * longest));
    return (<div style={{
            position: "absolute", left: 96, top, opacity: out, whiteSpace: "nowrap",
            fontFamily: FONT[lang], fontWeight: 600, fontSize: size, lineHeight: zh ? 1.22 : 1.04, letterSpacing: zh ? 2 : 1, textTransform: "uppercase",
        }}>
      <div><Rise f={f} at={2} style={{ color: LIME }}>{a}</Rise></div>
      <div><Rise f={f} at={5} style={{ color: WHITE }}>{b}</Rise></div>
    </div>);
};
const HOOK_CARD = { x: 1040, y: 360, w: 860, h: 300 };
const StrategyCard: React.FC<{
    f: number;
    lang: Lang;
    ghost?: boolean;
}> = ({ f, lang, ghost }) => {
    const s = STRATEGY[lang];
    const pin = ease(f, BEAT.hook.card, BEAT.hook.card + 14);
    const { x, y, w, h } = HOOK_CARD;
    return (<div style={{
            position: "absolute", left: x, top: y + 40 * (1 - pin), width: w, height: h, opacity: pin,
            background: CARD, borderRadius: 32, border: "1.5px solid rgba(255,255,255,.10)",
            boxShadow: "0 50px 120px rgba(0,0,0,.55)", padding: "44px 52px", boxSizing: "border-box",
        }}>
      <div style={{ marginTop: 10 }}>
        {s.lines.map((line, i) => {
            const at = BEAT.hook.lines + i * 8;
            const p = ease(f, at, at + 10);
            const hi = i === 1;
            return (<div key={i} style={{
                    fontFamily: i === 0 ? FONT[lang] : MONO, fontSize: i === 0 ? 50 : 42, whiteSpace: "nowrap", fontWeight: i === 0 ? 600 : 500,
                    color: hi ? LIME : WHITE, opacity: p * (ghost ? 1 : 1), transform: `translateY(${(1 - p) * 18}px)`,
                    marginBottom: i === 0 ? 30 : 22, lineHeight: 1.25,
                }}>{line}</div>);
        })}
      </div>
    </div>);
};
const GhostCards: React.FC<{
    f: number;
}> = ({ f }) => {
    const p = ease(f, 0, 16);
    return (<>
      {[{ dx: 70, dy: -70, rot: 4, op: 0.45 }, { dx: 140, dy: -130, rot: 8, op: 0.22 }].map((c, i) => (<div key={i} style={{
                position: "absolute", left: HOOK_CARD.x + c.dx * p, top: HOOK_CARD.y + c.dy * p, width: HOOK_CARD.w, height: HOOK_CARD.h,
                background: CARD, borderRadius: 32, border: "1.5px solid rgba(255,255,255,.06)", opacity: c.op * p,
                transform: `rotate(${c.rot * p}deg)`, transformOrigin: "0% 100%", padding: "56px 52px", boxSizing: "border-box",
            }}>
          {[0.55, 0.8, 0.7].map((wv, j) => (<div key={j} style={{ width: `${wv * 100}%`, height: 22, borderRadius: 11, background: "rgba(255,255,255,.08)", marginBottom: 30, marginTop: j === 0 ? 70 : 0 }}/>))}
        </div>))}
    </>);
};
const Hook: React.FC<{
    lang: Lang;
}> = ({ lang }) => {
    const f = useCurrentFrame();
    const dur = SEG.hook.dur;
    const out = ease(f, dur - 8, dur);
    const layer = () => (<>
      <GhostCards f={f}/>
      <StrategyCard f={f} lang={lang}/>
    </>);
    const lx = HOOK_CARD.x + 200, ly = HOOK_CARD.y + 160;
    return (<AbsoluteFill style={{ opacity: 1 - out, transform: `translateX(${-120 * out}px)` }}>
      {layer()}
      <Lens f={f} cx={lx} cy={ly} r={310} zoom={1.9} enter={BEAT.hook.lens} exit={dur} render={layer}/>
    </AbsoluteFill>);
};
const Receipts: React.FC<{
    lang: Lang;
}> = ({ lang }) => {
    const f = useCurrentFrame();
    const dur = SEG.work.dur;
    const list = RECEIPTS[lang];
    const out = ease(f, dur - 8, dur);
    const zh = lang === "zh";
    return (<div style={{ position: "absolute", left: 96, top: 150, width: 780, opacity: 1 - out }}>
      {list.map((r, i) => {
            const at = BEAT.work.cards[i];
            const p = ease(f, at, at + 12);
            const newest = BEAT.work.cards.filter((x) => x <= f).length - 1 === i;
            const check = ease(f, at + 8, at + 14);
            return (<div key={i} style={{
                    display: "flex", alignItems: "center", gap: 26, padding: "22px 28px", marginBottom: 16, borderRadius: 22,
                    background: newest ? "rgba(205,245,70,.07)" : CARD, border: `1.5px solid ${newest ? "rgba(205,245,70,.45)" : "rgba(255,255,255,.07)"}`,
                    opacity: p * (newest ? 1 : 0.62), transform: `translateX(${(1 - p) * 90}px)`,
                }}>
            <div style={{
                    width: 46, height: 46, borderRadius: 23, flex: "none", display: "flex", alignItems: "center", justifyContent: "center",
                    background: check > 0.5 ? LIME : "transparent", border: `3px solid ${LIME}`, color: "#121211", fontSize: 28, fontWeight: 800,
                }}>{check > 0.5 ? "✓" : ""}</div>
            <div>
              <div style={{ fontFamily: FONT[lang], fontWeight: 600, fontSize: zh ? 44 : 52, color: WHITE, letterSpacing: zh ? 1 : 0.5 }}>{r.head}</div>
            </div>
          </div>);
        })}
    </div>);
};
const DISPLAY_NUM = '"Big Shoulders Display", "Advent Pro", sans-serif';
const TILE = { w: 420, h: 330, base: 620, lx: 620, rx: 1360 } as const;
const raise = (p: number) => ((p - 25) / (45 - 25)) * 215;
const StockTile: React.FC<{
    x: number;
    top: number;
    flag: string;
    market: string;
    price: string;
    p: number;
    lang: Lang;
    action?: {
        text: string;
        dir: "up" | "down";
        at: number;
        f: number;
        done: number;
    };
}> = ({ x, top, flag, market, price, p, lang, action }) => (<div style={{ position: "absolute", left: x, top, width: TILE.w, height: TILE.h, opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.92 + 0.08 * p})` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, overflow: "hidden", background: CARD, border: "1.5px solid rgba(255,255,255,.10)", boxShadow: "0 50px 110px rgba(0,0,0,.55)" }}>
      <div style={{ height: 140, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile("copystrategy/logos/sk-hynix.svg")} style={{ height: 92 }}/>
      </div>
      <div style={{ padding: "20px 30px" }}>
        <div style={{ fontFamily: FONT[lang], fontWeight: 600, fontSize: 40, color: GREY, letterSpacing: 1 }}>{market}</div>
        <div style={{ fontFamily: DISPLAY_NUM, fontWeight: 800, fontSize: 86, color: WHITE, lineHeight: 1.05 }}>{price}</div>
      </div>
    </div>
    
    <div style={{ position: "absolute", right: -18, top: -18, width: 64, height: 64, borderRadius: 32, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, boxShadow: "0 8px 24px rgba(0,0,0,.4)" }}>{flag}</div>
    {action && (() => {
        const a = ease(action.f, action.at, action.at + 10);
        const done = ease(action.f, action.done, action.done + 8);
        const up = action.dir === "up";
        return (<div style={{
                position: "absolute", left: "50%", top: TILE.h + 16, transform: `translate(-50%, ${(1 - a) * -30}px) scale(${0.85 + 0.15 * a})`, opacity: a,
                display: "flex", alignItems: "center", gap: 12, padding: "12px 24px", borderRadius: 999, whiteSpace: "nowrap",
                background: up ? LIME : WHITE, color: "#121211", fontFamily: FONT[lang], fontWeight: 700, fontSize: lang === "zh" ? 38 : 40, letterSpacing: 0.5,
                boxShadow: "0 16px 40px rgba(0,0,0,.45)", textDecoration: done > 0.5 ? "line-through" : "none",
            }}>
          <span style={{ fontSize: 36 }}>{up ? "▲" : "▼"}</span>{action.text}
        </div>);
    })()}
  </div>);
const Spread: React.FC<{
    lang: Lang;
}> = ({ lang }) => {
    const f = useCurrentFrame();
    const L = MATH[lang];
    const B = BEAT.math;
    const dur = SEG.math.dur;
    const out = ease(f, dur - 8, dur);
    const pin = ease(f, B.tiles, B.tiles + 14);
    const prem = f < B.converge
        ? 25 + (MATH.premium - 25) * ease(f, B.rise, B.riseEnd)
        : MATH.premium + (MATH.exit - MATH.premium) * ease(f, B.converge, B.convergeEnd);
    const adrTop = TILE.base - raise(prem) * ease(f, B.rise - 6, B.rise);
    const midX = (TILE.lx + TILE.w + TILE.rx) / 2;
    const showGap = ease(f, B.rise, B.rise + 8);
    const closed = ease(f, B.close, B.close + 10);
    const scenario = ease(f, B.converge - 4, B.converge + 8);
    return (<AbsoluteFill style={{ opacity: 1 - out }}>
      <BigTitle k="math" lang={lang} dur={dur} top={130}/>
      
      <div style={{ opacity: showGap * (1 - closed) }}>
        <div style={{ position: "absolute", left: TILE.lx + TILE.w, top: adrTop, width: TILE.rx - TILE.lx - TILE.w + 30, borderTop: "3px dashed rgba(205,245,70,.55)" }}/>
        <div style={{ position: "absolute", left: midX - 3, top: adrTop, width: 6, height: TILE.base - adrTop, background: LIME, borderRadius: 3 }}/>
      </div>
      <div style={{
            position: "absolute", left: midX, top: adrTop - 175, transform: "translateX(-50%)", textAlign: "center", opacity: showGap * (1 - closed), whiteSpace: "nowrap",
        }}>
        <div style={{ fontFamily: DISPLAY_NUM, fontWeight: 800, fontSize: 76, color: LIME, lineHeight: 1 }}>+{prem.toFixed(2)}%</div>
        <div style={{ fontFamily: FONT[lang], fontWeight: 600, fontSize: lang === "zh" ? 40 : 44, color: WHITE, opacity: scenario, marginTop: 6 }}>{L.ifClose}</div>
      </div>

      <StockTile x={TILE.lx} top={adrTop} flag="🇺🇸" market={L.adrMkt} price={`$${(MATH.adr * MATH.ratio).toLocaleString("en-US", { minimumFractionDigits: 2 })}`} p={pin} lang={lang} action={{ text: `${L.open} · ${L.short}`, dir: "down", at: B.open, f, done: B.close }}/>
      <StockTile x={TILE.rx} top={TILE.base} flag="🇰🇷" market={L.krMkt} price={`$${MATH.kr.toFixed(2)}`} p={ease(f, B.tiles + 4, B.tiles + 18)} lang={lang} action={{ text: `${L.open} · ${L.long}`, dir: "up", at: B.open + 6, f, done: B.close }}/>

      
      <div style={{
            position: "absolute", left: midX, top: TILE.base + 60, transform: `translateX(-50%) scale(${0.8 + 0.2 * closed})`, opacity: closed,
            display: "flex", alignItems: "center", gap: 12, padding: "16px 30px", borderRadius: 999, background: LIME, color: "#121211",
            fontFamily: FONT[lang], fontWeight: 700, fontSize: lang === "zh" ? 40 : 42, whiteSpace: "nowrap", boxShadow: "0 0 50px rgba(205,245,70,.4)",
        }}>✓ {L.close}</div>

    </AbsoluteFill>);
};
const TapGlow: React.FC<{
    sx: number;
    sy: number;
    at: number;
    segFrom: number;
}> = ({ sx, sy, at, segFrom }) => {
    const f = useCurrentFrame();
    if (f < at - 8 || f > at + 16)
        return null;
    const { x, y } = toScreen(segFrom + f, sx, sy);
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
const Bug: React.FC = () => (<div style={{ position: "absolute", left: 56, top: 44, opacity: 0.92 }}>
    <LogoMark draw={1} solid color={WHITE} guideColor={WHITE} guides={0} width={140}/>
  </div>);
const Stage: React.FC = () => <Ground f={useCurrentFrame()}/>;
const PT = {
    input: { x: 640, y: 1395 },
    send: { x: 1170, y: 1350 },
    cardTitle: { x: 600, y: 1105 },
};
const PhoneLens: React.FC<{
    at: number;
    still?: boolean;
    pt: {
        x: number;
        y: number;
    };
    enter: number;
    exit: number;
    zoom: number;
    r: number;
}> = ({ at, still, pt, enter, exit, zoom, r }) => {
    const f = useCurrentFrame();
    const { x, y } = toScreen(at + f, pt.x, pt.y);
    return <Lens f={f} cx={x} cy={y} r={r} zoom={zoom} enter={enter} exit={exit} render={() => <PhoneAt at={at} f={f} still={still}/>}/>;
};
const PhoneAt: React.FC<{
    at: number;
    f: number;
    still?: boolean;
}> = ({ at, f, still }) => {
    const { s, tx, ty } = camera(at + f);
    return (<div style={{
            position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0",
            borderRadius: 120, overflow: "hidden", background: "#000",
        }}>
      {still
            ? <Img src={staticFile("copystrategy/card-still.png")} style={{ width: SRC_W, height: SRC_H, display: "block" }}/>
            : <OffthreadVideo src={staticFile("copystrategy/phone-edit.mp4")} muted style={{ width: SRC_W, height: SRC_H, display: "block" }}/>}
    </div>);
};
const Approve: React.FC<{
    lang: Lang;
    dur: number;
}> = ({ lang, dur }) => {
    const f = useCurrentFrame();
    const p = ease(f, 24, 36) * (1 - ease(f, dur - 5, dur));
    return (<div style={{ position: "absolute", left: 100, top: 660, fontFamily: FONT[lang], fontSize: lang === "zh" ? 38 : 42, color: WHITE, opacity: 0.82 * p, letterSpacing: 0.5 }}>
      {APPROVE[lang]}
    </div>);
};
export type FilmProps = {
    lang: Lang;
};
export const CopyStrategyFilm: React.FC<FilmProps> = ({ lang }) => {
    const phoneA = SEG.send.from;
    const phoneADur = SEG.send.dur + SEG.work.dur;
    const phoneB = SEG.card.from;
    const phoneBDur = SEG.card.dur + SEG.close.dur;
    return (<AbsoluteFill style={{ background: "#121211" }}>
      <LensDefs />
      <Sequence durationInFrames={SEG.outro.from}><Stage /></Sequence>

      <Sequence from={SEG.hook.from} durationInFrames={SEG.hook.dur}>
        <Hook lang={lang}/>
        <BigTitle k="hook" lang={lang} dur={SEG.hook.dur}/>
      </Sequence>

      <Sequence from={phoneA} durationInFrames={phoneADur}>
        <Phone at={phoneA}/>
      </Sequence>
      <Sequence from={SEG.send.from} durationInFrames={SEG.send.dur}>
        <BigTitle k="send" lang={lang} dur={SEG.send.dur}/>
        <PhoneLens at={SEG.send.from} pt={PT.input} enter={6} exit={40} zoom={1.7} r={360}/>
        <TapGlow sx={PT.send.x} sy={PT.send.y} at={BEAT.send.tap} segFrom={SEG.send.from}/>
      </Sequence>
      <Sequence from={SEG.work.from} durationInFrames={SEG.work.dur}>
        <Receipts lang={lang}/>
      </Sequence>
      <Sequence from={SEG.math.from} durationInFrames={SEG.math.dur}>
        <Spread lang={lang}/>
      </Sequence>

      <Sequence from={phoneB} durationInFrames={phoneBDur}>
        <Phone at={phoneB} still/>
      </Sequence>
      <Sequence from={SEG.card.from} durationInFrames={SEG.card.dur}>
        <BigTitle k="card" lang={lang} dur={SEG.card.dur}/>
        <Approve lang={lang} dur={SEG.card.dur}/>
        <PhoneLens at={SEG.card.from} still pt={PT.cardTitle} enter={BEAT.card.lens} exit={BEAT.card.push} zoom={1.45} r={420}/>
      </Sequence>
      <Sequence from={SEG.close.from} durationInFrames={SEG.close.dur + 6}>
        <BigTitle k="close" lang={lang} dur={SEG.close.dur + 6}/>
      </Sequence>

      <Sequence durationInFrames={SEG.outro.from}><Bug /></Sequence>
      <Sequence from={SEG.outro.from} durationInFrames={SEG.outro.dur}>
        <OffthreadVideo src={staticFile("endings/mojo-dark-ending-silent.mp4")} muted/>
      </Sequence>
    </AbsoluteFill>);
};
