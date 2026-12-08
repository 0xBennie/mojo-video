export type Candle = {
    m: string;
    o: number;
    h: number;
    l: number;
    c: number;
};
type Seg = {
    grow: {
        from: number;
        dur: number;
    };
    now: {
        from: number;
    };
};
export const shownAt = (f: number, n: number, seg: Seg) => {
    if (f < seg.grow.from)
        return 0;
    const t = Math.min(1, (f - seg.grow.from) / seg.grow.dur);
    return 1 + t * (n - 1);
};
export const priceAt = (f: number, candles: Candle[], first: number, last: number, seg: Seg) => {
    if (f >= seg.now.from)
        return last;
    const shown = shownAt(f, candles.length, seg);
    const i = Math.min(candles.length - 1, Math.max(0, Math.ceil(shown) - 1));
    if (i === 0)
        return first;
    const c = candles[i];
    const part = shown - Math.floor(shown);
    return Math.exp(Math.log(c.o) + (Math.log(c.c) - Math.log(c.o)) * (part || 1));
};
export const multipleCrossings = (candles: Candle[], first: number, last: number, seg: Seg, until: number) => {
    const out: {
        k: number;
        f: number;
    }[] = [];
    let next = 10;
    for (let f = seg.grow.from; f < until; f++) {
        const m = priceAt(f, candles, first, last, seg) / first;
        while (m >= next) {
            out.push({ k: next, f });
            next *= 10;
        }
    }
    return out;
};
