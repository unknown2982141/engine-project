"""Roblox Studio adapter — avatar JSON to an R6 part spec.

Own code; standard library only. Mirrors the locked proportions
in assets/characters.mjs (R6_PROPORTIONS v1) so a character built
in Studio from this spec is the same person as the one the
three.js renderer builds. The Studio path is optional — the
default render is Node + three.js.

Usage:
    python3 -m rbx.model avatars/mia.json
"""
import json
import sys
from pathlib import Path

# Locked R6 proportions, fractions of total height (v1 — frozen).
R6 = {"leg": 0.36, "torso": 0.34, "head": 0.22, "head_width": 1.05,
      "torso_width": 0.36, "torso_depth": 0.20,
      "limb_width": 0.13, "limb_depth": 0.13}


def avatar_to_r6(avatar):
    """Return an R6 part spec: {name, height, parts: [...]}.

    Each part: {name, size: [x, y, z], position: [x, y, z],
    color}. Positions are part centres, feet at y = 0, facing +Z.
    """
    h = avatar["height"]
    leg_h = h * R6["leg"]
    torso_h = h * R6["torso"]
    head_h = h * R6["head"]
    head_w = head_h * R6["head_width"]
    torso_w = h * R6["torso_width"]
    torso_d = h * R6["torso_depth"]
    limb_w = h * R6["limb_width"]
    limb_d = h * R6["limb_depth"]
    leg_y = leg_h / 2
    torso_y = leg_h + torso_h / 2
    head_y = leg_h + torso_h + head_h / 2
    arm_y = leg_h + torso_h - torso_h * 0.32
    arm_h = h * 0.34
    parts = [
        {"name": "LeftLeg", "size": [limb_w, leg_h, limb_d],
         "position": [-limb_w * 0.62, leg_y, 0], "color": avatar["pants"]},
        {"name": "RightLeg", "size": [limb_w, leg_h, limb_d],
         "position": [limb_w * 0.62, leg_y, 0], "color": avatar["pants"]},
        {"name": "Torso", "size": [torso_w, torso_h, torso_d],
         "position": [0, torso_y, 0], "color": avatar["shirt"]},
        {"name": "LeftArm", "size": [limb_w, arm_h, limb_d],
         "position": [-(torso_w / 2 + limb_w / 2 + 0.01), arm_y, 0],
         "color": avatar["shirt"]},
        {"name": "RightArm", "size": [limb_w, arm_h, limb_d],
         "position": [(torso_w / 2 + limb_w / 2 + 0.01), arm_y, 0],
         "color": avatar["shirt"]},
        {"name": "Head", "size": [head_w, head_h, head_w * 0.92],
         "position": [0, head_y, 0], "color": avatar["skin"]},
    ]
    return {"name": avatar["name"], "height": h, "face": avatar["face"],
            "faceSet": avatar.get("faceSet", []), "parts": parts}


if __name__ == "__main__":
    avatar = json.loads(Path(sys.argv[1]).read_text())
    print(json.dumps(avatar_to_r6(avatar), indent=2))
