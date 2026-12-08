#!/usr/bin/env python3
"""
按一张「保留表」把访谈原声剪成切片：出人声 wav、源→成片的时间映射、跟着映射走的字幕。

剪辑决定只写在保留表里（源时间区间 + 段落名），其余全由它算出来：
每段裁出来 → 保音高变速 → 接缝 6ms 淡入 / 8ms 淡出 → 拼接 → 高通 65Hz → 响度归一；
字幕按源时间写一次，自动切到每个保留段里、换算成成片时间。
**改剪辑只改保留表**，字幕、段落、波形、SRT 一起跟着变，不会有哪一处忘了改。

    python3 scripts/cut_interview.py edit.config.json

配置（路径相对配置文件所在目录）：

    {
      "source": "assets/context.wav",     原声（ffmpeg 读得了的都行）
      "source_offset": 3090,              可选：这个文件开头在整场录音里是第几秒，只用于记录出处
      "speed": 1.08,                      保音高变速；访谈 1.05–1.10 听不出来，再快就像快进
      "lead_in": 0.18, "outro_hold": 1.3, 片头留白 / 最后一句之后的静止，留给观众读完字幕
      "loudness": -16,                    人声积分响度（LUFS），访谈比音乐片低一点
      "keep": [
        {"start": 175.77, "end": 177.12, "scene": "hook", "hook": true},
        [37.42, 50.75, "question"],
        [52.04, 60.80, "framework"]
      ],
      "captions": "captions.tsv",         每行：源起 \\t 源止 \\t 第一行字幕 \\t 第二行字幕（可空）
      "bed": "bed.wav", "duck": 0.45,     可选：底乐，说话时压到 45%
      "fps": 30,
      "out": "out"
    }

保留表的规矩由代码强制，不靠自觉：
  · 非钩子段必须**按源时间顺序**、互不重叠 —— 重排就是在伪造一段没发生过的对话
  · 钩子段最多一个，只能放第一位（把后面的一句原话提到开头）
  · 每段至少 0.3 秒，短于这个的接缝听起来就是剪过的

产物（都在 out/ 下）：voice.wav（或 mix.wav）、edit.json（edits / captions / scenes / wave）、
subtitles.srt、audio-filter.txt。edit.json 就是渲染器要读的那一份。
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
MIN_SEG = 0.3


def load_keep(raw):
    segs = []
    for i, k in enumerate(raw):
        if isinstance(k, dict):
            s = dict(start=float(k["start"]), end=float(k["end"]), scene=str(k.get("scene", f"s{i}")), hook=bool(k.get("hook")))
        else:
            s = dict(start=float(k[0]), end=float(k[1]), scene=str(k[2] if len(k) > 2 else f"s{i}"), hook=False)
        if s["end"] - s["start"] < MIN_SEG:
            raise ValueError(f"第 {i + 1} 段只有 {s['end'] - s['start']:.2f}s，短于 {MIN_SEG}s 的段接缝必露")
        segs.append(s)
    hooks = [i for i, s in enumerate(segs) if s["hook"]]
    if len(hooks) > 1 or (hooks and hooks[0] != 0):
        raise ValueError("钩子段最多一个，而且只能放在第一位")
    body = [s for s in segs if not s["hook"]]
    for a, b in zip(body, body[1:]):
        if b["start"] < a["end"]:
            raise ValueError(f"保留段 {a['start']}–{a['end']} 之后接 {b['start']}–{b['end']}：顺序倒了或重叠了。"
                             "访谈切片不许重排原话，要提前一句只能用一个 hook 段")
    return segs


def load_captions(path: Path):
    rows = []
    for n, line in enumerate(path.read_text().splitlines(), 1):
        if not line.strip():
            continue
        parts = line.split("\t")
        if len(parts) < 3:
            raise ValueError(f"{path.name}:{n} 至少要 起 / 止 / 字幕 三列（tab 分隔）")
        rows.append((float(parts[0]), float(parts[1]), parts[2], parts[3] if len(parts) > 3 else ""))
    return rows


def plan(cfg):
    speed = float(cfg.get("speed", 1.0)); lead = float(cfg.get("lead_in", 0.18)); hold = float(cfg.get("outro_hold", 1.3))
    off = float(cfg.get("source_offset", 0))
    segs = load_keep(cfg["keep"])
    caps = cfg.get("_captions", [])
    edits, captions, clock = [], [], lead
    for s in segs:
        end = clock + (s["end"] - s["start"]) / speed
        edits.append(dict(start=s["start"], end=s["end"], outStart=round(clock, 6), outEnd=round(end, 6), scene=s["scene"], hook=s["hook"]))
        for x, y, l1, l2 in caps:
            u, v = max(s["start"], x), min(s["end"], y)
            if v - u > 0.05:    # 擦边不到 50ms 的不算这段的字幕
                captions.append(dict(start=round(clock + (u - s["start"]) / speed, 6), end=round(clock + (v - s["start"]) / speed, 6),
                                     line1=l1, line2=l2, sourceStart=round(off + u, 3), sourceEnd=round(off + v, 3)))
        clock = end
    scenes = []
    for e in edits:
        if scenes and scenes[-1]["id"] == e["scene"]:
            scenes[-1]["end"] = e["outEnd"]
        else:
            scenes.append(dict(id=e["scene"], start=e["outStart"], end=e["outEnd"]))
    scenes[0]["start"] = 0.0
    duration = round(clock + hold, 6)
    scenes.append(dict(id="outro", start=round(clock, 6), end=duration))
    return dict(duration=duration, speed=speed, edits=edits, captions=captions, scenes=scenes)


def audio_filter(p, loudness):
    f, sp = [], p["speed"]
    for i, e in enumerate(p["edits"]):
        d = (e["end"] - e["start"]) / sp
        tempo = f",atempo={sp}" if abs(sp - 1) > 1e-9 else ""
        f.append(f"[0:a]atrim=start={e['start']}:end={e['end']},asetpts=PTS-STARTPTS{tempo},"
                 f"afade=t=in:d=0.006,afade=t=out:st={max(0, d - .008):.6f}:d=0.008[a{i}]")
    lead_ms = int(round(p["edits"][0]["outStart"] * 1000))
    f.append("".join(f"[a{i}]" for i in range(len(p["edits"]))) + f"concat=n={len(p['edits'])}:v=0:a=1,"
             f"highpass=f=65,loudnorm=I={loudness}:TP=-2:LRA=9,aresample={SR},adelay={lead_ms}|{lead_ms},"
             f"apad=whole_dur={p['duration']}[out]")
    # 别写成 apad,atrim=duration=…：ffmpeg 8.1.2 实测会短 0.16s，结尾留给观众读字幕的那段就被吃掉了
    return ";\n".join(f)


def read_wav(path):
    with wave.open(str(path)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
        return x.reshape(-1, w.getnchannels())


def write_wav(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def stamp(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def run(cfg_path: Path):
    root = cfg_path.parent
    cfg = json.loads(cfg_path.read_text())
    if cfg.get("captions"):
        cfg["_captions"] = load_captions(root / cfg["captions"])
    p = plan(cfg)
    out = root / cfg.get("out", "out"); out.mkdir(parents=True, exist_ok=True)
    flt = audio_filter(p, cfg.get("loudness", -16))
    (out / "audio-filter.txt").write_text(flt)
    voice = out / "voice.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(root / cfg["source"]), "-filter_complex_script", str(out / "audio-filter.txt"),
                    "-map", "[out]", "-ac", "2", "-ar", str(SR), str(voice)], check=True)
    v = read_wav(voice); final = voice
    if cfg.get("bed"):
        bed = read_wav(root / cfg["bed"])
        n = len(v); bed = np.pad(bed, ((0, max(0, n - len(bed))), (0, 0)))[:n]
        if bed.shape[1] == 1: bed = np.repeat(bed, 2, axis=1)
        gate = np.ones(n); duck = float(cfg.get("duck", 0.45))
        for c in p["captions"]:
            gate[int(c["start"] * SR):int(c["end"] * SR)] = duck
        gate = np.convolve(gate, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")   # 120ms 平滑，压/放都不咔哒
        final = out / "mix.wav"; write_wav(final, v + bed * gate[:, None])
    fps = int(cfg.get("fps", 30)); mono = v.mean(axis=1); wave_ = []
    for i in range(int(p["duration"] * fps) + 1):      # 每帧一个人声电平，渲染器拿去画音量条
        seg = mono[int(i * SR / fps):int((i + 1) * SR / fps)]
        wave_.append(round(float(min(1, np.sqrt(np.mean(seg ** 2)) * 6)), 4) if len(seg) else 0)
    p["wave"] = wave_
    p["audio"] = final.name
    (out / "edit.json").write_text(json.dumps(p, ensure_ascii=False, indent=1))
    (out / "subtitles.srt").write_text("\n".join(
        f"{i + 1}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{c['line1']}\n{c['line2']}\n" for i, c in enumerate(p["captions"])))
    return p


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__); return 2
    p = run(Path(sys.argv[1]).resolve())
    print(f"成片 {p['duration']:.3f}s · {len(p['edits'])} 段 · {len(p['captions'])} 条字幕 · {p['speed']}×")
    for s in p["scenes"]:
        print(f"  {s['start']:7.2f}–{s['end']:7.2f}  {s['id']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
