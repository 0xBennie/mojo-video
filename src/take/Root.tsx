import React from "react";
import { Composition } from "remotion";
import { TakeFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const TakeRoot: React.FC = () => (<Composition id="MojoTake" component={TakeFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
