import { C } from "./theme";
const sig3 = (v: number) => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
export const formatUsd = (usd: number): string => {
    if (usd >= 1e12)
        return `$${sig3(usd / 1e12)}T`;
    if (usd >= 1e9)
        return `$${sig3(usd / 1e9)}B`;
    if (usd >= 1e6)
        return `$${sig3(usd / 1e6)}M`;
    if (usd >= 1e3)
        return `$${sig3(usd / 1e3)}K`;
    return `$${usd.toFixed(0)}`;
};
export const formatTick = (usd: number): string => {
    const [div, suf] = usd >= 1e9 ? [1e9, "B"] : usd >= 1e6 ? [1e6, "M"] : usd >= 1e3 ? [1e3, "K"] : [1, ""];
    return `$${+(usd / div).toFixed(2)}${suf}`;
};
export const formatPct = (frac: number): string => `${frac >= 0 ? "+" : ""}${Math.round(frac * 100).toLocaleString("en-US")}%`;
export const gainBadge = (frac: number): {
    text: string;
    color: string;
} => frac < 0
    ? { text: `▼ ${formatPct(frac)}`, color: C.textMuted }
    : { text: `▲ ${formatPct(frac)}`, color: C.lime };
export const formatDay = (unixSec: number): string => {
    const d = new Date(unixSec * 1000);
    const p = (n: number) => String(n).padStart(2, "0");
    return `${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
};
