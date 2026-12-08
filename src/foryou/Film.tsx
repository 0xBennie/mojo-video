import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender, cancelRender, } from "remotion";
import { ease } from "../../motion/easing";
import { Rise } from "../../motion/components";
import { MacSkin } from "../../brand/MacSkin";
import { SEG, BEAT, DESK_FRAMES, type Key } from "./timing";
import { TITLES, type Lang } from "./copy";
const INK = "#121211";
const LIME = "#CDF546";
const FONT = { en: '"Advent Pro", sans-serif', zh: '"PingFang SC", "Hiragino Sans GB", "STHeiti", sans-serif' } as const;
if (typeof window !== "undefined") {
    const handle = delayRender("foryou fonts");
    new FontFace("Advent Pro", `url(${staticFile("alertflow/fonts/AdventPro.ttf")})`, { weight: "100 900", stretch: "75% 125%" })
        .load()
        .then((f) => {
        (document.fonts as unknown as {
            add: (x: FontFace) => void;
        }).add(f);
        continueRender(handle);
    })
        .catch((e) => cancelRender(e));
}
const DESK_SRC = "foryou/desk-edit.mp4";
const DESK_W = 2880;
const DESK_H = 1266;
const WIN = { x: 80, y: 240, w: 1760, h: 774, radius: 22 };
type Rect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
const ASPECT = WIN.w / WIN.h;
const frame = (cx: number, cy: number, w: number): Rect => {
    const h = w / ASPECT;
    const x = Math.min(Math.max(cx - w / 2, 0), DESK_W - w);
    const y = Math.min(Math.max(cy - h / 2, 0), DESK_H - h);
    return { x, y, w, h };
};
const R = {
    full: { x: 0, y: 0, w: DESK_W, h: DESK_H },
    left: frame(1025, 450, 2050),
    right: frame(1880, 450, 2050),
    news: frame(630, 555, 1433),
    plan: frame(1882, 310, 1108),
} satisfies Record<string, Rect>;
type Move = {
    from: number;
    to: number;
    r: Rect;
};
const g = (k: Key, f: number) => SEG[k].from + f;
const MOVES: Move[] = [
    { from: g("feed", BEAT.feed.push), to: g("feed", BEAT.feed.push + 36), r: R.news },
    { from: g("score", 0), to: g("score", 18), r: R.left },
    { from: g("ask", 0), to: g("ask", 18), r: R.right },
    { from: g("plan", BEAT.plan.push), to: g("plan", BEAT.plan.push + 36), r: R.plan },
    { from: g("chart", 0), to: g("chart", 18), r: R.full },
];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const camera = (f: number) => {
    let r: Rect = R.left;
    for (const m of MOVES) {
        if (f >= m.to) {
            r = m.r;
            continue;
        }
        if (f > m.from) {
            const t = interpolate(f, [m.from, m.to], [0, 1], { easing: Easing.inOut(Easing.cubic) });
            r = { x: lerp(r.x, m.r.x, t), y: lerp(r.y, m.r.y, t), w: lerp(r.w, m.r.w, t), h: lerp(r.h, m.r.h, t) };
        }
        break;
    }
    const s = WIN.w / r.w;
    return { s, tx: -r.x * s, ty: -r.y * s };
};
const Window: React.FC = () => {
    const f = useCurrentFrame();
    const { s, tx, ty } = camera(f);
    return (<div style={{
            position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: WIN.radius,
            overflow: "hidden", background: INK,
            boxShadow: "0 40px 90px rgba(40,52,8,.22), 0 12px 28px rgba(40,52,8,.14), 0 0 0 1px rgba(29,29,31,.10)",
        }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: DESK_W, height: DESK_H, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0" }}>
        <OffthreadVideo src={staticFile(DESK_SRC)} muted style={{ width: DESK_W, height: DESK_H, display: "block" }}/>
      </div>
    </div>);
};
const Title: React.FC<{
    k: Exclude<Key, "outro">;
    lang: Lang;
}> = ({ k, lang }) => {
    const f = useCurrentFrame();
    const dur = SEG[k].dur;
    const [a, b] = TITLES[k][lang];
    const out = 1 - ease(f, dur - 4, dur);
    const mark = ease(f, 2, 12);
    const zh = lang === "zh";
    return (<div style={{
            position: "absolute", left: WIN.x, top: 92, opacity: out, color: INK, whiteSpace: "nowrap",
            fontFamily: FONT[lang], fontWeight: zh ? 600 : 600, fontSize: zh ? 76 : 96, lineHeight: 1.1,
            letterSpacing: zh ? 2 : 1, textTransform: "uppercase",
        }}>
      <span style={{ position: "relative", display: "inline-block", marginRight: zh ? "0.2em" : "0.3em" }}>
        <span style={{
            position: "absolute", left: -10, right: -12, top: "14%", bottom: "6%", background: LIME,
            transform: `scaleX(${mark})`, transformOrigin: "left center",
        }}/>
        <span style={{ position: "relative" }}><Rise f={f} at={2}>{a}</Rise></span>
      </span>
      <Rise f={f} at={5}>{b}</Rise>
    </div>);
};
const TapGlow: React.FC<{
    dx: number;
    dy: number;
    at: number;
    segFrom: number;
}> = ({ dx, dy, at, segFrom }) => {
    const f = useCurrentFrame();
    if (f < at - 8 || f > at + 16)
        return null;
    const { s, tx, ty } = camera(segFrom + f);
    const x = WIN.x + tx + dx * s;
    const y = WIN.y + ty + dy * s;
    const pre = ease(f, at - 8, at);
    const r = f < at ? 0 : (f - at) / 16;
    const fade = 1 - ease(f, at + 6, at + 16);
    return (<>
      <div style={{
            position: "absolute", left: x, top: y, width: 120, height: 120, borderRadius: 999,
            transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * pre})`,
            background: "radial-gradient(circle, rgba(205,245,70,.9) 0%, rgba(205,245,70,.4) 35%, rgba(205,245,70,0) 70%)",
            opacity: pre * fade,
        }}/>
      {r > 0 && (<div style={{
                position: "absolute", left: x, top: y, width: 40 + 160 * r, height: 40 + 160 * r, borderRadius: 999,
                border: `3px solid ${LIME}`, opacity: 1 - r, transform: "translate(-50%, -50%)",
            }}/>)}
    </>);
};
const XCard: React.FC<{
    startFrom: number;
    dur: number;
}> = ({ startFrom, dur }) => {
    const f = useCurrentFrame();
    const p = ease(f, 0, 10);
    const out = 1 - ease(f, dur - 4, dur);
    const H = 900;
    const W = (1100 * H) / 1420;
    return (<div style={{
            position: "absolute", left: 1840 - W, top: 150, width: W, height: H, borderRadius: 20, overflow: "hidden",
            background: "#fff", opacity: Math.min(p * 1.5, out),
            transform: `translateX(${(1 - p) * 120}px)`,
            boxShadow: "0 50px 110px rgba(40,52,8,.30), 0 14px 30px rgba(40,52,8,.18), 0 0 0 1px rgba(29,29,31,.12)",
        }}>
      <Sequence from={-startFrom} layout="none">
        <OffthreadVideo src={staticFile("foryou/xposts.mp4")} muted style={{ width: W, height: H, display: "block" }}/>
      </Sequence>
    </div>);
};
const NEWS_ITEM = { jeff: { x: 545, y: 349 }, eleve: { x: 545, y: 693 } };
const STEPS: Exclude<Key, "outro">[] = ["pick", "feed", "source", "score", "ask", "search", "plan", "chart"];
export type FilmProps = {
    lang: Lang;
};
export const ForYouFilm: React.FC<FilmProps> = ({ lang }) => (<AbsoluteFill style={{ background: "#f6f7f2" }}>
    <Sequence durationInFrames={DESK_FRAMES}>
      <MacSkin />
      <Window />
    </Sequence>

    {STEPS.map((k) => (<Sequence key={k} from={SEG[k].from} durationInFrames={SEG[k].dur}>
        <Title k={k} lang={lang}/>
      </Sequence>))}

    <Sequence from={SEG.source.from} durationInFrames={SEG.source.dur}>
      <TapGlow dx={NEWS_ITEM.jeff.x} dy={NEWS_ITEM.jeff.y} at={BEAT.source.tap1} segFrom={SEG.source.from}/>
      <TapGlow dx={NEWS_ITEM.eleve.x} dy={NEWS_ITEM.eleve.y} at={BEAT.source.tap2} segFrom={SEG.source.from}/>
      <Sequence from={BEAT.source.card1} durationInFrames={BEAT.source.card2 - BEAT.source.card1}>
        <XCard startFrom={0} dur={BEAT.source.card2 - BEAT.source.card1}/>
      </Sequence>
      <Sequence from={BEAT.source.card2} durationInFrames={SEG.source.dur - BEAT.source.card2 + 4}>
        <XCard startFrom={57} dur={SEG.source.dur - BEAT.source.card2 + 4}/>
      </Sequence>
    </Sequence>

    
    <Sequence from={SEG.outro.from} durationInFrames={SEG.outro.dur}>
      <OffthreadVideo src={staticFile("endings/mojo-light-ending-silent.mp4")} muted/>
    </Sequence>
  </AbsoluteFill>);
