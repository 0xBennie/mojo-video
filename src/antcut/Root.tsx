import React from "react";
import { Composition } from "remotion";
import { AntCutFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const AntCutRoot: React.FC = () => (<Composition id="AntCut" component={AntCutFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
