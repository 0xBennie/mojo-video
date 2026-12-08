import React from "react";
import { LOGO_PATHS, LOGO_VIEWBOX } from "./logoPaths";
export const LogoMark: React.FC<{
    draw: number;
    solid: boolean;
    color: string;
    guideColor: string;
    guides: number;
    width: number;
}> = ({ draw, solid, color, guideColor, guides, width }) => {
    const [, , vbW, vbH] = LOGO_VIEWBOX.split(" ").map(Number) as [
        number,
        number,
        number,
        number
    ];
    const h = (width * vbH) / vbW;
    const n = LOGO_PATHS.length;
    return (<svg width={width} height={h} viewBox={LOGO_VIEWBOX} style={{ overflow: "visible" }}>
      {guides > 0.01 && (<g stroke={guideColor} strokeWidth={1.0} fill="none" opacity={guides}>
          
          
          <rect x={2} y={16} width={244} height={88} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - guides}/>
          <circle cx={113} cy={52} r={35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - guides}/>
          <circle cx={211} cy={52} r={35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - guides}/>
          <line x1={0} y1={52} x2={248 * guides} y2={52} strokeDasharray="3 4"/>
          <line x1={124} y1={0} x2={124} y2={103 * guides} strokeDasharray="3 4"/>
        </g>)}
      {LOGO_PATHS.map((d, i) => {
            const slot = 1 / n;
            const local = Math.max(0, Math.min(1, (draw - i * slot * 0.72) / slot));
            if (solid)
                return <path key={i} d={d} fill={color}/>;
            return (<path key={i} d={d} fill="none" stroke={color} strokeWidth={1.9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local}/>);
        })}
    </svg>);
};
