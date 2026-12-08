import React from "react";
import { Composition } from "remotion";
import { ForYouFilm, type FilmProps } from "./Film";
import { DURATION, FPS } from "./timing";
export const ForYouRoot: React.FC = () => (<>
    <Composition id="ForYouEN" component={ForYouFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{ lang: "en" } satisfies FilmProps}/>
    <Composition id="ForYouZH" component={ForYouFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{ lang: "zh" } satisfies FilmProps}/>
  </>);
