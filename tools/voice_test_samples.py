#!/usr/bin/env python3
"""voice_test_samples.py — generate short Kokoro samples for voice comparison.

Generates the first ~10 s of the Red Button narration (lines 1-3,
31 words) in several candidate voices at speed 1.05, as 24 kHz WAV,
plus a pitch-shifted variant of the best female voice via ffmpeg
rubberband (duration-preserving). Used to pick the narrator voice
closest to a young storyteller / child voice, measured by mean F0.

    python3 tools/voice_test_samples.py [--out DIR]

No network, no keys. Kokoro only.
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAMPLE_TEXT = (
    "In this town, there is one big red button. "
    "It sits on a pole in the middle of the square. "
    "Once a year, at exactly 6 o'clock, everyone gathers around it."
)

# (voice_id, lang_code, note)
CANDIDATES = [
    ("am_adam", "a", "baseline — old narrator, young adult male (replaced 2026-12-10)"),
    ("af_bella", "a", "young female, bright"),
    ("af_sky", "a", "young female"),
    ("af_heart", "a", "young female, warm"),
    ("bf_alice", "b", "British female, higher"),
]


def synth(pipeline, text: str, voice: str, speed: float = 1.05):
    import numpy as np

    chunks = []
    for _, _, audio in pipeline(text, voice=voice, speed=speed):
        chunks.append(audio)
    if not chunks:
        raise RuntimeError(f"kokoro returned no audio for {voice}")
    return np.concatenate(chunks)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default=os.path.join(
        REPO_ROOT, "test-output", "voice-samples"))
    parser.add_argument("--speed", type=float, default=1.05)
    args = parser.parse_args(argv)

    from kokoro import KPipeline  # noqa: E402
    import soundfile as sf  # noqa: E402

    os.makedirs(args.out, exist_ok=True)
    pipelines: dict[str, object] = {}
    for voice, lang, note in CANDIDATES:
        if lang not in pipelines:
            print(f"loading Kokoro pipeline lang={lang} ...", flush=True)
            pipelines[lang] = KPipeline(lang_code=lang)
        audio = synth(pipelines[lang], SAMPLE_TEXT, voice, args.speed)
        path = os.path.join(args.out, f"sample-{voice}.wav")
        sf.write(path, audio, 24000)
        dur = len(audio) / 24000
        print(f"sample: {voice:10s} {dur:5.2f}s ({31 / dur * 60:5.1f} wpm) "
              f"-> {path}  [{note}]")

    # Pitch-shifted variant of af_bella: +4 semitones, duration kept.
    src = os.path.join(args.out, "sample-af_bella.wav")
    dst = os.path.join(args.out, "sample-af_bella-plus4st.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src,
                    "-af", "rubberband=pitch=1.2599",
                    dst], check=True)
    print(f"sample: af_bella+4st (rubberband pitch x1.2599) -> {dst}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
