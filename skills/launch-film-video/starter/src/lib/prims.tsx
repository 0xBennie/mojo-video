/**
 * 运动原语。每一个都对应 video_system.md §3.4 手法表里的一条，注释里标了编号和出处。
 * 这里只放「怎么动」，不放「说什么」—— 文案在 copy.ts，节奏在 film.ts。
 */
import React from "react";
import { interpolate, Easing } from "remotion";
import { DEFAULT_FONTS, TABULAR, type Field, type Fonts, type LogoArt } from "./brand";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const ease = (f: number, a: number, b: number, from = 0, to = 1): number =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });

export const easeInOut = (f: number, a: number, b: number, from = 0, to = 1): number =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });

/* ── M1/M2 字标构造线 ────────────────────────────────────────────────
 * ref01 0.24–2.40：细线描出轮廓 -> 构造矩形 -> 构造圆 -> SNAP 成实心。
 * 倒放就是 M2（ref01 46.5–49，AMORA 18.0–19.11）。
 * 这里用同一组 path：描边跑 stroke-dasharray，SNAP 之后换成 fill。
 */
export const LogoMark: React.FC<{
  /** 字标的矢量数据，由项目提供 —— 原语不认识任何具体品牌 */
  art: LogoArt;
  /** 0 = 还没开始描，1 = 描完；>=1 且 solid 为真时显示实心 */
  draw: number;
  solid: boolean;
  color: string;
  guideColor: string;
  /** 构造辅助线（矩形 + 圆）的不透明度 */
  guides: number;
  width: number;
}> = ({ art, draw, solid, color, guideColor, guides, width }) => {
  const [, , vbW, vbH] = art.viewBox.split(" ").map(Number) as [number, number, number, number];
  const h = (width * vbH) / vbW;
  // 每条 path 依次描出来，不是一起 —— ref01 是一笔一笔长出来的
  const n = art.paths.length;
  return (
    <svg width={width} height={h} viewBox={art.viewBox} style={{ overflow: "visible" }}>
      {guides > 0.01 && (
        <g stroke={guideColor} strokeWidth={1.0} fill="none" opacity={guides}>
          {/* 辅助线自己也要画出来，不能只是淡入。细线淡入在感知阈值以下 —— */}
          {/* 实测第一版 f0–69 那 2.3 秒被判为「几乎不动」。 */}
          <rect x={2} y={16} width={244} height={88}
                pathLength={1} strokeDasharray={1} strokeDashoffset={1 - guides} />
          <circle cx={113} cy={52} r={35}
                  pathLength={1} strokeDasharray={1} strokeDashoffset={1 - guides} />
          <circle cx={211} cy={52} r={35}
                  pathLength={1} strokeDasharray={1} strokeDashoffset={1 - guides} />
          <line x1={0} y1={52} x2={248 * guides} y2={52} strokeDasharray="3 4" />
          <line x1={124} y1={0} x2={124} y2={103 * guides} strokeDasharray="3 4" />
        </g>
      )}
      {art.paths.map((d: string, i: number) => {
        const slot = 1 / n;
        const local = Math.max(0, Math.min(1, (draw - i * slot * 0.72) / slot));
        if (solid) return <path key={i} d={d} fill={color} />;
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={1.9}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - local}
          />
        );
      })}
    </svg>
  );
};

/* ── T4/M3 滚动数字 ──────────────────────────────────────────────────
 * ref01 6.20–7.70：8% -> 20%，缓出，末位落定。等宽字，否则字宽跳动整块抖。
 */
export const RollNumber: React.FC<{
  frame: number; a: number; b: number; from: number; to: number;
  prefix?: string; suffix?: string; style?: React.CSSProperties;
}> = ({ frame, a, b, from, to, prefix = "", suffix = "", style }) => {
  const v = Math.round(ease(frame, a, b, from, to));
  return <span style={{ ...TABULAR, ...style }}>{prefix}{v}{suffix}</span>;
};

/* ── T3 打字 ────────────────────────────────────────────────────────
 * ref01 4.00–5.60 文案逐字出现。按字符插值，不按词。
 */
export const TypeLine: React.FC<{
  frame: number; a: number; b: number; text: string; style?: React.CSSProperties;
}> = ({ frame, a, b, text, style }) => {
  const n = Math.round(ease(frame, a, b, 0, text.length));
  return <span style={style}>{text.slice(0, n)}</span>;
};

/* ── M4 推穿 CTA ────────────────────────────────────────────────────
 * ref01 9.00–12.60：胶囊放大出画 -> 模糊峰值（硬切藏这里）-> 拉焦进下一场。
 * 起作用的是「接缝藏在模糊峰值 + 两侧颜色连上」，不是模糊的方向（§4.2）。
 */
export const Pill: React.FC<{
  label: string; scale: number; blur: number; bg: string; fg: string; size: number;
  fonts?: Fonts;
}> = ({ label, scale, blur, bg, fg, size, fonts = DEFAULT_FONTS }) => (
  <div
    style={{
      transform: `scale(${scale})`,
      filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
      background: bg,
      color: fg,
      borderRadius: 999,
      padding: `${size * 0.42}px ${size * 1.05}px`,
      fontFamily: fonts.display,
      fontSize: size,
      fontWeight: 500,
      letterSpacing: -0.4,
      whiteSpace: "nowrap",
      lineHeight: 1,
    } as React.CSSProperties}
  >
    {label}
  </div>
);

/* ── M6/M7 画布节点 ─────────────────────────────────────────────────
 * ref01 12.60–18.80：带选择手柄的方框 + 虚线连接，同一块画布换三套架构。
 * 产品是「一句话触发多处动作」这一类时，这条手法最贴。
 */
export const Handles: React.FC<{ w: number; h: number; color: string; op: number }> = ({ w, h, color, op }) => {
  const s = 7;
  const pts: [number, number][] = [
    [0, 0], [w / 2, 0], [w, 0],
    [0, h / 2], [w, h / 2],
    [0, h], [w / 2, h], [w, h],
  ];
  return (
    <>
      {pts.map(([x, y], i) => (
        <div key={i} style={{
          position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s,
          background: "transparent", border: `1.4px solid ${color}`, opacity: op, borderRadius: 1,
        }} />
      ))}
    </>
  );
};

export const Node: React.FC<{
  x: number; y: number; w: number; h: number; label: string;
  field: Field; accentColor: string; op: number; selected: boolean;
  fonts?: Fonts;
}> = ({ x, y, w, h, label, field, accentColor, op, selected, fonts = DEFAULT_FONTS }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: op }}>
    <div style={{
      position: "absolute", inset: 0,
      border: `1.4px solid ${accentColor}`, borderRadius: 10,
      background: "transparent",
    }} />
    <div style={{
      position: "absolute", left: 0, top: -30, fontFamily: fonts.mono, fontSize: 22,
      color: accentColor, letterSpacing: 0.3, whiteSpace: "nowrap",
    }}>{label}</div>
    <div style={{
      position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: fonts.mono, fontSize: 13, color: field.sub,
    }} />
    {selected && <Handles w={w} h={h} color={accentColor} op={op} />}
  </div>
);

/** 虚线连接：从 (x1,y1) 到 (x2,y2)，按 grow 从起点长到终点。 */
export const Wire: React.FC<{
  x1: number; y1: number; x2: number; y2: number; color: string; grow: number;
  /** 虚线沿着线流动。画布类 UI 的标志性动作，也让这一段不再是死图。 */
  flow?: number;
}> = ({ x1, y1, x2, y2, color, grow, flow = 0 }) => {
  const dx = (x2 - x1) * 0.45;
  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={1.3} strokeDasharray="5 5"
            pathLength={1} strokeDashoffset={-flow * 0.35} opacity={grow > 0.02 ? 1 : 0}
            style={{ clipPath: `inset(0 ${(1 - grow) * 100}% 0 0)` }} />
    </svg>
  );
};

/* ── 数据字形 ────────────────────────────────────────────────────
 * 节点框里不能是空的（ref01 的节点里有图标，不是空框）。但也不能印数字 ——
 * 印了就是编数据。所以这里只给「那类数据长什么样」的抽象形状，不带任何读数。
 */
export const Glyph: React.FC<{ kind: number; w: number; h: number; color: string; sub: string }> = ({
  kind, w, h, color, sub,
}) => {
  const pad = 16;
  const iw = w - pad * 2, ih = h - pad * 2;
  const bars = (n: number, fn: (i: number) => number) =>
    Array.from({ length: n }, (_, i) => (
      <rect key={i} x={pad + (i * iw) / n + 1.5} y={pad + ih * (1 - fn(i))}
            width={iw / n - 3} height={ih * fn(i)} fill={color} opacity={0.55} rx={1} />
    ));
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      {kind === 0 && (  /* 价格线 */
        <polyline fill="none" stroke={color} strokeWidth={2}
          points={Array.from({ length: 22 }, (_, i) =>
            `${pad + (i * iw) / 21},${pad + ih * (0.72 - 0.45 * (i / 21) + 0.16 * Math.sin(i * 1.7))}`).join(" ")} />
      )}
      {kind === 1 && (  /* 盈亏条：一半上一半下 */
        <>
          <line x1={pad} y1={pad + ih / 2} x2={pad + iw} y2={pad + ih / 2} stroke={sub} strokeWidth={1} />
          {Array.from({ length: 14 }, (_, i) => {
            const v = Math.sin(i * 1.1) * 0.4;
            return <rect key={i} x={pad + (i * iw) / 14 + 2} y={pad + ih / 2 - (v > 0 ? ih / 2 * v : 0)}
                         width={iw / 14 - 4} height={Math.abs(v) * ih / 2} fill={color} opacity={0.5} rx={1} />;
          })}
        </>
      )}
      {kind === 2 && (  /* 地址行 */
        Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={pad} y={pad + i * (ih / 4) + 4} width={iw * (0.9 - i * 0.17)}
                height={ih / 4 - 12} fill={color} opacity={0.30 - i * 0.05} rx={2} />
        ))
      )}
      {kind === 3 && (  /* 赔率条 */
        <>
          <rect x={pad} y={pad + ih * 0.34} width={iw} height={ih * 0.32} fill="none" stroke={sub} strokeWidth={1} rx={3} />
          <rect x={pad} y={pad + ih * 0.34} width={iw * 0.62} height={ih * 0.32} fill={color} opacity={0.5} rx={3} />
        </>
      )}
      {kind >= 4 && bars(18, (i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.9)))}
    </svg>
  );
};


/* ── 持续运动 ──────────────────────────────────────────────────────
 * ref01 前五段「完全冻住」的比例是 0.0% —— 它保持一句话的时候，底下的东西
 * 仍然在动。我们第一版是「淡入 -> 冻住 -> 淡出」，冻住占了 55.1%。
 * 下面三样都不改内容、不改时长，只是让画面不再钉死。
 */

/** 镜头缓推：一段之内极慢地放大并偏移。幅度要克制，看出来就过了。 */
export const drift = (f: number, from: number, span: number, amp = 1): React.CSSProperties => {
  const p = Math.min(1, Math.max(0, (f - from) / span));
  const sc = 1 + 0.022 * amp * p;
  const dx = 14 * amp * Math.sin(p * 1.15);
  const dy = -9 * amp * p;
  return { transform: `scale(${sc}) translate(${dx}px, ${dy}px)`, transformOrigin: "50% 55%" };
};

/** 呼吸：光晕/元素的明暗脉动。周期取素数秒，避免和剪辑点对齐成节拍。 */
export const breathe = (f: number, period = 97, depth = 0.16): number =>
  1 - depth * 0.5 * (1 - Math.cos((f / period) * Math.PI * 2));

/**
 * 细颗粒。ref01 的橙场不是纯色，有一层很细的纹理；那层纹理本身在动，
 * 是它「完全冻住 0%」的一部分原因。这里用两层错相的点阵近似，
 * 靠 background-position 持续偏移，成本约等于零。
 */
export const Grain: React.FC<{ color: string; opacity?: number; frame: number }> = ({
  color, opacity = 0.05, frame,
}) => (
  <>
    <div style={{
      position: "absolute", inset: "-4%",
      backgroundImage: `radial-gradient(${color} 0.7px, transparent 0.7px)`,
      backgroundSize: "3px 3px",
      backgroundPosition: `${(frame * 0.7) % 3}px ${(frame * 0.43) % 3}px`,
      opacity,
    }} />
    <div style={{
      position: "absolute", inset: "-4%",
      backgroundImage: `radial-gradient(${color} 0.6px, transparent 0.6px)`,
      backgroundSize: "5px 5px",
      backgroundPosition: `${(-frame * 0.51) % 5}px ${(frame * 0.31) % 5}px`,
      opacity: opacity * 0.75,
    }} />
  </>
);

/* ── T5/M10 报错墙当纹理 ────────────────────────────────────────────
 * ref01 36.60：一墙小字报错（High Latency!!! / Egress costs just doubled）。
 * 不是给你读的，是给你感觉的。
 */
export const PainWall: React.FC<{
  items: readonly string[]; color: string; op: number; fonts?: Fonts;
}> = ({ items, color, op, fonts = DEFAULT_FONTS }) => (
  <div style={{ position: "absolute", inset: 0, opacity: op, overflow: "hidden" }}>
    {items.map((t, i) => {
      const row = i % 4, col = Math.floor(i / 4);
      // 中间那条横带留给标题。第一版 row=2 的 top 落在 52–57%，
      // 正好压在居中标题上，小字和标题挤成一团。
      // 把 42–60% 这一段跳过去：上两行压到 40% 以上，下两行从 62% 起。
      const top = row < 2
        ? 10 + row * 15 + ((i * 7) % 4)
        : 62 + (row - 2) * 15 + ((i * 7) % 4);
      return (
        <div key={i} style={{
          position: "absolute",
          left: `${5 + col * 46 + ((i * 13) % 7)}%`,
          top: `${top}%`,
          fontFamily: fonts.mono, fontSize: 24, color, whiteSpace: "nowrap",
          opacity: 0.55 + ((i * 17) % 35) / 100,
        }}>{t}</div>
      );
    })}
  </div>
);

/* ── M12 底部升起的暖光 ─────────────────────────────────────────── */
export const Glow: React.FC<{ color: string; amount: number }> = ({ color, amount }) => (
  <div style={{
    position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)",
    width: "150%", height: "62%",
    background: `radial-gradient(ellipse at 50% 100%, ${color} 0%, transparent 62%)`,
    opacity: amount,
  }} />
);
