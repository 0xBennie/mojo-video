#!/usr/bin/env python3
"""Measure a music track so edit/music checkpoints can talk in seconds.

Prints JSON: duration, beat interval / BPM (with the half-time grid it was derived from),
strong-hit times, energy every 0.5 s and where the tail fade starts. These are signal
measurements for discussion with the user, not a judgement that the music fits.
Hit times are a quick estimate: on a real 129 BPM track they ran about 40 ms early against
earshot's timeline, so check final cut-to-beat sync with `earshot timeline` before telling the user it lands.

    python3 music_probe.py track.mp3 [--max-hits 24]
"""
import argparse, json, shutil, subprocess, sys
import numpy as np

SR = 22050
HOP = 256


def decode(path):
    if not shutil.which('ffmpeg'):
        raise SystemExit('ffmpeg not found')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768


def onset_envelope(x):
    n = 1024
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::HOP] if len(x) >= n else np.zeros((0, n))
    if not len(frames):
        return np.zeros(0)
    spec = np.abs(np.fft.rfft(frames * np.hanning(n), axis=1))[:, :60]  # below ~1.3 kHz: kick and bass
    flux = np.maximum(0, np.diff(spec, axis=0)).sum(axis=1)
    sd = flux.std()
    return (flux - flux.mean()) / sd if sd else flux * 0


def tempo(on):
    fps = SR / HOP
    lags = np.arange(int(0.25 * fps), int(1.5 * fps))
    lags = lags[lags < len(on) - 1]
    if not len(lags):
        return None
    ac = np.array([np.dot(on[:-l], on[l:]) / (len(on) - l) for l in lags])
    best = int(lags[int(np.argmax(ac))])
    grid = best
    half = best // 2
    # A strong half-time grid (every other beat) is common; report the beat, keep the grid.
    if best / fps > 0.75 and half in lags and ac[list(lags).index(half)] >= 0.5 * ac.max():
        best = half
    return best / fps, grid / fps


def frame_time(i):
    # flux[i] compares windows i and i+1; a hit peaks when it reaches the middle of window i+1.
    return ((i + 1) * HOP + 512) / SR


def strong_hits(on, interval, limit):
    fps = SR / HOP
    step = interval * fps  # float, so the grid does not drift over long tracks
    def grid(p):
        k, out = 0, []
        while int(round(p + k * step)) < len(on):
            out.append(int(round(p + k * step))); k += 1
        return out
    phase = max(range(max(1, int(step))), key=lambda p: sum(on[i] for i in grid(p)))
    return [round(frame_time(i), 2) for i in grid(phase)][:limit]


def energy(x, window=0.5):
    w = int(window * SR)
    out = []
    for i in range(0, len(x) - w + 1, w):
        rms = np.sqrt(np.mean(x[i:i + w] ** 2))
        out.append(round(20 * np.log10(rms + 1e-9), 1))
    return out


def fade_start(levels, window=0.5, drop_db=12.0):
    if not levels:
        return None
    ref = float(np.median(levels))
    for i in range(len(levels)):
        tail = levels[i:]
        if all(v < ref - drop_db for v in tail[1:]) and tail[0] < ref - drop_db / 2:
            return round(i * window, 2)
    return None


def probe(path, max_hits=24):
    x = decode(path)
    duration = len(x) / SR
    on = onset_envelope(x)
    t = tempo(on)
    levels = energy(x)
    result = {'file': path, 'duration': round(duration, 2), 'energy_db_every_0_5s': levels,
              'fade_starts_at': fade_start(levels), 'scope': 'signal measurement only; listening is still required'}
    if t:
        beat, grid = t
        result.update(beat_interval=round(beat, 3), bpm=round(60 / beat, 1), strong_grid_interval=round(grid, 3),
                      strong_hits=strong_hits(on, grid, max_hits))
        peak = int(np.argmax(levels)) if levels else None
        result['loudest_at'] = None if peak is None else round(peak * 0.5, 2)
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('audio')
    p.add_argument('--max-hits', type=int, default=24)
    a = p.parse_args()
    print(json.dumps(probe(a.audio, a.max_hits), ensure_ascii=False, indent=2))


if __name__ == '__main__':
    sys.exit(main())
