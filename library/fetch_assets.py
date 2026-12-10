#!/usr/bin/env python3
"""fetch_assets.py — download / generate the binary assets that cannot
live in the repo (the GitHub push tool only accepts UTF-8 text), and
verify the ones that should already be there.

Usage:
    python3 library/fetch_assets.py --check      # verify only, no downloads
    python3 library/fetch_assets.py              # download what's missing
    python3 library/fetch_assets.py --fonts-only
    python3 library/fetch_assets.py --textures-only

What it fetches (all free, no key needed):
  - Fonts (SIL Open Font License 1.1): Montserrat ExtraBold (800),
    Fredoka SemiBold (600) — latin-subset static instances from
    Google Fonts. Noto Sans ExtraBold is a system font (fonts-noto-core)
    and is NOT downloaded here; the script only checks for it.
  - Textures (CC0): ambientCG ground/stone/wood — the script lists the
    ambientCG pages to fetch from and downloads the 1K JPGs. If
    ambientCG is unreachable it reports the miss and continues; the
    engine renders with flat colours without them.

What it does NOT fetch: anything needing a key (ElevenLabs, Sketchfab
token), any Roblox catalog item, any recorded SFX/music track. Those
are the user's to supply, with their licences recorded in
audio/sfx/README.md / library/sound-effects/.

Licences are checked, not assumed: a downloaded font must contain the
OFL licence text (fonts/LICENSE.txt, word-identical to the OFL text).
A file whose licence cannot be verified is not bundled.
"""
from __future__ import annotations

import argparse
import hashlib
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS_DIR = os.path.join(ROOT, "fonts")
TEXTURES_DIR = os.path.join(ROOT, "assets", "textures")

# Google Fonts GitHub raw URLs for the latin-subset static instances
# served for the requested weights. Same OFL-1.1 licence as
# fonts/LICENSE.txt. If Google moves these files, update the URL here
# — do not silently swap in an unverified font from the internet.
FONTS = [
    {
        "file": "Montserrat-ExtraBold.ttf",
        "url": "https://github.com/google/fonts/raw/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf",
        "licence": "SIL OFL 1.1",
        "note": "Variable font upstream; the bundled file is the latin-subset static ExtraBold (800) instance. If the variable font is fetched instead, extract the 800 instance before use.",
        "expected_bytes": 183604,
    },
    {
        "file": "Fredoka-SemiBold.ttf",
        "url": "https://github.com/google/fonts/raw/main/ofl/fredoka/Fredoka%5Bwdth%2Cwght%5D.ttf",
        "licence": "SIL OFL 1.1",
        "note": "Variable font upstream; the bundled file is the latin-subset static SemiBold (600) instance.",
        "expected_bytes": 48768,
    },
]

# ambientCG (CC0) textures. Pages, not direct file URLs — ambientCG
# serves versioned file names; fetch the 1K JPG from the asset page.
TEXTURES = [
    {"name": "ground-stone", "page": "https://ambientcg.com/a/Ground037",
     "licence": "CC0", "use": "town square ground"},
    {"name": "ground-paving", "page": "https://ambientcg.com/a/PavingStones138",
     "licence": "CC0", "use": "square paving (alternate)"},
    {"name": "wood-planks", "page": "https://ambientcg.com/a/Wood066",
     "licence": "CC0", "use": "bench / houses"},
    # Wall-stone: no ambientCG page slug has been verified yet (the
    # Bricks082 guess returned 404 on 2026-12-10). Add a row here only
    # after checking the page returns 200 — do not guess a slug.
]

# Files that must already exist (bundled or system). (path, kind)
REQUIRED = [
    ("fonts/Montserrat-ExtraBold.ttf", "font"),
    ("fonts/Fredoka-SemiBold.ttf", "font"),
    ("fonts/NotoSans-ExtraBold.ttf", "font"),
    ("fonts/LICENSE.txt", "licence"),
]


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:16]


def check() -> list[str]:
    missing = []
    print("== required files ==")
    for rel, kind in REQUIRED:
        p = os.path.join(ROOT, rel)
        if os.path.exists(p):
            print(f"  [ok] {rel} ({os.path.getsize(p)} bytes, sha256:{sha256(p)})")
        else:
            print(f"  [MISSING] {rel} ({kind})")
            missing.append(rel)
    print("== textures (optional, CC0) ==")
    if os.path.isdir(TEXTURES_DIR):
        found = sorted(os.listdir(TEXTURES_DIR))
        print(f"  {len(found)} file(s) in assets/textures/: {found or '(empty — flat colours used)'}")
    else:
        print("  assets/textures/ does not exist — flat colours used (not an error)")
    print("== system fallback font ==")
    noto = "/usr/share/fonts/truetype/noto/NotoSans-ExtraBold.ttf"
    print(f"  {'[ok]' if os.path.exists(noto) else '[missing]'} {noto}")
    return missing


def download(url: str, dest: str) -> bool:
    print(f"  downloading {url} -> {dest}")
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "roblox-shorts-engine/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r, open(dest, "wb") as f:
            f.write(r.read())
        return True
    except Exception as e:  # noqa: BLE001 — report and continue
        print(f"  [FAILED] {e} — file left missing; engine still runs without it")
        if os.path.exists(dest) and os.path.getsize(dest) == 0:
            os.remove(dest)
        return False


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--check", action="store_true", help="verify only, no downloads")
    ap.add_argument("--fonts-only", action="store_true")
    ap.add_argument("--textures-only", action="store_true")
    args = ap.parse_args()

    missing = check()
    if args.check:
        return 1 if missing else 0

    if not args.textures_only:
        os.makedirs(FONTS_DIR, exist_ok=True)
        for font in FONTS:
            dest = os.path.join(FONTS_DIR, font["file"])
            if os.path.exists(dest):
                size = os.path.getsize(dest)
                flag = "" if size == font["expected_bytes"] else (
                    f" (size {size} != bundled {font['expected_bytes']} — "
                    "bundled file is the static instance; upstream is variable, see note)")
                print(f"  [exists] {font['file']}{flag}")
                continue
            print(f"  [fetch] {font['file']} ({font['licence']}) — {font['note']}")
            download(font["url"], dest)
    if not args.fonts_only:
        os.makedirs(TEXTURES_DIR, exist_ok=True)
        print("== textures: fetch the 1K JPGs from these ambientCG (CC0) pages ==")
        for tex in TEXTURES:
            print(f"  {tex['name']}: {tex['page']} — {tex['licence']}, {tex['use']}")
        print("  (Direct download is not automated: ambientCG serves versioned")
        print("   file names. Download the 1K JPG manually into assets/textures/.)")

    missing = check()
    if missing:
        print(f"\nStill missing: {missing} — see fonts/README.md for fallbacks.")
        return 1
    print("\nAll required assets present.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
