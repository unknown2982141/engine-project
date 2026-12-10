# Engine — Node + three.js renderer

Code-rendered Roblox Shorts, headless. No Blender, no Roblox
Studio, no AI video generator. 1080×1920, 24 fps by default.

## Install

```sh
npm install        # three, @napi-rs/canvas (pinned, see package.json)
python setup_check.py --fix   # from the repo root: checks Node, ffmpeg, fonts
```

## Run (one clip, end to end)

```sh
python make_video.py demo            # 12 s demo, end to end
python make_video.py new my_video --text "In this town, ..."
python make_video.py voice my_video --target 30
python make_video.py check my_video
python make_video.py place1 my_video
python make_video.py preview my_video
python make_video.py approve my_video
python make_video.py final my_video [--profile high]
```

## Run (Node tools directly)

```sh
# Director: script -> shot list + story-arc note
node engine/direct.mjs --script script.txt --out plan.json --shape A --hero mia --seed 7

# Checks (all must pass before a final render)
node engine/render.mjs --story plan.json --check
node engine/lint.mjs --story plan.json [--strict]
node engine/gate.mjs --story plan.json --clip bounce/clips/my_video

# Stills-first gate
node engine/stills.mjs --story plan.json --out bounce/clips/my_video/stills --profile draft
node engine/stills.mjs --approve bounce/clips/my_video/stills

# Render (profiles: draft 540x960, standard 720x1280, high 1080x1920, ultra 1080x1920 1.5x)
node engine/render.mjs --story plan.json --out frames --profile high --gate bounce/clips/my_video

# Preview / QA / captions / publish / export
node engine/preview.mjs --frames frames --story plan.json --out preview.mp4 --stills stills
node engine/qa.mjs --frames frames --story plan.json --out qa-report.json
node engine/captions.mjs --story plan.json --out captions
node engine/publish.mjs --frames frames --mp4 out.mp4 --story plan.json --out publish
node engine/export.mjs --frames frames --out out.mp4 [--audio narration.mp3]
```

Captions are burned into the frames during the render (drawn on
the frame), so export needs no font and no drawtext step.
Standalone caption clips (green-screen + alpha + SRT) come from
`engine/captions.mjs`.

## Headless GL — the honest fallback

`three.js` does the scene graph, camera math and lighting. The
`gl` npm package (native headless GL) does **not** install in this
VM: node-gyp cannot extract its Node-headers tarball here
(`TAR_ENTRY_ERROR EPERM / fchown`, reproduced in /tmp and in the
workspace, 2026-12-09), and there is no Chromium binary for a
WebGL browser path. So meshes are projected with
`THREE.Vector3.project()` and rasterised as shaded polygons on a
2D canvas (`@napi-rs/canvas`). Frames are real renders of the
three.js scene — only the GPU rasteriser is swapped out. If
headless GL ever becomes available, point the same scene at a
`WebGLRenderer`.

## Always-on rules (HIDUP)

Breathing + blinking (0.12 s every ~3.7 s, per character, never
in unison), reaction delays (non-heroes 0.2 s after the hero,
crowd faces spread person by person), ambient motion (crowd sway,
trees in the wind), breathing camera (tiny sinusoidal drift),
prop-state continuity (pressed button stays pressed, stopped
fountain stays stopped). Material rule: world surfaces get
deterministic ±4% variation + coloured bounce fill; character
identity colours stay exact.

## The plan format

`engine/story-schema.json` — one entry per spoken sentence: where
it happens, who stands where and what they do on which word, one
camera per sentence (angle · lens · light), word timings. The
voice is the clock: cuts, pops and face changes anchor to spoken
words. See `skill/references/` for the formula, shots and QA rules.
