import React from "react";
import { Composition } from "remotion";
import { TakeProfitThirds, DURATION, FPS } from "./Film";
export const TpThirdsRoot: React.FC = () => (<Composition id="TakeProfitThirds" component={TakeProfitThirds} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
