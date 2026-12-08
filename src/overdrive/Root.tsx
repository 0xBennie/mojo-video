import React from "react";
import { Composition } from "remotion";
import { ProductReel, ShotOnly, productReelLength } from "./Film";
import { FPS, W, H } from "./timing";
export const OverdriveRoot: React.FC = () => (<>
    <Composition id="OverdriveProduct" component={ProductReel} durationInFrames={productReelLength()} fps={FPS} width={W} height={H} defaultProps={{ lang: "en" as const, draft: true }}/>
    <Composition id="OverdriveShot" component={ShotOnly} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{ lang: "en" as const, draft: true, n: 9 }}/>
  </>);
