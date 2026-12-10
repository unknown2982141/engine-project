# Engine — how the renderer works

Node + three.js, code-rendered, headless. No Blender, no Roblox
Studio, no AI video generator, no Remotion. A text-only model can
render a Short from a plan.json with nothing but Node and ffmpeg.

## The render, honestly

* The scene is a real three.js scene: `THREE.Scene`,
  `PerspectiveCamera`, `MeshStandardMaterial` box / cylinder /
  sphere / cone meshes built by `assets/characters.mjs`,
  `assets/props.mjs` and `assets/sets.mjs` — blocky R6 characters,
  the red-button pole, bench, sign, clock tower, fountain, houses,
  lamps. One place, three lighting moods (day / night / red-sky)
  as lighting setups, not filters.
* three.js does the scene graph, the camera math and the lighting
  model (ambient + directional sun/moon + warm point lamps, one
  light per character).
* Rasterisation is a 2D-canvas fallback, because headless GL does
  **not** work in this VM: the `gl` npm package (native node-gyp
  build) fails to install — node-gyp cannot extract its
  Node-headers tarball here (`TAR_ENTRY_ERROR EPERM / fchown`,
  reproduced in /tmp and in the workspace, 2026-12-09) — and there
  is no Chromium binary for a WebGL browser path. So each mesh is
  projected with `THREE.Vector3.project()` through the shot's
  camera and drawn as shaded polygons on an `@napi-rs/canvas`
  canvas (painter's algorithm, Lambert shading from the set's
  lights, procedural ±4% material variation on world surfaces,
  coloured bounce fill on downward faces, character identity
  colours kept exact). Faces are drawn with
  `assets/faces.mjs drawFace()` onto the head's front face;
  captions are drawn on the frame (burned in). The frames are real
  renders of the three.js scene — only the GPU rasteriser is
  swapped out. If headless GL ever becomes available, the
  scene/camera/lighting code is already three.js and can be
  pointed at a `WebGLRenderer` instead.

## Layout

```
engine/
  render.mjs    the renderer (scene, camera, HIDUP, profiles, gate flag)
  direct.mjs    director: script -> shot list + story-arc note
  lint.mjs      drift lint + word anchoring + measured checks
  gate.mjs      Asset Gate (refuses to render until it passes)
  stills.mjs    stills-first gate (sheet + first-3s strip + approval)
  qa.mjs        automated QA (black/white/frozen/pop, loudness, safe-zone)
  captions.mjs  standalone caption clips (green-screen + alpha + SRT)
  publish.mjs   publish kit (covers, strip, contact sheet, copy, delivery check)
  preview.mjs   low-res preview MP4 + 3 stills per shot
  export.mjs    ffmpeg stitch frames + narration -> final MP4
  story-schema.json   the plan.json schema (per-sentence)
```

## Folders (Python side)

```
bounce/
  core/     plan loading, spring/bounce motion
  camera/   camera presets (mirror of assets/sets.mjs, for check)
  scenes/   the square: sets, moods, props (mirror, for check)
  moves/    acting vocabulary (actions, faces)
  render/   ffmpeg helpers (probe, loudness)
  tools/    stills status
  clips/    one folder per video: plan.json, frames/, stills/, out.mp4
  run.py    `python bounce/run.py <make_video args>`
blender/
  props.py      optional Blender manifest (Blender NOT required)
  rbx_import.py optional Roblox character mapping (no Studio, no login)
```

## What this engine does NOT do

* Roblox Studio over MCP as the core — Studio staging is an
  optional path only (see `blender/`). It needs Studio, a visible
  window and Windows-tested MCP plumbing; a text-only model
  cannot rely on it.
* External AI-video prompt packs (Kling / Seedance / Sora /
  Runway) — the whole point is code rendering with no
  video-model credits.
* Remotion — the ideas it carries (word-anchored timing,
  stills-first, QA script) are implemented as workflow and QA
  rules instead of a heavy framework.
* Importing third-party skill code: the hackerlolord lineage is
  structure-only (one instruction file + reference docs + working
  template renderer). Its code is not imported — third-party
  indexes flag high-severity scanner signals there, and the
  user's ZIP from that lineage already failed safety checks.
  Nothing in this repo is copied from it, and the ZIP at
  `user/files/Roblox-Shorts-Skill-Suite-fixed.zip` is never
  executed, run, or copied from.
