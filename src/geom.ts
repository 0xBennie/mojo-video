export type Pt = {
    t: number;
    mc: number;
};
export type Milestone = {
    t: number;
    mc: number;
    label: string;
};
export type EventPin = {
    t: number;
    label: string;
    icon?: string;
};
export type TokenData = {
    meta: {
        name: string;
        symbol: string;
        ca: string;
        chain: string;
        dex: string;
        supply: number;
        priceNow: number;
        mcapNow: number;
        liquidityUsd: number | null;
        vol24h: number | null;
        logo: string | null;
        pulledAt: string;
        source: string;
    };
    range: {
        t0: number;
        t1: number;
        mcStart: number;
        atl: {
            t: number;
            mc: number;
        };
        ath: {
            t: number;
            mc: number;
        };
        mcEnd: number;
        yMaxNice: number;
        gainAtlToAth: number;
        gainAtlToNow: number;
        drawdownFromAth: number;
    };
    points: Pt[];
    milestones: Milestone[];
    events: EventPin[];
};
const MONO_ADVANCE = 0.602;
export const buildLayout = (w: number, h: number, yTickLabelChars: number) => {
    const portrait = h > w;
    const s = w / 1920;
    const ts = portrait ? s * 1.52 : s;
    const px = Math.round(w * (portrait ? 0.062 : 0.05));
    const R = (v: number) => Math.round(v * ts);
    const fs = {
        name: R(40), ticker: R(30), big: R(126), sub: R(26), gain: R(46),
        brand: R(26), axis: R(26), pill: R(21), head: R(25),
    };
    const headerTop = Math.round(h * (portrait ? 0.050 : 0.062));
    const headerBottom = headerTop + R(66) + fs.big + R(14) + fs.gain;
    const plotTop = headerBottom + R(48);
    const plotBottom = Math.round(h * (portrait ? 0.895 : 0.885));
    const curveW = Math.round(6 * s * (portrait ? 1.22 : 1));
    const pillH = 2 * R(9) + fs.pill + 2;
    const axisY = plotBottom + curveW + pillH + R(6);
    const plotRight = w - px - Math.round(96 * s * (portrait ? 1.3 : 1));
    const headR = Math.round(50 * s * (portrait ? 1.52 : 1));
    const tickGap = headR + Math.round(10 * s);
    const gutter = Math.ceil(yTickLabelChars * MONO_ADVANCE * fs.axis) + tickGap;
    return {
        portrait, s, ts, px, headerTop, axisY, fs, tickGap,
        plot: { x: px + gutter, y: plotTop, x2: plotRight, y2: plotBottom },
        headR,
        pillPadX: R(17), pillArm: Math.round(15 * s), pillGap: Math.round(4 * s),
        curveW,
    };
};
export type PillAnchor = "upLeft" | "right" | "bottom";
export type Rect = {
    left: number;
    top: number;
    width: number;
    height: number;
};
export const pillWidth = (label: string, L: Layout): number => Math.ceil(label.length * MONO_ADVANCE * L.fs.pill) + 2 * L.pillPadX + 2;
export const pillHeight = (L: Layout): number => 2 * Math.round(9 * L.ts) + L.fs.pill + 2;
export const pillStalk = (L: Layout): number => Math.round(46 * L.s);
export const pillRect = (L: Layout, x: number, y: number, anchor: PillAnchor, label: string, topAtLeast?: number): Rect => {
    const width = pillWidth(label, L);
    const height = pillHeight(L);
    const stalk = pillStalk(L);
    if (anchor === "upLeft") {
        return { left: x - L.curveW - width, top: y - stalk - height, width, height };
    }
    if (anchor === "bottom")
        return { left: x - width / 2, top: y + stalk, width, height };
    const cy = Math.max(y, (topAtLeast ?? -Infinity) + height / 2);
    return { left: x + L.pillArm + L.pillGap, top: cy - height / 2, width, height };
};
export const headBubbleRect = (L: Layout, x: number, y: number): Rect => {
    const r = L.headR;
    const cy = Math.max(L.plot.y + r * 0.12, y - r * 1.22);
    return { left: x - r, top: cy - r, width: r * 2, height: r * 2 };
};
export const tickLabelRect = (L: Layout, label: string, baselineY: number): Rect => {
    const width = Math.ceil(label.length * MONO_ADVANCE * L.fs.axis);
    return {
        left: L.plot.x - L.tickGap - width,
        top: baselineY - L.fs.axis * 0.8,
        width, height: L.fs.axis,
    };
};
export const axisLabelRect = (L: Layout, label: string, x: number): Rect => {
    const width = Math.ceil(label.length * MONO_ADVANCE * L.fs.axis);
    return { left: x - width / 2, top: L.axisY, width, height: Math.ceil(L.fs.axis * 1.2) };
};
export const overlaps = (a: Rect, b: Rect): boolean => a.left < b.left + b.width && b.left < a.left + a.width &&
    a.top < b.top + b.height && b.top < a.top + a.height;
export const drawnCurveBottom = (pts: Pt[], upto: number, sx: (t: number) => number, sy: (mc: number) => number, x1: number, x2: number): number | null => {
    const last = Math.min(pts.length - 1, Math.ceil(upto));
    let bottom = -Infinity;
    for (let i = 0; i <= last; i++) {
        const px = sx(pts[i]!.t);
        if (i > 0) {
            const qx = sx(pts[i - 1]!.t);
            for (const edge of [x1, x2]) {
                if (edge > Math.min(qx, px) && edge < Math.max(qx, px)) {
                    const k = (edge - qx) / (px - qx);
                    bottom = Math.max(bottom, lerp(sy(pts[i - 1]!.mc), sy(pts[i]!.mc), k));
                }
            }
        }
        if (px >= x1 && px <= x2)
            bottom = Math.max(bottom, sy(pts[i]!.mc));
        if (px > x2)
            break;
    }
    return bottom === -Infinity ? null : bottom;
};
export type Layout = ReturnType<typeof buildLayout>;
export const buildScales = (L: Layout, t0: number, t1: number, yTop: number) => {
    const { x, y, x2, y2 } = L.plot;
    const sx = (t: number) => x + ((t - t0) / (t1 - t0)) * (x2 - x);
    const sy = (mc: number) => y2 - (Math.max(0, mc) / yTop) * (y2 - y);
    return { sx, sy };
};
export const dayTicks = (t0: number, t1: number, want = 5): number[] => {
    const DAY = 86400;
    const first = Math.ceil(t0 / DAY) * DAY;
    const days = Math.floor((t1 - first) / DAY);
    const stride = Math.max(1, Math.round(days / (want - 1)));
    const out: number[] = [];
    for (let t = first; t <= t1; t += stride * DAY)
        out.push(t);
    if (out.length) {
        const gap = t1 - out[out.length - 1];
        if (gap > DAY * stride * 0.6)
            out.push(t1);
        else if (gap > 0)
            out[out.length - 1] = t1;
    }
    return out;
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const crossUp = (pts: Pt[], level: number): {
    t: number;
    mc: number;
    idx: number;
} | null => {
    for (let i = 1; i < pts.length; i++) {
        if (pts[i - 1].mc < level && pts[i].mc >= level) {
            const k = (level - pts[i - 1].mc) / (pts[i].mc - pts[i - 1].mc);
            return { t: lerp(pts[i - 1].t, pts[i].t, k), mc: level, idx: i };
        }
    }
    return null;
};
export const indexAt = (pts: Pt[], t: number): number => {
    let lo = 0, hi = pts.length - 1;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (pts[mid].t < t)
            lo = mid + 1;
        else
            hi = mid;
    }
    return lo;
};
