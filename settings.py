#!/usr/bin/env python3
"""settings.py — one place for engine settings.

Copy settings.example.json to settings.json and edit the copy;
settings.json is git-ignored and never committed. Keys (see
keys.example.env) come from the environment or keys.env, never
from chat and never hard-coded.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent

DEFAULTS = {
    "width": 1080,
    "height": 1920,
    "fps": 24,
    "profile": "high",
    "voice_provider": "auto",
    "voice_wpm": 205,
    "loudness_target_lufs": -14,
    "crowd_max": 40,
    "music": "audio/music-bed.wav",
}


def load_settings():
    settings = dict(DEFAULTS)
    for name in ("settings.json", "settings.example.json"):
        p = ROOT / name
        if p.exists():
            settings.update(json.loads(p.read_text()))
            break
    settings["elevenlabs_api_key"] = os.environ.get("ELEVENLABS_API_KEY", "")
    settings["elevenlabs_voice_id"] = os.environ.get("ELEVENLABS_VOICE_ID", "")
    # keys.env (never committed) may set the same variables.
    keys_env = ROOT / "keys.env"
    if keys_env.exists():
        for line in keys_env.read_text().splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())
            if k.strip() == "ELEVENLABS_API_KEY":
                settings["elevenlabs_api_key"] = v.strip()
            if k.strip() == "ELEVENLABS_VOICE_ID":
                settings["elevenlabs_voice_id"] = v.strip()
    return settings


if __name__ == "__main__":
    print(json.dumps(load_settings(), indent=2))
