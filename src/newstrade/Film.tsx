import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender, cancelRender, } from "remotion";
import { F, TABULAR } from "../../brand/theme";
import { LogoMark } from "../../brand/LogoMark";
import { GROUND, LIME, WHITE, GREY, CARD, DARK, DISPLAY, MONO, Ground } from "../../brand/stage";
import { ease, easeInOut } from "../../motion/easing";
import { Rise, Centered, Touch as EngineTouch } from "../../motion/components";
import { FPS, SEG, BEAT } from "./timing";
import { FEED, HERO, COUNT, CHIPS, READ_TEXT, METRICS, LINES, type Headline } from "./copy";
const W = 1920;
const H = 1080;
const YELLOW = "#FFBF02";
const HAIR = "rgba(255,255,255,.10)";
const SERIF = '"Instrument Serif", Georgia, serif';
if (typeof window !== "undefined") {
    const handle = delayRender("newstrade fonts");
    new FontFace("Instrument Serif", `url(${staticFile("newstrade/fonts/InstrumentSerif-Regular.ttf")})`)
        .load()
        .then((f) => {
        (document.fonts as unknown as {
            add: (x: FontFace) => void;
        }).add(f);
        continueRender(handle);
    })
        .catch((e) => cancelRender(e));
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeIn = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.in(Easing.cubic) });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pop = (f: number, start: number, damping = 16, stiffness = 220) => f < start ? 0 : spring({ frame: f - start, fps: FPS, config: { damping, stiffness, mass: 0.7 } });
const Title: React.FC<{
    f: number;
    at: number;
    parts: readonly [
        string,
        string
    ];
    y?: number;
    opacity?: number;
}> = ({ f, at, parts, y = 150, opacity = 1, }) => (<div style={{
        position: "absolute", left: 0, right: 0, top: y, transform: "translateY(-50%)", textAlign: "center", opacity,
        fontFamily: DISPLAY, fontWeight: 800, fontSize: 128, lineHeight: 1, letterSpacing: 1, textTransform: "uppercase",
        whiteSpace: "nowrap",
    }}>
    <Rise f={f} at={at} style={{ color: LIME, marginRight: "0.22em" }}>{parts[0]}</Rise>
    <Rise f={f} at={at + 3} style={{ color: WHITE }}>{parts[1]}</Rise>
  </div>);
const Touch: React.FC<Omit<React.ComponentProps<typeof EngineTouch>, "color">> = (p) => <EngineTouch color={LIME} {...p}/>;
const CARD_W = 700;
const CARD_H = 166;
const NewsCard: React.FC<{
    h: Pick<Headline, "source" | "time" | "dot">;
    border?: string;
    clampLines?: boolean;
    children: React.ReactNode;
}> = ({ h, border = HAIR, clampLines = true, children }) => (<div style={{
        width: CARD_W, boxSizing: "border-box", minHeight: CARD_H,
        background: CARD, border: `2px solid ${border}`, borderRadius: 18, padding: "20px 28px 22px",
    }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 19, color: GREY, marginBottom: 10 }}>
      <span style={{ width: 11, height: 11, borderRadius: 99, background: h.dot }}/>
      <span style={{ color: "#c8c8c3" }}>{h.source}</span>
      <span>{h.time}</span>
    </div>
    <div style={{
        fontFamily: SERIF, fontSize: 38, lineHeight: 1.12, color: WHITE,
        ...(clampLines ? { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" } : {}),
    } as React.CSSProperties}>{children}</div>
  </div>);
const HeroCard: React.FC<{
    mark: number;
    outline: number;
}> = ({ mark, outline }) => (<NewsCard h={HERO} clampLines={false} border={outline > 0 ? `rgba(205,245,70,${0.1 + 0.9 * outline})` : HAIR}>
    {HERO.pre}
    <span style={{
        backgroundImage: `linear-gradient(${LIME}, ${LIME})`, backgroundRepeat: "no-repeat",
        backgroundSize: `${mark * 100}% 88%`, backgroundPosition: "0 70%",
        color: mark > 0.55 ? DARK : WHITE, whiteSpace: "nowrap", padding: "0 6px", margin: "0 -6px",
    }}>{HERO.mark}</span>
    {HERO.post}
  </NewsCard>);
const FEED_X = 1340;
const FEED_TOP = 250;
const PITCH = CARD_H + 22;
const HERO_SLOT = { x: FEED_X, y: FEED_TOP, s: 1 };
const Storm: React.FC = () => {
    const f = useCurrentFrame();
    const b = BEAT.storm;
    const items: {
        h: Headline | null;
        at: number;
    }[] = [
        ...FEED.map((h, i) => ({ h, at: b.cards[i] })),
        { h: null, at: b.cards[FEED.length] },
    ];
    const prog = items.map((it) => ease(f, it.at, it.at + 7));
    const arrived = prog.filter((p) => p > 0.5).length;
    const lastAt = arrived > 0 ? items[arrived - 1].at : -99;
    const punch = Math.max(0, 1 - (f - lastAt - 3) / 6);
    const dim = ease(f, b.dim, b.dim + 4);
    const exit = easeIn(f, b.dim + 2, SEG.storm.dur);
    const megaKick = Math.max(0, 1 - (f - lastAt) / 5);
    return (<AbsoluteFill style={{ overflow: "hidden" }}>
      <Ground f={f}/>

      
      <div style={{
            position: "absolute", left: 150, top: 230, opacity: 1 - exit, transform: `translateX(${-80 * exit}px)`,
            fontFamily: DISPLAY, fontWeight: 800, textTransform: "uppercase",
        }}>
        <div style={{
            fontSize: 440, lineHeight: 0.86, color: LIME, ...TABULAR,
            transform: `scale(${1 + 0.06 * punch})`, transformOrigin: "left bottom",
            opacity: ease(f, b.cards[0], b.cards[0] + 4),
        }}>{arrived}</div>
        <div style={{ fontSize: 76, lineHeight: 1, color: WHITE, marginTop: 18, whiteSpace: "nowrap" }}>
          <Rise f={f} at={b.title}>{COUNT.label}</Rise>
        </div>
      </div>

      
      <Img src={staticFile("newstrade/megaphone.png")} style={{
            position: "absolute", width: 560, left: -40, top: 760,
            transform: `translateY(${exit * 420 + (1 - ease(f, 0, 10)) * 300}px) rotate(${-4 - 3 * megaKick}deg) scale(${1 + 0.05 * megaKick})`,
            transformOrigin: "20% 90%",
        }}/>

      
      <div style={{
            position: "absolute", inset: 0,
            WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0) 8%, #000 16%, #000 84%, rgba(0,0,0,0) 97%)",
        }}>
        {items.map((it, k) => {
            if (f < it.at)
                return null;
            const pushed = prog.slice(k + 1).reduce((s, p) => s + p, 0);
            const y = FEED_TOP + PITCH * pushed - (1 - prog[k]) * 70;
            if (it.h === null)
                return null;
            return (<Centered key={k} x={FEED_X} y={y} style={{
                    opacity: prog[k] * (1 - 0.7 * dim) * (1 - exit),
                    transform: `translate(-50%, -50%) scale(${0.96 + 0.04 * prog[k]})`,
                }}>
              <NewsCard h={it.h}>{it.h.text}</NewsCard>
            </Centered>);
        })}
      </div>

      {f >= items[FEED.length].at && (() => {
            const k = FEED.length;
            const p = prog[k];
            return (<Centered x={HERO_SLOT.x} y={HERO_SLOT.y - (1 - p) * 70} style={{
                    opacity: p, transform: `translate(-50%, -50%) scale(${0.96 + 0.04 * p})`,
                }}>
            <HeroCard mark={0} outline={0}/>
          </Centered>);
        })()}
    </AbsoluteFill>);
};
const SPOT = { x: W / 2, y: 470, s: 1.45 };
const CHIP_Y = 800;
const Chips: React.FC<{
    f: number;
}> = ({ f }) => {
    const [a, b2] = BEAT.spot.chips;
    const chip = (at: number): React.CSSProperties => {
        const p = pop(f, at);
        return {
            display: "inline-flex", alignItems: "center", gap: 14, borderRadius: 999, padding: "18px 34px",
            fontFamily: F.display, fontSize: 40, fontWeight: 700, whiteSpace: "pre", ...TABULAR,
            opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 30}px)`,
        };
    };
    return (<Centered x={W / 2} y={CHIP_Y} style={{ display: "flex", gap: 22 }}>
      <div style={{ ...chip(a), border: `2px solid rgba(255,255,255,.28)`, color: WHITE }}>
        <span style={{ width: 14, height: 14, borderRadius: 99, background: LIME }}/>
        {CHIPS.sentiment.label}
      </div>
      <div style={{ ...chip(b2), background: LIME, color: DARK }}>{CHIPS.token.label}</div>
    </Centered>);
};
const Callout: React.FC<{
    p: number;
}> = ({ p }) => {
    const y0 = SPOT.y + 128;
    const y1 = CHIP_Y - 44;
    if (p <= 0)
        return null;
    return (<>
      <div style={{ position: "absolute", left: W / 2 - 1.5, top: y0, width: 3, height: (y1 - y0) * p, background: LIME }}/>
      <div style={{ position: "absolute", left: W / 2 - 7, top: y0 - 7, width: 14, height: 14, borderRadius: 99, background: LIME }}/>
    </>);
};
const Spot: React.FC = () => {
    const f = useCurrentFrame();
    const b = BEAT.spot;
    const m = easeInOut(f, 0, 20);
    return (<AbsoluteFill style={{ overflow: "hidden" }}>
      <Ground f={f}/>
      <Title f={f} at={b.title} parts={LINES.spot as [
        string,
        string
    ]}/>
      <Centered x={lerp(HERO_SLOT.x, SPOT.x, m)} y={lerp(HERO_SLOT.y, SPOT.y, m)} style={{ transform: `translate(-50%, -50%) scale(${lerp(HERO_SLOT.s, SPOT.s, m)})` }}>
        <HeroCard mark={ease(f, b.mark, b.mark + 12)} outline={ease(f, b.outline, b.outline + 10)}/>
      </Centered>
      <Callout p={ease(f, b.callout, b.callout + 10)}/>
      <Chips f={f}/>
    </AbsoluteFill>);
};
const READ_CARD = { x: 470, y: 600, s: 1.0 };
const PANEL = { x: 1330, y: 600, w: 920, h: 400 };
const Read: React.FC = () => {
    const f = useCurrentFrame();
    const b = BEAT.read;
    const out = 1 - ease(f, 0, 6);
    const m = easeInOut(f, b.press + 2, b.press + 22);
    const press = f < b.press ? 0 : Math.max(0, 1 - (f - b.press) / 7);
    const panel = ease(f, b.panel, b.panel + 10);
    const typed = Math.round(ease(f, b.typeFrom, b.typeTo, 0, READ_TEXT.text.length));
    const caret = f >= b.typeFrom && f < b.tiles[0] + 10 && Math.floor(f / 8) % 2 === 0;
    const cx = lerp(SPOT.x, READ_CARD.x, m);
    const cy = lerp(SPOT.y, READ_CARD.y, m);
    return (<AbsoluteFill style={{ overflow: "hidden" }}>
      <Ground f={f}/>
      <Title f={999} at={0} parts={LINES.spot as [
        string,
        string
    ]} opacity={out}/>
      <div style={{ opacity: out }}>
        <Callout p={1}/>
        <Chips f={999}/>
      </div>
      <Title f={f} at={b.title} parts={LINES.read as [
        string,
        string
    ]} opacity={1 - out}/>

      <Centered x={cx} y={cy} style={{ transform: `translate(-50%, -50%) scale(${lerp(SPOT.s, READ_CARD.s, m) * (1 - 0.03 * press)})` }}>
        <HeroCard mark={1} outline={1}/>
      </Centered>
      {f < b.press + 14 && (<Touch x={SPOT.x + 160} y={SPOT.y + 40} press={press} ripple={f < b.press ? 0 : (f - b.press) / 12} opacity={ease(f, 0, 4) * (1 - ease(f, b.press + 8, b.press + 14))}/>)}

      
      <Centered x={PANEL.x} y={PANEL.y} style={{
            opacity: panel, transform: `translate(-50%, -50%) translateX(${(1 - panel) * 60}px)`,
        }}>
        <div style={{
            width: PANEL.w, height: PANEL.h, boxSizing: "border-box", background: CARD,
            border: `2px solid ${LIME}`, borderRadius: 24, padding: "34px 44px",
            display: "flex", flexDirection: "column", justifyContent: "space-between",
        }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 33, lineHeight: 1.42, color: WHITE, minHeight: 100 }}>
              {READ_TEXT.text.slice(0, typed)}
              <span style={{ opacity: caret ? 1 : 0, color: LIME }}>▍</span>
            </div>
          </div>
          <div style={{ display: "flex", borderTop: `1.5px solid ${HAIR}`, paddingTop: 22 }}>
            {METRICS.map((mt, i) => {
            const at = b.tiles[i];
            const p = ease(f, at, at + 6);
            const v = ease(f, at, at + 14, 0, mt.value);
            return (<div key={mt.label} style={{ flex: 1, minWidth: 0, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
                  <div style={{ fontFamily: MONO, fontSize: 20, color: GREY, marginBottom: 6 }}>{mt.label}</div>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, lineHeight: 1, color: LIME, ...TABULAR }}>
                    {mt.prefix}{v.toFixed(1)}{mt.suffix}
                  </div>
                </div>);
        })}
          </div>
        </div>
      </Centered>
    </AbsoluteFill>);
};
const BUY = { x: W / 2, y: 850, w: 520, h: 124 };
const Tap: React.FC = () => {
    const f = useCurrentFrame();
    const b = BEAT.tap;
    const amt = ease(f, b.amount, b.amount + 7);
    const btn = ease(f, b.button, b.button + 9);
    const press = f < b.press ? 0 : Math.max(0, 1 - (f - b.press) / 7);
    const tx = interpolate(f, [b.press - 17, b.press - 3], [1500, BUY.x + 90], { ...clamp, easing: Easing.out(Easing.cubic) });
    const ty = interpolate(f, [b.press - 17, b.press - 3], [1180, BUY.y + 16], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (<AbsoluteFill style={{ overflow: "hidden" }}>
      <Ground f={f} glow={1 + 0.5 * press}/>
      <Title f={f} at={b.title} parts={LINES.tap as [
        string,
        string
    ]}/>
      <Centered x={W / 2} y={390} style={{ opacity: ease(f, 6, 14) }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: GREY, letterSpacing: 3, textTransform: "uppercase", whiteSpace: "nowrap" }}>
          {LINES.orderType.label}
        </div>
      </Centered>
      <Centered x={W / 2} y={590} style={{ opacity: amt, transform: `translate(-50%, -50%) scale(${1.4 - 0.4 * amt})` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 330, lineHeight: 1, color: WHITE, ...TABULAR }}>
          {LINES.amount.label}
        </div>
      </Centered>
      <Centered x={BUY.x} y={BUY.y + (1 - btn) * 40} style={{
            opacity: btn, transform: `translate(-50%, -50%) scale(${1 - 0.06 * press})`,
        }}>
        <div style={{
            width: BUY.w, height: BUY.h, borderRadius: 999, background: LIME, color: DARK,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 22,
            fontFamily: F.display, fontSize: 54, fontWeight: 700,
        }}>
          {LINES.buy}
          <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke={DARK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12h15M13 6l6 6-6 6"/>
          </svg>
        </div>
      </Centered>
      {f >= b.press - 17 && (<Touch x={tx} y={ty} press={press} ripple={f < b.press ? 0 : (f - b.press) / 12}/>)}
    </AbsoluteFill>);
};
const Wedge: React.FC<{
    x: number;
    y: number;
    r: number;
    s: number;
}> = ({ x, y, r, s }) => (<svg width={120} height={120} viewBox="0 0 120 120" style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${r}deg) scale(${s})`, overflow: "visible",
    }}>
    <path d="M20 30 L100 52 L28 92 Z" fill={YELLOW} stroke={YELLOW} strokeWidth={16} strokeLinejoin="round"/>
  </svg>);
const Placed: React.FC = () => {
    const f = useCurrentFrame();
    const b = BEAT.placed;
    const d = pop(f, b.drop, 13, 200);
    const y = -140 + (H / 2 + 140) * d;
    const w = (at: number) => pop(f, at, 9, 260);
    return (<AbsoluteFill style={{ overflow: "hidden" }}>
      <Ground f={f} glow={1.6 - 0.6 * ease(f, b.burst, b.burst + 20)}/>
      <Wedge x={W / 2 + 430} y={H / 2 - 90} r={-28} s={w(b.burst) * 0.8}/>
      <Wedge x={W / 2 + 470} y={H / 2 + 40} r={8} s={w(b.burst + 3) * 0.65}/>
      <Wedge x={W / 2 - 440} y={H / 2 - 70} r={208} s={w(b.burst + 5) * 0.6}/>
      <Centered x={W / 2} y={y}>
        <div style={{
            display: "flex", alignItems: "center", gap: 26, background: WHITE, color: DARK, borderRadius: 999,
            padding: "28px 58px 28px 30px", fontFamily: F.display, fontSize: 74, fontWeight: 700, letterSpacing: -1, whiteSpace: "nowrap",
        }}>
          <svg width={84} height={84} viewBox="0 0 84 84">
            <circle cx={42} cy={42} r={42} fill={LIME}/>
            <path d="M24 43 L37 56 L61 30" fill="none" stroke={DARK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, b.burst, b.burst + 8)}/>
          </svg>
          {LINES.placed.label}
        </div>
      </Centered>
    </AbsoluteFill>);
};
const Logo: React.FC = () => (<AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
    <OffthreadVideo src={staticFile("newstrade/classic-outro.mp4")} muted style={{ height: H, width: "auto" }}/>
  </AbsoluteFill>);
export const PARTS = { storm: Storm, spot: Spot, read: Read, tap: Tap, placed: Placed, logo: Logo } as const;
export const Bug: React.FC = () => {
    const f = useCurrentFrame();
    if (f >= SEG.logo.from)
        return null;
    return (<div style={{ position: "absolute", left: 56, top: 44, opacity: 0.92 }}>
      <LogoMark draw={1} solid color={WHITE} guideColor={WHITE} guides={0} width={150}/>
    </div>);
};
export const NewsTradeFilm: React.FC = () => (<AbsoluteFill style={{ background: GROUND }}>
    {(Object.keys(PARTS) as (keyof typeof PARTS)[]).map((k) => {
        const Part = PARTS[k];
        return (<Sequence key={k} from={SEG[k].from} durationInFrames={SEG[k].dur}>
          <Part />
        </Sequence>);
    })}
    <Bug />
  </AbsoluteFill>);
