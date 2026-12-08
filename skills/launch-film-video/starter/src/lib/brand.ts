/**
 * 品牌包的**类型**和中性默认值。这里不放任何具体品牌的颜色、字体或字标。
 *
 * 分层是这样的：
 *   lib/      方法和原语，不认识任何项目      ← 这个文件在这层
 *   项目里     品牌包：真实的色、字、字标路径
 *   项目里     作品：那支片子的段落表和文案
 *
 * 原语接受品牌作为**参数**，不 import 它。第一版反过来了 ——
 * prims.tsx 直接 import 了某个项目的 theme，于是那个项目的品牌
 * 长在了「可移植」的那一层里，别人拿去用得先删一遍。
 */
/** 不 import react 的类型：lib/ 要能在任何目录下被直接读，不依赖本地 node_modules。 */
type Style = Record<string, string | number>;

/** 一个色场：底色 + 前景 + 次级 + 发丝线 + 光晕。片子在两个色场之间交替。 */
export type Field = {
  readonly bg: string;
  readonly fg: string;
  readonly sub: string;
  readonly hair: string;
  readonly glow: string;
};

export type Fonts = {
  readonly display: string;
  readonly mono: string;
};

/** 字标的矢量数据。没有 path 数据就做不了「构造线描出商标」那一手法。 */
export type LogoArt = {
  readonly viewBox: string;
  readonly paths: readonly string[];
};

export type Brand = {
  /** 家场：占全片约 68% */
  readonly home: Field;
  /** 强调场：占全片约 32%，情绪段用 */
  readonly accent: Field;
  readonly fonts: Fonts;
  readonly logo?: LogoArt;
};

/** 中性兜底。不是任何品牌的字体，只是「没传就用这个」。 */
export const DEFAULT_FONTS: Fonts = {
  display: '-apple-system, "Helvetica Neue", Arial, sans-serif',
  mono: 'Menlo, Monaco, "Courier New", monospace',
};

/** 滚动数字必须等宽，否则字宽逐帧变化、整块抖。这条和品牌无关。 */
export const TABULAR: Style = {
  fontVariantNumeric: "tabular-nums lining-nums",
  fontFeatureSettings: '"tnum" 1, "lnum" 1',
};
