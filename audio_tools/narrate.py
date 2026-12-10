#!/usr/bin/env python3
"""narrate.py — narrate one story end to end.

The per-story driver. Given a script it:

    1. reads the script lines (plain text, or the Red Button markdown
       with --markdown),
    2. synthesizes narration audio via make_voice.py
       (provider picked by tts.py — edge-tts free default, Kokoro
       offline, ElevenLabs best),
    3. writes estimated word timings (audio/timings/<name>-words.json).

    python narrate.py --script scripts/red-button.txt --name red-button
    python narrate.py --script roblox-shorts-v3/scripts/red-button.md \\
        --markdown --name red-button --provider elevenlabs

TIMINGS ARE ESTIMATES. The timings file written here is built from a
pacing model — 205 words per minute (the SensBlox pace), word length
plus a pause after sentence ends and commas, scaled to the total —
not from the real audio. Captions cut on these timings will drift
from the real voice. Replace them with Whisper word alignment on the
real narration before the final render:

    whisper audio/narration.mp3 --model base --word_timestamps True \\
        --output_format json --output_dir audio/timings/

then convert the Whisper segments into [{word, start, end}] with the
same field names and re-run the caption step. Until then, every
timings file in audio/timings/ carries the ESTIMATE warning in its
companion README and must be treated as a stand-in.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from make_voice import make_voice  # noqa: E402

WPM = 205  # SensBlox pace: ~410 words in ~2 minutes


def read_script_lines(path: str, markdown: bool = False) -> list[str]:
    """Return the script's spoken lines, in order.

    Plain text: one line per line, blank lines dropped.
    Markdown (--markdown): lines under "## The script, as supplied",
    up to the next "## " heading, blank lines dropped.
    """
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    if markdown:
        match = re.search(r"## The script, as supplied\n(.*?)\n## ",
                          text, re.DOTALL)
        if not match:
            raise ValueError(
                f"{path}: could not find '## The script, as supplied'")
        text = match.group(1)
    lines = []
    for ln in text.splitlines():
        ln = ln.strip()
        if not ln:
            continue
        # Skip markdown furniture that is not spoken text.
        if ln.startswith(("#", "---", "|", ">")) or not re.search(r"[A-Za-z0-9]", ln):
            continue
        lines.append(ln)
    if not lines:
        raise ValueError(f"{path}: no script lines found")
    return lines


def clean_word(token: str) -> str:
    """Strip surrounding quotes/punctuation, keep internal apostrophes
    ("o'clock", "won't") and digits ("3", "200") as spoken."""
    word = token.strip('"\u201c\u201d')
    word = word.strip('.,:;!?')
    word = word.strip('"\u201c\u201d')
    return word


def tokenize(lines: list[str]) -> list[tuple[str, bool, bool]]:
    """Split lines into (word, sentence_end, comma_pause) triples."""
    out = []
    for line in lines:
        for token in line.split():
            word = clean_word(token)
            if not word or not re.search(r"[A-Za-z0-9]", word):
                continue  # punctuation-only token, never a spoken word
            sentence_end = bool(re.search(r'[.!?]["\u201d]*$', token)) \
                or token.endswith('...')
            comma_pause = token.rstrip('"').endswith((',', ':'))
            out.append((word, sentence_end, comma_pause))
    return out


def estimate_timings(words: list[tuple[str, bool, bool]],
                     wpm: float = WPM) -> list[dict]:
    """Pacing-model word timings: [{word, start, end}] in seconds.

    Word duration grows with word length; a pause follows sentence
    ends (0.18 s) and commas/colons (0.06 s); everything is scaled so
    the total is exactly len(words) / wpm minutes. ESTIMATES ONLY —
    see the module docstring.
    """
    raw = [0.16 + 0.022 * len(word) for word, _, _ in words]
    gaps = [0.18 if end else (0.06 if comma else 0.0)
            for _, end, comma in words]
    if gaps:
        gaps[-1] = 0.0
    total = round(len(words) / wpm * 60, 3)
    scale = total / sum(d + g for d, g in zip(raw, gaps))
    items, t = [], 0.0
    for (word, _, _), duration, gap in zip(words, raw, gaps):
        dur = duration * scale
        items.append({"word": word, "start": round(t, 3),
                      "end": round(t + dur, 3)})
        t += dur + gap * scale
    if items:
        items[-1]["end"] = total
    return items


def narrate(script_path: str, name: str, provider: str = "auto",
            voice_id: str | None = None, markdown: bool = False,
            wpm: float = WPM, audio_out: str | None = None,
            timings_out: str | None = None,
            skip_synthesis: bool = False) -> dict:
    """Run the full narration pipeline for one story.

    Returns {"lines", "words", "duration_s", "audio", "timings"}.
    With skip_synthesis=True only the timings file is written (useful
    when the narration already exists and only timings are needed).
    """
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    audio_out = audio_out or os.path.join(repo_root, "audio", "narration.mp3")
    timings_out = timings_out or os.path.join(
        repo_root, "audio", "timings", f"{name}-words.json")

    lines = read_script_lines(script_path, markdown=markdown)
    words = tokenize(lines)
    timings = estimate_timings(words, wpm)
    duration = timings[-1]["end"] if timings else 0.0

    if not skip_synthesis:
        make_voice(" ".join(lines), provider, voice_id, audio_out)
    os.makedirs(os.path.dirname(timings_out), exist_ok=True)
    with open(timings_out, "w", encoding="utf-8") as fh:
        json.dump(timings, fh, indent=2)
        fh.write("\n")
    # Provenance sidecar: the timings JSON itself must stay a bare
    # [{word, start, end}] list (engine/direct.mjs and mix.py parse
    # it as a list), so the ESTIMATED label lives here, next to it,
    # instead of inside the JSON. Any step that replaces these
    # timings with real Whisper / edge-tts WordBoundary alignment
    # must overwrite this file with method "MEASURED" and the
    # tool + audio file it was measured from.
    provenance_out = os.path.splitext(timings_out)[0] + ".provenance.json"
    with open(provenance_out, "w", encoding="utf-8") as fh:
        json.dump({
            "file": os.path.basename(timings_out),
            "method": "ESTIMATED",
            "model": f"pacing model, {wpm:g} wpm "
                     "(word length + sentence/comma pauses, "
                     "scaled to word count / wpm)",
            "source": "audio_tools/narrate.py estimate_timings — "
                      "NOT measured from audio",
            "words": len(words),
            "duration_s": duration,
            "warning": "ESTIMATED timings — captions cut on them will "
                       "drift from a real voice. Replace with real "
                       "Whisper word alignment (or edge-tts "
                       "WordBoundary events) on the real narration "
                       "before the final render.",
        }, fh, indent=2)
        fh.write("\n")
    print(f"narrate: {len(lines)} lines, {len(words)} words, "
          f"~{duration:.1f}s at {wpm:g} wpm (ESTIMATED timings)")
    print(f"narrate: timings -> {timings_out}")
    return {"lines": len(lines), "words": len(words), "duration_s": duration,
            "audio": audio_out, "timings": timings_out}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--script", required=True,
                        help="script file (plain text, or .md with --markdown)")
    parser.add_argument("--name", required=True,
                        help="story slug, used for the timings filename")
    parser.add_argument("--markdown", action="store_true",
                        help="parse the script from Red Button-style markdown")
    parser.add_argument("--provider", default="auto",
                        choices=["auto", "edge-tts", "kokoro", "elevenlabs"])
    parser.add_argument("--voice-id", default=None)
    parser.add_argument("--wpm", type=float, default=WPM)
    parser.add_argument("--audio-out", default=None)
    parser.add_argument("--timings-out", default=None)
    parser.add_argument("--skip-synthesis", action="store_true",
                        help="only write timings; do not synthesize audio")
    args = parser.parse_args(argv)
    try:
        narrate(args.script, args.name, args.provider, args.voice_id,
                args.markdown, args.wpm, args.audio_out, args.timings_out,
                args.skip_synthesis)
    except (RuntimeError, ValueError, OSError) as exc:
        print(f"narrate: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
