"""bounce/tools/stills.py — stills-sheet status for the Python side."""

from __future__ import annotations

from pathlib import Path


def stills_status(clip_dir):
    """Return (count, approved) for a clip's stills folder."""
    stills = Path(clip_dir) / "stills"
    if not stills.exists():
        return 0, False
    shots = [p for p in stills.glob("shot-*.png")]
    approved = (stills / "approved.json").exists()
    return len(shots), approved
