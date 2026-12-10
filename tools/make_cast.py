#!/usr/bin/env python3
"""Build the cast roster from avatars/*.json.

Usage:
    python3 tools/make_cast.py [--md CHARACTERS.md]

Reads every avatar JSON, verifies each one (required fields,
face in its own face set, height in a sane range, strong colour
set), and writes CHARACTERS.md — the cast table the story
writers read — plus a one-line summary on stdout.

Own code; standard library only.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FACES = {"neutral", "happy", "sad", "scared", "angry", "surprised",
         "shocked", "worried", "curious", "determined", "calm",
         "gentle", "whispering", "holding-breath", "gasping", "hidden"}
REQUIRED = ["id", "name", "role", "height", "skin", "shirt", "pants",
            "hair", "face", "strong", "faceSet"]


def load_cast():
    cast = []
    for p in sorted((ROOT / "avatars").glob("*.json")):
        cast.append(json.loads(p.read_text()))
    return cast


def verify(cast):
    problems = []
    for a in cast:
        for f in REQUIRED:
            if f not in a:
                problems.append(f"{a.get('id')}: missing field {f}")
        if a.get("face") not in FACES:
            problems.append(f"{a['id']}: unknown default face {a.get('face')}")
        for f in a.get("faceSet", []):
            if f not in FACES:
                problems.append(f"{a['id']}: faceSet has unknown face {f}")
        if a.get("face") not in a.get("faceSet", []):
            problems.append(f"{a['id']}: default face {a.get('face')} not in its own face set")
        if not (0.9 <= a.get("height", 0) <= 2.1):
            problems.append(f"{a['id']}: height {a.get('height')} out of range")
    # Strong-colour uniqueness is a PER-STORY rule (the mains of one
    # Short must not share a colour), not a whole-cast rule — the
    # 39-person cast reuses colours across stories. The gate checks
    # it per story cast, not here.
    return problems


def write_md(cast, out_path):
    lines = [
        "# Characters — the cast",
        "",
        "Every character in `avatars/`. One builder, one look, one",
        "signature accessory, one locked face set — recorded here so",
        "no story re-invents a character. `faceSet` is the only faces",
        "that character may wear; a face outside the set fails the",
        "Asset Gate. Strong colours are unique per main character",
        "within one story (the gate checks it per story cast, not",
        "across the whole 39-person cast).",
        "",
        "| Avatar | Name | Age | Role | Height | Strong colour | Face set | Home |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    for a in cast:
        lines.append(
            f"| `{a['id']}` | {a['name']} | {a.get('age', '—')} | {a['role']} | "
            f"{a['height']} m | `{a['strong']}` | {', '.join(a['faceSet'])} | {a.get('home', '—')} |")
    lines += [
        "",
        "## Notes",
        "",
        "- **Mia** (9, 1.2 m) is the Red Button hero: red hoodie, warm",
        "  yellow strong colour, long brown hair. Small against the square.",
        "- **Milo** (10, 1.25 m) is the demo / test-story hero: the only",
        "  kid in town you can always see.",
        "- **The Stranger** (1.9 m, long grey coat, hood, face `hidden`)",
        "  stays in shadow until the whisper; his set is the only one",
        "  that contains `hidden` and `whispering`.",
        "- **Crowd** is a template, not a person: the renderer repeats",
        "  12 deterministic variants (see `assets/characters.mjs`).",
        "- **Baker** is an engine extra (not in the 35-name mirror list):",
        "  the Red Button pilot needs him to hang the sign.",
        "- New characters: add `avatars/<id>.json` (see `avatars/` for the",
        "  field list), then re-run `python3 tools/make_cast.py` so this",
        "  file and the gate stay in step. Never change a character's",
        "  height, colours or hair between shots.",
        "",
    ]
    Path(out_path).write_text("\n".join(lines))
    return out_path


def main(argv):
    cast = load_cast()
    problems = verify(cast)
    md_path = ROOT / "CHARACTERS.md"
    if "--md" in argv:
        md_path = ROOT / argv[argv.index("--md") + 1]
    write_md(cast, md_path)
    kids = sum(1 for a in cast if a["role"] == "kid")
    adults = sum(1 for a in cast if a["role"] == "adult")
    print(f"cast: {len(cast)} avatars ({kids} kids, {adults} adults) -> {md_path}")
    for p in problems:
        print(f"  WARN: {p}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
