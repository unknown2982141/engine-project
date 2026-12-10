"""bounce/render/ffmpeg.py — small ffmpeg helpers for the Python
side: probe a finished file, measure loudness, check silence.
The Node exporter owns the actual stitching (engine/export.mjs).
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


def probe(file):
    r = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json",
         "-show_format", "-show_streams", str(file)],
        capture_output=True, text=True)
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        return None


def probe_duration(file):
    data = probe(file)
    if data and data.get("format", {}).get("duration"):
        return round(float(data["format"]["duration"]), 2)
    return None


def loudness(file):
    """Integrated loudness in LUFS via ffmpeg loudnorm, or None."""
    r = subprocess.run(
        ["ffmpeg", "-i", str(file), "-vn", "-af", "loudnorm=print_format=json",
         "-f", "null", "-"],
        capture_output=True, text=True)
    import re
    m = re.search(r"\{[^}]*\"input_i\"[^}]*\}", r.stderr or "", re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
