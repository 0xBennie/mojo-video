import React from "react";
import { Composition } from "remotion";
import { SubpayFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const SubpayRoot: React.FC = () => (<Composition id="MojoSubpay" component={SubpayFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
