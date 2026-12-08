/**
 * 节奏骨架（文件名是 timing.ts 不是 film.ts —— 和同目录的 Film.tsx
 * 只差大小写会在大小写不敏感的文件系统上直接撞车，tsc 会报 TS1261）
 * —— **这支片子的唯一事实来源**。
 * 合成和质检脚本都从这里读，谁都不许复制一份
 * （复制一份，等常量被调过之后脚本会继续报旧结果）。
 *
 * 下面的数字是占位。真实的段落表要从 §1 的处境 + §2 的参考测量推出来
 * （SKILL.md §3），不是套这里的默认值。
 */

export const FPS = 30;

/**
 * 两条时间轴。
 *
 * STORY_FRAMES 是**创作轴**：所有分镜节拍都写在这条轴上。
 * DURATION 是**成片帧数**。要整片快一点或慢一点，**只改 DURATION**，
 * 一个分镜节拍都不用重写 —— 也就不会在重写里改坏。
 */
export const STORY_FRAMES = 1200;          // 40s @30fps 的创作轴
export const DURATION = 1200;              // TODO 定稿后按节奏调这一个数
export const TIME_SCALE = STORY_FRAMES / DURATION;

const out = (storyFrame: number): number => Math.round(storyFrame / TIME_SCALE);

/**
 * 段落表。TODO 按你推出来的结构改。
 * 参考实测的两种已知解见 SKILL.md §3；别直接抄，要从处境推。
 */
export const SEGMENTS = [
  { id: "intro",  label: "Intro",  from: out(0),   to: out(300) },
  { id: "demo",   label: "Demo",   from: out(300), to: out(700) },
  { id: "proof",  label: "Proof",  from: out(700), to: out(900) },
  { id: "outro",  label: "Outro",  from: out(900), to: DURATION },
] as const;

export type SegmentId = (typeof SEGMENTS)[number]["id"];

/**
 * 强调场色块。实测好参考片里强调场约占 32%，且**绝不连着两块**。
 * TODO 按你的段落表调。
 */
export const ACCENT_BLOCKS: readonly (readonly [number, number])[] = [
  [out(0), out(260)],
  [out(900), out(1080)],
] as const;

export const isAccent = (outFrame: number): boolean =>
  ACCENT_BLOCKS.some(([a, b]) => outFrame >= a && outFrame < b);

export const segmentAt = (outFrame: number) =>
  SEGMENTS.find((s) => outFrame >= s.from && outFrame < s.to) ?? SEGMENTS[SEGMENTS.length - 1]!;
