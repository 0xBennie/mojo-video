import React from "react";
import { C } from "./theme";
import { formatTick } from "./format";
import { ticksFor, tickOpacity } from "./scale";
import { lerp, type Layout, type Pt } from "./geom";
type Scales = {
    sx: (t: number) => number;
    sy: (mc: number) => number;
};
const polyline = (pts: Pt[], from: number, toFloat: number, s: Scales): string => {
    const iEnd = Math.floor(toFloat);
    if (iEnd < from)
        return "";
    const seg: string[] = [];
    for (let i = from; i <= iEnd; i++)
        seg.push(`${s.sx(pts[i].t)},${s.sy(pts[i].mc)}`);
    const frac = toFloat - iEnd;
    if (frac > 0 && iEnd + 1 < pts.length) {
        const a = pts[iEnd], b = pts[iEnd + 1];
        seg.push(`${s.sx(lerp(a.t, b.t, frac))},${s.sy(lerp(a.mc, b.mc, frac))}`);
    }
    return seg.join(" ");
};
export const Chart: React.FC<{
    L: Layout;
    pts: Pt[];
    scales: Scales;
    headIdx: number;
    atlIdx: number;
    yTop: number;
    yStep: number;
    gridIn: number;
    xTicks: number[];
    curveOpacity: number;
    athPulse: number;
    athXY: {
        x: number;
        y: number;
    };
}> = ({ L, pts, scales, headIdx, atlIdx, yTop, yStep, gridIn, xTicks, curveOpacity, athPulse, athXY }) => {
    const { x, x2, y2 } = L.plot;
    const early = polyline(pts, 0, Math.min(headIdx, atlIdx), scales);
    const late = headIdx > atlIdx ? polyline(pts, Math.floor(atlIdx), headIdx, scales) : "";
    const lateArea = late ? `${late} ${scales.sx(pts[Math.floor(headIdx)].t)},${y2} ${scales.sx(pts[Math.floor(atlIdx)].t)},${y2}` : "";
    const earlyArea = early ? `${early} ${scales.sx(pts[Math.min(Math.floor(headIdx), Math.floor(atlIdx))].t)},${y2} ${scales.sx(pts[0].t)},${y2}` : "";
    const w = L.curveW;
    return (<svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="limeArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.lime} stopOpacity={0.48}/>
          <stop offset="62%" stopColor={C.lime} stopOpacity={0.07}/>
          <stop offset="100%" stopColor={C.lime} stopOpacity={0}/>
        </linearGradient>
        <linearGradient id="dimArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.dim} stopOpacity={0.30}/>
          <stop offset="100%" stopColor={C.dim} stopOpacity={0}/>
        </linearGradient>
        <linearGradient id="limeStroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.limeTop}/>
          <stop offset="100%" stopColor={C.limeBot}/>
        </linearGradient>
      </defs>

      
      <g opacity={gridIn}>
        {xTicks.map((t) => (<line key={`v${t}`} x1={scales.sx(t)} y1={L.plot.y} x2={scales.sx(t)} y2={y2} stroke={C.hairline} strokeWidth={1} opacity={0.7}/>))}
        {ticksFor(yTop, yStep).map((tk) => {
            const yy = scales.sy(tk);
            const op = tickOpacity(tk, yTop, yStep);
            return (<g key={tk} opacity={op}>
              <line x1={x} y1={yy} x2={x2} y2={yy} stroke={C.hairline} strokeWidth={1}/>
              <text x={x - L.tickGap} y={yy + 7 * L.ts} textAnchor="end" fill={C.textFaint} fontSize={L.fs.axis} fontFamily="Menlo, monospace" style={{ fontVariantNumeric: "tabular-nums" }}>
                {formatTick(tk)}
              </text>
            </g>);
        })}
        <line x1={x} y1={y2} x2={x2} y2={y2} stroke={C.hairlineStrong} strokeWidth={1}/>
      </g>

      
      <g opacity={curveOpacity}>
        {earlyArea && <polygon points={earlyArea} fill="url(#dimArea)"/>}
        {lateArea && <polygon points={lateArea} fill="url(#limeArea)"/>}
        {early && (<polyline points={early} fill="none" stroke={C.dim} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round"/>)}
        {late && (<polyline points={late} fill="none" stroke="url(#limeStroke)" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round"/>)}
      </g>

      
      {athPulse > 0 && (<g>
          {[0, 0.5].map((phase) => {
                const p = (athPulse * 2 + phase) % 1;
                return (<circle key={phase} cx={athXY.x} cy={athXY.y} r={(10 + p * 48) * L.s} fill="none" stroke={C.lime} strokeWidth={2.5 * L.s} opacity={(1 - p) * 0.8}/>);
            })}
          <circle cx={athXY.x} cy={athXY.y} r={7.5 * L.s} fill={C.lime}/>
        </g>)}
    </svg>);
};
