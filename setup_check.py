#!/usr/bin/env python3
"""setup_check.py — check (and with --fix, install) everything the
engine needs. Start here on a new machine: 15 minutes, no coding.

    python setup_check.py          # report only
    python setup_check.py --fix    # install what is missing

Checks: Node >= 20, npm dependencies (three, @napi-rs/canvas),
ffmpeg, Python >= 3.10, fonts, Blender (optional — the Node
renderer does not need it; only the optional Blender path does).
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def check_node():
    node = shutil.which("node")
    if not node:
        return False, "node not found — install Node 20+ (https://nodejs.org)"
    r = subprocess.run(["node", "--version"], capture_output=True, text=True)
    ver = r.stdout.strip().lstrip("v")
    major = int(ver.split(".")[0])
    return major >= 20, f"node {ver}"


def check_npm_deps():
    pkg = ROOT / "package.json"
    mods = ROOT / "node_modules"
    if not pkg.exists():
        return False, "package.json not found"
    if not (mods / "three").exists() or not (mods / "@napi-rs" / "canvas").exists():
        return False, "node_modules incomplete — run: npm install"
    return True, "three + @napi-rs/canvas installed"


def check_ffmpeg():
    ff = shutil.which("ffmpeg")
    if not ff:
        return False, "ffmpeg not found — install ffmpeg (apt/brew/choco)"
    r = subprocess.run(["ffmpeg", "-version"], capture_output=True, text=True)
    return True, r.stdout.splitlines()[0]


def check_python():
    return sys.version_info >= (3, 10), f"python {sys.version.split()[0]}"


def check_fonts():
    fonts = list((ROOT / "fonts").glob("*.ttf"))
    return bool(fonts), f"{len(fonts)} bundled font(s) in fonts/"


def check_blender():
    bl = shutil.which("blender")
    return True, f"blender {bl}" if bl else "blender not installed (optional — Node renderer does not need it)"


CHECKS = [
    ("node >= 20", check_node, True),
    ("npm dependencies", check_npm_deps, True),
    ("ffmpeg", check_ffmpeg, True),
    ("python >= 3.10", check_python, True),
    ("fonts", check_fonts, True),
    ("blender (optional)", check_blender, False),
]


def run_checks():
    ok_all = True
    for name, fn, required in CHECKS:
        try:
            ok, detail = fn()
        except Exception as e:  # noqa: BLE001
            ok, detail = False, str(e)
        print(f"  [{'ok  ' if ok else 'MISS'}] {name}: {detail}")
        if not ok and required:
            ok_all = False
    return ok_all


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fix", action="store_true", help="install missing npm dependencies")
    args = ap.parse_args()
    print("setup check:")
    ok_all = run_checks()
    if args.fix and not ok_all:
        print("fix: npm install ...")
        r = subprocess.run(["npm", "install", "--no-audit", "--no-fund"], cwd=str(ROOT))
        if r.returncode != 0:
            print("fix: npm install failed — see the output above")
            return 1
        print("fix: re-checking ...")
        ok_all = run_checks()
    if not ok_all:
        print("NOT READY — fix the MISS items above, or run: python setup_check.py --fix")
        return 1
    print("READY — try: python make_video.py demo")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
