"""bounce/core/plan.py — plan.json loading for the Python side.

The Node renderer owns the schema (engine/story-schema.json); this
module only reads plans, counts words, and computes the freshness
key (seed, hero, place) that stops silent remakes.
"""

from __future__ import annotations

import json
from pathlib import Path


def load_plan(path):
    plan = json.loads(Path(path).read_text())
    plan.setdefault("name", plan.get("slug") or plan.get("title") or "untitled")
    plan.setdefault("sentences", plan.get("shots") or [])
    for s in plan["sentences"]:
        s.setdefault("text", s.get("sentence") or "")
        s.setdefault("id", s.get("n", s.get("line", "?")))
        if "set" not in s and s.get("place") in (
            "town-square-day", "town-square-night", "town-square-red-sky",
        ):
            s["set"] = s["place"]
        s.setdefault("set", plan.get("defaultSet") or plan.get("set") or "town-square-day")
    plan.setdefault("duration", max((s["end"] for s in plan["sentences"]), default=0))
    return plan


def word_count(plan):
    return sum(len(s.get("text", "").split()) for s in plan["sentences"])


def freshness_key(plan):
    """(seed, hero, place) — a new video changes at least one."""
    hero = plan.get("hero")
    if not hero:
        cast = plan.get("cast") or {}
        hero = next(iter(cast), "mia") if isinstance(cast, dict) else "mia"
    place = plan.get("place") or plan.get("defaultSet") or "town-square-day"
    return (plan.get("seed", 7), hero, place)
