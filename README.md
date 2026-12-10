# Roblox Shorts Engine

Code-rendered "In this town, …" Roblox Shorts. Node + three.js,
headless — no Blender, no Roblox Studio, no AI video generator,
no paid plan. SensBlox formula: ~2 min / ~410 words, 10 beats,
one camera per shot, cuts on word timings, big white
word-at-a-time captions with black outline, 1080×1920, 24 fps.

## Start: 15 minutes, no coding

```sh
python setup_check.py --fix
python make_video.py demo
```

`make_video.py demo` renders the 12-second demo end to end
(examples/demo) and leaves `out.mp4` in `bounce/clips/demo/` and
a preview at `examples/demo/demo_preview.mp4`.

## Make a video

```sh
python make_video.py new my_video --text "In this town, ..."
python make_video.py voice my_video --target 30
python make_video.py check my_video
python make_video.py place1 my_video     # watch place 1, then:
python make_video.py approve-place1 my_video
python make_video.py preview my_video    # stills sheet first
python make_video.py approve my_video
python make_video.py final my_video      # gated delivery render
```

Every step has a working script behind it — this is a manual
*with* the tool. See `bounce/STORY_PIPELINE.md` (the chain and
the gates) and `bounce/ENGINE.md` (how the renderer works).

## Layout

```
make_video.py / setup_check.py / settings.py   Python entry points
engine/        Node renderer: direct, lint, gate, stills, render,
               qa, captions, publish, preview, export
assets/        code-built R6 characters, faces, props, sets
avatars/       33 named characters as small JSONs (mia, milo, ...)
audio/         narration, music bed, SFX, word timings
audio_tools/   voice ladder (edge-tts -> Kokoro -> ElevenLabs), mix
bounce/        clips (one folder per video), core/camera/scenes/
               moves/render/tools, STORY_PIPELINE.md, ENGINE.md
blender/       optional Blender adapters only (Blender NOT required)
skill/         the skill as a unit: SKILL.md + references + template
examples/demo/ the 12s demo (plan.json + script.txt + demo_preview.mp4)
templates/     story templates
research/      other-repos research notes (ideas only, no code copied)
```

## Gates

`final` refuses to run until: the drift lint + Asset Gate pass,
place 1 is approved, and the stills sheet is approved. Then QA
(black/white/frozen/pop, loudness, caption safe-zone, measured
viral-baseline thresholds) and a publish kit (covers, first-1.5-s
strip, contact sheet, posting copy, delivery check) run on every
render. See `skill/references/qa.md`.

## Voice

The voice is the clock: voice first, word timings second, every
cut/pop/face change anchored to a spoken word. Provider ladder:
edge-tts (free, no account) → Kokoro (free, offline) → ElevenLabs
(best). Keys live in `keys.env` (copy `keys.example.env`), never
in chat, never committed. Never asks for a Roblox password or a
`.ROBLOSECURITY` cookie.

## Licences

* Code and docs in this repo: **MIT** (see `LICENSE`).
* Fonts (Fredoka, Montserrat, Noto Sans): **SIL Open Font License
  1.1** — see `fonts/LICENSE.txt`.
* SFX: Kenney CC0 / BigSoundBank free (do not resell).
* Ground textures: ambientCG CC0.
* No copyrighted assets are downloaded or bundled. Characters are
  original blocky figures — never Roblox logos or other creators'
  avatars, faces, scripts or videos.

## What this engine does NOT do

* Roblox Studio over MCP as the core (optional Blender path only).
* External AI-video prompt packs — code rendering, no credits.
* Remotion — its workflow/QA ideas are implemented directly.
* Third-party skill code: packaging shape only, paraphrased.
  The ZIP at `user/files/Roblox-Shorts-Skill-Suite-fixed.zip` is
  never executed, run, or copied from (it failed safety checks).
