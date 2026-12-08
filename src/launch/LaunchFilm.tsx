import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, TABULAR } from "../../brand/theme";
import { INK, LIME, type Field } from "./palette";
import { COPY } from "./copy";
import { DURATION, TIME_SCALE, LOGO_BUILD, LOGO_UNBUILD, PUSH, URL_HOLD, SEGMENTS, } from "./film";
import { LogoMark, TypeLine, RollNumber, Pill, Node, Wire, PainWall, Glow, Glyph, Handles, drift, breathe, Grain, ease, easeInOut } from "./prims";
const BASE_W = 1920;
const READOUT_W = 390;
const BASE_H = 1080;
const bgField = (outFrame: number): Field => {
    const f = outFrame * TIME_SCALE;
    if (f < 334)
        return LIME;
    if (f < 768)
        return INK;
    if (f < 864)
        return LIME;
    if (f < 1259)
        return INK;
    if (f < 1395)
        return LIME;
    return INK;
};
const Center: React.FC<{
    children: React.ReactNode;
    top?: number;
}> = ({ children, top }) => (<div style={{
        position: "absolute", left: 0, right: 0, top: top ?? 0, bottom: top === undefined ? 0 : undefined,
        display: "flex", alignItems: "center", justifyContent: "center",
    }}>{children}</div>);
const headline = (field: Field, size: number): React.CSSProperties => ({
    fontFamily: F.display, fontSize: size, fontWeight: 400,
    letterSpacing: -size * 0.022, color: field.fg, lineHeight: 1.1,
    textAlign: "center", whiteSpace: "pre",
});
const Intro: React.FC = () => {
    const f = useCurrentFrame() * TIME_SCALE;
    const field = LIME;
    const draw = ease(f, LOGO_BUILD.start, LOGO_BUILD.snap, 0, 1);
    const solid = f >= LOGO_BUILD.snap;
    const guides = f < LOGO_BUILD.snap ? ease(f, 18, 34, 0, 1) : 0;
    const shrink = easeInOut(f, LOGO_BUILD.shrink, LOGO_BUILD.settled, 1, 0.30);
    const lift = easeInOut(f, LOGO_BUILD.shrink, LOGO_BUILD.settled, 0, -168);
    const glow = ease(f, 76, 132, 0, 1);
    const aOut = 1 - ease(f, 186, 198, 0, 1);
    const bIn = f >= 192;
    const pillScale = f >= PUSH.start ? Math.exp(ease(f, PUSH.start, PUSH.cut, 0, 3.05)) : 1;
    const pillBlur = f >= PUSH.start ? ease(f, PUSH.start + 30, PUSH.cut, 0, 46) : 0;
    const pillIn = ease(f, 252, PUSH.start, 0, 1);
    return (<AbsoluteFill style={{ background: field.bg }}>
      <Grain color={LIME.fg} opacity={0.055} frame={f}/>
      <Glow color={field.glow} amount={glow * 0.9 * breathe(f, 101, 0.22)}/>
      <AbsoluteFill style={drift(f, 0, 334)}>
      <Center>
        <div style={{ transform: `translateY(${lift}px) scale(${shrink})` }}>
          <LogoMark draw={draw} solid={solid} color={field.fg} guideColor="rgba(14,59,31,.42)" guides={guides} width={560}/>
        </div>
      </Center>

      {f >= 126 && f < 198 && (<Center top={BASE_H * 0.52}>
          <div style={{ ...headline(field, 74), opacity: aOut }}>
            <TypeLine frame={f} a={126} b={186} text={COPY.introA.text}/>
          </div>
        </Center>)}
      {bIn && f < 264 && (<Center top={BASE_H * 0.52}>
          <div style={headline(field, 74)}>
            <TypeLine frame={f} a={198} b={246} text={COPY.introB.text}/>
          </div>
        </Center>)}

      </AbsoluteFill>
      {f >= 252 && (<Center>
          <div style={{ opacity: pillIn }}>
            <Pill label={COPY.cta.text} scale={pillScale} blur={pillBlur} bg={INK.bg} fg={LIME.bg} size={44}/>
          </div>
        </Center>)}
    </AbsoluteFill>);
};
const Demo: React.FC = () => {
    const f = useCurrentFrame() * TIME_SCALE;
    const field = INK;
    const acc = LIME.bg;
    const resolve = ease(f, PUSH.cut, PUSH.resolved, 1, 0);
    const blur = resolve * 40;
    const promptChars = ease(f, 388, 458, 0, COPY.prompt.text.length);
    const wireGrow = (i: number) => ease(f, 404 + i * 16, 470 + i * 16, 0, 1);
    const nodeIn = (i: number) => ease(f, 396 + i * 14, 428 + i * 14, 0, 1);
    const glyphIn = (i: number) => ease(f, 408 + i * 12, 444 + i * 12, 0, 1);
    const stepIn = (i: number) => ease(f, 474 + i * 9, 496 + i * 9, 0, 1);
    const swapOut = ease(f, 504, 516, 1, 0);
    const swapIn = ease(f, 514, 530, 0, 1);
    const dock = easeInOut(f, 512, 544, 0, 1);
    const cx = BASE_W * 0.30, cy = BASE_H * 0.5;
    const PX = BASE_W * 0.11, PY = BASE_H * 0.30;
    const PW = BASE_W * 0.78, PH = BASE_H * 0.46;
    const cell = (i: number) => {
        const gut = 10;
        if (i < 3)
            return { x: PX + (i * PW) / 3 + gut / 2, y: PY + gut / 2, w: PW / 3 - gut, h: PH / 2 - gut };
        return { x: PX + ((i - 3) * PW) / 2 + gut / 2, y: PY + PH / 2 + gut / 2, w: PW / 2 - gut, h: PH / 2 - gut };
    };
    return (<AbsoluteFill style={{ background: field.bg, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      <AbsoluteFill style={{
            backgroundImage: `radial-gradient(${field.hair} 1px, transparent 1px)`,
            backgroundSize: "34px 34px", opacity: 0.9,
            backgroundPosition: `${(f * 0.22) % 34}px ${(f * 0.13) % 34}px`,
        }}/>
      <Grain color={LIME.bg} opacity={0.035} frame={f}/>

      
      <div style={{ position: "absolute", inset: 0, opacity: swapOut, ...drift(f, 334, 240, 0.6) }}>
        <div style={{
            position: "absolute", left: 110, top: cy - 210,
            fontFamily: F.mono, fontSize: 20, letterSpacing: 2.6,
            textTransform: "uppercase", color: field.sub,
            opacity: ease(f, 378, 398, 0, 1),
        }}>{COPY.canvasLabel.text}</div>
        <div style={{
            position: "absolute", left: 110, top: cy - 168, width: BASE_W * 0.40,
            fontFamily: F.mono, fontSize: 34, lineHeight: 1.62, color: field.fg,
        }}>
          {COPY.prompt.text.slice(0, Math.round(promptChars))}
          {f < 458 && <span style={{ color: acc }}>|</span>}
        </div>

        
        {COPY.steps.map((st, i) => (<div key={st.text} style={{
                position: "absolute",
                left: cx + 268 + (i % 2 === 0 ? 0 : 118),
                top: cy - 214 + i * 94,
                fontFamily: F.mono, fontSize: 21, color: acc, opacity: stepIn(i) * 0.85,
                whiteSpace: "nowrap",
            }}>
            <span style={{ color: field.sub }}>{String(i + 1).padStart(2, "0")}  </span>{st.text}
          </div>))}

        {COPY.venues.map((v, i) => {
            const y = cy - 176 + i * 172;
            return (<React.Fragment key={v.text}>
              <Wire x1={cx + 240} y1={cy} x2={BASE_W * 0.685} y2={y + 62} color={acc} grow={wireGrow(i)} flow={f}/>
              <Node x={BASE_W * 0.685} y={y} w={330} h={124} label={v.text} field={field} accentColor={acc} op={nodeIn(i) * (0.55 + 0.45 * breathe(f + i * 31, 53, 0.5))} selected/>
              <div style={{
                    position: "absolute", left: BASE_W * 0.685, top: y, width: 330, height: 124,
                    opacity: glyphIn(i) * 0.9,
                }}>
                <Glyph kind={i} w={330} h={124} color={acc} sub={field.hair}/>
              </div>
            </React.Fragment>);
        })}
      </div>

      
      <div style={{ position: "absolute", inset: 0, opacity: swapIn }}>
        
        <div style={{
            position: "absolute", left: PX, top: PY, width: PW, height: PH,
            border: `1.6px solid ${acc}`, borderRadius: 12, opacity: dock,
        }}/>
        {COPY.watch.map((v, i) => {
            const c = cell(i);
            const fx = BASE_W / 2, fy = BASE_H / 2;
            const sc = 0.84;
            const sx = fx + (c.x + c.w / 2 - fx) * 1.28 - (c.w * sc) / 2;
            const sy = fy + (c.y + c.h / 2 - fy) * 1.28 - (c.h * sc) / 2;
            const x = sx + (c.x - sx) * dock;
            const y = sy + (c.y - sy) * dock;
            const w = c.w * sc + c.w * (1 - sc) * dock;
            const h = c.h * sc + c.h * (1 - sc) * dock;
            return (<div key={v.text} style={{
                    position: "absolute", left: x, top: y, width: w, height: h,
                    opacity: ease(f, 508 + i * 4, 528 + i * 4, 0, 1),
                }}>
              <div style={{
                    position: "absolute", inset: 0,
                    border: `1.3px solid ${acc}`, borderRadius: 8 - 4 * dock,
                    opacity: 1 - dock * 0.45,
                }}/>
              <div style={{
                    position: "absolute", left: 12, top: 8, fontFamily: F.mono,
                    fontSize: 20, color: acc, whiteSpace: "nowrap",
                }}>{v.text}</div>
              <div style={{ position: "absolute", left: 0, top: 34, width: w, height: h - 42 }}>
                <Glyph kind={i} w={w} h={h - 42} color={acc} sub={field.hair}/>
              </div>
              {dock < 0.5 && <Handles w={w} h={h} color={acc} op={(1 - dock * 2) * 0.9}/>}
            </div>);
        })}
        <Center top={BASE_H * 0.80}>
          <div style={{ ...headline(field, 62), opacity: ease(f, 552, 570, 0, 1) }}>
            {COPY.oneScreen.text}
          </div>
        </Center>
      </div>
    </AbsoluteFill>);
};
const Proof: React.FC = () => {
    const f = useCurrentFrame() * TIME_SCALE;
    const field = INK;
    const labelIn = ease(f, 576, 590, 0, 1);
    const numsIn = ease(f, 590, 606, 0, 1);
    const strike = ease(f, 604, 620, 0, 1);
    const quoteChars = ease(f, 614, 652, 0, COPY.proofQuote.text.length);
    return (<AbsoluteFill style={{ background: field.bg, ...drift(f, 572, 118, 0.7) }}>
      <Grain color={LIME.bg} opacity={0.03} frame={f}/>
      <Center top={BASE_H * 0.24}>
        <div style={{
            fontFamily: F.mono, fontSize: 30, letterSpacing: 3.4, textTransform: "uppercase",
            color: LIME.bg, opacity: labelIn * 0.85,
        }}>{COPY.proofLabel.text}</div>
      </Center>
      <Center top={BASE_H * 0.36}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 64, opacity: numsIn }}>
          <div style={{ position: "relative" }}>
            <div style={{ ...headline(field, 104), ...TABULAR, color: field.sub }}>
              {COPY.proofClaimed.text}
            </div>
            <div style={{
            position: "absolute", left: 0, top: "52%", height: 3, background: field.sub,
            width: `${strike * 100}%`,
        }}/>
            <div style={{
            position: "absolute", left: 0, top: "100%", fontFamily: F.mono,
            fontSize: 18, color: field.sub, letterSpacing: 1.6,
        }}>claimed</div>
          </div>
          <div style={{ position: "relative" }}>
            <div style={{ ...headline(field, 104), ...TABULAR, color: LIME.bg }}>
              {COPY.proofActual.text}
            </div>
            <div style={{
            position: "absolute", left: 0, top: "100%", fontFamily: F.mono,
            fontSize: 18, color: LIME.bg, letterSpacing: 1.6,
        }}>verified</div>
          </div>
        </div>
      </Center>
      <Center top={BASE_H * 0.66}>
        <div style={{
            fontFamily: F.mono, fontSize: 40, color: field.fg, maxWidth: BASE_W * 0.70,
            textAlign: "center", lineHeight: 1.5,
        }}>
          {COPY.proofQuote.text.slice(0, Math.round(quoteChars))}
        </div>
      </Center>
    </AbsoluteFill>);
};
const Features: React.FC = () => {
    const f = useCurrentFrame() * TIME_SCALE;
    const beat = f >= 768;
    const field = beat ? LIME : INK;
    const spin = (f - 768) * 1.05;
    return (<AbsoluteFill style={{ background: field.bg }}>
      {!beat && (<>
          <Grain color={LIME.bg} opacity={0.03} frame={f}/>
          <AbsoluteFill style={drift(f, 690, 78, 0.8)}>
            <Center>
              <div style={{ ...headline(field, 82), opacity: ease(f, 696, 726, 0, 1) }}>
                {COPY.featureA.text}
              </div>
            </Center>
          </AbsoluteFill>
        </>)}
      {beat && (<>
          <><Grain color={LIME.fg} opacity={0.05} frame={f}/>
          <Glow color={field.glow} amount={0.55 * breathe(f, 89, 0.24)}/></>
          <Center>
            <svg width={620} height={620} viewBox="-100 -100 200 200" style={{ opacity: 0.95, transform: "translateY(-86px)" }}>
              
              {[88, 74, 60, 46, 32].map((rx, k) => (<ellipse key={rx} cx={0} cy={0} rx={rx} ry={rx * 0.36} fill="none" stroke={field.fg} strokeWidth={0.55} opacity={0.5 - k * 0.07} transform={`rotate(${spin * (1 - k * 0.13)})`}/>))}
              {[88, 74, 60, 46, 32].map((rx, k) => (<ellipse key={`v${rx}`} cx={0} cy={0} rx={rx * 0.36} ry={rx} fill="none" stroke={field.fg} strokeWidth={0.4} opacity={0.24 - k * 0.035} transform={`rotate(${-spin * 0.5})`}/>))}
              <g transform={`rotate(${spin})`}>
                {COPY.venues.map((v, i) => {
                const a = (i / COPY.venues.length) * Math.PI * 2;
                const x = Math.cos(a) * 88, y = Math.sin(a) * 88 * 0.36;
                return (<g key={v.text}>
                      <circle cx={x} cy={y} r={3.6} fill={field.fg}/>
                      <circle cx={x} cy={y} r={7.5} fill="none" stroke={field.fg} strokeWidth={0.5} opacity={0.5}/>
                    </g>);
            })}
              </g>
            </svg>
          </Center>
          <Center top={BASE_H * 0.74}>
            <div style={headline(field, 76)}>
              
              <RollNumber frame={f} a={782} b={836} from={2} to={COPY.featureSteps}/>
              {COPY.featureB.text}
            </div>
          </Center>
        </>)}
    </AbsoluteFill>);
};
const UseCases: React.FC = () => {
    const f = useCurrentFrame() * TIME_SCALE;
    const field = INK;
    const acc = LIME.bg;
    const diagramOp = ease(f, 872, 902, 0, 1) * (1 - ease(f, 940, 962, 0, 1));
    const limitOp = ease(f, 966, 986, 0, 1) * (1 - ease(f, 1030, 1048, 0, 1));
    const chartOp = ease(f, 1052, 1072, 0, 1) * (1 - ease(f, 1122, 1140, 0, 1));
    const chartGrow = ease(f, 1058, 1128, 0, 1);
    const painIn = ease(f, 1144, 1162, 0, 1);
    const painScale = 1 - easeInOut(f, 1174, 1198, 0, 0.40);
    const painX = -easeInOut(f, 1174, 1198, 0, BASE_W * 0.235);
    const solX = BASE_W - easeInOut(f, 1192, 1226, 0, BASE_W * 0.50);
    const solFull = easeInOut(f, 1232, 1258, 0, 1);
    const pillOp = ease(f, 1238, 1256, 0, 1);
    const panelW = BASE_W * (0.50 + 0.50 * solFull);
    const visibleW = Math.max(0, Math.min(panelW, BASE_W - solX));
    const contentIn = ease(visibleW, 620, 820, 0, 1);
    const spikes = Array.from({ length: 46 }, (_, i) => {
        const base = 0.10 + (i / 46) * 0.52;
        const spike = ((i * 37) % 11) / 11 > 0.72 ? 0.34 : 0;
        return Math.min(0.97, base + spike + (((i * 13) % 7) / 7) * 0.10);
    });
    const chartW = BASE_W * 0.62, chartH = BASE_H * 0.42;
    const pts = spikes.map((v, i) => `${(i / (spikes.length - 1)) * chartW},${chartH - v * chartH}`).join(" ");
    return (<AbsoluteFill style={{ background: field.bg }}>
      <AbsoluteFill style={{
            backgroundImage: `radial-gradient(${field.hair} 1px, transparent 1px)`,
            backgroundSize: "34px 34px",
            backgroundPosition: `${(f * 0.18) % 34}px ${(-f * 0.11) % 34}px`,
        }}/>
      <Grain color={LIME.bg} opacity={0.032} frame={f}/>

      {diagramOp > 0.01 && (<div style={{
                position: "absolute", inset: 0, opacity: diagramOp,
                transform: `translateX(${(1 - easeInOut(f, 866, 906, 0, 1)) * 140}px)`,
                ...drift(f, 865, 100, 0.5),
            }}>
          {[0, 1].map((i) => (<Node key={i} x={BASE_W * 0.13} y={BASE_H * 0.32 + i * 200} w={250} h={110} label={COPY.watch[i]!.text} field={field} accentColor={acc} op={1} selected={false}/>))}
          <Wire x1={BASE_W * 0.13 + 250} y1={BASE_H * 0.37} x2={BASE_W * 0.455} y2={BASE_H * 0.50} color={acc} grow={1} flow={f}/>
          <Wire x1={BASE_W * 0.13 + 250} y1={BASE_H * 0.57} x2={BASE_W * 0.455} y2={BASE_H * 0.50} color={acc} grow={1} flow={f}/>
          <div style={{
                position: "absolute", left: BASE_W * 0.455, top: BASE_H * 0.44, width: 180, height: 118,
                border: `2px solid ${acc}`, borderRadius: 18,
            }}/>
          <Wire x1={BASE_W * 0.455 + 180} y1={BASE_H * 0.50} x2={BASE_W * 0.70} y2={BASE_H * 0.50} color={acc} grow={1} flow={f}/>
          <Node x={BASE_W * 0.70} y={BASE_H * 0.40} w={300} h={200} label={COPY.venues[1]!.text} field={field} accentColor={acc} op={1} selected/>
        </div>)}

      {limitOp > 0.01 && (<Center>
          <div style={{
                fontFamily: F.mono, fontSize: 38, color: field.fg, opacity: limitOp,
                transform: `translateY(${(1 - easeInOut(f, 966, 1000, 0, 1)) * 46}px)`,
                border: `1px solid ${LIME.bg}55`, borderRadius: 14, padding: "34px 52px",
            }}>{COPY.limit.text}</div>
        </Center>)}

      {chartOp > 0.01 && (<div style={{ position: "absolute", inset: 0, opacity: chartOp, ...drift(f, 1052, 90, 0.45) }}>
          <div style={{
                position: "absolute", left: BASE_W * 0.19, top: BASE_H * 0.17,
                ...headline(field, 56), textAlign: "left", color: LIME.bg,
            }}>{COPY.chaseTitle.text}</div>
          
          
          <div style={{
                position: "absolute",
                left: Math.min(BASE_W * 0.19 + chartW * chartGrow + 18, BASE_W - READOUT_W - 48),
                top: BASE_H * 0.26 + chartH * 0.10,
                width: READOUT_W,
                fontFamily: F.mono, fontSize: 30, color: LIME.bg, whiteSpace: "nowrap",
                opacity: chartGrow > 0.04 ? 1 : 0, ...TABULAR,
            }}>
            {"+"}<RollNumber frame={f} a={1058} b={1128} from={0} to={COPY.chasePct}/>
            {"% "}<span style={{ color: field.sub }}>{COPY.chaseNote.text}</span>
          </div>
          <div style={{ position: "absolute", left: BASE_W * 0.19, top: BASE_H * 0.26 }}>
            <svg width={chartW} height={chartH} style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id="lf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={acc} stopOpacity={0.42}/>
                  <stop offset="100%" stopColor={acc} stopOpacity={0.02}/>
                </linearGradient>
              </defs>
              <g style={{ clipPath: `inset(0 ${(1 - chartGrow) * 100}% 0 0)` }}>
                <polygon points={`0,${chartH} ${pts} ${chartW},${chartH}`} fill="url(#lf)"/>
                <polyline points={pts} fill="none" stroke={acc} strokeWidth={2.4}/>
              </g>
              {chartGrow > 0.02 && chartGrow < 0.995 && (() => {
                const k = Math.min(spikes.length - 1, Math.round(chartGrow * (spikes.length - 1)));
                const px = (k / (spikes.length - 1)) * chartW;
                const py = chartH - spikes[k]! * chartH;
                return <circle cx={px} cy={py} r={7} fill={acc}/>;
            })()}
            </svg>
          </div>
        </div>)}

      {painIn > 0.01 && (<div style={{
                position: "absolute", left: BASE_W * 0.11 + painX, top: BASE_H * 0.16,
                width: BASE_W * 0.78, height: BASE_H * 0.68, opacity: painIn,
                transform: `scale(${painScale})`, transformOrigin: "center",
                border: `1px solid ${field.hair}`, borderRadius: 16, background: field.bg, overflow: "hidden",
            }}>
          <div style={{ position: "absolute", inset: 0, ...drift(f, 1144, 90, 0.5) }}>
            <PainWall items={COPY.painWall} color={field.sub} op={1}/>
          </div>
          <div style={{
                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                ...headline(field, 66),
            }}>{COPY.painTitle.text}</div>
        </div>)}

      {f >= 1192 && (<div style={{
                position: "absolute", left: solX, top: BASE_H * (0.16 - 0.16 * solFull),
                width: BASE_W * (0.50 + 0.50 * solFull), height: BASE_H * (0.68 + 0.32 * solFull),
                background: LIME.bg, borderRadius: 16 * (1 - solFull), overflow: "hidden",
            }}>
          
          <div style={{
                position: "absolute",
                left: 0, top: 0, bottom: 0, width: visibleW,
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 46,
                opacity: contentIn,
            }}>
            <div style={headline(LIME, 66)}>{COPY.solutionTitle.text}</div>
            <div style={{
                opacity: pillOp, border: `1.6px solid ${LIME.fg}`, borderRadius: 999,
                padding: "18px 42px", fontFamily: F.display, fontSize: 34, color: LIME.fg,
            }}>{COPY.solutionPill.text}</div>
          </div>
        </div>)}
    </AbsoluteFill>);
};
const Outro: React.FC = () => {
    const f = useCurrentFrame() * TIME_SCALE;
    const toInk = easeInOut(f, LOGO_UNBUILD.start, LOGO_UNBUILD.fade, 0, 1);
    const onLime = f < LOGO_UNBUILD.start;
    const field = onLime ? LIME : INK;
    const stmtIn = ease(f, 1266, 1290, 0, 1);
    const stmtOut = 1 - ease(f, 1368, 1392, 0, 1);
    const markIn = ease(f, LOGO_UNBUILD.start, LOGO_UNBUILD.fade, 0, 1);
    const solid = f < LOGO_UNBUILD.fade;
    const unDraw = 1 - ease(f, LOGO_UNBUILD.fade + 6, LOGO_UNBUILD.hold - 10, 0, 1);
    const markOut = 1 - ease(f, LOGO_UNBUILD.hold - 10, LOGO_UNBUILD.hold, 0, 1);
    const urlIn = ease(f, URL_HOLD.in, URL_HOLD.in + 24, 0, 1);
    return (<AbsoluteFill style={{ background: LIME.bg }}>
      <AbsoluteFill style={{ background: INK.bg, opacity: toInk }}/>
      {onLime && (<>
          <Grain color={LIME.fg} opacity={0.05} frame={f}/>
          <Glow color={LIME.glow} amount={0.5 * breathe(f, 103, 0.26)}/>
          
          {[0, 1, 2, 3, 4].map((i) => {
                const a = (f - 1259) * (0.016 + i * 0.0032) + i * 1.27;
                const r = 300 + i * 138;
                return (<div key={i} style={{
                        position: "absolute", left: BASE_W / 2 + Math.cos(a) * r - 26,
                        top: BASE_H / 2 + Math.sin(a) * r * 0.46 - 26,
                        width: 64, height: 64, borderRadius: 11,
                        border: `1.4px solid ${LIME.fg}`, opacity: 0.20 + 0.10 * Math.sin(a * 1.7),
                        transform: `rotate(${a * 16}deg)`,
                    }}/>);
            })}
        </>)}

      {f < LOGO_UNBUILD.start + 6 && (<Center>
          <div style={{ ...headline(field, 104), opacity: stmtIn * stmtOut,
                ...drift(f, 1259, 136, 0.55) }}>
            {COPY.outro.text}
          </div>
        </Center>)}

      {f >= LOGO_UNBUILD.start && f < LOGO_UNBUILD.hold && (<Center>
          <div style={{ opacity: markIn * markOut }}>
            
            <LogoMark draw={unDraw} solid={solid} color={LIME.bg} guideColor="rgba(205,245,70,.42)" guides={solid ? 0 : (1 - unDraw) * 0.95} width={820 - 120 * unDraw}/>
          </div>
        </Center>)}

      {f >= URL_HOLD.in && (<Center>
          <div style={{
                fontFamily: F.display, fontSize: 84, color: LIME.bg,
                letterSpacing: -1.8, opacity: urlIn,
            }}>{COPY.url.text}</div>
        </Center>)}
    </AbsoluteFill>);
};
const PARTS: Record<string, React.FC> = {
    intro: Intro, demo: Demo, proof: Proof, feature: Features, cases: UseCases, outro: Outro,
};
export const LaunchFilm: React.FC = () => {
    const f = useCurrentFrame();
    const seg = SEGMENTS.find((s) => f >= s.from && f < s.to) ?? SEGMENTS[SEGMENTS.length - 1]!;
    const Part = PARTS[seg.id]!;
    return (<AbsoluteFill style={{ background: bgField(f).bg, overflow: "hidden" }}>
      <AbsoluteFill style={{
            transform: `scale(${1})`, transformOrigin: "top left",
            width: BASE_W, height: BASE_H,
        }}>
        <Part />
      </AbsoluteFill>
    </AbsoluteFill>);
};
export const FILM_FRAMES = DURATION;
