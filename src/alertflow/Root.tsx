import React from "react";
import { Composition } from "remotion";
import { AlertFlowFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const AlertFlowRoot: React.FC = () => (<Composition id="AlertFlow" component={AlertFlowFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
