/**
 * 品牌包 —— 这个文件是**你的项目**填的，不是 skill 提供的。
 *
 * 分层（见 SKILL.md）：
 *   src/lib/     方法和原语，不认识任何项目（直接拷走，别改）
 *   src/brand.ts ← 你在这里：色、字、字标
 *   src/film/    那支片子的段落表和文案
 *
 * 填之前先去项目里**查**，别猜（SKILL.md §1「摸清处境」）：
 *   - 已有的品牌色 token 文件、设计规范
 *   - 已有的图片渲染脚本用的是什么底色
 *   - logo 目录里有没有 .svg（有 <path d="..."> 才能做描边动画）
 */
import type { Brand } from "./lib/brand";

// TODO 换成你项目的真实品牌值。下面是中性占位，能跑但没有任何品牌特征。
export const BRAND: Brand = {
  /** 家场：占全片约 68%。多数品牌这里是深色或浅中性色。 */
  home: {
    bg: "#0b0b0d",
    fg: "#f4f4f5",
    sub: "#9a9aa2",
    hair: "rgba(255,255,255,.09)",
    glow: "rgba(255,255,255,.22)",
  },
  /** 强调场：占全片约 32%，情绪段用。**只要一个强调色。** */
  accent: {
    bg: "#3b5bdb",
    fg: "#ffffff",
    sub: "rgba(255,255,255,.62)",
    hair: "rgba(255,255,255,.18)",
    glow: "rgba(255,255,255,.55)",
  },
  fonts: {
    display: '-apple-system, "Helvetica Neue", Arial, sans-serif',
    mono: 'Menlo, Monaco, "Courier New", monospace',
  },
  /**
   * 字标的矢量路径。从你的 logo .svg 里抽：
   *   python3 -c "import re;print([m for m in re.findall(r'<path\\s+d=\"([^\"]+)\"', open('logo.svg').read())])"
   * 没有矢量数据就把这一项删掉，同时别设计「构造线描出商标」那一手法。
   */
  logo: {
    viewBox: "0 0 100 40",
    paths: ["M 6 34 L 6 6 L 20 26 L 34 6 L 34 34"],   // TODO 换成你的
  },
};
