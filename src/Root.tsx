import React from "react";
import { Composition } from "remotion";
import { MarketCapRun } from "./MarketCapRun";
import type { TokenData } from "./geom";
import token from "../data/token.json";
import { LaunchFilm } from "./launch/LaunchFilm";
import { DURATION as FILM_DUR, FPS as FILM_FPS } from "./launch/film";
import { MacSkin, menuClock, type MacSkinProps } from "../brand/MacSkin";
const data = token as unknown as TokenData;
const DUR = 450;
export const RemotionRoot: React.FC = () => (<>
    <Composition id="Run-Landscape" component={MarketCapRun} durationInFrames={DUR} fps={30} width={1920} height={1080} defaultProps={{ data }}/>
    <Composition id="Run-Portrait" component={MarketCapRun} durationInFrames={DUR} fps={30} width={1080} height={1350} defaultProps={{ data }}/>
    <Composition id="LaunchFilm" component={LaunchFilm} durationInFrames={FILM_DUR} fps={FILM_FPS} width={1920} height={1080}/>
    <Composition id="MacSkin" component={MacSkin} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{ src: "", kind: "image", zoomFrom: 1, zoomTo: 1, focusX: 0.5, focusY: 0.5, date: "", time: "" } satisfies MacSkinProps} calculateMetadata={({ props }: {
        props: MacSkinProps;
    }) => {
        const clock = menuClock();
        return { props: { ...props, date: props.date || clock.date, time: props.time || clock.time } };
    }}/>
  </>);
