#!/usr/bin/env python3
"""
把一个 X 账号发过的视频帖拉下来，按互动率排好，挑几条下载并出 contact sheet。

为什么要有这个：§2「对方没给参考片？自己去找」—— 主要产地是 X。手工做过两次，
两次都卡在同一个地方：**按播放量挑参考会挑错。** 实测某账号播放最高的三条
（47.8 万 / 29.9 万 / 12.6 万）互动率都低于 0.4%，大概率是投放买的量；
真正有人点赞转发的是两条播放只有 1.6 万和 3,450 的片子（互动率 3.2% / 13.4%）。
所以这里默认按**互动率**排，并把「高播放、低互动」单独标出来。

数据来自 fxtwitter 的公开接口，不需要登录，也不需要 key。只用 curl 和 ffmpeg。

    python3 scripts/fetch_x_videos.py SomeBrand                      # 只列表
    python3 scripts/fetch_x_videos.py SomeBrand --download 4 --out work/refs
    python3 scripts/fetch_x_videos.py SomeBrand --pages 6 --sort views

互动率 = (赞 + 转 + 回复 + 引用) / 播放。播放太少（默认 < 500）的不参与排名，
否则 3 个赞 / 40 播放会排第一。
"""
import argparse
import json
import statistics
import subprocess
import sys
import urllib.parse
from pathlib import Path

API = "https://api.fxtwitter.com/2/profile/{user}/statuses"
UA = "Mozilla/5.0"


def curl_json(url: str):
    out = subprocess.run(["curl", "-s", "-m", "30", "-A", UA, url], capture_output=True, text=True)
    if out.returncode != 0 or not out.stdout.strip():
        raise RuntimeError(f"请求失败：{url}")
    return json.loads(out.stdout)


def fetch(user: str, pages: int):
    posts, cursor = [], None
    for _ in range(pages):
        url = API.format(user=user) + "?count=50"
        if cursor:
            url += "&cursor=" + urllib.parse.quote(cursor)
        d = curl_json(url)
        batch = d.get("results") or []
        if not batch:
            break
        posts += batch
        c = d.get("cursor") or {}
        cursor = c.get("bottom") if isinstance(c, dict) else c
        if not cursor:
            break
    seen, uniq = set(), []
    for p in posts:
        if p.get("id") not in seen:
            seen.add(p.get("id")); uniq.append(p)
    return uniq


def video_rows(posts, min_views: int):
    rows = []
    for p in posts:
        vids = (p.get("media") or {}).get("videos") or []
        if not vids or p.get("reposted_by"):
            continue
        v = vids[0]
        mp4s = [f for f in (v.get("formats") or []) if f.get("container") == "mp4" and f.get("url")]
        best = max(mp4s, key=lambda f: f.get("bitrate") or 0)["url"] if mp4s else v.get("url")
        views = p.get("views") or 0
        eng = sum((p.get(k) or 0) for k in ("likes", "reposts", "retweets", "replies", "quotes"))
        rows.append({
            "id": p["id"], "url": p.get("url"), "date": (p.get("created_at") or "")[4:10],
            "views": views, "likes": p.get("likes") or 0,
            "eng_rate": (eng / views) if views >= min_views else None,
            "duration": round(v.get("duration") or 0, 1),
            "size": f'{v.get("width")}x{v.get("height")}',
            "text": (p.get("text") or "").replace("\n", " / ")[:80],
            "mp4": best,
        })
    return rows


def flag_paid(rows):
    """高播放、低互动：播放 ≥ 中位数 5 倍且互动率 < 0.4%。只是提示，不是结论。"""
    vs = [r["views"] for r in rows if r["views"]]
    med = statistics.median(vs) if vs else 0
    for r in rows:
        r["suspect_paid"] = bool(med and r["views"] >= 5 * med and r["eng_rate"] is not None and r["eng_rate"] < 0.004)


def contact_sheet(mp4: Path, out: Path, frames: int = 12):
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
                               capture_output=True, text=True).stdout or 0)
    if dur <= 0:
        return False
    # 本机 ffmpeg 可能不带 drawtext，所以不打时间码：12 帧均匀分布，第 i 格 ≈ i × 时长 / 12
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf",
                    f"fps={frames / dur:.5f},scale=480:-2,tile=4x{(frames + 3) // 4}:padding=4:color=gray",
                    "-frames:v", "1", str(out)], check=False)
    return out.exists()


def main() -> int:
    ap = argparse.ArgumentParser(description="拉一个 X 账号的视频帖，按互动率排序，可下载并出 contact sheet")
    ap.add_argument("user", help="账号名，不带 @")
    ap.add_argument("--pages", type=int, default=4, help="翻几页（每页约 20 条帖子）")
    ap.add_argument("--sort", choices=["eng", "views"], default="eng")
    ap.add_argument("--min-views", type=int, default=500)
    ap.add_argument("--download", type=int, default=0, help="下载排名前 N 条")
    ap.add_argument("--out", default="work/x-refs")
    a = ap.parse_args()

    posts = fetch(a.user, a.pages)
    rows = video_rows(posts, a.min_views)
    if not rows:
        print(f"@{a.user}：翻了 {len(posts)} 条帖子，没有视频帖。（账号名对吗？接口可能限流，稍后再试）")
        return 1
    flag_paid(rows)
    key = (lambda r: -(r["eng_rate"] if r["eng_rate"] is not None else -1)) if a.sort == "eng" else (lambda r: -r["views"])
    rows.sort(key=key)

    print(f"@{a.user}：{len(posts)} 条帖子里有 {len(rows)} 条视频，按{'互动率' if a.sort == 'eng' else '播放'}排序\n")
    print(f"{'#':>2}  {'日期':6} {'播放':>8} {'互动率':>7}  {'时长':>5}  {'画幅':9}  文案")
    for i, r in enumerate(rows, 1):
        er = f'{100 * r["eng_rate"]:.2f}%' if r["eng_rate"] is not None else "  —"
        tag = "  ⚠高播放低互动" if r["suspect_paid"] else ""
        print(f"{i:>2}  {r['date']:6} {r['views']:>8} {er:>7}  {r['duration']:>5}  {r['size']:9}  {r['text'][:46]}{tag}")
    n_paid = sum(r["suspect_paid"] for r in rows)
    if n_paid:
        print(f"\n{n_paid} 条高播放低互动：大概率是投放买的量，别按它的播放量判断片子好不好。")

    out = Path(a.out) / a.user
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1))
    for r in rows[:a.download]:
        mp4 = out / f"{r['id']}.mp4"
        if not mp4.exists():
            subprocess.run(["curl", "-sL", "-m", "300", "-o", str(mp4), r["mp4"]], check=False)
        ok = mp4.exists() and mp4.stat().st_size > 0 and contact_sheet(mp4, out / f"{r['id']}.jpg")
        print(f"  {'✓' if ok else '✗'} {mp4}")
    print(f"\n列表：{out / 'index.json'}")
    if a.download:
        print("下一步：打开 contact sheet 真的看一遍，再对选中的那条跑 measure_reference.py。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
