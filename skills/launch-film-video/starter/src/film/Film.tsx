/**
 * 最小可跑的片子 —— 演示怎么用 lib/ 的原语，不是一个可以填空的模板。
 *
 * 真实的片子长什么样，读 `references/worked-example.md`，那里有一支完整的片子
 * 逐段的时间码和取舍。**别把它的段落表抄过来** —— 那是那个产品的处境推出来的。

 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRAND } from "../brand";
import { COPY } from "./copy";
import { TIME_SCALE, SEGMENTS, isAccent } from "./timing";
import {
  LogoMark, TypeLine, Glow, Grain, drift, breathe, ease,
} from "../lib/prims";

const W = 1920;
const H = 1080;

const Center: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top }) => (
  <div style={{
    position: "absolute", left: 0, right: 0,
    top: top ?? 0, bottom: top === undefined ? 0 : undefined,
    display: "flex", alignItems: "center", justifyContent: "center",
  }}>{children}</div>
);

export const Film: React.FC = () => {
  const outFrame = useCurrentFrame();           // 成片轴：段落路由用
  const f = outFrame * TIME_SCALE;              // 创作轴：分镜节拍用
  const seg = SEGMENTS.find((s) => outFrame >= s.from && outFrame < s.to) ?? SEGMENTS[0];
  const field = isAccent(outFrame) ? BRAND.accent : BRAND.home;

  const headline = (size: number): React.CSSProperties => ({
    fontFamily: BRAND.fonts.display, fontSize: size, fontWeight: 400,
    letterSpacing: -size * 0.022, color: field.fg, lineHeight: 1.1, textAlign: "center",
  });

  return (
    <AbsoluteFill style={{ background: field.bg, overflow: "hidden" }}>
      {/* 颗粒 + 呼吸的光晕 + 镜头缓推：让画面不要「完全冻住」。
          实测好参考片前几段冻住比例是 0.0%（SKILL.md §六件事 #2）。 */}
      <Grain color={field.fg} opacity={0.045} frame={f} />
      <Glow color={field.glow} amount={0.5 * breathe(f, 101, 0.22)} />

      <AbsoluteFill style={drift(f, seg.from * TIME_SCALE, 300, 0.7)}>
        {seg.id === "intro" && BRAND.logo && (
          <>
            <Center>
              <LogoMark art={BRAND.logo} draw={ease(f, 9, 72, 0, 1)} solid={f >= 72}
                        color={field.fg} guideColor={field.hair}
                        guides={f < 72 ? ease(f, 18, 34, 0, 1) : 0} width={520} />
            </Center>
            {f >= 120 && (
              <Center top={H * 0.62}>
                <div style={headline(72)}>
                  <TypeLine frame={f} a={120} b={180} text={COPY.introA.text} />
                </div>
              </Center>
            )}
          </>
        )}

        {seg.id !== "intro" && (
          <Center>
            <div style={{ ...headline(84), opacity: ease(f, seg.from * TIME_SCALE + 6, seg.from * TIME_SCALE + 30, 0, 1) }}>
              {seg.id === "outro" ? COPY.outro.text : COPY.statement.text}
            </div>
          </Center>
        )}
      </AbsoluteFill>

      {/* 收尾静握 URL。参考片里这一段是有意不动的，别给它加动效。 */}
      {seg.id === "outro" && f >= 1080 && (
        <Center>
          <div style={{ fontFamily: BRAND.fonts.display, fontSize: 78, color: BRAND.accent.bg }}>
            {COPY.url.text}
          </div>
        </Center>
      )}
    </AbsoluteFill>
  );
};

export const FILM_SIZE = { width: W, height: H };
