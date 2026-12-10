#!/usr/bin/env python3
"""sample_voicebank.py — generate one short voice sample per library
voicebank profile, into library/voicebanks/samples/.

Usage:
    python3 library/voicebanks/sample_voicebank.py --list
    python3 library/voicebanks/sample_voicebank.py --text "In this town, there is one big red button."
    python3 library/voicebanks/sample_voicebank.py --provider kokoro

Samples are generated, not stored: samples/ is not in the push
manifest. Default provider order is cheapest-first (edge-tts, kokoro,
elevenlabs) — the same order as audio_tools/voice.py list_profiles().

Honest labels: Kokoro / edge-tts voices are the closest young-male /
child-voice approximations on those providers. None of them is a real
child voice, and a sample is not an ElevenLabs 11v3 recording unless
the provider was elevenlabs with a real voice id.
"""
from __future__ import annotations

import argparse
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "audio_tools"))
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "samples")

DEFAULT_TEXT = "In this town, there is one big red button."


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--text", default=DEFAULT_TEXT)
    ap.add_argument("--provider", choices=["auto", "edge-tts", "kokoro", "elevenlabs"],
                    default="auto")
    ap.add_argument("--list", action="store_true", help="list profiles, no synthesis")
    args = ap.parse_args()

    try:
        from voice import list_profiles, character_profile  # noqa: PLC0415
    except Exception as e:  # noqa: BLE001
        print(f"cannot import audio_tools/voice.py: {e}")
        return 1

    print("== narrator profiles (cheapest first) ==")
    for p in list_profiles():
        print(f"  {p.provider:12s} {p.voice_id} — {p.description} {p.settings}")
    print("== per-character dialogue profiles ==")
    for name in ("Mia", "Mayor", "Stranger", "Grandma"):
        c = character_profile(name)
        print(f"  {c.name:10s} edge={c.edge_voice} {c.rate} {c.pitch} | kokoro={c.kokoro_voice}")
    if args.list:
        return 0

    os.makedirs(OUT_DIR, exist_ok=True)
    try:
        from make_voice import main as _unused  # noqa: F401,PLC0415 — import check only
    except Exception:
        pass
    # Synthesis goes through audio_tools/make_voice.py, one file per
    # narrator provider, so the sample set matches the real pipeline.
    import subprocess
    providers = ["edge-tts", "kokoro", "elevenlabs"] if args.provider == "auto" else [args.provider]
    for provider in providers:
        out = os.path.join(OUT_DIR, f"sample-{provider}.mp3")
        print(f"== {provider} -> {out} ==")
        r = subprocess.run([sys.executable,
                            os.path.join(ROOT, "audio_tools", "make_voice.py"),
                            "--text", args.text, "--provider", provider, "--out", out],
                           capture_output=True, text=True)
        print(r.stdout[-2000:] if r.stdout else "")
        if r.returncode != 0:
            print(f"  [FAILED] {provider}: {(r.stderr or '')[-500:]}")
            print("  (edge-tts fails in this VM — TLS / WebSocket blocked by egress;")
            print("   ElevenLabs fails without ELEVENLABS_API_KEY + a real voice id.")
            print("   Kokoro is the offline fallback that works here.)")
    print(f"\nSamples in {OUT_DIR} (generated, not stored in the repo).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
