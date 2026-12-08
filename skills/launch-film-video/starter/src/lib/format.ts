/**
 * 颜色由调用方传进来，不从品牌模块 import —— 这一层不认识任何项目。
 * 需要哪几个键见 GainColors。
 */
export type GainColors = {
  /** 涨：用你的强调色 */
  readonly up: string;
  /** 跌：用中性色，不要用第二个强调色 */
  readonly down: string;
};

/** 3 位有效数字 —— 跟 WatcherGuru 的 $30.9B / $102B / $4.67T 同一套规则 */
const sig3 = (v: number) =>
  v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);

export const formatUsd = (usd: number): string => {
  if (usd >= 1e12) return `$${sig3(usd / 1e12)}T`;
  if (usd >= 1e9) return `$${sig3(usd / 1e9)}B`;
  if (usd >= 1e6) return `$${sig3(usd / 1e6)}M`;
  if (usd >= 1e3) return `$${sig3(usd / 1e3)}K`;
  return `$${usd.toFixed(0)}`;
};

/**
 * Y 轴刻度。
 * 精度必须够区分相邻刻度：以前 M 档直接 toFixed(0)，等间距的
 * 400K/800K/1.2M/1.6M/2M 会被印成 $400K/$800K/$1M/$2M —— 数字没错，
 * 但看上去刻度间距忽大忽小，像坐标轴坏了。
 * toFixed(2) 再用一元 + 去掉尾随零，整数仍然写成 $2M。
 */
export const formatTick = (usd: number): string => {
  const [div, suf] =
    usd >= 1e9 ? [1e9, "B"] : usd >= 1e6 ? [1e6, "M"] : usd >= 1e3 ? [1e3, "K"] : [1, ""];
  return `$${+(usd / div).toFixed(2)}${suf}`;
};

export const formatPct = (frac: number): string =>
  `${frac >= 0 ? "+" : ""}${Math.round(frac * 100).toLocaleString("en-US")}%`;

/**
 * 涨幅徽章 —— 方向、符号、颜色必须在同一个地方决定。
 *
 * 拆开写就出过事：三角形写死在 MarketCapRun 的模板字符串里、颜色写死在
 * Overlays 里，只有百分号那一半认得负号。NIULAI 的 ATL($37,533) 低于首点
 * ($59,303)，于是第 21–35 帧印着绿色的「▲ -36%」——正好是开头被特意放慢的
 * 那一段，也是封面帧。回归检查见 scripts/check_gain_frames.ts。
 *
 * 跌不给红：一帧只有一个强调色（见 SKILL.md §3）。强调色只标正例，
 * 跌用中性色 —— 徽章和曲线在同一时刻要是同一个语气。
 * 颜色由调用方传进来，这一层不认识任何品牌。
 */
export const gainBadge = (
  frac: number,
  c: GainColors,
): { text: string; color: string } =>
  frac < 0
    ? { text: `▼ ${formatPct(frac)}`, color: c.down }
    : { text: `▲ ${formatPct(frac)}`, color: c.up };

export const formatDay = (unixSec: number): string => {
  const d = new Date(unixSec * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
};

