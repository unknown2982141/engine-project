#!/usr/bin/env python3
"""blender/rbx_import.py — Roblox (.rbxm) import adapter, optional.

The Node renderer does not read Roblox files at all: characters are
code-built blocky R6 figures (assets/characters.mjs). This module is
for the optional Blender path only — it documents how a Roblox
character description maps onto our blocky builder, and carries the
small classic brick-colour table the mapping needs.

Never asks for a Roblox password or a .ROBLOSECURITY cookie. Never
uploads anything to Roblox. Only local data, only our own characters.

    python blender/rbx_import.py --character mia
"""

from __future__ import annotations

import argparse
import json

# Classic brick colours (a small, well-known subset — the full
# palette lives in rbx/brickcolors.json when that folder exists).
BRICK_COLORS = {
    "Bright red": "#c4281c",
    "Bright blue": "#0d69ac",
    "Bright yellow": "#f5cd30",
    "Bright orange": "#da8541",
    "Bright green": "#4b974b",
    "White": "#f2f3f3",
    "Black": "#1b2a35",
    "Medium stone grey": "#a3a2a5",
    "Nougat": "#cc8e69",
    "Brown": "#7c5c46",
}

# Named characters, mirrored from assets/characters.mjs (own code).
CHARACTERS = {
    "mia": {"name": "Mia", "height": 1.2, "skin": "#f5cd30", "shirt": "#c0392b",
            "pants": "#2e4a7a", "hair": "long brown", "note": "9 years old, warm yellow accent"},
    "mayor": {"name": "Mayor", "height": 1.85, "skin": "#f2c184", "shirt": "#1f3864",
              "pants": "#2b2b2b", "hair": "short grey", "note": "gloves, just to walk past the button"},
    "stranger": {"name": "Stranger", "height": 1.9, "skin": "#e8b06a", "shirt": "#4b5563",
                 "pants": "#2b2b2b", "hair": "hood up", "note": "long grey coat, face in shadow"},
    "baker": {"name": "Baker", "height": 1.75, "skin": "#e8b06a", "shirt": "#efe3c8",
              "pants": "#2b2b2b", "hair": "baker hat", "note": "apron; hangs the sign"},
    "grandpaNed": {"name": "Grandpa Ned", "height": 1.7, "skin": "#f2c184", "shirt": "#7a5230",
                   "pants": "#2b2b2b", "hair": "short grey", "note": "walking stick"},
}


def character_to_blender_dict(character_id):
    """One character as plain data a Blender script can consume."""
    char = CHARACTERS.get(character_id)
    if not char:
        raise SystemExit(f"unknown character '{character_id}' — known: {', '.join(CHARACTERS)}")
    h = char["height"]
    return {
        "name": char["name"],
        "height": h,
        "parts": {
            # R6 proportions, fractions of height (see assets/characters.mjs).
            "legs": {"size": [h * 0.13, h * 0.36, h * 0.13], "color": char["pants"]},
            "torso": {"size": [h * 0.36, h * 0.34, h * 0.20], "color": char["shirt"]},
            "head": {"size": [h * 0.23, h * 0.22, h * 0.21], "color": char["skin"]},
        },
        "hair": char["hair"],
        "note": char["note"],
        "blender": "build each part as a Blender cube, same sizes and colours; face is a texture on the head's +Z face",
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--character", default="mia")
    ap.add_argument("--list", action="store_true")
    args = ap.parse_args()
    if args.list:
        print("characters:", ", ".join(CHARACTERS))
        print("brick colours:", ", ".join(BRICK_COLORS))
        return
    print(json.dumps(character_to_blender_dict(args.character), indent=2))


if __name__ == "__main__":
    main()
