#!/usr/bin/env python3
"""把一条参考片拆成数字。

这是这个 skill 的引擎。看片子靠眼睛会得出「感觉快/感觉空」这种没法执行的结论；
下面七项都是可量的，量完才有能照着做的语法。

    python3 measure_reference.py ref.mp4 --out work/ref01

依赖：ffmpeg / ffprobe（系统装）、numpy、Pillow。
注意本机 ffmpeg 可能没有 drawtext 滤镜，所以这里一律不用它烧字。

七项：
  1. 规格         时长 / 帧率 / 画幅 / 音轨
  2. 硬切         scene 分数 + 时间码
  3. 段落条       如果参考片底部带作者自己标的 breakdown bar，反推出他的分段
  4. 色场         逐秒主导色，得到「情绪段 / 讲解段」的交替节奏
  5. 声音         包络、静默头尾、节拍自相关
  6. 切点落拍     **带零假设检验** —— 不做这一步的结论基本都是错的，见下
  7. 静止占比     「完全冻住 / 动得太慢 / 有动作」三档

为什么第 6 项必须做零假设：
  判「切点是否落在拍格上」要给容差。容差 ±0.08s、拍格 0.25s 时，
  随机切点的命中率就有 64%——这个判据几乎不可证伪。
  实测过一次：某条片子 6/7 落拍看着像强规律，算完随机期望是 89%，
  它比随机还低。所以本脚本对每个拍格都给出「实测 vs 随机期望」两个数。
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np


def sh(cmd: list[str]) -> str:
    return subprocess.run(cmd, capture_output=True, text=True).stdout


def probe(path: Path) -> dict:
    out = sh(["ffprobe", "-v", "error", "-show_entries",
              "format=duration,size,bit_rate", "-show_entries",
              "stream=index,codec_name,codec_type,width,height,r_frame_rate,nb_frames,sample_rate",
              "-of", "json", str(path)])
    d = json.loads(out or "{}")
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), {})
    a = next((s for s in d.get("streams", []) if s.get("codec_type") == "audio"), None)
    num, _, den = (v.get("r_frame_rate") or "0/1").partition("/")
    return {
        "duration": float(d.get("format", {}).get("duration", 0)),
        "width": v.get("width"), "height": v.get("height"),
        "fps": round(float(num) / float(den or 1), 3) if den else None,
        "frames": int(v.get("nb_frames") or 0),
        "has_audio": a is not None,
        "sample_rate": (a or {}).get("sample_rate"),
    }


def cuts(path: Path, threshold: float = 0.10, crop: str | None = None) -> list[tuple[float, float]]:
    vf = f"select='gt(scene,{threshold})',metadata=print:file=-"
    if crop:
        vf = f"crop={crop}," + vf
    # metadata=print:file=- 写到 **stdout**，不是 stderr。只读 stderr 会得到 0 个切点，
    # 而且是静默的 0 —— 看起来像「这条片子没有硬切」。两边都要读。
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-filter:v", vf,
                        "-an", "-f", "null", "-"], capture_output=True, text=True)
    raw = (r.stdout or "") + (r.stderr or "")
    ts = re.findall(r"pts_time:([\d.]+)", raw)
    sc = re.findall(r"scene_score=([\d.]+)", raw)
    return [(float(t), float(s)) for t, s in zip(ts, sc)]


def frames(path: Path, fps: float, width: int = 240, crop: str | None = None) -> list[np.ndarray]:
    vf = f"fps={fps},scale={width}:-1"
    if crop:
        vf = f"crop={crop}," + vf
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vf", vf,
                          "-f", "image2pipe", "-vcodec", "ppm", "-"], capture_output=True).stdout
    out, i = [], 0
    while i < len(raw):
        j, hdr = i + 2, []
        while len(hdr) < 3:
            while raw[j] in b" \t\r\n":
                j += 1
            s = j
            while raw[j] not in b" \t\r\n":
                j += 1
            hdr.append(int(raw[s:j]))
        j += 1
        w, h, _ = hdr
        n = w * h * 3
        out.append(np.frombuffer(raw[j:j + n], dtype=np.uint8).reshape(h, w, 3).astype(float))
        i = j + n
    return out


def contact_sheets(path: Path, out_dir: Path, dur: float, per_sheet: int = 20) -> list[Path]:
    """抽帧 + 拼图。**一定要用图片工具真的打开看**，别只看文件名。"""
    fdir = out_dir / "frames"
    fdir.mkdir(parents=True, exist_ok=True)
    step = 1.0 if dur <= 70 else 2.0
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vf",
                    f"fps=1/{step},scale=330:-1", str(fdir / "f%03d.png"), "-y"],
                   capture_output=True)
    n = len(list(fdir.glob("f*.png")))
    sheets = []
    for k in range(0, n, per_sheet):
        p = out_dir / f"sheet_{k // per_sheet + 1}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-start_number", str(k + 1),
                        "-i", str(fdir / "f%03d.png"), "-vf",
                        f"tile=5x4:margin=5:padding=5:color=white",
                        "-frames:v", "1", str(p), "-y"], capture_output=True)
        if p.exists():
            sheets.append(p)
    return sheets


def segment_bar(path: Path, dur: float, probe_t: float) -> dict | None:
    """反推作者自己标的分段。

    有些拆解类参考片底部带一条 breakdown bar：若干个圆角方框 + 一个播放头三角。
    那条 bar 是**作者本人**对段落的命名和分界，比任何按内容猜的分段都可信。

    做法：裁出 bar 那一条，扫一行找方框边框列，两端即 0 和全片时长，
    线性映射回秒。再用播放头三角的 x 反推时间来验证映射 —— 实测三条参考误差 <0.05s。
    映射验不过就说明这条片子没有 bar，返回 None，别硬套。
    """
    try:
        from PIL import Image
    except ImportError:
        return None
    out = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{probe_t:.2f}", "-i", str(path),
                          "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
                         capture_output=True).stdout
    if not out:
        return None
    import io
    img = np.array(Image.open(io.BytesIO(out)).convert("L")).astype(float)
    h, w = img.shape
    # bar 一般在底部 25% 里。扫每一行，找「少量深色列 + 大片白」的那种行。
    best = None
    for y in range(int(h * 0.72), h - 2):
        row = img[y:y + 3].min(axis=0)
        dark = np.where(row < 235)[0]
        if not (6 <= len(dark) <= 80):
            continue
        if img[y:y + 3].mean() < 200:      # 背景得是浅的
            continue
        groups, cur = [], [dark[0]]
        for c in dark[1:]:
            if c - cur[-1] <= 2:
                cur.append(c)
            else:
                groups.append(cur); cur = [c]
        groups.append(cur)
        if len(groups) >= 5:
            best = (y, groups, row)
            break
    if not best:
        return None
    y, groups, row = best
    darkest = min(groups, key=lambda g: row[g].min())
    # 每个分组是一个方框端点。扫到顶边圆角时，一个端点 = 一个 4~6px 的窄组；
    # 扫到方框中部时，相邻两个方框的边框可能并成一个宽组，那种才要拆成两个端点。
    # 第一版把每个窄组都拆成两个端点，六段被读成十二段，而且宽度成对出现，
    # 看起来很像对的 —— 这类错误只有拿已知答案的片子回归才抓得到。
    span = max(1.0, (max(g[-1] for g in groups) - min(g[0] for g in groups)) / 200.0)
    edges: list[float] = []
    for g in groups:
        if g is darkest:
            continue
        wide = (g[-1] - g[0]) > max(8.0, span * 1.6)
        edges += [float(g[0]), float(g[-1])] if wide else [float(np.mean(g))]
    edges = sorted(set(edges))
    if len(edges) < 4 or len(edges) % 2:
        return None
    # 每个方框是一对 [左边框, 右边框]。把每条边框都当成一个分界，会把 6 段读成 12 段
    # （而且宽度成对出现，很容易误以为是对的）。所以按 2 个一组配成方框。
    boxes = [(edges[i], edges[i + 1]) for i in range(0, len(edges), 2)]
    if len(boxes) < 3:
        return None
    x0, x1 = boxes[0][0], boxes[-1][1]
    scale = dur / (x1 - x0)
    ph = (darkest[0] + darkest[-1]) / 2
    err = (ph - x0) * scale - probe_t
    if abs(err) > 0.25:                 # 映射验不过 -> 这条片子没有 bar
        return None
    # 方框之间的缝取中点当分界；首尾用 bar 的两端
    bounds = [x0] + [(boxes[i][1] + boxes[i + 1][0]) / 2 for i in range(len(boxes) - 1)] + [x1]
    segs = []
    for i in range(len(bounds) - 1):
        a, b = (bounds[i] - x0) * scale, (bounds[i + 1] - x0) * scale
        segs.append({"i": i + 1, "start": round(a, 2), "end": round(b, 2),
                     "dur": round(b - a, 2), "pct": round((b - a) / dur * 100, 1)})
    # 真正的 breakdown bar 各段时长不一样。全都等宽多半是扫到了底下的波形标尺。
    widths = [s["dur"] for s in segs]
    if max(widths) - min(widths) < dur * 0.02:
        return None
    return {"playhead_error_s": round(err, 3), "segments": segs,
            "note": "段落名要人去看 bar 的截图读，脚本只给分界"}


def colour_rhythm(path: Path, dur: float, crop: str | None) -> list[dict]:
    fs = frames(path, 1, 160, crop)
    rows = []
    for t, f in enumerate(fs):
        g = f.reshape(-1, 3)
        r, gg, b = g[:, 0], g[:, 1], g[:, 2]
        sat = (g.max(axis=1) - g.min(axis=1))
        lum = g.mean(axis=1)
        rows.append({
            "t": t,
            "mean_rgb": [round(float(x), 1) for x in g.mean(axis=0)],
            "saturated_pct": round(float((sat > 60).mean() * 100), 1),
            "light_pct": round(float((lum > 200).mean() * 100), 1),
            "dark_pct": round(float((lum < 55).mean() * 100), 1),
        })
    return rows


def audio(path: Path, dur: float, out_dir: Path) -> dict | None:
    raw_p = out_dir / "audio.raw"
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "22050",
                    "-f", "s16le", "-acodec", "pcm_s16le", str(raw_p), "-y"], capture_output=True)
    if not raw_p.exists() or raw_p.stat().st_size == 0:
        return None
    sr = 22050
    x = np.fromfile(raw_p, dtype=np.int16).astype(float) / 32768.0
    hop = int(sr * 0.01)
    n = len(x) // hop
    if n < 10:
        return None
    rms = np.array([np.sqrt((x[i * hop:(i + 1) * hop] ** 2).mean() + 1e-12) for i in range(n)])
    db = np.clip(20 * np.log10(rms + 1e-9), -70, 0)
    t = np.arange(n) * 0.01
    thr = -45
    first = next((i for i in range(n) if db[i] > thr), n - 1)
    last = next((i for i in range(n - 1, -1, -1) if db[i] > thr), 0)
    od = np.maximum(0, np.diff(db))
    lo, hi = int(min(2, dur * 0.1) / 0.01), int(max(3, dur - 2) / 0.01)
    seg = od[lo:hi]
    tempo = []
    if len(seg) > 100:
        seg = seg - seg.mean()
        ac = np.correlate(seg, seg, "full")[len(seg) - 1:]
        ac = ac / (ac[0] + 1e-9)
        lags = np.arange(len(ac)) * 0.01
        cand = [(float(ac[i]), float(lags[i]))
                for i in range(int(0.2 / 0.01), min(len(ac) - 1, int(2.5 / 0.01)))
                if ac[i] > ac[i - 1] and ac[i] > ac[i + 1]]
        cand.sort(reverse=True)
        tempo = [{"lag_s": round(l, 3), "bpm": round(60 / l, 1), "r": round(v, 3)}
                 for v, l in cand[:5]]
    return {
        "starts_at_s": round(first * 0.01, 2),
        "ends_at_s": round(last * 0.01, 2),
        "head_silence_s": round(first * 0.01, 2),
        "tail_silence_s": round(dur - last * 0.01, 2),
        "tempo_candidates": tempo,
        "tempo_note": "r<0.25 基本等于没有稳定拍子，那种片子是音效驱动而不是音乐驱动",
    }


def beat_alignment(cut_times: list[float], periods: list[float],
                   dur: float, tol: float = 0.08, trials: int = 20000) -> list[dict]:
    """切点落拍 + 零假设。不做零假设的结论基本都是错的。"""
    rng = np.random.default_rng(7)
    out = []
    for per in periods:
        if not cut_times:
            continue
        def hit_rate(ts: np.ndarray) -> float:
            best = 0.0
            for ph in np.arange(0, per, 0.01):
                k = np.round((ts - ph) / per)
                best = max(best, float((np.abs(ts - (ph + k * per)) <= tol).mean()))
            return best
        actual = hit_rate(np.array(cut_times))
        rand = float(np.mean([hit_rate(rng.uniform(0, dur, len(cut_times))) for _ in range(min(trials, 400))]))
        out.append({
            "period_s": per, "bpm": round(60 / per, 1),
            "actual_pct": round(actual * 100, 1),
            "random_expected_pct": round(rand * 100, 1),
            "delta_pp": round((actual - rand) * 100, 1),
            "verdict": "有信号" if (actual - rand) > 0.15 else "无证据",
        })
    return out


def stillness(path: Path, dur: float, crop: str | None) -> dict:
    fs = frames(path, 10, 240, crop)
    d = np.array([np.abs(fs[i + 1] - fs[i]).mean() for i in range(len(fs) - 1)])
    if len(d) == 0:
        return {}
    frozen, crawl, live = (d < 0.15), ((d >= 0.15) & (d < 1.2)), (d >= 1.2)
    runs, s = [], None
    low = d < 0.45
    for i, v in enumerate(low):
        if v and s is None:
            s = i
        if not v and s is not None:
            runs.append((s / 10, (i - s) / 10)); s = None
    if s is not None:
        runs.append((s / 10, (len(low) - s) / 10))
    longs = [{"start": round(a, 1), "dur": round(b, 1)} for a, b in runs if b >= 0.7]
    return {
        "frozen_pct": round(float(frozen.mean() * 100), 1),
        "crawl_pct": round(float(crawl.mean() * 100), 1),
        "live_pct": round(float(live.mean() * 100), 1),
        "dead_runs": sorted(longs, key=lambda r: -r["dur"]),
        "dead_total_s": round(sum(r["dur"] for r in longs), 1),
        "note": "细线动画和逐字打字常常落在 crawl 档 —— 技术上在动，肉眼读不出来",
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out", default="work/ref")
    ap.add_argument("--crop", default=None,
                    help="只分析画面的一部分，例如带 breakdown bar 的参考片传 '1080:645:0:58'")
    ap.add_argument("--cut-threshold", type=float, default=0.10)
    ap.add_argument("--no-sheets", action="store_true")
    a = ap.parse_args()

    src = Path(a.video)
    if not src.exists():
        print(f"找不到 {src}", file=sys.stderr)
        return 1
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    spec = probe(src)
    dur = spec["duration"]
    print(f"# {src.name}")
    print(f"  {dur:.3f}s · {spec['width']}x{spec['height']} · {spec['fps']}fps · "
          f"{spec['frames']} 帧 · 音轨 {'有' if spec['has_audio'] else '无'}")

    cl = cuts(src, a.cut_threshold, a.crop)
    hard = [(t, s) for t, s in cl if s >= 0.15]
    print(f"\n## 硬切（scene>={a.cut_threshold}）共 {len(cl)} 处，其中真硬切(>=0.15) {len(hard)} 处")
    for t, s in cl[:40]:
        print(f"   {t:7.2f}s  {s:.3f}{'   <- 真硬切' if s >= 0.15 else ''}")

    bar = segment_bar(src, dur, dur * 0.55)
    if bar:
        print(f"\n## 段落条（作者自己标的，播放头验证误差 {bar['playhead_error_s']:+.3f}s）")
        for s in bar["segments"]:
            print(f"   seg{s['i']}  {s['start']:6.2f} -> {s['end']:6.2f}   "
                  f"{s['dur']:5.2f}s  ({s['pct']:4.1f}%)")
        print(f"   {bar['note']}")
    else:
        print("\n## 段落条：这条片子没有（或没认出来）。分段要靠看帧 + 硬切位置推。")

    au = audio(src, dur, out) if spec["has_audio"] else None
    if au:
        print(f"\n## 声音")
        print(f"   起 {au['starts_at_s']}s（头部静默 {au['head_silence_s']}s）"
              f" · 止 {au['ends_at_s']}s（尾部静默 {au['tail_silence_s']}s）")
        for c in au["tempo_candidates"][:3]:
            print(f"   拍长 {c['lag_s']}s = {c['bpm']} BPM   r={c['r']}")
        print(f"   {au['tempo_note']}")

    if hard:
        periods = sorted({round(c["lag_s"], 2) for c in (au or {}).get("tempo_candidates", [])[:3]}
                         | {0.25, 0.4, 0.5})
        ba = beat_alignment([t for t, _ in hard], periods, dur)
        print(f"\n## 切点落拍（含零假设，容差 ±0.08s）")
        for r in ba:
            print(f"   拍格 {r['period_s']:.2f}s ({r['bpm']:6.1f} BPM)  "
                  f"实测 {r['actual_pct']:5.1f}%  随机期望 {r['random_expected_pct']:5.1f}%  "
                  f"{r['delta_pp']:+6.1f}pp  {r['verdict']}")
        print("   容差在密拍格上几乎不可证伪 —— 只看「实测」那一列会得出错误结论")

    st = stillness(src, dur, a.crop)
    if st:
        print(f"\n## 静止占比")
        print(f"   完全冻住 {st['frozen_pct']}%   动得太慢 {st['crawl_pct']}%   有动作 {st['live_pct']}%")
        print(f"   >=0.7s 的死停 {len(st['dead_runs'])} 处，合计 {st['dead_total_s']}s")
        for r in st["dead_runs"][:8]:
            print(f"      t={r['start']:6.1f}s 停 {r['dur']:4.1f}s")
        print(f"   {st['note']}")

    cr = colour_rhythm(src, dur, a.crop)
    print(f"\n## 色场逐秒（判「情绪段 / 讲解段」怎么交替）—— 完整数据在 report.json")
    for row in cr[:6]:
        print(f"   t={row['t']:3d}  mean{row['mean_rgb']}  高饱和 {row['saturated_pct']:5.1f}%  "
              f"亮 {row['light_pct']:5.1f}%  暗 {row['dark_pct']:5.1f}%")
    print("   ...")

    sheets = [] if a.no_sheets else contact_sheets(src, out, dur)
    if sheets:
        print(f"\n## 抽帧拼图 {len(sheets)} 张 —— **用图片工具真的打开看**，别只看文件名")
        for p in sheets:
            print(f"   {p}")

    report = {"spec": spec, "cuts": cl, "hard_cuts": hard, "segment_bar": bar,
              "audio": au, "beat_alignment": ba if hard else [], "stillness": st,
              "colour_rhythm": cr}
    (out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\n完整数据 -> {out / 'report.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
