# Roblox Shorts Suite v2

A clean, from-scratch rebuild for making Roblox-style story Shorts in
real 3D — not AI video clips, and not a browser three.js renderer.

Built for potato, December 2026. Design and documents only in this
folder. No render has been run from this folder yet, and nothing here
was copied from the v1 ZIP or from the installed v1 skill.

## Target repo — do not create a new one

These v2 files are intended to be pushed at the root of the user's
existing repo:

**https://github.com/unknown2982141/engine-project**
— owner `unknown2982141`, repo `engine-project`.

That repo was verified to exist on 2026-12-09, with only one file
so far (`README.md` containing `# engine-project`) and one
Initial commit on 2026-12-09. Do **not** create a new repo for v2.
This local folder is the staging copy only. Pushing is handled
separately by the parent agent — nothing in this task pushes to
GitHub.

## What v2 is

v2 is a workflow, a checklist, and a test script. It says, in plain
language:

1. Study the best Roblox story Shorts and write down what they
   actually do — hook, story shape, pacing, shots, faces, movement.
2. Write a short script to that shape, and get it approved before
   any voice or animation work.
3. Record the voice, get the exact start time of every word, and
   cut long pauses.
4. Build the world and the characters in Blender, using Roblox
   Starter Rigs and real 3D models for the set.
5. Animate shot by shot, one camera per shot, with a test still
   for every shot before the full render.
6. Check every cut for ghost frames and every shot for cheap-looking
   movement, fix it, then render, add sound and captions, and export
   with FFmpeg.

The test story for v2 is the user's own script, "In This Town,
Nobody Touches The Red BUTTON" — Mia, 9, a big red button in the
town square, 200 people standing 3 steps back, a stranger in a long
grey coat, and a cliffhanger with the sky turning red.
See `scripts/red-button.md`.

A second, earlier test story is Milo in "In this town, everybody
can turn invisible except me" — 121 words, about Milo, 10, the only
kid in town you can always see. That story is kept as a reference
only; v2's first full build is the Red Button.

## Why v2 is designed to be better — and what is not proven yet

The previous approach used in this workspace was six 10-second
AI-generated video clips, stitched together. That can look
Roblox-like for a few seconds at a time, but it cannot keep the
same character, the same button, the same square, or the same face
from one clip to the next, and it cannot lip-sync to a script,
hold a pose for a beat, or repeat a camera move on purpose.

v2 is designed to fix those specific things:

| Problem with the AI-clip approach | What v2 does instead |
| --- | --- |
| Characters change face, outfit, or size between clips | One rigged character model per person, reused in every shot |
| The button, the square, and the crowd change between clips | One built set per place, reused in every shot |
| No real lip-sync or word timing | Voice first, word timings second, shots cut to the words |
| Camera drifts or jumps for no reason | One camera per shot, planned in the shot list, push-in or slow drift only |
| Expressions are whatever the generator guessed | A named face per line, from a small face set, checked on stills |
| Movement looks floaty or stiff | Ground contact, walk/run cycles, gestures, and idle motion checked in the first 40 seconds (corrected 9 Dec 2026 — not 40 frames) |
| A bad shot is only found after a long render | A contact sheet of one still per shot, approved before rendering |
| Captions drift from the voice | Captions built from the same word timings as the voice |

**This is a design claim, not a finished result.** Nothing in this
folder has been rendered in Blender yet. Do not say v2 is "100%
better" until the Red Button build passes every item in
`CHECKLIST.md`, the browser study of SensBlox and the tutorial
comes back, and a real render is watched frame by frame.
See "What is still unverified" below.

## Quickstart

This is the order. Do not skip a gate.

1. Read `FORMULA.md`. Learn the SensBlox shape before writing.
2. Read `SKILL.md`. That is the working order for every Short.
3. Read `scripts/red-button.md`. That is the approved test script.
4. Read `blender/SETUP.md`. Set up Blender, Roblox Studio, and
   the voice tools on the machine that will render.
5. Work through `CHECKLIST.md` as you go. A failed critical item
   stops the build until it is fixed.
6. Make the Red Button Short first. Do not start a second story
   until the first one passes QA.

Time to expect, from the public workflow this is based on: the
first setup is long — several hours, once. A single Short after
that is a story session, a voice session, a stills check, and a
render that can run unattended. Do not promise a time until the
setup machine is known.

## Folder map

```
roblox-shorts-v2/
  README.md            — this file
  SKILL.md             — the working skill: steps, gates, rules
  FORMULA.md           — the SensBlox formula, in detail
  CHECKLIST.md         — the fail-proof QA checklist
  scripts/
    red-button.md      — the Red Button test script + shot breakdown
  blender/
    SETUP.md           — Blender / Studio / render / export setup
```

No code, no models, no audio, and no rendered video are in this
folder yet. Those are made during a build, in a separate project
folder, and are not part of this design package.

## The SensBlox formula, in one paragraph

SensBlox (@SensBloxx) makes first-person Roblox stories. The
narrator names a visible rule in the first line, shows how the
whole town lives with that rule, introduces one person who is
different, puts that person in danger at about three-quarters of
the way through, and then flips the rule — the scary thing was
hiding, the annoying person was protecting someone, the rule
itself was the answer. The last line changes the meaning of the
first line. That shape is spelled out, beat by beat, in
`FORMULA.md`.

Public numbers, corrected by the completed browser study
on 2026-12-09: 253,000 subscribers and 42 videos as shown on
the channel that day; top Shorts by Popular were The Ocean
Pulls Back (35M views), Water And Fire Don't Mix (31M),
Don't Cross The Blue Line (26M), The Stone Gives You Animal
Powers (22M), I BECAME A ROMAN SOLDIER (16M), and Your Pets
Turn Into Ghosts (14M). Five more Shorts were watched in full
that day: The Thunder Scares Me (~5.4M), The Frozen Creature
(~2M), Summer And Winter (~1.1M), Climb The Well (~512K),
Hold In Pairs (~159K). Lengths are estimates only — Shorts
pages do not show duration. The older tracker figures (about
236,000 subscribers, about 184 million total views, about 34
videos) are stale. Do not quote any of these numbers as
current without re-checking them. See FORMULA.md §§1, 12–13
for the full watched breakdown. The verified format is
~2 minutes, ~410 words, first-person young-boy narration,
one camera per shot, cuts on Whisper word timings, and the
10-beat formula in FORMULA.md §2.

## The tutorial this is based on

"How to Make Viral 3D Roblox Shorts Using Claude (Free Workflow)"
— https://www.youtube.com/watch?v=Aghs7MBdv6M
— Kreelux, 8:01, posted 13 Nov 2025, 119K views at watch time.
Resources: https://kreelux.com/resources/roblox-animated-shorts-claude-blender
— the public workflow that measures the top Shorts first, then
writes, voices, builds sets in Blender, builds characters from
the Blocky Rig (300+ faces), animates the first 40 seconds
first, checks 3 stills per shot and a moving draft preview,
renders in EEVEE at 1080×1920, 24 fps, to PNG frames, and
exports with FFmpeg. Project folders are 01_research /
02_script / 03_audio / 04_blender / 05_output. The tutorial
presents the workflow as Claude + Blender, real rigs, no AI
video generator. Any income figure in the tutorial (for
example a SensBlox monthly figure of $14–17K, or $20M / $25M
view figures) is a creator claim only, NOT verified, and is
not repeated as fact here. Render samples are an unresolved
conflict: 16 (spoken / annotated list) vs 64 in a screenshot
(Viewport 16) — see FORMULA.md §4. Do not pick one as fact.

This folder paraphrases that workflow in its own words. It does
not copy the tutorial's prompts, its resources page, or any
YouTube transcript. If a detail in `FORMULA.md` or
`blender/SETUP.md` is marked UNVERIFIED, it came from a summary
or from the task brief, and it must be checked against the
browser study before it is treated as fact.

## Clean-room note

v2 was written from scratch for this task. It does not extract,
open, copy, import, run, or reuse any file from the v1 ZIPs
(`Roblox.Shorts.Skill.Suite.Ver.1.0_0_mp3k.zip`,
`Roblox-Shorts-Skill-Suite-fixed.zip`) or from the installed
Agentman skill `roblox-shorts-skill-suite-ver-10`. No file from
those sources was read while writing v2. Any similarity is in
the shared idea — a Roblox story Short — not in copied text or
code.

## What is still unverified — study completed 2026-12-09

- The browser study is complete (2026-12-09): the tutorial
  watched in full, eight SensBlox Shorts watched in full in
  total, recorded in `FORMULA.md` §§1–13. **v2 is still NOT
  claimed to be 100% better** — that claim stays blocked
  until the Red Button build passes every item in
  `CHECKLIST.md` and a real render is watched frame by frame.
- Still UNVERIFIED: exact shot lengths and word counts for
  the watched stories (lengths are estimates; Shorts pages
  show no duration); the music track (not identified);
  earnings and large view figures (creator claims only);
  render samples (16 vs 64 conflict, unresolved).
- The Red Button word count. The user supplied it as 265 words,
  30 lines, one minute. That count was not re-counted in this
  task. Count it again before recording the voice. At the
  SensBlox pace (~205 wpm) it needs expanding to ~410 words
  for a 2-minute Short, or accepting a shorter 60–80-second
  version — see `scripts/red-button.md`. Do not rewrite the
  user's script without their yes.
- Blender on the build machine. No Blender, package install,
  or render was run in this task, by design.

## Next step when Blender is available

Build the first 10 seconds first, not the whole Short: the
town square with the button, Mia on the bench, one camera,
one face, one walk. Render stills, then a short moving
preview, and run `CHECKLIST.md` on those 10 seconds. If
they do not look right, fix the rig, the lighting, or the
camera before building the rest — then the first 40 seconds,
then the whole Short.
