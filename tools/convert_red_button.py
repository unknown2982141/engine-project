#!/usr/bin/env python3
"""Convert scripts/red-button.json (30 lines, 265 words) into the
clip plan bounce/clips/red-button/plan.json.

Fixes QA B2 + B3 in one pass, without touching a word of the
user's script or its word timings:

* B2 — the old clip plan carried casting only as `whoStandsWhere`
  strings, which nothing parsed, so the render was an empty square.
  The source script already has structured `characters` per shot
  (and `cast` at the top); this converter carries them through,
  translating a `crowd` character entry into the renderer's
  `sentence.crowd` ({count, face}) — the renderer builds the crowd
  as an arc of up to --crowd-max (40) visible members.
* B3 — the old plan had one shot per line (6-11 words), but lint
  demands one shot per 2-5-word phrase. Each line is split into
  <=5-word phrases at clause breaks, exactly like the director's
  phrasesForLine (engine/direct.mjs), but on the timed word list
  so every sub-shot's start/end are exact word boundaries from
  audio/timings/red-button-words.json. Script words, order and
  timings are unchanged; the shot count goes 30 -> ~60.

Camera enrichment: the source shots name only a preset. The
converter adds the preset's move, lens (from assets/sets.mjs),
angle and light, and a targetCharacter for person presets
(medium/close/closeHands/low) so the renderer's camera standoff
can aim at the subject instead of the button origin.

Staging fixes applied here (positions are the plan's, not the
set's): the baker moves with the sign to [-1.3, 0, 3.3]
(sign moved in assets/sets.mjs, QA P1).

Usage: python3 tools/convert_red_button.py
Writes bounce/clips/red-button/plan.json (backs the previous
plan up to plan.30line.json first).
"""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "red-button.json"
DST = ROOT / "bounce" / "clips" / "red-button" / "plan.json"

# Mirror of assets/sets.mjs CAMERA_PRESETS (move/moveEnd/lens/angle).
PRESETS = {
    "wide":        {"move": "static", "lensMm": 24, "angle": "low, eye-level"},
    "wideHigh":    {"move": "static", "lensMm": 24, "angle": "high, looking down"},
    "medium":      {"move": "static", "lensMm": 35, "angle": "eye-level"},
    "close":       {"move": "static", "lensMm": 50, "angle": "eye-level"},
    "closeHands":  {"move": "static", "lensMm": 50, "angle": "low, eye-level"},
    "low":         {"move": "static", "lensMm": 35, "angle": "low, ground level"},
    "pushIn":      {"move": "push-in", "moveEnd": [0, 1.4, 3.5], "lensMm": 35, "angle": "eye-level"},
    "slowCreep":   {"move": "slow-creep", "moveEnd": [0, 1.5, 5], "lensMm": 35, "angle": "eye-level"},
    "fastPush":    {"move": "fast-push", "moveEnd": [0, 1.5, 2.5], "lensMm": 50, "angle": "eye-level"},
    "drift":       {"move": "drift", "moveEnd": [5, 1.6, 5], "lensMm": 28, "angle": "eye-level"},
    "towerClose":  {"move": "static", "lensMm": 50, "angle": "low, looking up"},
    "fountainClose": {"move": "static", "lensMm": 24, "angle": "low, eye-level"},
    "signClose":   {"move": "static", "lensMm": 50, "angle": "eye-level"},
}
PERSON_PRESETS = {"medium", "close", "closeHands", "low"}
CLAUSE_END = re.compile(r"[:,;—]$|[.?!]['\"”)]?$")


def split_words(words):
    """Split a timed word list into phrases of <= 5 words, breaking
    at clause ends (comma/period/...) once a phrase has >= 3 words,
    or at 5 words. Mirrors direct.mjs phrasesForLine, but keeps
    the timed word objects so boundaries stay exact."""
    phrases, cur = [], []
    for w in words:
        cur.append(w)
        text = w["word"]
        if len(cur) >= 5:
            phrases.append(cur)
            cur = []
        elif len(cur) >= 3 and (CLAUSE_END.search(text) or text == "and"):
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)
    # A trailing 1-word phrase reads as a stutter cut; merge it back
    # into the previous phrase when that stays <= 5 words.
    if len(phrases) > 1 and len(phrases[-1]) == 1 and len(phrases[-2]) < 5:
        phrases[-2].extend(phrases.pop())
    return phrases


def main():
    src = json.loads(SRC.read_text())
    shots = src["shots"]

    # The baker stands at the sign; the sign moved (QA P1).
    baker_pos = [-1.3, 0, 3.3]

    sentences = []
    shot_id = 0
    for shot in shots:
        preset = shot["camera"]["preset"]
        p = PRESETS[preset]
        light = ("night, street lamps warm" if shot["set"] == "town-square-night"
                 else "red sky, low red light" if shot["set"] == "town-square-red-sky"
                 else "day, warm sun")
        named = [c for c in shot.get("characters", []) if c["id"] != "crowd"]
        crowd_entry = next((c for c in shot.get("characters", []) if c["id"] == "crowd"), None)
        # The phrase containing the action word gets the action;
        # other phrases of the line are idle (no frozen wave).
        action_word = shot.get("actionWord")
        for phrase in split_words(shot["words"]):
            shot_id += 1
            text = " ".join(w["word"] for w in phrase)
            start, end = phrase[0]["start"], phrase[-1]["end"]
            chars = []
            for c in named:
                entry = {
                    "id": c["id"],
                    "position": list(baker_pos) if c["id"] == "baker" else list(c["position"]),
                    "face": c.get("face") or shot.get("face") or "neutral",
                }
                # Action only on the phrase where its word is spoken.
                # Mia sits on the bench (position [2.4, 0, 1.4]) for
                # lines 12-17: sitting is the continuing state, so
                # bench phrases are 'sit' even when the action word
                # is elsewhere in the line; the wave phrase is
                # 'sit and wave' (the renderer has a combined pose).
                has_action_word = action_word and any(
                    w["word"].strip("\"'“”.,!?") == action_word for w in phrase)
                action_text = c.get("action") or shot.get("action") or "idle"
                on_bench = list(c["position"]) == [2.4, 0, 1.4]
                if on_bench:
                    entry["action"] = ("sit and wave" if (has_action_word and "wav" in action_text.lower())
                                       else "sit")
                elif has_action_word:
                    entry["action"] = action_text
                else:
                    entry["action"] = "idle"
                # Face changes whose time falls in this phrase, so
                # lint's word-boundary check sees them on a word.
                fcs = [fc for fc in c.get("faceChanges", [])
                       if start - 0.001 <= fc["at"] < end + 0.001]
                if fcs:
                    entry["faceChanges"] = fcs
                chars.append(entry)
            camera = {
                "preset": preset,
                "move": p["move"],
                "lensMm": p["lensMm"],
                "angle": p["angle"],
                "light": light,
            }
            if p.get("moveEnd"):
                camera["moveEnd"] = p["moveEnd"]
            if preset in PERSON_PRESETS and named:
                camera["targetCharacter"] = named[0]["id"]
            sentence = {
                "id": shot_id,
                "line": shot["line"],
                "beat": shot.get("beat"),
                "text": text,
                "words": phrase,
                "start": start,
                "end": end,
                "duration": round(end - start, 3),
                "set": shot["set"],
                "place": shot["set"],
                "camera": camera,
                "characters": chars,
                "face": shot.get("face") or "neutral",
                "sound": shot.get("sound"),
            }
            if crowd_entry is not None:
                sentence["crowd"] = {
                    "count": src["cast"].get("crowd", {}).get("count", 200),
                    "face": crowd_entry.get("face") or "worried",
                }
            sentences.append(sentence)

    cast = json.loads(json.dumps(src.get("cast", {})))
    if "baker" in cast:
        cast["baker"]["position"] = list(baker_pos)

    plan = {
        "title": src["title"],
        "slug": src.get("slug", "red-button"),
        "name": "red-button",
        "shape": src.get("shape", "E"),
        "note": ("Per-phrase plan for the Red Button pilot, converted from "
                 "scripts/red-button.json (30 lines, 265 words) by "
                 "tools/convert_red_button.py: each line split into "
                 "2-5-word shots on exact word timings, structured "
                 "characters/crowd carried through (QA B2/B3 fix, "
                 "2026-12-09). Script words and timings unchanged."),
        "timings": {
            "wpm": 205,
            "note": ("ESTIMATES until real narration exists. Word timings from "
                     "audio/timings/red-button-words.json (205 wpm estimate, "
                     "total 77.56 s for 265 words)."),
            "source": "audio/timings/red-button-words.json",
        },
        "cast": cast,
        "defaultSet": src.get("defaultSet", "town-square-day"),
        "format": src.get("format", {"width": 1080, "height": 1920, "fps": 24}),
        "sentences": sentences,
        "duration": sentences[-1]["end"],
    }

    if DST.exists():
        backup = DST.with_name("plan.30line.json")
        shutil.copy(DST, backup)
        print(f"backed up previous 30-line plan -> {backup}")
    DST.parent.mkdir(parents=True, exist_ok=True)
    DST.write_text(json.dumps(plan, indent=2) + "\n")
    n_words = sum(len(s["words"]) for s in sentences)
    n_cast = sum(1 for s in sentences if s["characters"])
    n_crowd = sum(1 for s in sentences if s.get("crowd"))
    print(f"converted: {len(shots)} lines -> {len(sentences)} shots, "
          f"{n_words} words, {plan['duration']}s")
    print(f"  shots with named characters: {n_cast}, with crowd: {n_crowd}")
    print(f"  max words/shot: {max(len(s['words']) for s in sentences)}")
    print(f"  -> {DST}")


if __name__ == "__main__":
    main()
