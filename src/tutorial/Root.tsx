import React from "react";
import { Composition } from "remotion";
import { TutorialFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const TutorialRoot: React.FC = () => (<Composition id="CrowdingTutorial" component={TutorialFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
