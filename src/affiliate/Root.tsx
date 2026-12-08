import React from "react";
import { Composition } from "remotion";
import { AffiliateFilm } from "./Film";
import { DURATION, FPS } from "./timing";
export const AffiliateRoot: React.FC = () => (<Composition id="MojoAffiliate" component={AffiliateFilm} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}/>);
