import React from "react";
import { Composition } from "remotion";
import { CopyStrategyFilm, type FilmProps } from "./Film";
import { DURATION, FPS } from "./timing";
export const CopyStrategyRoot: React.FC = () => (<>
    <Composition id="CopyStrategyEN" component={CopyStrategyFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{ lang: "en" } satisfies FilmProps}/>
  </>);
