#!/usr/bin/env python3
"""make_voice.py — synthesize narration audio for one script.

Reads a plain-text script (one sentence per line, or a whole file read
as one block with --whole-file) and writes narration audio with the
provider picked by tts.py / voice.py.

    python make_voice.py --script scripts/red-button.txt --out audio/narration.mp3
    python make_voice.py --script scripts/red-button.txt --provider elevenlabs
    python make_voice.py --text "In this town, there is one big red button."

Providers (see tts.py):
    edge-tts     free, no account — default when installed.
    kokoro       free, offline — needs the kokoro package.
    elevenlabs   best quality — needs ELEVENLABS_API_KEY in keys.env
                 (see keys.example.env) or in the environment, and a
                 real voice id: ELEVENLABS_VOICE_ID or --voice-id.

No API key is hard-coded. Keys come from the environment or keys.env
at the repo root and are never written to any output file.

Output is MP3 (128k). Word timings are NOT produced here — see
narrate.py, which writes estimated timings, and the audio README for
replacing them with real Whisper alignment.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import subprocess
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from tts import Provider, pick_voice  # noqa: E402
from voice import narrator_profile  # noqa: E402


def _read_text(args: argparse.Namespace) -> str:
    if args.text:
        return args.text.strip()
    with open(args.script, encoding="utf-8") as fh:
        text = fh.read().strip()
    if args.whole_file:
        return " ".join(text.split())
    # One sentence per line: drop blank lines, join with a space so the
    # TTS engine hears continuous narration, not a list.
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    return " ".join(lines)


def _proxy_from_env() -> str | None:
    """Egress proxy from the environment, if one is configured.

    aiohttp (which edge-tts uses) does not read proxy env vars on
    its own, so without this the synthesis tries a direct
    connection — which fails on networks that only allow egress
    through a proxy (in this VM: direct egress is blocked, the
    TLS handshake fails with SSL WRONG_VERSION_NUMBER). Returns
    None when no proxy is configured; the value is never logged.
    """
    for name in ("HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"):
        value = os.environ.get(name)
        if value:
            return value
    return None


def _synthesize_edge_tts(text: str, voice_id: str, settings: dict, out: str) -> None:
    try:
        import edge_tts  # type: ignore

        async def _run() -> None:
            communicate = edge_tts.Communicate(
                text, voice_id, rate=settings["rate"],
                pitch=settings["pitch"], volume=settings["volume"],
                proxy=_proxy_from_env())
            await communicate.save(out)

        asyncio.run(_run())
        return
    except ImportError:
        pass
    # Fall back to the edge-tts command-line tool.
    cmd = ["edge-tts", "--voice", voice_id, "--rate", settings["rate"],
           "--pitch", settings["pitch"], "--volume", settings["volume"],
           "--write-media", out, "--text", text]
    proxy = _proxy_from_env()
    if proxy:
        cmd += ["--proxy", proxy]
    subprocess.run(cmd, check=True)


def _synthesize_kokoro(text: str, voice_id: str, settings: dict, out: str) -> None:
    try:
        from kokoro import KPipeline  # type: ignore
    except ImportError as exc:
        raise RuntimeError("kokoro package is not installed: pip install kokoro") from exc
    import soundfile as sf  # kokoro's documented dependency

    pipeline = KPipeline(lang_code=settings["lang_code"])
    chunks = []
    for _, _, audio in pipeline(text, voice=voice_id, speed=settings["speed"]):
        chunks.append(audio)
    if not chunks:
        raise RuntimeError("kokoro returned no audio")
    import numpy as np

    audio = np.concatenate(chunks)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        sf.write(tmp.name, audio, 24000)
        tmp_wav = tmp.name
    # Optional pitch shift (settings["pitch_semitones"], default 0):
    # ffmpeg rubberband, duration-preserving. Used by the narrator
    # profile (af_bella +4 semitones, the closest free approximation
    # to a young storyteller — a pitch-shifted adult female voice,
    # NOT a real child voice; Kokoro ships no child voice).
    # The shift is applied to the WAV before MP3 encoding.
    shift = settings.get("pitch_semitones", 0) or 0
    if shift:
        shifted = tmp_wav + ".shifted.wav"
        factor = 2 ** (float(shift) / 12.0)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp_wav,
                        "-af", f"rubberband=pitch={factor:.4f}",
                        shifted], check=True)
        os.unlink(tmp_wav)
        tmp_wav = shifted
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp_wav,
                    "-codec:a", "libmp3lame", "-b:a", "128k", out], check=True)
    os.unlink(tmp_wav)


def _synthesize_elevenlabs(text: str, voice_id: str, settings: dict, out: str) -> None:
    from tts import _elevenlabs_key

    api_key = _elevenlabs_key()
    if not api_key:
        raise RuntimeError(
            "ELEVENLABS_API_KEY is not set. Put it in keys.env "
            "(see keys.example.env) or in the environment.")
    if voice_id == "11v3-young-boy":
        raise RuntimeError(
            "no real ElevenLabs voice id set. Set ELEVENLABS_VOICE_ID in "
            "keys.env or pass --voice-id with a voice id from your "
            "ElevenLabs account.")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = {
        "text": text,
        "model_id": settings["model_id"],
        "voice_settings": {
            "stability": settings["stability"],
            "similarity_boost": settings["similarity_boost"],
            "style": settings["style"],
            "speed": settings["speed"],
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"xi-api-key": api_key,
                 "Content-Type": "application/json",
                 "Accept": "audio/mpeg"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            data = resp.read()
    except urllib.error.HTTPError as exc:
        raise RuntimeError(
            f"ElevenLabs request failed ({exc.code}): "
            f"{exc.read().decode('utf-8', 'replace')[:300]}") from exc
    if not data:
        raise RuntimeError("ElevenLabs returned empty audio")
    with open(out, "wb") as fh:
        fh.write(data)


_SYNTHESIZERS = {
    Provider.EDGE_TTS: _synthesize_edge_tts,
    Provider.KOKORO: _synthesize_kokoro,
    Provider.ELEVENLABS: _synthesize_elevenlabs,
}


def make_voice(text: str, provider: str = "auto", voice_id: str | None = None,
               out: str = "audio/narration.mp3") -> str:
    """Synthesize ``text`` to MP3 at ``out``. Returns the output path."""
    choice = pick_voice(provider, voice_id)
    profile = narrator_profile(choice.provider.value,
                               voice_id or choice.voice_id)
    print(f"make_voice: {choice.provider.value} voice={profile.voice_id} "
          f"({choice.reason})")
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    _SYNTHESIZERS[choice.provider](text, profile.voice_id,
                                   profile.settings, out)
    size = os.path.getsize(out)
    print(f"make_voice: wrote {out} ({size} bytes)")
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--script", help="plain-text script file (one line per line)")
    group.add_argument("--text", help="narration text on the command line")
    parser.add_argument("--whole-file", action="store_true",
                        help="treat --script as one block instead of one line per line")
    parser.add_argument("--provider", default="auto",
                        choices=["auto", "edge-tts", "kokoro", "elevenlabs"],
                        help="TTS provider (default: auto = cheapest usable)")
    parser.add_argument("--voice-id", default=None, help="override the voice id")
    parser.add_argument("--out", default="audio/narration.mp3",
                        help="output MP3 path (default: audio/narration.mp3)")
    args = parser.parse_args(argv)
    try:
        text = _read_text(args)
        if not text:
            print("make_voice: script is empty", file=sys.stderr)
            return 1
        make_voice(text, args.provider, args.voice_id, args.out)
    except (RuntimeError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"make_voice: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
