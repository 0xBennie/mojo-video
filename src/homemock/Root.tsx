import React from "react";
import { Composition } from "remotion";
import { HomeMockFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const HomeMockRoot: React.FC = () => (<Composition id="MojoHomeMock" component={HomeMockFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
