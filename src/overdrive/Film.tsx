import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { SCENES } from "./Scenes";
import { PRODUCT_BLOCKS, shot, type BlockKey } from "./timing";
import { COL } from "./kit";
import type { Lang } from "./copy";
export type FilmProps = {
    lang: Lang;
    draft: boolean;
};
export const ShotOnly: React.FC<FilmProps & {
    n: number | string;
}> = ({ n }) => {
    const block = (Object.keys(PRODUCT_BLOCKS) as BlockKey[]).find((k) => (PRODUCT_BLOCKS[k] as readonly (number | string)[]).includes(n))!;
    const Scene = SCENES[block];
    return <Sequence from={-(shot(n).from - shot(PRODUCT_BLOCKS[block][0]).from)}><Scene /></Sequence>;
};
export const ProductBlock: React.FC<FilmProps & {
    block: BlockKey;
}> = ({ block }) => {
    const Scene = SCENES[block];
    return <AbsoluteFill style={{ background: COL.paper }}><Scene /></AbsoluteFill>;
};
export const PRODUCT_GAP = 15;
export const productReelLength = () => (Object.keys(PRODUCT_BLOCKS) as BlockKey[]).reduce((a, k) => {
    const ns = PRODUCT_BLOCKS[k];
    const l = shot(ns[ns.length - 1]);
    return a + l.from + l.dur - shot(ns[0]).from + PRODUCT_GAP;
}, -PRODUCT_GAP);
export const ProductReel: React.FC<FilmProps> = (p) => {
    let at = 0;
    return (<AbsoluteFill style={{ background: "#000" }}>
      {(Object.keys(PRODUCT_BLOCKS) as BlockKey[]).map((k) => {
            const ns = PRODUCT_BLOCKS[k];
            const l = shot(ns[ns.length - 1]);
            const len = l.from + l.dur - shot(ns[0]).from;
            const el = <Sequence key={k} from={at} durationInFrames={len}><ProductBlock {...p} block={k}/></Sequence>;
            at += len + PRODUCT_GAP;
            return el;
        })}
    </AbsoluteFill>);
};
