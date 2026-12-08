#!/usr/bin/env python3
"""
按时间点合成音效 + 简单律动，母带到 −14 LUFS。纯 numpy/scipy 合成，不用任何下载素材。

为什么要有这个：做过的 8 支片子，每支都有一份自己的音效脚本，每份都重写了一遍
put / noise / whoosh / riser / kick，响度也各推各的。这里把它们收成一份。
它是**临时音轨**：审片时有节奏、有打点，正式版仍然要换授权音乐（SKILL.md §4.4）。

两种用法：

1. 写一张 cue 表（JSON），一条命令出 wav：

       python3 scripts/sfx.py cues.json out.wav

   {"duration": 14, "cues": [
       {"at": 2.32, "kind": "click", "g": 0.35},
       {"at": 2.56, "kind": "whoosh", "d": 0.5, "up": false},
       {"at": 7.94, "kind": "ping"},
       {"at": 10.0, "kind": "boom", "level": 2}],
    "pulse": {"from": 2.8, "to": 11.6, "bpm": 120}}

   **cue 的 at 是它该「打到」的那一刻。** whoosh 和 riser 会提前开始，峰值落在 at 上。

2. 在自己的脚本里 import，cue 写成代码（时间从你的 timing 表里读，别复制常量）：

       from sfx import Mix
       m = Mix(14.0)
       m.click(2.32, .35); m.whoosh(2.56, .5, up=False)
       m.write("out.wav")

母带：分轨（鼓 / 贝斯 / 音乐 / 音效）→ 底鼓侧链压贝斯和铺底 → 前视限幅 →
二分找推子，使 ffmpeg 读数落在 −14 LUFS ±0.5（片子越短偏差越大，6 秒实测 −13.6），
wav 真峰 ≤ −1.8 dBTP（AAC 编码后约 −1.2）。回归测试：`test_sfx.py`。
"""
import json
import sys
import wave

import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, lfilter, resample_poly, sosfilt

SR = 48000
# 本文件的 BS.1770 实现比 ffmpeg loudnorm/ebur128 读数高约 0.37 LU（实测），按 ffmpeg 读数对齐
LUFS_OFFSET_VS_FFMPEG = 0.37


def tt(d):
    return np.arange(int(SR * d)) / SR


class Mix:
    def __init__(self, duration: float, seed: int = 7):
        self.N = int(SR * duration) + 1
        self.rng = np.random.default_rng(seed)
        self.bus = {k: np.zeros((2, self.N)) for k in ("drums", "bass", "music", "fx")}
        self.kicks = []

    # ── 底层 ──────────────────────────────────────────────────────
    def put(self, bus, at, sig, g=1.0, pan=0.0):
        k = int(round(at * SR)); lo = max(0, k); n = min(len(sig) - (lo - k), self.N - lo)
        if n <= 0:
            return
        s = sig[lo - k:lo - k + n] * g
        self.bus[bus][0, lo:lo + n] += s * np.sqrt(0.5 * (1 - pan)) * 1.414
        self.bus[bus][1, lo:lo + n] += s * np.sqrt(0.5 * (1 + pan)) * 1.414

    def noise(self, d):
        return self.rng.normal(0, 1, int(SR * d))

    @staticmethod
    def bp(x, lo, hi, order=2):
        return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)

    @staticmethod
    def hp(x, f, order=2):
        return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)

    @staticmethod
    def lp(x, f, order=2):
        return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)

    @staticmethod
    def sweep_lp(x, f0, f1):
        """随时间变化的一阶低通（f0→f1，指数走）"""
        n = len(x); f = f0 * (f1 / f0) ** (np.arange(n) / max(1, n - 1))
        a = np.exp(-2 * np.pi * f / SR); y = np.empty(n); acc = 0.0
        for i in range(n):
            acc = a[i] * acc + (1 - a[i]) * x[i]; y[i] = acc
        return y

    # ── 打点 ──────────────────────────────────────────────────────
    def tick(self, at, f=2400, g=0.18, d=0.03):
        t = tt(d); self.put("fx", at, np.sin(2 * np.pi * f * t) * np.exp(-t / (d / 5)), g)

    def click(self, at, g=0.3):
        t = tt(0.05)
        self.put("fx", at, (np.sin(2 * np.pi * 2400 * t) * 0.5 + self.hp(self.noise(0.05), 3000)) * np.exp(-90 * t), g)

    def ping(self, at, g=0.2, f=1318.5):
        t = tt(1.2)
        for m, a in ((1, 1), (1.5, .45), (2, .3)):
            self.put("fx", at, np.sin(2 * np.pi * f * m * t) * np.exp(-3.5 * t) * a, g)

    def whoosh(self, at, d=0.45, g=0.28, up=True, pan=0.0):
        x = self.noise(d); y = self.sweep_lp(x, 300, 8000) if up else self.sweep_lp(x, 8000, 300)
        self.put("fx", at - d * 0.7, y * np.sin(np.pi * tt(d) / d) ** 2, g, pan)

    def riser(self, at, d=1.0, g=0.3):
        """峰值落在 at：从 at - d 开始涨"""
        s = at - d; x = self.noise(d)
        self.put("fx", s, self.sweep_lp(x, 200, 10000) * (tt(d) / d) ** 2, g)
        t = tt(d); self.put("fx", s, np.sin(2 * np.pi * (180 * t + 1000 * t * t / (2 * d))) * (t / d) ** 2 * 0.22, g)

    def word_hit(self, at, g=0.5, pitch=220):
        """字砸进来：短的上扫气声 + 一记紧的打击"""
        self.whoosh(at, 0.2, 0.2)
        t = tt(0.18)
        self.put("fx", at, self.bp(self.noise(0.18), 1200, 9000) * np.exp(-30 * t)
                 + 0.6 * np.sin(2 * np.pi * pitch * t) * np.exp(-26 * t), g * 0.55)

    def slam(self, at, g=0.7):
        t = tt(0.9); ph = 2 * np.pi * (40 * t + (130 - 40) / 9 * (1 - np.exp(-9 * t)))
        self.put("fx", at, np.tanh(1.5 * np.sin(ph)) * np.exp(-4.5 * t), g)
        self.put("fx", at, self.bp(self.noise(0.14), 800, 7000) * np.exp(-tt(0.14) * 32), g * 0.55)

    def boom(self, at, level=1):
        """三级重音，1 < 2 < 3：越往后 sub 越饱和、越低越长；3 级叠 sub-drop。全片重音要逐级加重，别一样大"""
        level = min(3, max(1, int(level)))
        g, drive, dur = {1: (.68, 2.0, 1.0), 2: (.78, 3.2, 1.4), 3: (1.15, 7.0, 2.4)}[level]
        f0, f1, decay = {1: (85, 36, 3.2), 2: (95, 33, 2.2), 3: (110, 29, 1.3)}[level]
        t = tt(dur); ph = 2 * np.pi * (f1 * t + (f0 - f1) / 5 * (1 - np.exp(-5 * t)))
        body = np.tanh(drive * np.sin(ph)) / np.tanh(drive) * np.exp(-decay * t) * np.minimum(t / 0.002, 1)
        self.put("fx", at, body, g)
        self.put("fx", at, self.bp(self.noise(0.25), 300, 6000) * np.exp(-tt(0.25) * 30), g * 0.11)
        pre = self.noise(0.36); self.put("fx", at - 0.36, self.hp(pre, 2200) * (tt(0.36) / 0.36) ** 3, g * (0.12 + 0.05 * level))
        if level == 3:
            t2 = tt(1.6); ph2 = 2 * np.pi * np.cumsum(70 * (26 / 70) ** (t2 / 1.6)) / SR
            self.put("fx", at + 0.12, np.sin(ph2) * np.exp(-1.2 * t2) * np.minimum(t2 / 0.05, 1), 0.45)

    # ── 律动 ──────────────────────────────────────────────────────
    def kick(self, at, g=0.9):
        t = tt(0.5); ph = 2 * np.pi * (44 * t + (190 - 44) / 32 * (1 - np.exp(-32 * t)))
        body = np.tanh(1.6 * np.sin(ph) * np.exp(-6.5 * t)) * 0.9
        cl = self.hp(self.noise(0.5), 2500) * np.exp(-180 * t) * 0.5 + np.sin(2 * np.pi * 1800 * t) * np.exp(-260 * t) * 0.3
        self.put("drums", at, body + cl, g); self.kicks.append((at, g))

    def snare(self, at, g=0.35):
        t = tt(0.32)
        body = (np.sin(2 * np.pi * 190 * t) + 0.5 * np.sin(2 * np.pi * 330 * t)) * np.exp(-30 * t)
        nz = self.bp(self.noise(0.32), 1200, 8000) * (np.exp(-16 * t) + 0.12 * np.exp(-5 * t))
        self.put("drums", at, 0.5 * body + nz, g)

    def hat(self, at, g=0.07, pan=0.0, open_=False):
        d = 0.22 if open_ else 0.045; t = tt(d)
        self.put("drums", at, self.bp(self.noise(d), 6500, 15000) * np.exp(-t / (d / (2.5 if open_ else 4.5))), g, pan)

    def bass(self, at, f, d, g=0.22):
        t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t + 0.3 * k) / k for k in range(1, 9))
        env = np.minimum(t / 0.004, 1) * np.exp(-2.6 * t) * np.minimum((d - t) / 0.015, 1).clip(0)
        self.put("bass", at, np.tanh(1.4 * self.lp(x * env, 700)), g)

    def pad(self, at, freqs, d, g=0.05, cutoff=2200):
        t = tt(d); x = np.zeros(len(t))
        for f in freqs:
            for det in (-0.3, 0.3):
                x += sum(np.sin(2 * np.pi * (f + det) * k * t + k) / k for k in range(1, 6))
        env = np.minimum(t / 0.2, 1) * np.minimum((d - t) / 0.4, 1).clip(0)
        self.put("music", at, self.lp(x * env, cutoff), g / len(freqs))

    def pulse(self, start, end, bpm=120, g=0.6, root=55.0):
        """四拍底鼓 + 反拍贝斯 + 八分镲。审片用的最小律动，不是配乐"""
        beat = 60 / bpm; i = 0; t = start
        while t < end - 1e-6:
            if i % 4 == 0: self.kick(t, 0.66 * g)
            if i % 4 == 2: self.bass(t, root, beat * 0.48, 0.24 * g)
            if i % 8 == 4: self.snare(t, 0.28 * g)
            self.hat(t, (0.06 if i % 4 == 2 else 0.035) * g, pan=0.3 if i % 2 else -0.3)
            i += 1; t = start + i * beat / 4

    # ── 母带 ──────────────────────────────────────────────────────
    def _mix(self):
        duck = np.ones(self.N)
        for at, g in self.kicks:
            k = int(at * SR); n = min(int(0.22 * SR), self.N - k)
            if n > 0:
                duck[k:k + n] = np.minimum(duck[k:k + n], 1 - 0.55 * min(1, g) * np.exp(-tt(0.22)[:n] * 14))
        b = self.bus
        x = b["drums"] * 0.95 + b["bass"] * duck + b["music"] * (0.6 + 0.4 * duck) + b["fx"]
        idx = np.arange(self.N)
        return x * np.minimum(idx / SR / 0.01, 1) * np.minimum((self.N - idx) / SR / 0.6, 1)

    @staticmethod
    def lufs(x):
        """BS.1770-4 integrated loudness（48 kHz 系数）"""
        b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]
        b2, a2 = [1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]
        y = lfilter(b2, a2, lfilter(b1, a1, x, axis=1), axis=1)
        blk, hop = int(0.4 * SR), int(0.1 * SR)
        ms = np.array([np.sum(np.mean(y[:, i:i + blk] ** 2, axis=1)) for i in range(0, max(1, y.shape[1] - blk), hop)])
        lk = -0.691 + 10 * np.log10(ms + 1e-12)
        g1 = ms[lk > -70]
        if len(g1) == 0:
            return -np.inf
        rel = -0.691 + 10 * np.log10(g1.mean()) - 10
        return -0.691 + 10 * np.log10(ms[(lk > -70) & (lk > rel)].mean())

    @staticmethod
    def true_peak(x):
        return np.max(np.abs(resample_poly(x, 4, 1, axis=1)))

    @staticmethod
    def limit(x, ceil_db=-2.3):
        c = 10 ** (ceil_db / 20)
        g = np.minimum(1, c / np.maximum(np.max(np.abs(x), axis=0), 1e-9))
        g = minimum_filter1d(g, size=int(0.03 * SR) | 1, mode="nearest")   # 前后各 15ms 保持
        g = uniform_filter1d(g, size=int(0.012 * SR), mode="nearest")      # 平滑，不产生咔哒
        return x * g

    def master(self, target_lufs=-14.0, tp_db=-1.8):
        mix = self._mix()
        if not np.any(mix):
            raise ValueError("混音是空的：一条 cue 都没落进时长里")
        ceil = 10 ** (tp_db / 20)

        def run(drive):
            y = self.limit(mix * drive); tp = self.true_peak(y)
            return y * (ceil / tp) if tp > ceil else y

        target = target_lufs + LUFS_OFFSET_VS_FFMPEG
        lo, hi = 0.05, 40.0
        for _ in range(22):
            d = np.sqrt(lo * hi)
            if self.lufs(run(d)) < target: lo = d
            else: hi = d
        return run(np.sqrt(lo * hi))

    def write(self, path, target_lufs=-14.0, tp_db=-1.8):
        y = self.master(target_lufs, tp_db)
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(y.T, -1, 1) * 32767).astype("<i2").tobytes())
        return y


KINDS = {"tick", "click", "ping", "whoosh", "riser", "word_hit", "slam", "boom", "kick", "snare", "hat"}


def render_cues(spec: dict) -> Mix:
    m = Mix(float(spec["duration"]), int(spec.get("seed", 7)))
    for c in spec.get("cues", []):
        kind = c.get("kind")
        if kind not in KINDS:
            raise ValueError(f"不认识的 cue 类型 {kind!r}，可用：{sorted(KINDS)}")
        args = {k: v for k, v in c.items() if k not in ("kind", "at")}
        getattr(m, kind)(float(c["at"]), **args)
    p = spec.get("pulse")
    if p:
        m.pulse(float(p["from"]), float(p["to"]), float(p.get("bpm", 120)), float(p.get("g", 0.6)))
    return m


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__); return 2
    spec = json.loads(open(sys.argv[1]).read())
    m = render_cues(spec)
    y = m.write(sys.argv[2])
    print(f"{sys.argv[2]}  {spec['duration']}s  {len(spec.get('cues', []))} 个 cue  "
          f"LUFS≈{m.lufs(y) - LUFS_OFFSET_VS_FFMPEG:.2f}（ffmpeg 口径）  真峰 {20 * np.log10(m.true_peak(y)):.2f} dBTP")
    return 0


if __name__ == "__main__":
    sys.exit(main())
