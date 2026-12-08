import React from "react";
import { Composition } from "remotion";
import { NewsTradeFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const NewsTradeRoot: React.FC = () => (<Composition id="NewsTrade" component={NewsTradeFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
