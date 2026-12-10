"""bounce/camera/shots.py — camera presets, mirrored from the
three.js side (assets/sets.mjs CAMERA_PRESETS) for the Python
check step. The Node renderer is the source of truth; this table
only lets `make_video.py check` validate a plan without Node.
"""

from __future__ import annotations

# name -> (fov degrees, lens mm, move)
PRESETS = {
    "wide": (50, 24, "static"),
    "wideHigh": (50, 24, "static"),
    "medium": (45, 35, "static"),
    "close": (40, 50, "static"),
    "closeHands": (40, 50, "static"),
    "low": (45, 28, "static"),
    "pushIn": (45, 35, "push-in"),
    "slowCreep": (45, 35, "slow-creep"),
    "fastPush": (45, 35, "fast-push"),
    "drift": (50, 28, "drift"),
    "towerClose": (40, 50, "static"),
    "fountainClose": (40, 50, "static"),
    "signClose": (40, 50, "static"),
}

MOVES = ("static", "push-in", "slow-creep", "fast-push", "drift", "whip")


def validate_camera(camera):
    """Return a list of problems with a camera spec (empty = fine)."""
    problems = []
    if isinstance(camera, str):
        if camera not in PRESETS:
            problems.append(f"unknown camera preset '{camera}'")
        return problems
    preset = camera.get("preset", "wide")
    if preset not in PRESETS:
        problems.append(f"unknown camera preset '{preset}'")
    if camera.get("move") and camera["move"] not in MOVES:
        problems.append(f"unknown camera move '{camera['move']}'")
    if not camera.get("angle") and not camera.get("lensMm") and not camera.get("lens"):
        problems.append("camera does not name angle · lens · light")
    return problems
