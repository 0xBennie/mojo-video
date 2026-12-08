import React from "react";
import { Composition } from "remotion";
import { MojoLightEnding } from "../../brand/ending/MojoLightEnding";
import { ENDING_FPS, ENDING_FRAMES } from "../../brand/ending/timing";
export const EndingRoot: React.FC = () => (<>
    <Composition id="MojoLightEnding" component={MojoLightEnding} durationInFrames={ENDING_FRAMES} fps={ENDING_FPS} width={1920} height={1080} defaultProps={{ url: "app.mojo.trade", theme: "light" as const }}/>
    <Composition id="MojoDarkEnding" component={MojoLightEnding} durationInFrames={ENDING_FRAMES} fps={ENDING_FPS} width={1920} height={1080} defaultProps={{ url: "app.mojo.trade", theme: "dark" as const }}/>
  </>);
