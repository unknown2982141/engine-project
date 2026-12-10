#!/usr/bin/env python3
"""Asset Gate checker — the disk truth behind assets/asset-gate.mjs.

Usage:
    python3 tools/asset_gate.py <story.json> [<story2.json> ...]

For each story it checks, against the files on disk:
  * every cast avatar has an avatars/<id>.json file
  * every set used exists in assets/sets.mjs
  * every camera preset used exists in assets/sets.mjs
  * every face used is a known face AND is in the wearer's locked
    face set (avatars/<id>.json faceSet)
  * the hero prop (red-button-pole) and the named square props
    exist as builders in assets/props.mjs
  * every shot's words join back to its text
Audio items (voice / music / effects) are listed as unverified —
the gate never claims audio is present.

Writes <story>.gate.json next to the story file, e.g.
scripts/red-button.gate.json, and exits 0 on PASS, 1 on FAIL.
The renderer must refuse to render a story whose gate file
says FAIL. Run this before the scene plan locks — never after
rendering starts.

Own code; standard library only. No repo code copied.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def parse_faces():
    text = (ROOT / "assets" / "faces.mjs").read_text()
    m = re.search(r"export const FACES = \{(.*?)\n\};", text, re.S)
    names = re.findall(r"^  '?([a-z][a-z-]*)'?: \{", m.group(1), re.M)
    m2 = re.search(r"export const FACE_SETS = (\{.*?\n\});", text, re.S)
    sets = json.loads(m2.group(1))
    return names, sets


def parse_keys(path, pattern):
    text = (ROOT / path).read_text()
    return re.findall(pattern, text, re.M)


def gate(story_path):
    story = json.loads(Path(story_path).read_text())
    face_names, face_sets = parse_faces()
    sets = set(parse_keys("assets/sets.mjs", r"^  '(town-square-[a-z-]+)':"))
    presets = set(parse_keys("assets/sets.mjs", r"^  (\w+): \{\n    label:"))
    props = set(parse_keys("assets/props.mjs", r"^  '?([a-z-]+)'?: build"))
    avatars_dir = ROOT / "avatars"
    avatar_files = {p.stem for p in avatars_dir.glob("*.json")}
    avatar_data = {}
    for aid in avatar_files:
        avatar_data[aid] = json.loads((avatars_dir / f"{aid}.json").read_text())

    items = []

    def add(kind, name, status, detail, shots=None):
        for it in items:
            if it["kind"] == kind and it["name"] == name:
                it["shots"] = sorted(set(it["shots"]) | set(shots or []))
                if it["status"] == "present" and status != "present":
                    it["status"] = status
                return
        items.append({"kind": kind, "name": name, "status": status,
                      "detail": detail, "shots": shots or []})

    def check_face(face, avatar, shots):
        known = face in face_names
        in_set = face in (avatar_data.get(avatar, {}).get("faceSet") or
                          face_sets.get(avatar, []))
        if not known:
            add("face", f"{avatar}:{face}", "missing", f"unknown face name {face}", shots)
        elif not in_set:
            add("face", f"{avatar}:{face}", "missing",
                f"{face} is not in {avatar}'s locked face set", shots)
        else:
            add("face", f"{avatar}:{face}", "present", f"in {avatar}'s face set", shots)

    cast = story.get("cast") or {}
    for cast_id, entry in cast.items():
        avatar = entry if isinstance(entry, str) else entry.get("avatar", cast_id)
        add("character", avatar,
            "present" if avatar in avatar_files else "missing",
            f"cast as {cast_id}" if avatar in avatar_files
            else f"no avatars/{avatar}.json", [])
        if isinstance(entry, dict) and entry.get("face"):
            check_face(entry["face"], avatar, [])

    shots = story.get("shots") or story.get("sentences") or []
    for shot in shots:
        sid = shot.get("id")
        set_id = shot.get("set") or story.get("set") or story.get("defaultSet")
        if set_id:
            add("set", set_id, "present" if set_id in sets else "missing",
                "lighting mood" if set_id in sets else "no such set", [sid])
        cam = shot.get("camera")
        preset = cam if isinstance(cam, str) else (cam or {}).get("preset")
        if preset:
            add("camera", preset, "present" if preset in presets else "missing",
                "preset" if preset in presets else "no such camera preset", [sid])
        for ch in shot.get("characters") or []:
            entry = cast.get(ch["id"], {})
            avatar = entry if isinstance(entry, str) else entry.get("avatar", ch["id"])
            if ch.get("face"):
                check_face(ch["face"], avatar, [sid])
            for fc in ch.get("faceChanges") or []:
                check_face(fc["face"], avatar, [sid])
        crowd = shot.get("crowd")
        if crowd:
            add("character", "crowd", "present" if "crowd" in avatar_files else "missing",
                f"{crowd.get('count', '?')} people", [sid])
            if crowd.get("face"):
                check_face(crowd["face"], "crowd", [sid])
        # Words join back to text.
        words = " ".join(w["word"] for w in shot.get("words") or [])
        text = " ".join(re.findall(r"[A-Za-z0-9']+", shot.get("text", "")))
        if shot.get("words") and words != text:
            add("words", f"shot-{sid}", "missing",
                f"words do not match text: {words!r} vs {text!r}", [sid])

    for prop in ["red-button-pole", "bench", "sign", "clock-tower", "fountain"]:
        add("prop", prop, "present" if prop in props else "missing",
            "builder in assets/props.mjs" if prop in props else "no such prop builder", [])
    add("voice", "narration", "unverified",
        f"timings: {story.get('timings', {}).get('source', 'none recorded')}", [])
    add("music", "music-bed", "unverified", "audio step confirms the bed", [])
    add("effect", "event-sfx", "unverified", "audio step confirms the cue sheet", [])

    missing = [i for i in items if i["status"] == "missing"]
    result = {
        "slug": story.get("slug") or story.get("name") or Path(story_path).stem,
        "story": str(story_path),
        "status": "PASS" if not missing else "FAIL",
        "present": sum(1 for i in items if i["status"] == "present"),
        "missing": len(missing),
        "unverified": sum(1 for i in items if i["status"] == "unverified"),
        "items": items,
    }
    out = Path(story_path).with_suffix("").with_suffix(".gate.json")
    # <story>.gate.json next to the story: red-button.json -> red-button.gate.json
    out = Path(str(story_path).replace(".json", ".gate.json"))
    out.write_text(json.dumps(result, indent=2) + "\n")
    return result, out


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    failed = False
    for story_path in argv[1:]:
        result, out = gate(story_path)
        print(f"{result['slug']}: {result['status']} "
              f"({result['present']} present, {result['missing']} missing, "
              f"{result['unverified']} unverified) -> {out}")
        for it in result["items"]:
            if it["status"] == "missing":
                print(f"  MISSING {it['kind']}: {it['name']} — {it['detail']} (shots {it['shots']})")
        failed = failed or result["status"] == "FAIL"
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
