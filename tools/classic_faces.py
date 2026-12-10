#!/usr/bin/env python3
"""Classic faces — the smaller avatar variant's face sets.

Usage:
    python3 tools/classic_faces.py

Reads avatars_classic/*.json, checks each avatar's default face
is in its face set, and writes avatars_classic/faces.json:
{ "<id>": ["face", ...], ... } — the face set the classic
renderer build may use for that character. Prints a table of
character -> face set.

Own code; standard library only.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FACES = {"neutral", "happy", "sad", "scared", "angry", "surprised",
         "shocked", "worried", "curious", "determined", "calm",
         "gentle", "whispering", "holding-breath", "gasping", "hidden"}


def main():
    faces = {}
    problems = []
    for p in sorted((ROOT / "avatars_classic").glob("*.json")):
        if p.name in ("picks.json", "faces.json"):
            continue  # faces.json is this tool's own output, not an avatar
        a = json.loads(p.read_text())
        full = json.loads((ROOT / "avatars" / p.name).read_text())
        face_set = full.get("faceSet", [])
        for f in face_set:
            if f not in FACES:
                problems.append(f"{a['id']}: unknown face {f} in face set")
        if a["face"] not in face_set:
            problems.append(f"{a['id']}: default face {a['face']} not in face set")
        faces[a["id"]] = face_set
    out = ROOT / "avatars_classic" / "faces.json"
    out.write_text(json.dumps(faces, indent=2, sort_keys=True) + "\n")
    for cid in sorted(faces):
        print(f"{cid:12} {', '.join(faces[cid])}")
    print(f"\n{len(faces)} classic face sets -> {out}")
    for p in problems:
        print(f"  WARN: {p}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
