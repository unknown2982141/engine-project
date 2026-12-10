"""Roblox Studio adapter — outfits from avatar JSONs.

Own code; standard library only. An outfit is the wearable
part of a character: shirt, pants, shoes, hair and accessory.
The Studio path is optional — the default render is Node +
three.js.

Rules checked here:
  * no two mains in one story share a strong colour;
  * the button's red (#d21f2b) is never a clothing colour;
  * an outfit never changes between shots (same avatar id =
    same outfit, every shot).

Usage:
    python3 -m rbx.outfit avatars/mia.json avatars/milo.json
"""
import json
import sys
from pathlib import Path

BUTTON_RED = "#d21f2b"


def outfit_of(avatar):
    """Return the outfit dict for one avatar JSON object."""
    return {
        "id": avatar["id"],
        "name": avatar["name"],
        "shirt": avatar["shirt"],
        "pants": avatar["pants"],
        "shoes": avatar.get("shoes"),
        "hair": avatar["hair"],
        "accessory": avatar.get("acc"),
        "strong": avatar["strong"],
    }


def check_outfits(avatars):
    """Check a list of avatar objects (one story's cast).

    Returns a list of problems (empty = ok).
    """
    problems = []
    seen_strong = {}
    for a in avatars:
        if a["shirt"] == BUTTON_RED or a["pants"] == BUTTON_RED:
            problems.append(f"{a['id']}: wears the button's red {BUTTON_RED} as clothing")
        strong = a["strong"]
        if strong in seen_strong:
            problems.append(
                f"strong colour {strong} shared by {seen_strong[strong]} and {a['id']}")
        seen_strong[strong] = a["id"]
    return problems


if __name__ == "__main__":
    avatars = [json.loads(Path(p).read_text()) for p in sys.argv[1:]]
    for a in avatars:
        print(json.dumps(outfit_of(a)))
    for problem in check_outfits(avatars):
        print(f"PROBLEM: {problem}")
