#!/usr/bin/env python3
"""Re-sync scripts/red-button.json word timings to MEASURED timings.

Reads audio/timings/red-button-words.json (faster-whisper word
alignment on audio/narration.mp3, 265 words) and rewrites every
word start/end in scripts/red-button.json in place, in order.
The script's words, order, characters, cameras and staging are
NOT touched — only the times move.

Guarantees:
* 1:1 word match (normalised: case-insensitive, surrounding
  punctuation/quotes stripped) between the measured list and the
  source script; refuses to write on any mismatch, so a bad
  timings file can never silently shift the script.
* faceChanges (absolute times) are re-anchored to the measured
  start of the word they fell inside on the old scale — a face
  change is a word-boundary event, so it moves with its word.
* The old estimate timings are kept at
  scripts/red-button.prev-estimates.json for provenance.

After this, re-run tools/convert_red_button.py to rebuild
bounce/clips/red-button/plan.json from the measured times.

Usage: python3 tools/resync_timings.py
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "red-button.json"
MEASURED = ROOT / "audio" / "timings" / "red-button-words.json"
PROVENANCE = ROOT / "audio" / "timings" / "red-button-words.provenance.json"
BACKUP = ROOT / "scripts" / "red-button.prev-estimates.json"


def norm(word: str) -> str:
    return word.strip("\"'“”.,!?:;").lower()


def main() -> None:
    measured = json.loads(MEASURED.read_text())
    prov = json.loads(PROVENANCE.read_text()) if PROVENANCE.exists() else {}
    src = json.loads(SRC.read_text())

    script_words = [w for shot in src["shots"] for w in shot["words"]]
    if len(measured) != len(script_words):
        raise SystemExit(
            f"word-count mismatch: measured {len(measured)} vs script {len(script_words)} — refusing to re-sync")
    bad = [(i, m["word"], s["word"]) for i, (m, s) in enumerate(zip(measured, script_words))
           if norm(m["word"]) != norm(s["word"])]
    if bad:
        raise SystemExit(f"word mismatch at {len(bad)} positions, first 5: {bad[:5]} — refusing to re-sync")

    # Re-anchor faceChanges: each one moves to the measured start
    # of the word it fell inside on the old scale.
    anchors = {}
    for shot in src["shots"]:
        for c in shot.get("characters", []):
            for fc in c.get("faceChanges", []):
                at = fc["at"]
                word = next((w for w in shot["words"] if w["start"] <= at < w["end"]), None)
                if word is None:
                    raise SystemExit(
                        f"faceChange at {at}s (line {shot['line']}, {c['id']}) falls inside no word — refusing")
                anchors[id(fc)] = (word, at)

    shutil.copy(SRC, BACKUP)
    print(f"backed up estimate timings -> {BACKUP}")

    mi = 0
    for shot in src["shots"]:
        for w in shot["words"]:
            m = measured[mi]
            mi += 1
            w["start"], w["end"] = round(m["start"], 3), round(m["end"], 3)
        shot["start"] = shot["words"][0]["start"]
        shot["end"] = shot["words"][-1]["end"]
        shot["duration"] = round(shot["end"] - shot["start"], 3)
    for shot in src["shots"]:
        for c in shot.get("characters", []):
            for fc in c.get("faceChanges", []):
                word, old_at = anchors[id(fc)]
                fc["at"] = word["start"]
                print(f"  faceChange line {shot['line']} {c['id']}: {old_at}s -> {fc['at']}s "
                      f"(word '{word['word']}')")

    method = prov.get("method", "MEASURED")
    span = f"{measured[0]['start']:.2f}–{measured[-1]['end']:.2f}s"
    src["timings"] = {
        "wpm": round(len(measured) / (measured[-1]["end"] / 60), 1),
        "note": (f"{method}. Word timings from audio/timings/red-button-words.json "
                 f"(faster-whisper on audio/narration.mp3, {len(measured)} words, {span}). "
                 f"Two words repaired from a control run — see "
                 f"audio/timings/red-button-words.provenance.json repair_note."),
        "source": "audio/timings/red-button-words.json",
    }
    SRC.write_text(json.dumps(src, indent=2, ensure_ascii=False) + "\n")
    print(f"re-synced: {len(measured)} words, span {span} "
          f"(was 0.00–77.56s estimates) -> {SRC}")


if __name__ == "__main__":
    main()
