#!/usr/bin/env python3
"""measure_f0.py — mean/median fundamental frequency of a WAV file.

Small autocorrelation pitch tracker (numpy/scipy only, no librosa):
30 ms frames, 10 ms hop, F0 search 70-500 Hz, a frame counts as
voiced when its normalised autocorrelation peak is >= 0.5 and its
RMS is above the file's 20th percentile. Reports median/mean F0
over voiced frames plus the voiced fraction. Good enough to rank
voices by pitch; not a clinical pitch tracker.

    python3 tools/measure_f0.py file1.wav [file2.wav ...]
"""

from __future__ import annotations

import sys

import numpy as np
from scipy.io import wavfile


def load_mono(path: str) -> tuple[int, np.ndarray]:
    sr, data = wavfile.read(path)
    if data.ndim > 1:
        data = data.mean(axis=1)
    data = data.astype(np.float64)
    peak = np.max(np.abs(data))
    if peak > 0:
        data = data / peak
    return sr, data


def frame_f0(frame: np.ndarray, sr: int,
             fmin: float = 70.0, fmax: float = 500.0) -> tuple[float, float]:
    """Return (f0_hz, strength) for one frame, or (0.0, strength)."""
    frame = frame - frame.mean()
    frame = frame * np.hanning(len(frame))
    n = len(frame)
    corr = np.correlate(frame, frame, mode="full")[n - 1:]
    corr /= corr[0] + 1e-12
    min_lag = max(1, int(sr / fmax))
    max_lag = min(len(corr) - 1, int(sr / fmin))
    if max_lag <= min_lag:
        return 0.0, 0.0
    lag = min_lag + int(np.argmax(corr[min_lag:max_lag + 1]))
    strength = float(corr[lag])
    if strength < 0.5:
        return 0.0, strength
    # Parabolic interpolation around the peak for sub-sample accuracy.
    if 0 < lag < len(corr) - 1:
        a, b, c = corr[lag - 1], corr[lag], corr[lag + 1]
        denom = a - 2 * b + c
        if denom != 0:
            shift = 0.5 * (a - c) / denom
            lag = lag + float(np.clip(shift, -0.5, 0.5))
    return sr / lag, strength


def measure(path: str) -> dict:
    sr, data = load_mono(path)
    frame_len = int(0.030 * sr)
    hop = int(0.010 * sr)
    rms = []
    frames = []
    for start in range(0, len(data) - frame_len + 1, hop):
        frames.append(data[start:start + frame_len])
    rms = np.array([np.sqrt(np.mean(f ** 2)) for f in frames])
    thresh = np.percentile(rms, 20)
    f0s = []
    for f, r in zip(frames, rms):
        if r < thresh:
            continue
        f0, _ = frame_f0(f, sr)
        if f0 > 0:
            f0s.append(f0)
    f0s = np.array(f0s)
    return {
        "file": path,
        "duration_s": round(len(data) / sr, 2),
        "voiced_frames": int(len(f0s)),
        "voiced_frac": round(len(f0s) / max(1, len(frames)), 3),
        "median_f0_hz": round(float(np.median(f0s)), 1) if len(f0s) else None,
        "mean_f0_hz": round(float(np.mean(f0s)), 1) if len(f0s) else None,
    }


def main(argv: list[str]) -> int:
    if len(argv) < 2:
        print(__doc__)
        return 1
    for path in argv[1:]:
        try:
            m = measure(path)
            print(f"{m['file']}: dur={m['duration_s']}s voiced={m['voiced_frac']} "
                  f"median_F0={m['median_f0_hz']} Hz mean_F0={m['mean_f0_hz']} Hz")
        except Exception as exc:  # noqa: BLE001
            print(f"{path}: ERROR {exc}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
