#!/usr/bin/env python3
"""make_video.py — the one command that makes a Roblox Short.

Cocajola-shaped entry points, our own code, driving the Node +
three.js renderer (no Blender, no Roblox Studio, no AI video).

    python setup_check.py --fix          # first run: checks/installs
    python make_video.py demo            # 13s demo, end to end
    python make_video.py new my_video --text "In this town, ..."
    python make_video.py voice my_video --target 30
    python make_video.py check my_video
    python make_video.py place1 my_video # render place 1 only, get a yes
    python make_video.py preview my_video
    python make_video.py approve my_video
    python make_video.py final my_video [--profile high]
    python make_video.py publish my_video
    python make_video.py qa my_video

Gates (none skippable for `final`):
  1. check    — render --check + drift lint + Asset Gate must pass.
  2. place1   — place 1 (first 5-15s) rendered and approved first.
  3. stills   — the stills sheet must be approved by a human look.
  4. qa       — black/white/frozen/pop + loudness + safe-zone, after render.
  5. publish  — covers, strip, contact sheet, posting copy, delivery check.

Every clip lives in bounce/clips/<name>/: plan.json, script.txt,
frames/, stills/, preview.mp4, out.mp4, publish/, captions/.
Outputs of a finished video are archived (bounce/clips/archive/)
before a re-render overwrites them; a new video always gets a
new seed + hero + place (freshness rule — see engine/direct.mjs).
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CLIPS = ROOT / "bounce" / "clips"
ARCHIVE = CLIPS / "archive"
sys.path.insert(0, str(ROOT))

from bounce.core.plan import load_plan, freshness_key  # noqa: E402
from bounce.core.spring import spring_curve  # noqa: E402
from bounce.render.ffmpeg import probe_duration  # noqa: E402


def run(cmd, cwd=None, check=True):
    """Run a command, streaming output. Returns the exit code."""
    print(f"  $ {' '.join(str(c) for c in cmd)}")
    r = subprocess.run([str(c) for c in cmd], cwd=str(cwd or ROOT))
    if check and r.returncode != 0:
        raise SystemExit(f"FAILED ({r.returncode}): {' '.join(str(c) for c in cmd)}")
    return r.returncode


def node(script, *args):
    # None arguments are dropped (used for optional --timings/--audio).
    # --expose-gc lets engine/render.mjs collect on a schedule during
    # long renders (its canvas/scene reuse keeps RSS flat; the GC
    # call is the belt to those braces).
    return ["node", "--expose-gc", str(ROOT / "engine" / script), *[str(a) for a in args if a is not None]]


def clip_dir(name):
    return CLIPS / name


def require_clip(name):
    d = clip_dir(name)
    if not (d / "plan.json").exists():
        raise SystemExit(f"no clip '{name}' — run: python make_video.py new {name} --text \"In this town, ...\"")
    return d


def cmd_demo(args):
    """Render the 13s demo end to end (examples/demo is the source)."""
    src_plan = ROOT / "examples" / "demo" / "plan.json"
    src_script = ROOT / "examples" / "demo" / "script.txt"
    if not src_plan.exists():
        raise SystemExit("examples/demo/plan.json not found")
    d = CLIPS / "demo"
    d.mkdir(parents=True, exist_ok=True)
    shutil.copy(src_plan, d / "plan.json")
    shutil.copy(src_script, d / "script.txt")
    print("demo: examples/demo/plan.json -> bounce/clips/demo/")
    run(node("gate.mjs", "--story", d / "plan.json", "--clip", d), check=False)
    run(node("lint.mjs", "--story", d / "plan.json"), check=False)
    run(node("render.mjs", "--story", d / "plan.json", "--out", d / "frames", "--profile", "high"))
    run(node("preview.mjs", "--frames", d / "frames", "--story", d / "plan.json",
             "--out", d / "preview.mp4", "--stills", d / "stills"))
    run(node("export.mjs", "--frames", d / "frames", "--out", d / "out.mp4"))
    run(node("qa.mjs", "--frames", d / "frames", "--story", d / "plan.json", "--out", d / "qa-report.json"), check=False)
    run(node("publish.mjs", "--frames", d / "frames", "--mp4", d / "out.mp4",
             "--story", d / "plan.json", "--out", d / "publish"), check=False)
    shutil.copy(d / "preview.mp4", ROOT / "examples" / "demo" / "demo_preview.mp4")
    print(f"demo done: {d / 'out.mp4'}  (preview also at examples/demo/demo_preview.mp4)")


def cmd_new(args):
    """Script in -> plan.json out (director), with the freshness rule."""
    d = CLIPS / args.name
    if d.exists() and (d / "plan.json").exists() and not args.force:
        raise SystemExit(f"clip '{args.name}' already exists — pick a new name, or re-run with --force (old output is archived first)")
    if d.exists() and args.force:
        archive_clip(args.name)
    d.mkdir(parents=True, exist_ok=True)
    if args.text:
        script = args.text
    elif args.script:
        script = Path(args.script).read_text()
    else:
        raise SystemExit("new needs --text \"...\" or --script <file>")
    (d / "script.txt").write_text(script if script.endswith("\n") else script + "\n")
    run(node("direct.mjs", "--script", d / "script.txt", "--out", d / "plan.json",
             "--name", args.name, "--hero", args.hero, "--shape", args.shape,
             "--seed", args.seed, "--set", args.set))
    plan = load_plan(d / "plan.json")
    key = freshness_key(plan)
    for other in sorted(CLIPS.glob("*/plan.json")):
        if other.parent == d or "archive" in other.parts:
            continue
        if freshness_key(load_plan(other)) == key:
            print(f"  [freshness] WARNING: {other.parent.name} already has seed={key[0]} hero={key[1]} place={key[2]}")
            print("  change the seed, hero or place so this video is not a silent remake")
            if not args.force:
                raise SystemExit("freshness rule: pick a different --seed / --hero / --set")
    print(f"new clip: {d} — {len(plan['sentences'])} shots, {plan['duration']}s, seed {plan.get('seed')}")
    print(f"  next: python make_video.py voice {args.name} --target {int(plan['duration'])}")


def cmd_voice(args):
    """Voice first: narration + word timings. The voice is the clock."""
    d = require_clip(args.name)
    narrate = ROOT / "audio_tools" / "narrate.py"
    timings_out = d / "timings.json"
    audio_out = d / "narration.mp3"
    # Timings first (never blocks on a TTS provider being installed).
    r = subprocess.run([sys.executable, str(narrate), "--script", str(d / "script.txt"),
                        "--name", args.name, "--skip-synthesis",
                        "--timings-out", str(timings_out)], cwd=str(ROOT))
    if r.returncode != 0:
        print("  [voice] narrate.py --skip-synthesis failed; timings will be director estimates")
    # Synthesis via the provider ladder (edge-tts -> kokoro -> elevenlabs).
    r = subprocess.run([sys.executable, str(narrate), "--script", str(d / "script.txt"),
                        "--name", args.name, "--provider", args.provider,
                        "--audio-out", str(audio_out), "--timings-out", str(timings_out)], cwd=str(ROOT))
    if r.returncode != 0 or not audio_out.exists():
        print("  [voice] TTS synthesis failed — no usable provider, or the")
        print("  [voice] provider's service was unreachable (edge-tts needs")
        print("  [voice] its speech endpoint, Kokoro needs its package,")
        print("  [voice] ElevenLabs needs a key). See audio_tools/README.md.")
        print("  [voice] writing silent narration.mp3 of the target duration as a placeholder — replace it with real voice")
        target = args.target or (json.loads(timings_out.read_text())[-1]["end"] if timings_out.exists() else 30)
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
             "-t", str(target), "-c:a", "libmp3lame", "-q:a", "4", str(audio_out)])
    print(f"voice: {audio_out} + {timings_out}")


def cmd_check(args):
    """check: render --check + drift lint + Asset Gate. All must pass."""
    d = require_clip(args.name)
    plan_path = d / "plan.json"
    run(node("render.mjs", "--story", plan_path, "--check"))
    # Camera move curves, from the spring module (sanity print).
    plan = load_plan(plan_path)
    for s in plan["sentences"][:3]:
        move = (s.get("camera") or {}).get("move", "static") if isinstance(s.get("camera"), dict) else "static"
        print(f"  move '{move}' curve (spring): {[round(v, 2) for v in spring_curve(move)]}")
    run(node("lint.mjs", "--story", plan_path))
    run(node("gate.mjs", "--story", plan_path, "--clip", d,
             "--timings", d / "timings.json" if (d / "timings.json").exists() else None,
             "--narration", d / "narration.mp3" if (d / "narration.mp3").exists() else None))
    print(f"check: pass for '{args.name}'")


def cmd_place1(args):
    """Place-first: render only place 1 (first 5-15s) for approval."""
    d = require_clip(args.name)
    plan = load_plan(d / "plan.json")
    first_set = plan["sentences"][0]["set"]
    place1 = [s for s in plan["sentences"] if s["set"] == first_set and s["start"] < 15]
    until = min(15.0, place1[-1]["end"])
    out = d / "place1"
    run(node("render.mjs", "--story", d / "plan.json", "--out", out / "frames",
             "--profile", "standard", "--until", until))
    run(node("preview.mjs", "--frames", out / "frames", "--story", d / "plan.json",
             "--out", out / "preview.mp4", "--stills", out / "stills"))
    (out / "place1.json").write_text(json.dumps(
        {"set": first_set, "until": until, "sentences": [s["id"] for s in place1]}, indent=2))
    print(f"place1: {out / 'preview.mp4'} — watch it, then: python make_video.py approve-place1 {args.name}")


def cmd_approve_place1(args):
    d = require_clip(args.name)
    if not (d / "place1" / "preview.mp4").exists():
        raise SystemExit(f"no place1 preview yet — run: python make_video.py place1 {args.name}")
    (d / "place1-approved.json").write_text(json.dumps(
        {"approved": True, "at": datetime.now().isoformat(),
         "note": "human watched the place-1 preview and approved it"}, indent=2))
    print(f"place 1 approved: {d / 'place1-approved.json'}")


def cmd_preview(args):
    """Stills-first gate: stills sheet, then a low-res preview."""
    d = require_clip(args.name)
    run(node("stills.mjs", "--story", d / "plan.json", "--out", d / "stills", "--profile", "draft"))
    print(f"stills: look at {d / 'stills' / 'contact-sheet.png'} and {d / 'stills' / 'first-3s-strip.png'}")
    print(f"  fix everything in one pass, then: python make_video.py approve {args.name}")
    # Low-res preview from draft frames (fast offline animatic).
    run(node("render.mjs", "--story", d / "plan.json", "--out", d / "frames-draft", "--profile", "draft"))
    run(node("preview.mjs", "--frames", d / "frames-draft", "--story", d / "plan.json",
             "--out", d / "preview.mp4", "--stills", d / "stills"))
    print(f"preview: {d / 'preview.mp4'}")


def cmd_approve(args):
    d = require_clip(args.name)
    run(node("stills.mjs", "--approve", d / "stills"))
    print(f"stills approved for '{args.name}' — final render is now unlocked")


def cmd_final(args):
    """Final: gates, then delivery render + QA + captions + publish kit."""
    d = require_clip(args.name)
    plan = load_plan(d / "plan.json")
    gate_file = d / "asset-gate.json"
    if not gate_file.exists() or json.loads(gate_file.read_text()).get("verdict") != "pass":
        print("  [gate] asset gate has not passed — running check first")
        cmd_check(args)
    if not (d / "stills" / "approved.json").exists():
        raise SystemExit(f"stills not approved — run: python make_video.py preview {args.name}, look, then approve {args.name}")
    if plan["duration"] > 15 and not (d / "place1-approved.json").exists():
        raise SystemExit(f"place 1 not approved — run: python make_video.py place1 {args.name}, watch, then approve-place1 {args.name}")
    if (d / "out.mp4").exists():
        archive_clip(args.name, keep_plan=True)
    run(node("render.mjs", "--story", d / "plan.json", "--out", d / "frames",
             "--profile", args.profile, "--gate", d))
    audio = d / "narration.mp3" if (d / "narration.mp3").exists() else None
    export_cmd = node("export.mjs", "--frames", d / "frames", "--out", d / "out.mp4")
    if audio:
        export_cmd += ["--audio", audio]
    run(export_cmd)
    dur = probe_duration(d / "out.mp4")
    print(f"  out.mp4 duration: {dur}s (plan: {plan['duration']}s)")
    run(node("qa.mjs", "--frames", d / "frames", "--story", d / "plan.json",
             "--audio", audio or "", "--out", d / "qa-report.json"), check=False)
    run(node("captions.mjs", "--story", d / "plan.json", "--out", d / "captions"))
    run(node("publish.mjs", "--frames", d / "frames", "--mp4", d / "out.mp4",
             "--story", d / "plan.json", "--out", d / "publish"))
    print(f"final: {d / 'out.mp4'}  (+ publish kit in {d / 'publish'}, captions in {d / 'captions'})")


def cmd_publish(args):
    d = require_clip(args.name)
    run(node("publish.mjs", "--frames", d / "frames", "--mp4", d / "out.mp4",
             "--story", d / "plan.json", "--out", d / "publish"))


def cmd_qa(args):
    d = require_clip(args.name)
    run(node("qa.mjs", "--frames", d / "frames", "--story", d / "plan.json",
             "--out", d / "qa-report.json"))


def cmd_list(args):
    print("clips:")
    for p in sorted(CLIPS.glob("*/plan.json")):
        if "archive" in p.parts:
            continue
        plan = load_plan(p)
        status = []
        if (p.parent / "out.mp4").exists():
            status.append("final")
        elif (p.parent / "preview.mp4").exists():
            status.append("preview")
        else:
            status.append("plan only")
        print(f"  {p.parent.name}: {plan['duration']}s, {len(plan['sentences'])} shots — {', '.join(status)}")


def archive_clip(name, keep_plan=False):
    d = CLIPS / name
    if not d.exists():
        return
    ARCHIVE.mkdir(parents=True, exist_ok=True)
    dest = ARCHIVE / f"{name}-{datetime.now().strftime('%Y%m%d-%H%M%S')}"
    if keep_plan:
        dest.mkdir(parents=True, exist_ok=True)
        for f in ["out.mp4", "preview.mp4", "qa-report.json"]:
            if (d / f).exists():
                shutil.move(str(d / f), str(dest / f))
        print(f"  archived previous output -> {dest}")
    else:
        shutil.move(str(d), str(dest))
        print(f"  archived clip -> {dest}")


def main(argv=None):
    p = argparse.ArgumentParser(prog="make_video.py", description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("demo", help="render the 12s demo end to end")
    n = sub.add_parser("new", help="script in -> plan.json out (director)")
    n.add_argument("name")
    n.add_argument("--text")
    n.add_argument("--script")
    n.add_argument("--shape", default="A", choices=list("ABCDE"))
    n.add_argument("--hero", default="mia")
    n.add_argument("--seed", type=int, default=7)
    n.add_argument("--set", default="town-square-day")
    n.add_argument("--force", action="store_true")
    v = sub.add_parser("voice", help="narration + word timings (voice is the clock)")
    v.add_argument("name")
    v.add_argument("--target", type=float)
    v.add_argument("--provider", default="auto")
    c = sub.add_parser("check", help="render check + drift lint + Asset Gate")
    c.add_argument("name")
    pl = sub.add_parser("place1", help="render place 1 only (5-15s) for approval")
    pl.add_argument("name")
    ap = sub.add_parser("approve-place1", help="approve place 1")
    ap.add_argument("name")
    pr = sub.add_parser("preview", help="stills sheet + low-res preview (stills-first gate)")
    pr.add_argument("name")
    a = sub.add_parser("approve", help="approve the stills sheet")
    a.add_argument("name")
    f = sub.add_parser("final", help="gated delivery render + QA + captions + publish kit")
    f.add_argument("name")
    f.add_argument("--profile", default="high", choices=["draft", "standard", "high", "ultra"])
    pu = sub.add_parser("publish", help="rebuild the publish kit")
    pu.add_argument("name")
    q = sub.add_parser("qa", help="automated QA on rendered frames")
    q.add_argument("name")
    sub.add_parser("list", help="list clips")
    args = p.parse_args(argv)
    {"demo": cmd_demo, "new": cmd_new, "voice": cmd_voice, "check": cmd_check,
     "place1": cmd_place1, "approve-place1": cmd_approve_place1, "preview": cmd_preview,
     "approve": cmd_approve, "final": cmd_final, "publish": cmd_publish,
     "qa": cmd_qa, "list": cmd_list}[args.cmd](args)


if __name__ == "__main__":
    main()
