#!/usr/bin/env python3
"""Per-video freshness — new seed / cast / place per video.

Usage:
    python3 tools/freshness.py check <story.json>
    python3 tools/freshness.py archive <story.json>

Every finished video is archived in archive/<slug>.json with its
seed, cast assignment and place (kit / sets). The next video must
differ: a new seed, a new cast assignment or a new place variant.
`check` fails (exit 1) when a story is a silent remake of an
archived video — same seed AND same cast AND same place as a
different slug. Same cast + place with a different seed is a
warning, not a failure: the town may return, the story must not.
`archive` writes the record after a video is finished.

Own code; standard library only. Structure only — no code
imported from any other repo.
"""
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = ROOT / "archive"


def record_of(story_path):
    story = json.loads(Path(story_path).read_text())
    shots = story.get("shots") or story.get("sentences") or []
    cast = sorted(story.get("cast") or {})
    places = sorted({s.get("set") for s in shots if s.get("set")})
    words = sum(len(s.get("words") or []) for s in shots)
    return {
        "slug": story.get("slug") or story.get("name") or Path(story_path).stem,
        "seed": story.get("seed"),
        "cast": cast,
        "places": places,
        "shape": story.get("shape"),
        "words": words,
        "shots": len(shots),
        "title": story.get("title"),
        "date": str(date.today()),
        "source": str(story_path),
    }


def load_archive():
    records = []
    if ARCHIVE.exists():
        for p in sorted(ARCHIVE.glob("*.json")):
            records.append(json.loads(p.read_text()))
    return records


def check(story_path):
    rec = record_of(story_path)
    problems, warnings = [], []
    if rec["seed"] is None:
        problems.append("no seed in story JSON — set a seed before planning")
    for old in load_archive():
        if old["slug"] == rec["slug"]:
            continue
        same_cast = old["cast"] == rec["cast"]
        same_place = old["places"] == rec["places"]
        same_seed = old["seed"] == rec["seed"] and rec["seed"] is not None
        if same_cast and same_place and same_seed:
            problems.append(
                f"silent remake of {old['slug']}: same seed, cast and place")
        elif same_cast and same_place:
            warnings.append(
                f"same cast + place as {old['slug']} (seed differs — ok, but vary the story)")
    if problems:
        print(f"{rec['slug']}: FAIL")
        for p in problems:
            print(f"  FAIL: {p}")
        for w in warnings:
            print(f"  warn: {w}")
        return 1
    print(f"{rec['slug']}: PASS (seed {rec['seed']}, cast {len(rec['cast'])}, "
          f"places {rec['places']})")
    for w in warnings:
        print(f"  warn: {w}")
    return 0


def archive(story_path):
    rec = record_of(story_path)
    ARCHIVE.mkdir(exist_ok=True)
    out = ARCHIVE / f"{rec['slug']}.json"
    out.write_text(json.dumps(rec, indent=2) + "\n")
    print(f"archived {rec['slug']} -> {out}")
    return 0


def main(argv):
    if len(argv) != 3 or argv[1] not in ("check", "archive"):
        print(__doc__)
        return 2
    return check(argv[2]) if argv[1] == "check" else archive(argv[2])


if __name__ == "__main__":
    sys.exit(main(sys.argv))
