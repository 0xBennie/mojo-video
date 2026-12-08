/**
 * 片中每个字 + **它的来源**。
 *
 * 为什么每条都要带来源：发布片会被当成事实看。没有来源的字符串，
 * 意味着到时候只能编 —— 而编数字和编界面是这类片子最伤人的失误。
 * `scripts/check_film.py` 会卡三件事：每条都有来源、上屏的字都来自这里、
 * 这里定义了却没上屏的算死文案。
 *
 * TODO 全部换成你的。来源要能追到真东西：产品文档、用例集、真实截图、
 * 官方数据。追不到就别写进片子。
 */

export type Line = { readonly text: string; readonly src: string };

const L = (text: string, src: string): Line => ({ text, src });

export const COPY = {
  introA: L("TODO 一句主张", "TODO 来源：产品定位文档的哪一句"),
  introB: L("TODO 第二句", "TODO 来源"),
  cta: L("TODO 行动号召", "TODO 来源"),

  /** 全屏文字卡上限 5 个词（SKILL.md §3）。一片最多一张完整句子。 */
  statement: L("TODO 陈述句", "TODO 来源"),

  /** 边界卡。主动说边界比被用户发现强，而且往往是全片最可信的一镜。 */
  limit: L("TODO 这个产品做不到什么", "TODO 来源：文档的 limitations 段落"),

  outro: L("TODO 品牌 tagline", "TODO 来源：品牌规范"),
  url: L("example.com", "TODO 来源：产品域名"),
} as const;
