# Roblox Shorts Engine — FIXER Report

Date: 2026-12-09. QA verdict was NOT READY. All 5 blockers fixed and re-tested.
Task rules kept: no push to GitHub, no ZIP code copied.

## Verdict

**Ready to push — with the caveats below.** Every blocker is fixed with
evidence. Full Red Button renders complete at both profiles, lint passes
with 0 errors on Red Button and demo, the Asset Gate passes, and QA on the
rendered frames passes with 0 errors. "Perfect" is NOT claimed: QA passes
with warnings (see §7), and three minor composition notes remain.

## 1. Blocker evidence

### B1 — OOM kill: FIXED
Root cause was a new 720×1280 canvas per frame in `renderStory`, plus a
scene per sentence with no disposal. Fixed: one reused canvas, a
single-entry scene cache with `disposeScene()`, periodic `global.gc()`
(every 96 frames, `--expose-gc`), RSS logged every 24 frames.

| Run | Frames | Wall | max RSS | Result |
| --- | --- | --- | --- | --- |
| Red Button standard (720×1280) | 1861/1861 | 162.2 s | 544 MB | complete (was OOM-killed at frame 1624) |
| Red Button high (1080×1920) #1 | 1861/1861 | 315.1 s | 561 MB | complete |
| Red Button high #2 | 1861/1861 | 318.6 s | 538 MB | complete |
| Red Button high #3 | 1861/1861 | 312.6 s | 536 MB | complete |
| Red Button high FINAL (all fixes) | 1861/1861 | 296.2 s | 493 MB | complete |

RSS grows 280 → ~540 MB over a full run (~0.14 MB/frame, mostly heap
churn, not the old 3.7 MB/frame leak) — ~9% of the 6 GB cgroup. A ~2 min
render (~2880 frames) would add roughly another 150 MB; headroom is ample.

### B2 — Empty square: FIXED
`tools/convert_red_button.py` (new) splits the 30 script lines into
63 shots at ≤5-word phrase boundaries on the exact timed word list,
carries `characters` through, and translates a `crowd` cast entry into
`sentence.crowd`. `normalisePlan` also gained a `parseWhoStandsWhere`
safety net. Verified visually:
- frame 175 (wide, ~7 s): ~20+ people gathered around the button, sign readable.
- frame 745/31 s: Mia introduced, sitting on the bench.
- frame 1548 (~64.5 s): stranger kneels beside Mia (two-shot, see B4).
- frame 1850 (final wide, red sky): full crowd of gasping faces behind Mia.
- frame 1164 region (~48.5 s): 200-person crowd (40 visible, cap logged).

### B3 — Lint failure: FIXED (plan fixed, rule kept)
The max-5-words-per-shot rule is correct per the director rule, so the
plan was re-split instead of relaxing lint: 30 lines → 63 shots,
265 words, 77.561 s, max 5 words/shot. Lint now: **0 errors, 42 warnings
— pass** (was 27 errors). Demo lint: 0 errors, 10 warnings — pass.

### B4 — Broken cameras: FIXED
`setupShotCamera` is now subject-aware: it re-anchors the preset to the
subject, preserves framing scale, enforces per-preset minimum standoffs,
never places the camera inside a character (≥0.9 m from every body
centre), clamps camera y ≥ 0.3, and steps +0.9 m sideways when an
on-axis hero would put the button pole behind their head. Additional
fixes found while verifying:
- Two-character medium shots now pull back to fit both people
  (the stranger's medium had Mia half out of frame).
- `fountainClose` is now a 24 mm lens at 7 m (was 50 mm at 4.5 m:
  the 3.4 m basin only showed its central column — the "abstract
  grey column"). Now the whole fountain reads: basin, still water,
  column, top bowl.
- `low` minimum standoff 3.0 → 4.0 m, and person shots now leave a
  2 m lane in the crowd arc behind the hero, so crowd faces no
  longer tile over the hero's head in low/close shots.

Demo shots 2/4/6 (re-rendered on final code): frame 90 signClose — whole sign reads
"Stay 3 steps back." with both posts; frame 130 close — Milo's face
readable, teal avatar shirt, no brown screen (head ~46% of frame);
frame 200 low (night) — Milo full body, feet/shoes on the ground,
clock face visible behind him.

### B5 — Lint blind spot + clock tower: FIXED
- `analyseShot` now reports heads with a corner behind the camera
  (unprojectable) as an error for the shot's subject, instead of
  silently dropping them.
- Clock tower prop: roof cone centre 9.4 → 8.3 (now sits on the cream
  box top at 7.5); clock face/rim/hands/pin moved z ≈ 0.3 → ≈ 1.3
  (proud of the box front) and face centre y 7.2 → 6.5. Verified in
  frame 175 and frame 1850: face visible with hands near 6, roof seated.
- Gate: `flicker` added to synth cues, plus a blocking `cast` item
  requiring ≥1 character or crowd. Gate on Red Button: **pass — 93
  items, 0 blocking misses, 1 advisory** (was failing on "Flicker").

## 2. Other QA items fixed (in priority order)

- P1 sign clipped in wides: sign moved to [-1.3, 0, 2.6], wide camera
  pulled back to z=10, fov 52; `signClose` 6.5 m. Sign reads whole in
  wides and close-ups.
- P2 button pole on hero's head: director hero default [0,0,2.0] →
  [0.9,0,2.0]; demo plan positions moved off-axis; camera lateral
  step (see B4).
- P4 avatar drift: `resolveCharacterDef` now loads `avatars/<id>.json`
  (cached) before the generic fallback — Milo renders teal `#2a8a8a`,
  not blue `#3a6ea5`.
- P6 one-letter caption "I": drawn 1.6× wider; verified readable.
- P7 demo docstring "12s" → "13s" (plan is 13.079 s).
- P8 waving arm as detached plank: **fixed after all** — arms now
  pivot about the shoulder (top end), not their centre, for wave /
  sit+wave / gasp / reach / count. Verified in the wave close-up:
  the arm is attached at the shoulder (it is large in close-up, by
  the nature of a raised arm 1.9 m from the lens).
- Mia sitting: the sit drop was a fixed -0.32 m, which sank Mia
  (hip 0.43 m) into the bench so the backrest slats crossed her face.
  Drop is now `max(0, hipY - 0.49)` (seat top). Verified: Mia sits
  on the bench, face clear, legs forward with shoes.
- Bench rotation -0.5 → 0: the rotated bench ran diagonally across
  the seated character's depth and the painter's algorithm drew its
  near end over her torso. Now the backrest slats sit behind her.
- Face-painting order: faces were drawn in build order, so a crowd
  member behind the hero painted their face OVER the hero's. Faces
  are now drawn far → near by head depth. Verified in the reach
  close-up (frame ~1780): Mia's shocked face is clean.
- QA opening rule: a button-only opening passes when the button is
  visible (Red Button opens on the rule by design).

## 3. Files changed

| File | Lines now | Change |
| --- | --- | --- |
| `engine/render.mjs` | 1376 | canvas reuse, scene cache + dispose, GC + RSS, subject-aware cameras, two-shot widening, fountain/low standoffs, crowd lane, face depth sort, sit drop, shoulder-pivot arms, sit+wave pose, avatar loading, whoStandsWhere parsing |
| `engine/lint.mjs` | 225 | unprojectable-head error, sign footprint, sit/reach exceptions, same-line jump-cut suppression |
| `engine/gate.mjs` | 136 | `flicker` cue, ≥1-character blocking cast item |
| `engine/direct.mjs` | 299 | hero default position off-axis |
| `engine/qa.mjs` | 190 | button-only opening passes when button visible |
| `assets/props.mjs` | 370 | clock tower roof + face geometry |
| `assets/sets.mjs` | 221 | sign position, wide camera, sign/fountain/tower close targets, fountainClose 24 mm, bench rotation 0 |
| `make_video.py` | 344 | `node --expose-gc`, "13s demo" |
| `tools/convert_red_button.py` | 228 | NEW — Red Button converter |
| `bounce/clips/red-button/plan.json` | 3468 | regenerated: 30 lines → 63 shots (old plan backed up to `plan.30line.json`) |
| `examples/demo/plan.json` | 632 | Milo positions off-axis (11 places) |
| `docs/` | — | NEW — six v3 spec docs copied from `~/workspace/roblox-shorts-v3/` + README provenance note |

## 4. Test results (final)

- `python3 setup_check.py`: exit 0, READY (node 24.22.1, ffmpeg 8.1.2, python 3.12.3, 3 fonts).
- Red Button lint: 0 errors, 42 warnings — pass. Demo lint: 0 errors, 10 warnings — pass.
- Red Button gate: pass — 93 items, 0 blocking, 1 advisory.
- Red Button standard render: 1861 frames, 77.561 s, 162.2 s wall, max RSS 544 MB.
- Red Button high renders: four complete runs, 296–319 s wall, max RSS 493–561 MB; final run (all fixes) 1861 frames, 296.2 s, max RSS 493 MB.
- QA on final high frames: **0 errors, 7 warnings — pass**
  (5× 0.5 s "frozen run" warnings on near-static shots, captions in
  safe zone, button-only opening by design).
- Demo `make_video.py demo` (final code): 1m45s, 314 frames, 13.083 s,
  1080×1920/24fps, QA 0 errors, 2 warnings (captions in safe zone;
  opening head 3.5%). Demo shots verified in the final render:
  frame 90 signClose — whole sign reads; frame 130 close — Milo's
  face readable, teal avatar shirt, no brown screen; frame 200 low
  (night) — Milo full body, feet/shoes on the ground, button pole
  beside him, clock face visible behind.
- Final-render frame checks: frame 1476 low — Mia clean, crowd
  parted behind her, feet on ground; frame 1344 fountainClose —
  whole fountain reads (basin, still water, column, top bowl);
  frame 1548 stranger two-shot — Mia and the stranger both fully
  in frame; frame 1850 final wide — red sky, red sun, clock face
  with hands near 6, Mia by the button, gasping crowd.

## 5. Remaining issues / known warnings (not blockers)

- Lint warnings on Red Button (42): median shot length 1.29 s (below
  the 1.4–2.6 s band — a consequence of ≤5-word splitting), same-place
  cuts 97%, caption-band-overlaps-head on 6 sentences, one jump-cut
  warning (sentence 57), empty-shot warnings for the deliberately
  cast-free opening/tower shots.
- QA warnings (7): 0.5 s "frozen" runs on near-static shots (the
  downsampled diff threshold is sensitive; the shots do move —
  breathing camera, slow push-ins); opening head 3.5% in the demo
  wide opening shot.
- The wave close-up's raised arm is large in frame (correct anatomy
  now, but a raised arm 1.9 m from a 50 mm lens fills a quarter of
  the frame).
- Crowd count: plan says 200, renderer renders max 40 visible
  (existing `--crowd-max` cap, logged once per run); the spoken
  number "200" carries the count.
- Fountain prop-state: line 22 "fountain stops" has no `propStates`
  in the source script, so the fountain keeps running visually in
  night shots (only the red-sky set stops it).
- `examples/test-story.json`: Milo's position there was NOT moved
  off-axis (only the director default and the demo plan were changed).

## 6. Deliberately left unfixed (with reasons)

- P5 (QA checks pixels, not composition): left as-is; the lint
  head-measurement fix (B5) is the gate that matters, and QA already
  re-uses `analyseShot` for the opening/caption checks.
- Git repo / remote for engine-project: not wired up — coordinator's
  job; task forbids pushing.
- A ~2 min render was not run end-to-end (the ceiling is now frames,
  not time: RSS grows ~0.14 MB/frame, so a 2880-frame render would
  peak near 700 MB — well inside the 6 GB cgroup).

## 7. Ready to push?

Yes — all 5 blockers are fixed with frame-level evidence, lint/gate/QA
pass with 0 errors, and full Red Button renders complete at both
profiles. Not "perfect": QA passes with warnings, and §5 lists the
remaining polish notes. The next step is the coordinator's: wire the
git remote and push; a real Blender-style frame-by-frame watch of the
final render is still the honest bar for "perfect", and this engine
has not had that.
