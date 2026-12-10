#!/usr/bin/env python3
"""tts.py — small voice picker for the Roblox Shorts engine.

Picks *which* text-to-speech provider to use for narration. It does not
synthesize anything itself; synthesis lives in make_voice.py.

Provider ladder (cheapest first, best last — same shape as the
Cocajola town-story-engine audio tools):

    1. edge-tts  — Microsoft voices over the network, free, no account.
                   Default when it is installed. Needs internet.
    2. kokoro    — Kokoro TTS, free, runs offline on this machine.
                   Needs the ``kokoro`` package installed.
    3. elevenlabs — ElevenLabs, best quality, free tier ~10 min/month.
                   Needs ELEVENLABS_API_KEY (see keys.env / keys.example.env).

No API key is hard-coded anywhere in this file or repo. Keys come from
the environment or from keys.env at the repo root, and are never committed.

Usage:
    from tts import pick_voice, Provider
    choice = pick_voice(prefer="auto")   # -> VoiceChoice
    print(choice.provider, choice.voice_id, choice.reason)
"""

from __future__ import annotations

import os
import shutil
import sys
from dataclasses import dataclass
from enum import Enum


class Provider(str, Enum):
    EDGE_TTS = "edge-tts"
    KOKORO = "kokoro"
    ELEVENLABS = "elevenlabs"


@dataclass(frozen=True)
class VoiceChoice:
    """One picked provider + voice, with a human-readable reason."""
    provider: Provider
    voice_id: str
    reason: str


# Default voice ids per provider. See voice.py for the full profiles and
# what each voice is meant to sound like.
DEFAULT_VOICES = {
    Provider.EDGE_TTS: "en-US-ChristopherNeural",
    Provider.KOKORO: "af_bella",
    Provider.ELEVENLABS: "11v3-young-boy",  # placeholder id: set a real
    # ElevenLabs voice id in voice.py / keys.env; see voice.py.
}


def _edge_tts_available() -> bool:
    if shutil.which("edge-tts") is not None:
        return True
    try:
        import edge_tts  # noqa: F401
        return True
    except ImportError:
        return False


def _kokoro_available() -> bool:
    try:
        import kokoro  # noqa: F401
        return True
    except ImportError:
        return False


def _elevenlabs_key() -> str | None:
    """Read the ElevenLabs key from the environment, or from keys.env
    at the repo root (KEY=VALUE lines). Returns None when absent."""
    key = os.environ.get("ELEVENLABS_API_KEY")
    if key:
        return key
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    keys_env = os.path.join(repo_root, "keys.env")
    try:
        with open(keys_env, encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                name, value = line.split("=", 1)
                if name.strip() == "ELEVENLABS_API_KEY":
                    return value.strip().strip('"').strip("'") or None
    except FileNotFoundError:
        pass
    return None


def available_providers() -> dict[Provider, str]:
    """Map each usable provider to a one-line note on why it is usable."""
    out: dict[Provider, str] = {}
    if _edge_tts_available():
        out[Provider.EDGE_TTS] = "edge-tts installed"
    if _kokoro_available():
        out[Provider.KOKORO] = "kokoro package installed"
    if _elevenlabs_key():
        out[Provider.ELEVENLABS] = "ELEVENLABS_API_KEY present"
    return out


def pick_voice(prefer: str = "auto", voice_id: str | None = None) -> VoiceChoice:
    """Pick a narration provider.

    prefer: "auto" (cheapest usable first), or "edge-tts" / "kokoro" /
    "elevenlabs" to force one. Raises RuntimeError when the requested
    provider is not usable, with a message saying what is missing.
    """
    available = available_providers()
    order = [Provider.EDGE_TTS, Provider.KOKORO, Provider.ELEVENLABS]

    if prefer != "auto":
        try:
            wanted = Provider(prefer)
        except ValueError:
            raise ValueError(
                f"unknown provider {prefer!r}; want one of "
                f"{[p.value for p in Provider]}"
            ) from None
        if wanted not in available:
            hints = {
                Provider.EDGE_TTS: "install it with: pip install edge-tts",
                Provider.KOKORO: "install it with: pip install kokoro",
                Provider.ELEVENLABS: "set ELEVENLABS_API_KEY in keys.env "
                "(see keys.example.env) or in the environment",
            }
            raise RuntimeError(
                f"provider {wanted.value!r} is not usable: {hints[wanted]}"
            )
        return VoiceChoice(wanted, voice_id or DEFAULT_VOICES[wanted],
                           f"explicitly requested; {available[wanted]}")

    for provider in order:
        if provider in available:
            return VoiceChoice(provider, voice_id or DEFAULT_VOICES[provider],
                               f"cheapest usable provider; {available[provider]}")
    raise RuntimeError(
        "no TTS provider is usable. Do one of these:\n"
        "  - pip install edge-tts   (free Microsoft voices, no account)\n"
        "  - pip install kokoro     (free offline TTS)\n"
        "  - set ELEVENLABS_API_KEY in keys.env (see keys.example.env)"
    )


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    prefer = argv[0] if argv else "auto"
    try:
        choice = pick_voice(prefer)
    except (RuntimeError, ValueError) as exc:
        print(f"tts: {exc}", file=sys.stderr)
        return 1
    print(f"provider: {choice.provider.value}")
    print(f"voice:    {choice.voice_id}")
    print(f"reason:   {choice.reason}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
