# Roblox Shorts Engine — skill

**What this is:** a code-rendered Roblox Shorts factory. One
script in, a finished vertical Short out — no Roblox Studio, no
Blender, no AI video generator, no paid plan. Node + three.js
draws blocky R6 characters, drawn faces and code-built sets at
1080×1920, 24 fps, following the SensBlox formula (~2 min /
~410 words, 10 beats, one camera per shot, cuts on word
timings, big white word-at-a-time captions with a black outline).

**Packaging (structure only, paraphrased from the research):**
one instruction file (this one) + focused reference docs +
a working template renderer, installable as a unit.

## Install

- Node ≥ 20, ffmpeg. `npm install` in this folder.
- No API keys. No paid services. Voice is the user's own audio
  or a local free voice; never paste a key into chat.

## Workflow (one video)

1. **Idea → shape.** Pick a shape from `templates/shapes.json`
   (five intake shortcuts). A bare idea gets shaped before
   scripting; the SensBlox 10 beats stay the spine.
2. **Script.** Copy `scripts/template.md` to
   `scripts/<slug>.md`, fill it in, get it approved. Do not
   rewrite a supplied script; record supplied exceptions.
   One line per shot, short sentences, numbers as digits.
3. **Plan.** Copy `templates/in-this-town.json` to
   `scripts/<slug>.json` (or start from `examples/test-story.json`
   / `examples/hat-town/`). One shot per line, one camera per
   shot, faces change on the word. See `templates/story-schema.md`
   for every field — and `engine/story-schema.json` for the
   renderer's live contract (`sentences`, `faceChanges`,
   sentence-level `crowd`).
4. **Asset Gate.** `python3 tools/asset_gate.py scripts/<slug>.json`
   Every item must be present (or the audio items honestly
   unverified) before the plan locks. A missing item is built
   and still-verified first; a missing item found mid-render is
   a gate failure — fix it, re-render only the affected shots.
   Gate data lives in `assets/asset-gate.mjs`.
5. **Freshness.** `python3 tools/freshness.py check scripts/<slug>.json`
   New seed, new cast assignment, new place variant per video
   (see `templates/freshness.md`). No silent remakes.
6. **Voice first.** Voice → word timings → everything else.
   First word at 0.0 s. Timings are estimates until real
   narration exists; never speed up the voice to fit a length.
7. **Place first.** Render and approve place 1 (5–15 s) before
   the rest. Then the full render (`engine/render.mjs`), the
   stills check, and the final MP4.
8. **Archive.** `python3 tools/freshness.py archive scripts/<slug>.json`
   Finished outputs live in `archive/` and `bounce/clips/<slug>/`.

## The pieces

| Area | Files | Owner |
| --- | --- | --- |
| Characters, faces, props, sets | `assets/characters.mjs`, `assets/faces.mjs`, `assets/props.mjs`, `assets/sets.mjs` | assets |
| Locked proportions & face sets | `assets/characters.mjs` (`R6_PROPORTIONS` v1), `assets/faces.mjs` (`FACE_SETS`, 8 core decals) | assets |
| Location kits | `assets/kits.mjs` (town-square, park, market-street, hat-street) | assets |
| Living world (HIDUP) | `assets/living-world.mjs` — breathing, blinking, reaction delays, ambient motion, breathing camera, prop continuity | assets (renderer implements the motion) |
| Materials | `assets/materials.mjs` — no flat colours, coloured bounce fill, toon + ink outlines | assets |
| Asset Gate | `assets/asset-gate.mjs`, `tools/asset_gate.py` | assets |
| Cast | `avatars/*.json` (39), `avatars_classic/*.json`, `CHARACTERS.md`, `tools/make_cast.py`, `tools/classic_faces.py`, `tools/cast_picture.py` | assets |
| Templates & schema | `templates/` — `in-this-town.json`, `story-schema.md`, `shapes.json`, `freshness.md` | assets |
| Renderer | `engine/render.mjs`, `engine/preview.mjs`, `engine/export.mjs`, `engine/story-schema.json` | renderer |
| Audio | `audio/`, `audio_tools/` | audio |
| Blender / Studio adapters | `blender/props.py`, `rbx/` (optional paths only) | assets |

## Hard rules

- **Original blocky characters only.** Never Roblox logos, other
  creators' avatars, faces, scripts or videos. Music/SFX CC0 or
  synthesised only.
- **Locked proportions.** R6 proportions v1 are frozen. Fix height,
  colours or hair — never the fractions — or the cast drifts.
- **Locked face sets.** A character wears only faces in their set.
- **Hero prop rule.** The red button + pole is the same spec in
  every shot: same size, same red, same place.
- **One camera per shot.** Every beat names angle · lens · light
  ("cinematic" is not a camera spec). No flat world materials;
  character identity colours stay exact.
- **Faces change on the word**, never with a tween. Crowd
  reactions spread 0.03 s per person, never all at once.
- **HIDUP always on.** Watched with sound off, no 3 seconds may
  feel dead except a deliberate silence beat.
- **No flat materials, coloured bounce fill, eye-level default.**
- **Do not copy repo code.** The research in `research/OTHER_REPOS.md`
  is ideas and measured numbers only, paraphrased; the ZIP lineage
  failed safety checks — structure only, never its code.
- **Supplied scripts are used word for word** unless the user
  agrees to a change. Do not invent a Wisdom line, a warm
  button, or an answer to a cliffhanger.

## Template project

`examples/hat-town/` — copy it, change the story, keep the
machinery. Smallest valid story: `examples/test-story.json`.
Full example: `scripts/red-button.json` (30 shots, 265 words,
Shape E cliffhanger, seed 101).
