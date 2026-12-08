import React from "react";
import { Composition } from "remotion";
import { SoxlCutFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const SoxlCutRoot: React.FC = () => (<Composition id="SoxlCut" component={SoxlCutFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
