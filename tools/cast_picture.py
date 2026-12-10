#!/usr/bin/env python3
"""Cast picture — a blocky lineup sheet of the featured cast.

Usage:
    python3 tools/cast_picture.py [--out avatars/cast_lineup.svg]

Reads avatars_classic/picks.json (the featured lineup), draws
each character as code-built boxes in SVG — head, torso, arms,
legs in their avatar colours, with dot eyes and a simple mouth
from their default face — and writes an SVG contact sheet.
No photos, no external images, no model files: the picture is
drawn from the same avatar JSONs the renderer uses, so it can
never drift from the cast.

Own code; standard library only.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

MOUTHS = {
    "happy": "M -14 12 Q 0 26 14 12",
    "neutral": "M -12 16 L 12 16",
    "worried": "M -12 16 Q -6 10 0 16 Q 6 22 12 16",
    "calm": "M -10 16 Q 0 22 10 16",
    "scared": None, "shocked": None, "gasping": None, "surprised": None,
    "hidden": None, "whispering": None,
}


def figure(a, x, y, scale):
    """One blocky figure as SVG, feet at (x, y), height ~ scale*1.8."""
    h = a["height"]
    s = scale * h / 1.8
    leg_h, torso_h, head_h = 36 * s, 34 * s, 22 * s
    torso_w, limb_w = 36 * s, 13 * s
    head_w = head_h * 1.05
    skin, shirt, pants = a["skin"], a["shirt"], a["pants"]
    hair = a["hair"]
    parts = []
    total = leg_h + torso_h + head_h
    top = y - total
    # legs
    parts.append(f'<rect x="{x - limb_w * 0.62 - limb_w / 2:.1f}" y="{y - leg_h:.1f}" width="{limb_w:.1f}" height="{leg_h:.1f}" fill="{pants}"/>')
    parts.append(f'<rect x="{x + limb_w * 0.62 - limb_w / 2:.1f}" y="{y - leg_h:.1f}" width="{limb_w:.1f}" height="{leg_h:.1f}" fill="{pants}"/>')
    # arms
    ay = y - leg_h - torso_h + torso_h * 0.32
    parts.append(f'<rect x="{x - torso_w / 2 - limb_w - 1:.1f}" y="{ay - torso_h * 0.34 / 2:.1f}" width="{limb_w:.1f}" height="{torso_h * 0.34:.1f}" fill="{shirt}"/>')
    parts.append(f'<rect x="{x + torso_w / 2 + 1:.1f}" y="{ay - torso_h * 0.34 / 2:.1f}" width="{limb_w:.1f}" height="{torso_h * 0.34:.1f}" fill="{shirt}"/>')
    # torso
    parts.append(f'<rect x="{x - torso_w / 2:.1f}" y="{y - leg_h - torso_h:.1f}" width="{torso_w:.1f}" height="{torso_h:.1f}" fill="{shirt}"/>')
    # head
    hx, hy = x - head_w / 2, top
    parts.append(f'<rect x="{hx:.1f}" y="{hy:.1f}" width="{head_w:.1f}" height="{head_h:.1f}" fill="{skin}" stroke="#1a1a1a" stroke-width="1"/>')
    # hair cap
    if hair["style"] in ("short", "long", "bun"):
        parts.append(f'<rect x="{hx:.1f}" y="{hy:.1f}" width="{head_w:.1f}" height="{head_h * 0.32:.1f}" fill="{hair["color"]}"/>')
    elif hair["style"] == "hood":
        parts.append(f'<rect x="{hx - 2:.1f}" y="{hy - 2:.1f}" width="{head_w + 4:.1f}" height="{head_h * 0.9:.1f}" fill="none" stroke="{hair["color"]}" stroke-width="5"/>')
    elif hair["style"] == "hat":
        parts.append(f'<rect x="{hx - 2:.1f}" y="{hy - 2:.1f}" width="{head_w + 4:.1f}" height="{head_h * 0.3:.1f}" fill="{hair["color"]}"/>')
    # face: dot eyes + mouth (hidden face = shadow wash)
    face = a["face"]
    ey, ex = hy + head_h * 0.45, head_w * 0.20
    if face == "hidden":
        parts.append(f'<rect x="{hx:.1f}" y="{hy:.1f}" width="{head_w:.1f}" height="{head_h * 0.72:.1f}" fill="#0a0a14" opacity="0.85"/>')
    else:
        parts.append(f'<circle cx="{x - ex:.1f}" cy="{ey:.1f}" r="{max(2, head_w * 0.05):.1f}" fill="#1a1a1a"/>')
        parts.append(f'<circle cx="{x + ex:.1f}" cy="{ey:.1f}" r="{max(2, head_w * 0.05):.1f}" fill="#1a1a1a"/>')
        mouth = MOUTHS.get(face, "M -12 16 L 12 16")
        if mouth:
            parts.append(f'<path d="{mouth}" transform="translate({x:.1f} {hy + head_h * 0.62:.1f}) scale({head_w / 60:.2f})" stroke="#1a1a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>')
        elif face in ("scared", "shocked", "gasping", "surprised"):
            parts.append(f'<ellipse cx="{x:.1f}" cy="{hy + head_h * 0.68:.1f}" rx="{head_w * 0.08:.1f}" ry="{head_h * 0.12:.1f}" fill="#5a1a1a"/>')
    # name label
    parts.append(f'<text x="{x:.1f}" y="{y + 16:.1f}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#222">{a["name"]}</text>')
    return "\n".join(parts)


def main(argv):
    picks = json.loads((ROOT / "avatars_classic" / "picks.json").read_text())
    lineup = picks["lineup"]
    out = Path(argv[argv.index("--out") + 1]) if "--out" in argv else ROOT / "avatars" / "cast_lineup.svg"
    cols = 4
    cell_w, cell_h, top_pad = 130, 210, 30
    rows = (len(lineup) + cols - 1) // cols
    w, h = cols * cell_w, rows * cell_h + top_pad
    els = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">',
           f'<rect width="{w}" height="{h}" fill="#f2e6c8"/>',
           f'<text x="{w / 2}" y="20" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#222">Town Square — cast lineup</text>']
    for i, cid in enumerate(lineup):
        a = json.loads((ROOT / "avatars" / f"{cid}.json").read_text())
        cx = (i % cols) * cell_w + cell_w / 2
        cy = (i // cols) * cell_h + top_pad + 150
        els.append(figure(a, cx, cy, 1.0))
    els.append("</svg>")
    out.write_text("\n".join(els) + "\n")
    print(f"cast lineup: {len(lineup)} characters -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
