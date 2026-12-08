import React from "react";
import { Composition } from "remotion";
import { Film, FILM_SIZE } from "./film/Film";
import { DURATION, FPS } from "./film/timing";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Film" component={Film}
    durationInFrames={DURATION} fps={FPS}
    width={FILM_SIZE.width} height={FILM_SIZE.height}
  />
);
