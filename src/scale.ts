export const niceScale = (max: number, targetTicks = 6): {
    top: number;
    step: number;
} => {
    if (!(max > 0))
        return { top: 1, step: 1 };
    const raw = max / targetTicks;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const norm = raw / mag;
    const step = mag * (norm <= 1 ? 1 : norm <= 1.5 ? 1.5 : norm <= 2 ? 2
        : norm <= 2.5 ? 2.5 : norm <= 4 ? 4 : norm <= 5 ? 5 : 10);
    return { top: Math.ceil(max / step) * step, step };
};
export const ticksFor = (top: number, step: number): number[] => {
    const out: number[] = [];
    for (let v = step; v <= top + step * 1e-6; v += step)
        out.push(+v.toPrecision(12));
    return out;
};
export const buildYTopTrack = (values: number[], frameToIndex: (f: number) => number, totalFrames: number, headroom = 0.10, alpha = 0.055): number[] => {
    const track = new Array<number>(totalFrames);
    let runningMax = 0;
    let cursor = 0;
    let smooth = 0;
    for (let f = 0; f < totalFrames; f++) {
        const upto = Math.min(values.length - 1, Math.ceil(frameToIndex(f)));
        while (cursor <= upto) {
            if (values[cursor] > runningMax)
                runningMax = values[cursor];
            cursor++;
        }
        const target = runningMax * (1 + headroom);
        smooth = f === 0 ? target : smooth + (target - smooth) * alpha;
        const floor = runningMax * (1 + headroom * 0.45);
        track[f] = Math.max(smooth, floor, f === 0 ? 0 : track[f - 1]);
    }
    return track;
};
export const tickOpacity = (tick: number, yTop: number, step: number): number => {
    const t = (yTop - tick) / (step * 0.45);
    return Math.max(0, Math.min(1, t));
};
