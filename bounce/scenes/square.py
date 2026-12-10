"""bounce/scenes/square.py — the town square, mirrored from
assets/sets.mjs for the Python check step. One place, three
lighting moods (day / night / red-sky) — a lighting setup, never
a filter added after the render.
"""

from __future__ import annotations

SETS = {
    "town-square-day": {"mood": "day", "ground": "#a8a49a", "sky": "#87ceeb"},
    "town-square-night": {"mood": "night", "ground": "#4a4a52", "sky": "#0d1526"},
    "town-square-red-sky": {"mood": "red-sky", "ground": "#5a3a3a", "sky": "#c81e1e"},
}

# Prop placements shared by all three moods (button always at 0,0,0).
PROPS = [
    "red-button-pole", "bench", "sign", "clock-tower", "fountain",
    "house", "house", "house", "house", "house",
    "tree", "tree", "tree", "street-lamp", "street-lamp", "street-lamp", "street-lamp",
]


def validate_set(set_id):
    return [] if set_id in SETS else [f"unknown set '{set_id}'"]


def mood_of(set_id):
    return SETS.get(set_id, {}).get("mood", "?")
