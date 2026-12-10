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
  as an arc of up to CROWD.maxVisible (200) members.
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
plan up to plan.prev.json first — never plan.30line.json, which
holds the original 30-line plan).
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

# Per-phrase camera overrides, keyed (line, phrase index within
# the line). The converter splits one line-shot into phrases that
# share the shot's preset — but a phrase is a shot, and a shot
# whose action needs room must be framed for the action:
#   line 29 phrase 0 ("Mia reaches out her hand") is 'medium',
#   not 'close': in close the raised arm is cropped out of frame
#   and the reach never reads (frame 1693, 2026-12-10). Phrases 1-2
#   ("and the whole sky turns", "red") stay close on her shocked
#   face as the sky turns. The override also re-derives move/lens/
#   angle/targetCharacter from the new preset, like any shot.
CAMERA_OVERRIDE = {
    (29, 0): "medium",
}

# Lines whose shots are deliberately empty (no characters, no
# crowd): the button-only opening (lines 1-2, the rule must read
# in the first 2 seconds, sound off) and the clock-tower hum
# (line 20, a place shot). The converter marks those sentences
# emptyOk so lint skips the empty-shot warning for them.
DELIBERATE_EMPTY_LINES = {1, 2, 20}

# Prop states, by script line (assets/props.mjs PROP_STATES).
# The renderer resolves set default -> living-world
# propStateAt(line) -> these sentence overrides, and a state set
# here stays set for later lines — so lines 29/30 repeat the
# fountain-stopped state from line 22 (continuity, not a reset):
#   line 21 — the lights flicker, one street at a time
#   line 22 — the fountain stops, the wind stops, the birds stop
#   line 29 — Mia reaches out and the whole sky turns red
#   line 30 — the sky stays red; the fountain stays stopped
PROP_STATES_BY_LINE = {
    21: {"lights": "flicker"},
    22: {"fountain": "stopped", "wind": "stopped", "birds": "stopped"},
    29: {"sky": "red", "fountain": "stopped", "wind": "stopped", "birds": "stopped"},
    30: {"sky": "red", "fountain": "stopped", "wind": "stopped", "birds": "stopped",
         "button": "pressed"},  # "but someone pressed it first" — the dome sinks
}
# Monotonic prop keys: once set, carried forward to every later
# line (a stopped fountain never runs again, a red sky never goes
# back). Lights 'flicker' is transient — line 21 only — and is
# never carried.
MONOTONIC_PROP_KEYS = {"fountain", "wind", "birds", "sky", "button"}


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


def audio_duration(path):
    """Duration in seconds of an audio file via ffprobe, or None."""
    import subprocess
    if not path.exists():
        return None
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                            "format=duration", "-of", "csv=p=0", str(path)],
                           capture_output=True, text=True, timeout=30)
        return float(r.stdout.strip()) if r.returncode == 0 else None
    except (ValueError, OSError, subprocess.SubprocessError):
        return None


def main():
    src = json.loads(SRC.read_text())
    shots = src["shots"]

    # The baker stands at the sign; the sign moved (QA P1).
    baker_pos = [-1.3, 0, 3.3]
    # The bench moved to [1.7, 0, 0.6] (assets/sets.mjs): at
    # 2.4 Mia sat half out of the wide frame, at [1.0, 0, 2.8]
    # the bench blocked the kneel two-shot. The source script's
    # staging numbers stay as supplied; the converter overrides
    # the bench-sit position, as it does for the baker.
    bench_pos = [1.7, 0, 0.6]

    sentences = []
    shot_id = 0
    carried = {}  # monotonic prop states, carried forward (see PROP_STATES_BY_LINE)
    for shot in shots:
        base_preset = shot["camera"]["preset"]
        preset = base_preset
        p = PRESETS[preset]
        light = ("night, street lamps warm" if shot["set"] == "town-square-night"
                 else "red sky, low red light" if shot["set"] == "town-square-red-sky"
                 else "day, warm sun")
        named = [c for c in shot.get("characters", []) if c["id"] != "crowd"]
        crowd_entry = next((c for c in shot.get("characters", []) if c["id"] == "crowd"), None)
        # Prop states for this line: this line's states on top of
        # everything monotonic already set (a stopped fountain
        # stays stopped). Lights 'flicker' is transient and is
        # never carried.
        states = {**carried, **PROP_STATES_BY_LINE.get(shot["line"], {})}
        for k in MONOTONIC_PROP_KEYS:
            if k in states:
                carried[k] = states[k]
        # The phrase containing the action word gets the action;
        # other phrases of the line are idle (no frozen wave).
        # The trigger word is the FIRST quoted word in the
        # character's own action text ("Mia reaches on
        # \"reaches\"; sky turns on \"red\"" triggers on
        # "reaches", not on the shot's actionWord "red" — the old
        # code put the reach on the "red" phrase, so the shot
        # whose words are "reaches out her hand" rendered Mia
        # idle). No quoted word falls back to the shot's
        # actionWord. Once triggered, the action carries to later
        # phrases of the same line (a reach stays out while the
        # sky turns red; a hang, a whisper and a kneel likewise
        # span their line) — the carry resets each line.
        action_word = shot.get("actionWord")
        carried_action = {}
        for phrase_idx, phrase in enumerate(split_words(shot["words"])):
            shot_id += 1
            text = " ".join(w["word"] for w in phrase)
            start, end = phrase[0]["start"], phrase[-1]["end"]
            # A phrase-level camera override (see CAMERA_OVERRIDE):
            # the shot's preset is the default, the override wins.
            # (base_preset is the shot's own preset — the default
            # must NOT be the previous phrase's override.)
            preset = CAMERA_OVERRIDE.get((shot["line"], phrase_idx), base_preset)
            p = PRESETS[preset]
            chars = []
            for c in named:
                on_bench = list(c["position"]) == [2.4, 0, 1.4]
                entry = {
                    "id": c["id"],
                    "position": list(baker_pos) if c["id"] == "baker"
                        else list(bench_pos) if on_bench
                        else list(c["position"]),
                    "face": c.get("face") or shot.get("face") or "neutral",
                }
                # Action only on the phrase where its word is spoken,
                # then carried to later phrases of the same line.
                # Mia sits on the bench (position [2.4, 0, 1.4]) for
                # lines 12-17: sitting is the continuing state, so
                # bench phrases are 'sit' even when the action word
                # is elsewhere in the line; the wave phrase is
                # 'sit and wave' (the renderer has a combined pose).
                # "Hand out, frozen" is a reach held still: the hand
                # stays out (line 30, final wide). mapAction has no
                # 'frozen' verb, so without this the plan would
                # render her idle with her arm at her side.
                action_text = c.get("action") or shot.get("action") or "idle"
                if "hand out" in action_text.lower():
                    action_text = "Reach (hand out, frozen)"
                quoted = re.findall(r'"([^"]+)"', action_text)
                trigger = quoted[0] if quoted else action_word
                has_action_word = trigger and any(
                    w["word"].strip("\"'“”.,!?") == trigger for w in phrase)
                if on_bench:
                    entry["action"] = ("sit and wave" if (has_action_word and "wav" in action_text.lower())
                                       else "sit")
                elif c["id"] in carried_action:
                    entry["action"] = carried_action[c["id"]]
                elif has_action_word:
                    entry["action"] = action_text
                    carried_action[c["id"]] = action_text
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
            # Prop states for the story beats (fountain stops,
            # lights flicker, sky turns red) — see
            # PROP_STATES_BY_LINE above. Monotonic states are
            # carried forward, so every shot from line 22 on
            # carries fountain/wind/birds stopped, and every shot
            # from line 29 on carries the red sky.
            if states:
                sentence["propStates"] = dict(states)
            if not chars and crowd_entry is None and shot["line"] in DELIBERATE_EMPTY_LINES:
                sentence["emptyOk"] = True
            sentences.append(sentence)

    cast = json.loads(json.dumps(src.get("cast", {})))
    if "baker" in cast:
        cast["baker"]["position"] = list(baker_pos)
    if "mia" in cast and list(cast["mia"].get("position", [])) == [2.4, 0, 1.4]:
        cast["mia"]["position"] = list(bench_pos)

    # Duration: the video runs as long as the narration audio, not
    # just to the last word — the final shot holds while the audio's
    # tail (0.22 s after the last word ends) plays out, so export
    # -shortest never cuts the mix. Measured 2026-12-10: last word
    # ends 74.24 s, audio/narration.mp3 is 74.456 s, so the video is
    # 74.456 s (1787 frames at 24 fps) with the S63 wide held for
    # the last 5 frames. If the audio file is absent (or ffprobe
    # fails) the duration falls back to the last word end.
    duration = sentences[-1]["end"]
    audio_s = audio_duration(ROOT / "audio" / "narration.mp3")
    hold_s = 0.0
    if audio_s and audio_s > duration:
        hold_s = round(audio_s - duration, 3)
        duration = audio_s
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
            "wpm": 213.5,
            "note": ("MEASURED with 2-word repair (see repair_note). Word timings from "
                     "audio/timings/red-button-words.json (faster-whisper base on "
                     "audio/narration.mp3, Kokoro af_bella +4 semitones, 265 words, "
                     "0.00-74.24 s). Two unstressed words ('In', 'That') were dropped by "
                     "Whisper and repaired from a control run — see "
                     "audio/timings/red-button-words.provenance.json."),
            "source": "audio/timings/red-button-words.json",
        },
        "cast": cast,
        "defaultSet": src.get("defaultSet", "town-square-day"),
        "format": src.get("format", {"width": 1080, "height": 1920, "fps": 24}),
        "sentences": sentences,
        "duration": round(duration, 3),
        "durationNote": (f"final shot holds {hold_s}s after the last word so the video "
                         f"runs as long as the narration audio" if hold_s else
                         "ends on the last word (no narration audio found to hold to)"),
    }

    if DST.exists():
        backup = DST.with_name("plan.prev.json")
        shutil.copy(DST, backup)
        print(f"backed up previous plan -> {backup}")
    DST.parent.mkdir(parents=True, exist_ok=True)
    DST.write_text(json.dumps(plan, indent=2) + "\n")
    n_words = sum(len(s["words"]) for s in sentences)
    n_cast = sum(1 for s in sentences if s["characters"])
    n_crowd = sum(1 for s in sentences if s.get("crowd"))
    n_props = sum(1 for s in sentences if s.get("propStates"))
    print(f"converted: {len(shots)} lines -> {len(sentences)} shots, "
          f"{n_words} words, {plan['duration']}s"
          + (f" (last word {sentences[-1]['end']}s + {hold_s}s final hold to match the narration audio)"
             if hold_s else ""))
    print(f"  shots with named characters: {n_cast}, with crowd: {n_crowd}, "
          f"with propStates: {n_props}")
    print(f"  max words/shot: {max(len(s['words']) for s in sentences)}")
    print(f"  -> {DST}")


if __name__ == "__main__":
    main()
