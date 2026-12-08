import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, delayRender, continueRender, cancelRender, } from "remotion";
import { LogoMark } from "../../brand/LogoMark";
import { Ground, LIME, WHITE, GREY } from "../../brand/stage";
import { ease } from "../../motion/easing";
import { SEG, DURATION } from "./timing";
import { HOOK, TITLE, LEVELS, ANNIVERSARY } from "./copy";
import { shownAt as shownRaw, priceAt as priceRaw } from "./curve";
import DATA from "./candles.json";
const RED = "#E5484D";
const DISPLAY = '"Big Shoulders Display", Impact, sans-serif';
const MONO = '"Atkinson Hyperlegible Mono", "SF Mono", monospace';
if (typeof window !== "undefined") {
    const handle = delayRender("btc18 fonts");
    Promise.all([
        new FontFace("Big Shoulders Display", `url(${staticFile("newstrade/fonts/BigShouldersDisplay.ttf")})`, { weight: "100 900" }).load(),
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
type Candle = {
    m: string;
    o: number;
    h: number;
    l: number;
    c: number;
};
const CANDLES = DATA.candles as Candle[];
const N = CANDLES.length;
const PLOT = { x0: 110, x1: 1690, y0: 300, y1: 950 };
const SLOT = (PLOT.x1 - PLOT.x0) / N;
const HEADROOM = 0.15;
const shownAt = (f: number) => shownRaw(f, N, SEG);
const priceAt = (f: number) => priceRaw(f, CANDLES, DATA.first.p, DATA.last.p, SEG);
const TOP_TRACK = (() => {
    const track: number[] = [];
    let smooth = 0;
    for (let f = 0; f < DURATION; f++) {
        const upto = Math.min(N - 1, Math.ceil(shownAt(f)) - 1);
        let mx = 0.0858;
        for (let i = 0; i <= Math.max(0, upto); i++)
            mx = Math.max(mx, CANDLES[i].h);
        const target = mx * (1 + HEADROOM);
        smooth = f === 0 ? target : smooth + (target - smooth) * 0.12;
        const floor = mx * (1 + HEADROOM * 0.4);
        track.push(Math.max(smooth, floor, track[f - 1] ?? 0));
    }
    return track;
})();
const yOf = (f: number, p: number) => {
    const top = TOP_TRACK[Math.min(DURATION - 1, f)];
    const t = p / top;
    return PLOT.y1 - t * (PLOT.y1 - PLOT.y0);
};
const xOf = (i: number) => PLOT.x0 + (i + 0.5) * SLOT;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (m: string) => `${MONTHS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const dayLabel = (d: string) => `${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}, ${d.slice(0, 4)}`;
const usd = (p: number) => p < 1 ? `$${p.toFixed(p < 0.1 ? 3 : 2)}` : p < 100 ? `$${p.toFixed(2)}` : `$${Math.round(p).toLocaleString("en-US")}`;
const tickLabel = (p: number) => (p >= 1000 ? `$${+(p / 1000).toFixed(1)}K` : `$${+p.toFixed(3)}`);
const niceStep = (top: number) => {
    const raw = top / 6;
    const pow = 10 ** Math.floor(Math.log10(raw));
    return ([1, 2, 2.5, 5, 10].find((m) => m * pow >= raw) ?? 10) * pow;
};
const Grid: React.FC<{
    f: number;
    op: number;
    tagY: number;
}> = ({ f, op, tagY }) => {
    const top = TOP_TRACK[f];
    const step = niceStep(top);
    const ticks = Array.from({ length: Math.floor(top / step) }, (_, k) => (k + 1) * step).filter((p) => p < top * 0.97);
    const years = [2011, 2013, 2015, 2017, 2019, 2021, 2023, 2025];
    return (<div style={{ opacity: op }}>
      {ticks.map((p) => {
            const y = yOf(f, p);
            return (<React.Fragment key={p}>
            <div style={{ position: "absolute", left: PLOT.x0, top: y, width: PLOT.x1 - PLOT.x0, height: 1, background: "rgba(255,255,255,.09)" }}/>
            {Math.abs(y - tagY) > 46 && <div style={{ position: "absolute", left: PLOT.x1 + 26, top: y - 22, fontFamily: MONO, fontSize: 36, color: GREY }}>{tickLabel(p)}</div>}
          </React.Fragment>);
        })}
      {years.map((yr) => {
            const i = CANDLES.findIndex((c) => c.m === `${yr}-01`);
            return (<React.Fragment key={yr}>
            <div style={{ position: "absolute", left: xOf(i), top: PLOT.y0, width: 1, height: PLOT.y1 - PLOT.y0, background: "rgba(255,255,255,.05)" }}/>
            <div style={{ position: "absolute", left: xOf(i), top: PLOT.y1 + 20, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 36, color: GREY }}>{yr}</div>
          </React.Fragment>);
        })}
    </div>);
};
const Candles: React.FC<{
    f: number;
    dim: number;
}> = ({ f, dim }) => {
    const shown = shownAt(f);
    const full = Math.floor(shown);
    const part = shown - full;
    const body = Math.max(3, SLOT * 0.62);
    return (<div style={{ opacity: 1 - dim }}>
      {CANDLES.slice(0, Math.min(N, full + (part > 0 ? 1 : 0))).map((c, i) => {
            const grow = i < full ? 1 : part;
            const close = Math.exp(Math.log(c.o) + (Math.log(c.c) - Math.log(c.o)) * grow);
            const hi = Math.max(c.o, close, Math.exp(Math.log(c.o) + (Math.log(c.h) - Math.log(c.o)) * grow));
            const lo = Math.min(c.o, close, Math.exp(Math.log(c.o) + (Math.log(c.l) - Math.log(c.o)) * grow));
            const up = close >= c.o;
            const col = up ? LIME : RED;
            const yo = yOf(f, c.o), yc = yOf(f, close);
            return (<React.Fragment key={c.m}>
            <div style={{ position: "absolute", left: xOf(i) - 0.75, top: yOf(f, hi), width: 1.5, height: Math.max(1, yOf(f, lo) - yOf(f, hi)), background: col, opacity: 0.85 }}/>
            <div style={{ position: "absolute", left: xOf(i) - body / 2, top: Math.min(yo, yc), width: body, height: Math.max(2, Math.abs(yc - yo)), background: col }}/>
          </React.Fragment>);
        })}
    </div>);
};
const PriceTag: React.FC<{
    f: number;
    p: number;
    op: number;
}> = ({ f, p, op }) => {
    const label = f >= SEG.now.from ? `$${Math.round(p / 1000)}K` : usd(p);
    const y = yOf(f, p);
    return (<div style={{ opacity: op }}>
      <div style={{ position: "absolute", left: PLOT.x0, top: y, width: PLOT.x1 - PLOT.x0 + 16, borderTop: "2px dashed rgba(205,245,70,.55)" }}/>
      <div style={{
            position: "absolute", left: PLOT.x1 + 14, top: y - 27, padding: "4px 12px", borderRadius: 6, background: LIME, color: "#121211",
            fontFamily: MONO, fontWeight: 700, fontSize: 36, whiteSpace: "nowrap",
        }}>{label}</div>
    </div>);
};
const Milestones: React.FC<{
    f: number;
    dim: number;
}> = ({ f, dim }) => {
    const shown = shownAt(f);
    return (<>
      {LEVELS.map((lv, k) => {
            const d = (DATA.cross as Record<string, string>)[String(lv)];
            const i = CANDLES.findIndex((c) => c.m === d.slice(0, 7));
            if (shown < i + 0.6)
                return null;
            const at = SEG.grow.from + ((i - 0.4) / (N - 1)) * SEG.grow.dur;
            const p = ease(f, at, at + 10);
            const x = xOf(i), y = yOf(f, lv);
            const sink = interpolate(PLOT.y1 - y, [80, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const label = `${lv >= 1000 ? `$${(lv / 1000).toLocaleString("en-US")}K` : `$${lv}`} · ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
            const left = k === 0;
            return (<div key={lv} style={{ opacity: p * sink * (1 - dim) }}>
            <div style={{ position: "absolute", left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: WHITE, boxShadow: `0 0 0 5px rgba(205,245,70,.35)` }}/>
            <div style={{
                    position: "absolute", top: left ? y + 18 : y - 76, left: left ? x + 26 : undefined, right: left ? undefined : 1920 - x + 26,
                    transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: left ? "left center" : "right center",
                    padding: "6px 18px", borderRadius: 999, background: "rgba(18,18,17,.92)", border: "2px solid rgba(205,245,70,.7)",
                    fontFamily: MONO, fontWeight: 700, fontSize: 36, color: WHITE, whiteSpace: "nowrap",
                }}>{label}</div>
          </div>);
        })}
    </>);
};
const PAPER = { x: 1100, y: 90, w: 695, h: 900, rot: -3 };
const PAPER_TITLE = { x: 152, y: 97, w: 402, h: 24 };
const Paper: React.FC<{
    f: number;
}> = ({ f }) => {
    const p = ease(f, 0, 16);
    const stamp = ease(f, 6, 16);
    return (<>
      <div style={{
            position: "absolute", left: PAPER.x, top: PAPER.y, width: PAPER.w, height: PAPER.h,
            transform: `translateY(${(1 - p) * 30}px) rotate(${PAPER.rot}deg) scale(${0.96 + 0.04 * p + 0.0006 * f})`,
            boxShadow: "0 60px 140px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.2)", background: "#fff", borderRadius: 4,
        }}>
        <Img src={staticFile("btc18/whitepaper-p1.png")} style={{ width: "100%", height: "100%", display: "block" }}/>
        <div style={{
            position: "absolute", left: PAPER_TITLE.x, top: PAPER_TITLE.y, height: PAPER_TITLE.h, width: PAPER_TITLE.w * ease(f, 20, 34),
            background: "rgba(205,245,70,.85)", mixBlendMode: "multiply", borderRadius: 3,
        }}/>
      </div>
      <Img src={staticFile("btc18/bitcoin-logo.svg")} style={{
            position: "absolute", left: PAPER.x - 95, top: PAPER.y - 75, width: 210, height: 210,
            transform: `rotate(${-14 + 4 * stamp}deg) scale(${0.9 + 0.1 * stamp + 0.06 * Math.sin(Math.PI * stamp)})`,
            filter: "drop-shadow(0 24px 40px rgba(0,0,0,.55))",
        }}/>
    </>);
};
const Hook: React.FC<{
    f: number;
}> = ({ f }) => {
    const out = ease(f, SEG.hook.dur - 12, SEG.hook.dur);
    return (<AbsoluteFill style={{ opacity: 1 - out, transform: `translateX(${-90 * out}px)` }}>
      <Paper f={f}/>
      <div style={{ position: "absolute", left: 110, top: 330, fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap" }}>
        {HOOK.map((line, i) => {
            const p = ease(f, i * 6, 14 + i * 6);
            return <div key={i} style={{ fontSize: i ? 96 : 168, color: i ? LIME : WHITE, marginTop: i ? 14 : 0, transform: `translateY(${(1 - p) * 26}px)` }}>{line}</div>;
        })}
      </div>
    </AbsoluteFill>);
};
const Header: React.FC<{
    f: number;
    op: number;
}> = ({ f, op }) => {
    const shown = shownAt(f);
    const i = Math.min(N - 1, Math.max(0, Math.ceil(shown) - 1));
    const end = f >= SEG.now.from;
    const c = CANDLES[i];
    const p = priceAt(f);
    return (<div style={{ position: "absolute", left: 110, top: 70, opacity: op, fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 64, color: WHITE, letterSpacing: 1 }}>{end ? ANNIVERSARY[0] : i === 0 ? dayLabel(DATA.first.d) : monthLabel(c.m)}</div>
      <div style={{ fontSize: 132, color: LIME, fontVariantNumeric: "tabular-nums" }}>{end ? ANNIVERSARY[1] : usd(p)}</div>
    </div>);
};
const Title: React.FC<{
    f: number;
}> = ({ f }) => (<div style={{ position: "absolute", left: 110, top: 70, fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase", lineHeight: 0.98, whiteSpace: "nowrap" }}>
    {TITLE.map((line, i) => {
        const p = ease(f, 2 + i * 6, 16 + i * 6);
        return <div key={i} style={{ fontSize: 190, color: i ? LIME : WHITE, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>{line}</div>;
    })}
  </div>);
const Bug: React.FC = () => (<div style={{ position: "absolute", left: 1720, top: 990, opacity: 0.9 }}>
    <LogoMark draw={1} solid color={WHITE} guideColor={WHITE} guides={0} width={140}/>
  </div>);
const Chart: React.FC = () => {
    const f = useCurrentFrame();
    const grid = ease(f, SEG.grow.from - 6, SEG.grow.from + 10);
    const titleIn = ease(f, SEG.title.from, SEG.title.from + 10);
    const last = priceAt(f);
    return (<AbsoluteFill>
      <Ground f={f}/>
      <Grid f={f} op={grid} tagY={yOf(f, last)}/>
      <Candles f={f} dim={titleIn * 0.35}/>
      <Milestones f={f} dim={titleIn}/>
      <PriceTag f={f} p={last} op={grid}/>
      {f < SEG.hook.from + SEG.hook.dur && <Hook f={f}/>}
      {f >= SEG.grow.from && f < SEG.title.from + 4 && <Header f={f} op={ease(f, SEG.grow.from, SEG.grow.from + 10) * (1 - titleIn)}/>}
      {f >= SEG.title.from && <Title f={f - SEG.title.from}/>}
      <Bug />
    </AbsoluteFill>);
};
export const Btc18Film: React.FC = () => (<AbsoluteFill style={{ background: "#121211" }}>
    <Sequence durationInFrames={SEG.outro.from}><Chart /></Sequence>
    <Sequence from={SEG.outro.from} durationInFrames={SEG.outro.dur}>
      <OffthreadVideo src={staticFile("endings/mojo-dark-ending-silent.mp4")} muted/>
    </Sequence>
  </AbsoluteFill>);
