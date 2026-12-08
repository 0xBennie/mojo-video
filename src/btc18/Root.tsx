import React from "react";
import { Composition } from "remotion";
import { Btc18Film } from "./Film";
import { DURATION, FPS } from "./timing";
export const Btc18Root: React.FC = () => (<Composition id="Btc18" component={Btc18Film} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
