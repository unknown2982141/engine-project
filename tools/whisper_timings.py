#!/usr/bin/env python3
"""whisper_timings.py — real word timings from real narration.

Runs faster-whisper (offline, CPU) on a narration MP3 with word
timestamps and writes the timings JSON in the repo's
[{word, start, end}] shape, plus a provenance sidecar saying
method MEASURED. This replaces the pacing-model ESTIMATED timings
that narrate.py writes — run it after every re-narration, before
the final render, so captions cut on measured word times.

    python3 tools/whisper_timings.py --audio audio/narration.mp3 \
        --name red-button [--model base]

Model: "base" by default (the model the timings README names).
"tiny" is faster but its word boundaries are rougher; "small"
is more accurate and slower. The model downloads once from
HuggingFace (~145 MB for base) into the HF cache.

Word cleaning matches narrate.py's tokenize(): surrounding
quotes/punctuation stripped, internal apostrophes kept
("o'clock", "won't"), numbers kept as digits ("3", "200").
Whisper sometimes merges/splits words differently from the
script; the output is the words Whisper actually heard, in
order — that is the point (captions must match the audio, not
the script). The script prints the word count and the first/last
words so a drift check against the script is one glance.

Requires: pip install faster-whisper (see audio_tools/README.md).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def clean_word(token: str) -> str:
    word = token.strip('"\u201c\u201d')
    word = word.strip('.,:;!?')
    word = word.strip('"\u201c\u201d')
    return word


def words_from_whisper(segments) -> list[dict]:
    """Flatten faster-whisper segments with word timestamps into
    [{word, start, end}]. Words Whisper heard but that clean to
    nothing (punctuation-only) are dropped; nothing is invented."""
    out = []
    for segment in segments:
        for w in segment.words or []:
            word = clean_word(w.word.strip())
            if not word or not re.search(r"[A-Za-z0-9]", word):
                continue
            out.append({"word": word,
                        "start": round(float(w.start), 3),
                        "end": round(float(w.end), 3)})
    # Whisper splits "o'clock" into "o" + "'clock": merge them back
    # into one word (start of "o", end of "'clock").
    merged: list[dict] = []
    for item in out:
        if (merged and item["word"] == "'clock"
                and merged[-1]["word"].lower() == "o"):
            merged[-1] = {"word": "o'clock",
                          "start": merged[-1]["start"],
                          "end": item["end"]}
        else:
            merged.append(item)
    return merged


_NUMBER_WORDS = {
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4",
    "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
    "ten": "10", "eleven": "11", "twelve": "12", "twenty": "20",
    "thirty": "30", "forty": "40", "fifty": "50", "sixty": "60",
    "seventy": "70", "eighty": "80", "ninety": "90",
    "hundred": "100", "thousand": "1000",
}


def _normalised(word: str) -> str:
    """Compare form: lowercase, number-words -> digits, grey->gray."""
    w = word.lower()
    return _NUMBER_WORDS.get(w, w).replace("grey", "gray")


def apply_script_spelling(words: list[dict], script_path: str,
                          markdown: bool = False) -> list[dict]:
    """Rewrite each measured word's spelling to the script's
    spelling (same word, same measured start/end).

    Whisper normalises what it hears: numbers come back as words
    ("six" for the spoken "6"), "grey" as "gray", sentence starts
    lowercased. The repo's caption rule is the script's spelling
    (digits where the script writes digits: 6, 3, 9, 200, 100;
    words where the script writes words: One/Two/Three steps).
    So when the measured word list aligns 1:1 with the script's
    word list (after the o'clock merge), each word takes the
    script's spelling and keeps its measured timing. When the
    lists do NOT align, the Whisper spellings are kept untouched
    and a warning is printed — timings must match the audio, so
    a spelling is never forced onto the wrong word.
    """
    sys.path.insert(0, os.path.join(REPO_ROOT, "audio_tools"))
    from narrate import read_script_lines, tokenize  # noqa: E402
    script_words = [w for w, _, _ in
                    tokenize(read_script_lines(script_path, markdown))]
    if len(script_words) != len(words):
        print(f"whisper-timings: WARNING script has {len(script_words)} "
              f"words but Whisper heard {len(words)} — keeping Whisper "
              f"spellings, times are still measured")
        return words
    mismatches = [(s, m["word"]) for s, m in zip(script_words, words)
                  if _normalised(s) != _normalised(m["word"])]
    if mismatches:
        print(f"whisper-timings: WARNING {len(mismatches)} words do not "
              f"align with the script after normalisation "
              f"(e.g. {mismatches[:3]}) — keeping Whisper spellings")
        return words
    return [{"word": s, "start": m["start"], "end": m["end"]}
            for s, m in zip(script_words, words)]


def run(audio: str, name: str, model_name: str,
        timings_out: str | None = None,
        script: str | None = None, markdown: bool = False) -> dict:
    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise RuntimeError(
            "faster-whisper is not installed: "
            "pip install --break-system-packages faster-whisper"
        ) from exc
    timings_out = timings_out or os.path.join(
        REPO_ROOT, "audio", "timings", f"{name}-words.json")
    print(f"whisper-timings: model={model_name} audio={audio}")
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio, word_timestamps=True,
                                      language="en")
    segments = list(segments)
    print(f"whisper-timings: detected language={info.language} "
          f"(p={info.language_probability:.2f}), "
          f"duration={info.duration:.1f}s")
    words = words_from_whisper(segments)
    if not words:
        raise RuntimeError("whisper returned no words with timestamps")
    if script:
        words = apply_script_spelling(words, script, markdown)
    os.makedirs(os.path.dirname(os.path.abspath(timings_out)), exist_ok=True)
    with open(timings_out, "w", encoding="utf-8") as fh:
        json.dump(words, fh, indent=2)
        fh.write("\n")
    provenance_out = os.path.splitext(timings_out)[0] + ".provenance.json"
    with open(provenance_out, "w", encoding="utf-8") as fh:
        json.dump({
            "file": os.path.basename(timings_out),
            "method": "MEASURED",
            "model": f"faster-whisper {model_name} "
                     "(word_timestamps=True, cpu int8)",
            "source": f"measured from {os.path.basename(audio)} "
                      "with faster-whisper word alignment",
            "words": len(words),
            "duration_s": words[-1]["end"],
            "warning": "",
        }, fh, indent=2)
        fh.write("\n")
    print(f"whisper-timings: {len(words)} words, "
          f"{words[0]['word']}@{words[0]['start']}s .. "
          f"{words[-1]['word']}@{words[-1]['end']}s")
    print(f"whisper-timings: timings -> {timings_out}")
    print(f"whisper-timings: provenance -> {provenance_out}")
    return {"words": len(words), "duration_s": words[-1]["end"],
            "timings": timings_out}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audio", required=True,
                        help="narration audio file (e.g. audio/narration.mp3)")
    parser.add_argument("--name", required=True,
                        help="story slug, used for the timings filename")
    parser.add_argument("--model", default="base",
                        help="faster-whisper model (default: base)")
    parser.add_argument("--timings-out", default=None)
    parser.add_argument("--script", default=None,
                        help="script file: when given, each measured word "
                             "takes the script's spelling (digits/case) "
                             "while keeping its measured time")
    parser.add_argument("--markdown", action="store_true",
                        help="parse --script from Red Button-style markdown")
    args = parser.parse_args(argv)
    try:
        run(args.audio, args.name, args.model, args.timings_out,
            args.script, args.markdown)
    except (RuntimeError, ValueError, OSError) as exc:
        print(f"whisper-timings: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
