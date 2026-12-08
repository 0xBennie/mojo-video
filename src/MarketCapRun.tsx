import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { C } from "./theme";
import { buildLayout, buildScales, crossUp, dayTicks, drawnCurveBottom, indexAt, lerp, pillWidth, type TokenData, } from "./geom";
import { buildYTopTrack, niceScale, ticksFor } from "./scale";
import { Chart } from "./Chart";
import { Header, XAxis, HeadBubble, MilestonePill } from "./Overlays";
import { formatUsd, formatDay, formatTick, gainBadge } from "./format";
const T = {
    titleIn: [0, 12] as const,
    valueIn: [0, 16] as const,
    gridIn: [0, 14] as const,
    grow: [20, 340] as const,
    headIn: [20, 40] as const,
    flashAt: 378,
    flashPulse: [378, 434] as const,
};
const GROW_EXP = 1.6;
const EASE = (t: number) => Math.pow(t, GROW_EXP);
export const MarketCapRun: React.FC<{
    data: TokenData;
}> = ({ data }) => {
    const frame = useCurrentFrame();
    const { width, height, fps, durationInFrames } = useVideoConfig();
    const { points: pts, range, meta, milestones } = data;
    const frameToIndex = useMemo(() => (f: number) => interpolate(f, [T.grow[0], T.grow[1]], [0, pts.length - 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE,
    }), [pts.length]);
    const yTrack = useMemo(() => buildYTopTrack(pts.map((p) => p.mc), frameToIndex, durationInFrames), [pts, frameToIndex, durationInFrames]);
    const yTickLabelChars = useMemo(() => {
        let max = 1;
        for (const top of yTrack) {
            for (const tk of ticksFor(top, niceScale(top).step)) {
                max = Math.max(max, formatTick(tk).length);
            }
        }
        return max;
    }, [yTrack]);
    const L = useMemo(() => buildLayout(width, height, yTickLabelChars), [width, height, yTickLabelChars]);
    const yTop = yTrack[Math.min(frame, yTrack.length - 1)];
    const { step: yStep } = niceScale(yTop);
    const { sx, sy } = buildScales(L, range.t0, range.t1, yTop);
    const headIdx = frameToIndex(frame);
    const i0 = Math.floor(headIdx);
    const i1 = Math.min(pts.length - 1, i0 + 1);
    const k = headIdx - i0;
    const headT = lerp(pts[i0].t, pts[i1].t, k);
    const headMc = lerp(pts[i0].mc, pts[i1].mc, k);
    const atlIdx = indexAt(pts, range.atl.t);
    const flashing = frame >= T.flashAt;
    const flashSpring = spring({ frame: frame - T.flashAt, fps, config: { damping: 13, stiffness: 190 } });
    const shownValue = flashing ? range.ath.mc : headMc;
    const gainNow = headMc / range.mcStart - 1;
    const ease = (r: readonly [
        number,
        number
    ]) => interpolate(frame, [r[0], r[1]], [0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const xTicks = useMemo(() => dayTicks(range.t0, range.t1), [range.t0, range.t1]);
    const athXY = { x: sx(range.ath.t), y: sy(range.ath.mc) };
    const idxToFrame = useMemo(() => {
        const table = new Float32Array(pts.length);
        let f = T.grow[0];
        for (let i = 0; i < pts.length; i++) {
            while (f < T.grow[1] && frameToIndex(f) < i)
                f++;
            table[i] = f;
        }
        return (i: number) => table[Math.max(0, Math.min(pts.length - 1, Math.round(i)))];
    }, [pts.length, frameToIndex]);
    const dimOnFlash = flashing ? 1 - flashSpring * 0.55 : 1;
    const launchLabel = `LAUNCH ${formatDay(range.t0)}`;
    const launchX = sx(range.t0) + L.pillArm + L.pillGap;
    const launchBottom = drawnCurveBottom(pts, headIdx, sx, sy, launchX - L.curveW, launchX + pillWidth(launchLabel, L) + L.curveW);
    const launchTop = launchBottom === null ? -Infinity : launchBottom + L.curveW;
    return (<AbsoluteFill style={{
            background: `radial-gradient(880px 560px at 12% -8%, ${C.glow}, transparent 62%), ${C.bg}`,
            fontFamily: "-apple-system, sans-serif",
        }}>
      <Chart L={L} pts={pts} scales={{ sx, sy }} headIdx={headIdx} atlIdx={atlIdx} yTop={yTop} yStep={yStep} gridIn={ease(T.gridIn)} xTicks={xTicks} curveOpacity={flashing ? interpolate(flashSpring, [0, 1], [1, 0.62]) : 1} athPulse={flashing ? ease(T.flashPulse) : 0} athXY={athXY}/>

      <XAxis L={L} ticks={xTicks} sx={sx} fadeIn={ease(T.gridIn)}/>

      
      <MilestonePill L={L} x={sx(range.t0)} y={sy(range.mcStart)} anchor="right" tone="dim" label={launchLabel} topAtLeast={launchTop} enter={ease(T.headIn) * dimOnFlash}/>

      
      {milestones.map((m) => {
            const c = crossUp(pts, m.mc);
            if (!c || headIdx < c.idx)
                return null;
            return (<MilestonePill key={m.label} L={L} x={sx(c.t)} y={sy(c.mc)} label={m.label} enter={spring({ frame: frame - idxToFrame(c.idx), fps, config: { damping: 14, stiffness: 170 } }) * dimOnFlash}/>);
        })}

      {flashing && (<MilestonePill L={L} x={sx(range.t1)} y={sy(range.mcEnd)} anchor="bottom" tone="dim" label={`NOW ${formatUsd(range.mcEnd)}`} enter={flashSpring}/>)}

      <HeadBubble L={L} x={sx(headT)} y={sy(headMc)} enter={ease(T.headIn) * (flashing ? 1 - flashSpring : 1)}/>

      <Header L={L} name={meta.name} symbol={meta.symbol} value={shownValue} titleIn={ease(T.titleIn)} valueIn={ease(T.valueIn)} brandIn={ease(T.titleIn)} flashing={flashing} subPrefix={flashing ? `ALL-TIME HIGH · ${formatDay(range.ath.t)}` : null} gain={gainBadge(flashing ? range.ath.mc / range.mcStart - 1 : gainNow)}/>

    </AbsoluteFill>);
};
