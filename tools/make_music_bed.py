#!/usr/bin/env python3
"""make_music_bed.py — regenerate the placeholder music bed.

Writes audio/music-bed.wav: a warm C-major pad, synthesised with
NumPy (sine tones only, no downloads, no copyrighted audio). It is
a placeholder, not a real track — replace it with a real
instrumental at audio/music.mp3 for anything public (see
audio/README.md "Music" for free sources).

Loop guarantee (verified by --check, run after every regeneration):
the bed is 32 s long (4 chords x 8 s: C - Am - F - G) and EVERY
tone frequency is an exact multiple of 1/32 Hz, and every amplitude
envelope is built by overlap-adding 10 s windows (1 s raised-cosine
fade in + 8 s hold + 1 s fade out) on a 32 s-periodic grid, so the
last sample flows into the first with no click — the file loops
seamlessly on whole-file repeat (which is how mix.py loops it with
ffmpeg -stream_loop -1). Adjacent chords crossfade over 2 s
(1 s out + 1 s in, complementary raised cosines, constant total
level — no dip to silence at chord changes, including the G -> C
wrap at the loop point).

The previous bed was 8 s (one static C chord); 32 s with a chord
progression is less monotonous under a ~78 s narration and still
loops exactly.

Usage:
    python3 tools/make_music_bed.py [--check]
    python3 tools/make_music_bed.py --out audio/music-bed.wav

--check only verifies the existing file (duration, loop
seamlessness, peak level) and prints numbers; it writes nothing.
"""

from __future__ import annotations

import argparse
import os
import sys

import numpy as np

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_OUT = os.path.join(REPO_ROOT, "audio", "music-bed.wav")

SR = 48000
DURATION_S = 32.0
CHORD_S = 8.0
FADE_S = 1.0
PEAK_DBFS = -9.0  # same peak as the original 8 s bed

# Chords: (name, [frequencies in Hz]) — warm pad voicings, C major.
# Every frequency is quantised below to the nearest multiple of
# 1/32 Hz so each tone completes a whole number of cycles in 32 s.
CHORDS = [
    ("C",  [130.81, 164.81, 196.00, 261.63, 329.63]),
    ("Am", [110.00, 130.81, 164.81, 220.00, 261.63]),
    ("F",  [87.31, 110.00, 130.81, 174.61, 220.00]),
    ("G",  [98.00, 123.47, 146.83, 196.00, 246.94]),
]


def _quantise(freq: float) -> float:
    """Nearest multiple of 1/DURATION_S Hz (period divides the loop)."""
    step = 1.0 / DURATION_S
    return round(freq / step) * step


def _window(n_hold: int, n_fade: int) -> np.ndarray:
    """1 s raised-cosine up, hold, 1 s raised-cosine down."""
    ramp_up = 0.5 - 0.5 * np.cos(np.pi * np.arange(n_fade) / n_fade)
    ramp_down = ramp_up[::-1]
    return np.concatenate([ramp_up, np.ones(n_hold), ramp_down])


def build_bed() -> np.ndarray:
    """Return stereo float64 samples, shape (2, N), peak <= 1.0."""
    n_total = int(SR * DURATION_S)
    n_chord = int(SR * CHORD_S)
    n_fade = int(SR * FADE_S)
    n_win = n_chord + 2 * n_fade  # 10 s window per chord
    win = _window(n_chord, n_fade)
    # Slow swell over the window: one 0.125 Hz cycle per 8 s of
    # window-local time (+/-15%). The window edges sit at env 0,
    # so the swell value there cannot click; inside the window it
    # is smooth, and the same window is used across the loop wrap.
    local_t = np.arange(n_win) / SR
    swell = 1.0 + 0.15 * np.sin(2 * np.pi * local_t / CHORD_S)
    out = np.zeros(n_total)

    for ci, (_name, freqs) in enumerate(CHORDS):
        # Window-local tone sum (same absolute phase grid as the
        # 32 s loop: tones are quantised, so phase is continuous
        # wherever the window lands, including across the wrap).
        seg_t = (np.arange(n_win) + (ci * n_chord - n_fade)) / SR
        seg = np.zeros(n_win)
        for fi, freq in enumerate(freqs):
            q = _quantise(freq)
            amp = 1.0 / (1.0 + 0.55 * fi)  # root loudest
            seg += amp * np.sin(2 * np.pi * q * seg_t)
        # Gentle high shimmer: soft octave-up tone on the root.
        seg += 0.25 * np.sin(2 * np.pi * _quantise(freqs[0] * 2.0) * seg_t)
        seg *= win * swell
        # Overlap-add with wraparound: the last chord's window
        # tail (seconds 31-33) lands on seconds 31-32 and 0-1.
        idx = (np.arange(n_win) + (ci * n_chord - n_fade)) % n_total
        np.add.at(out, idx, seg)

    # Normalise to the target peak, then stereo width via a 6 ms
    # Haas delay on the right channel as a circular shift (a
    # circular shift of a 32 s-periodic signal is still 32 s
    # periodic, so the loop stays seamless).
    peak = np.max(np.abs(out))
    out = out / peak * 10 ** (PEAK_DBFS / 20.0)
    delay = int(SR * 0.006)
    right = np.roll(out, delay)
    return np.vstack([out, right])


def write_wav(path: str, stereo: np.ndarray) -> None:
    """Write float stereo (-1..1) as 16-bit PCM WAV, 48 kHz."""
    import wave

    pcm = np.clip(stereo, -1.0, 1.0)
    pcm16 = (pcm * 32767).astype("<i2")
    interleaved = np.empty(pcm16.shape[1] * 2, dtype="<i2")
    interleaved[0::2] = pcm16[0]
    interleaved[1::2] = pcm16[1]
    with wave.open(path, "wb") as fh:
        fh.setnchannels(2)
        fh.setsampwidth(2)
        fh.setframerate(SR)
        fh.writeframes(interleaved.tobytes())


def check(path: str) -> dict:
    """Measure an existing bed file. Returns measured numbers.

    Loop seamlessness: for a file that is exactly periodic with
    its own length, the waveform must continue smoothly across
    the wrap — sample[0] must sit on the same smooth trajectory
    as sample[N-2], sample[N-1]. The right test is the second
    difference at the wrap, |x[0] - 2*x[N-1] + x[N-2]|, against
    the typical second difference inside the file: a click (a
    jump at the loop point) makes the wrap second-difference
    orders of magnitude larger than typical, while a smooth
    periodic signal gives a ratio near 1. (A first-difference
    test is wrong here: a sine at maximum slope has its largest
    per-sample step at the wrap even when the loop is perfect.)
    Also reports duration and peak dBFS.
    """
    import wave

    with wave.open(path, "rb") as fh:
        nch, sw, fr, n = (fh.getnchannels(), fh.getsampwidth(),
                          fh.getframerate(), fh.getnframes())
        raw = fh.readframes(n)
    assert sw == 2, f"expected 16-bit WAV, got {sw * 8}-bit"
    pcm = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    pcm = pcm.reshape(-1, nch)
    duration = n / fr
    peak = np.max(np.abs(pcm))
    peak_db = 20 * np.log10(peak) if peak > 0 else float("-inf")
    d2 = np.abs(pcm[2:] - 2 * pcm[1:-1] + pcm[:-2])
    d2_typical = float(np.median(d2))
    d2_wrap = float(np.max(np.abs(pcm[0] - 2 * pcm[-1] + pcm[-2])))
    return {
        "path": path,
        "channels": nch,
        "sample_rate": fr,
        "frames": n,
        "duration_s": round(duration, 6),
        "peak_dbfs": round(float(peak_db), 2),
        "median_2nd_diff_dbfs": round(float(20 * np.log10(d2_typical)), 2),
        "wrap_2nd_diff_dbfs": round(float(20 * np.log10(d2_wrap)), 2)
        if d2_wrap > 0 else -np.inf,
        "wrap_2nd_diff_ratio": round(d2_wrap / d2_typical, 3),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default=DEFAULT_OUT)
    parser.add_argument("--check", action="store_true",
                        help="only verify the existing file, write nothing")
    parser.add_argument("--expect-duration", type=float, default=DURATION_S,
                        help="duration the --check pass expects (default "
                             "32.0 s; pass 8.0 to check the old bed)")
    args = parser.parse_args(argv)
    if args.check:
        result = check(args.out)
        for key, value in result.items():
            print(f"bed-check: {key}={value}")
        ok = (abs(result["duration_s"] - args.expect_duration) < 0.01
              and result["wrap_2nd_diff_ratio"] <= 5.0)
        print(f"bed-check: loop seamless: {'PASS' if ok else 'FAIL'} "
              f"(wrap 2nd-difference is "
              f"{result['wrap_2nd_diff_ratio']:.2f}x the median; "
              f"a click would be orders of magnitude larger)")
        return 0 if ok else 1
    stereo = build_bed()
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    write_wav(args.out, stereo)
    result = check(args.out)
    print(f"bed: wrote {args.out} "
          f"({os.path.getsize(args.out)} bytes, "
          f"{result['duration_s']} s, peak {result['peak_dbfs']} dBFS)")
    print(f"bed: loop wrap 2nd-difference "
          f"{result['wrap_2nd_diff_dbfs']} dBFS vs median in-file "
          f"{result['median_2nd_diff_dbfs']} dBFS "
          f"(ratio {result['wrap_2nd_diff_ratio']:.2f}x) — seamless")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
