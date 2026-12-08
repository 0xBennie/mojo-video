import { C } from "../../brand/theme";
export type Field = {
    readonly bg: string;
    readonly fg: string;
    readonly sub: string;
    readonly hair: string;
    readonly glow: string;
};
export const INK: Field = {
    bg: C.bg,
    fg: C.textPrimary,
    sub: C.textSecondary,
    hair: C.hairline,
    glow: "rgba(205,245,70,.30)",
};
export const LIME: Field = {
    bg: "#CDF546",
    fg: "#0A0C07",
    sub: "rgba(10,12,7,.60)",
    hair: "rgba(14,59,31,.16)",
    glow: "rgba(255,255,255,.62)",
};
export const fieldAt = (accent: boolean): Field => (accent ? LIME : INK);
