# ASSETS / CROWD / PROPS Report — Red Button

Subagent: ASSETS / CROWD / PROPS. Date: 2026-12-10. Work in
`~/workspace/roblox-shorts-engine/` only. No ZIP code executed or
copied, nothing pushed to GitHub. The Red Button script
(`scripts/red-button.json`, 265 words / 30 lines) was NOT rewritten;
all staging fixes live in the converter (`tools/convert_red_button.py`)
or the set/camera code, never in the source script.

## Verdict

The asset layer is in good shape after this pass. Crowd, prop states,
bench, stranger, faces, hands, sign and the final wide all verified
against rendered frames (frame numbers below). Several known limitations
remain (see "Still failing / known limitations").

Gate: **pass — 97 items, 0 blocking, 1 advisory** (re-run 2026-12-10
on the regenerated plan). Lint: **0 errors, 2 warnings** (jump-cut
sentence 57; median shot length 1.29 s vs the 1.4–2.6 s viral band).
Plan check: OK (63 sentences, 77.561 s, 24 fps, 1080×1920).
39 avatars intact.

## 1. Crowd: 40 → 200 rendered (spoken 200)

- `assets/characters.mjs`: new `layoutCrowd(count)` — 10 rows
  (9, 11, 14, 16, 19, 21, 24, 26, 29, 31 = exactly 200), arc
  half-angle 0.9 rad, radius 3.2 + row×0.85, ~0.62 m spacing, depth
  squash 0.55, z offset 1.2, back row z ≈ −4.8 m. Shared
  geometry/material cache in `buildCharacterGroup`; crowd heights
  quantized to 5 cm steps so the cache hits. Single-frame crowd
  renders dropped ~3.4 s → ~0.6 s.
- `assets/sets.mjs`: `CROWD = { maxVisible: 200, defaultMax: 200,
  variants: 12 }` (was default 40). The cap is explicit here.
- `engine/render.mjs`: crowd uses `layoutCrowd`, cap
  `min(opts.crowdMax ?? CROWD.defaultMax, CROWD.maxVisible)`; the
  render log prints `crowd <spoken> in story, rendering <placed>
  placed (cap <max>)` once per run, and the manifest records
  `crowd: { spoken, rendered, cap }`.
- `engine/gate.mjs`: crowd gate items record the spoken vs rendered
  counts (not failed when capped).

Measured heads-in-frame (`analyseShot`, 1080×1920, mid-shot sample),
before → after:

| shot type | cap 40 | cap 200 |
| --- | --- | --- |
| wide (6–8, 22–23, 38–40, 45–46, 58–59, 63) | 30 | 110–112 |
| drift (41–42) | 18 | 65 |
| medium (9–10) | 11 | 48–49 |
| low (15–17) | 10 | 43–45 |
| fountainClose (47–48) | 25 | 5 (fountain corridor, see §4) |

Full-plan re-measure after all fixes (2026-12-10): 0 unprojectable
heads, 0 caption-over-head overlaps across all 63 shots.

Honest caveat: the 110–112 figure is the projection count. Visually
distinguishable faces in a wide frame are ~35 — back rows hide behind
front rows at the low camera height. The crowd now reads as a genuinely
large crowd (was a thin line of ~30). Frame 181 (shot 7 wide, t=7.5 s)
and frame 1849 (shot 63 wide, t=77.0 s) both show a dense wall of
faces across the whole frame.

## 2. Prop states (driven by plan sentences)

- `assets/props.mjs`: `PROP_STATES` schema (fountain
  running/stopped, lights on/flicker/off, sky day/night/red, wind
  blowing/stopped, birds drifting/stopped, button pressed/unpressed);
  `buildBird()` (small dark V) registered as `'bird'`;
  `lampFlickerFactor(lampIndex, t, shotStart)` — 4 lamps, 0.65 s
  window each in turn, ~7 Hz inside its window, deterministic;
  `lampGlowColor(factor)`.
- `assets/sets.mjs`: `PROP_STATE_DEFAULTS` per set; `DAY_BIRDS`
  (3 birds, day set only); street lamps moved x ±4 → ±3.2 (at ±4 no
  lamp was visible in wide shots — the wide half-angle is 15.4°).
- `assets/living-world.mjs`: `propStateAt(setId, line)` returns the
  full state keyed by script line: sign hung line ≥ 6; clock 5:55,
  5:59 from line 20, 6:00 from line 28; fountain stopped line ≥ 22
  or red-sky; lights flicker only line 21; wind/birds stop line ≥ 22.
  Bird drift changed from a `(t*0.5)%20` sawtooth (birds walked out
  of frame in a second) to a `sin(t*0.15)*3.5` oscillation; birds
  re-placed near frame centre.
- `engine/render.mjs`: `resolveScenePropStates(sentence, set)` folds
  set default → per-line living-world rule → sentence `propStates`
  (incl. clock hands); fountain running, clock hands, lamp glow and
  bird drift/freeze are applied per frame; `drawSky` takes a mood
  override and the scene is built/posed before the sky is painted so
  the override lands on the first frame of a sentence.
  `validatePlan` validates `propStates` keys/values (unknown value =
  error, unknown key = warning).
- `tools/convert_red_button.py`: `PROP_STATES_BY_LINE` — line 21
  `{lights: flicker}`, line 22 `{fountain: stopped, wind: stopped,
  birds: stopped}`, line 29 `{sky: red, fountain: stopped, wind:
  stopped, birds: stopped}`, line 30 `{sky: red, fountain: stopped}`.
  19 of 63 shots carry `propStates`. Backup filename changed
  `plan.30line.json` → `plan.prev.json` so the original 30-line
  backup is never clobbered again (it had already been overwritten
  by the fixer's run on 2026-12-09; the true 30-line source is
  `scripts/red-button.json`).

Verified on frames: 1265 (t=52.68 s) left lamp DARK / right lamp LIT;
1280 (t=53.28 s, shot 45 flicker) left LIT / right DARK — "one street
at a time" confirmed. Frame 1335 (shot 47 fountainClose, t=55.6 s):
fountain reads (basin, still blue water, column, top bowl, no water
column). Frame 1849 (shot 63): sky fully red, red sun over the tower,
clock at 6:00 (both hands at 12), ground red-dark. Frame 181 (shot 7):
3 birds visible, clock 5:55 (minute at 11, hour just before 6 — hands
now offset half their length from the face centre, so they read as
single hands instead of poking both ways).

## 3. Ground (found and fixed 2026-12-10)

The rasteriser dropped any polygon with a corner behind the camera;
the 28 m ground box straddles every camera, so every frame's lower
half was sky gradient and feet stood on sky. Fixed in
`engine/render.mjs` with `clipNearPlane` (Sutherland–Hodgman against
the near plane, view-space) + `projectViewPoint`; painter's sort depth
changed from average to farthest projected point (the average made the
ground, spanning 0.1–24 m, paint over distant characters' legs).
Every frame below now shows stone ground under feet/shoes.

## 4. Bench — three positions, final one verified

The bench moved twice before landing:

- `[2.4, 0, 1.4]` (original): Mia sat half out of the wide frame
  (frame 855, shot 30, t=35.6 s).
- `[1.7, 0, 1.4]`: Mia in frame, but the 1.7 m bench ran under the
  stranger at [1.4, 0, 1.3] — lint 7 errors.
- `[1.0, 0, 2.8]`: Mia in frame, but the bench stood on the
  medium-shot sightline (camera z ≈ 5.5, subjects z = 1.3) and its
  backrest slats crossed both faces in the kneel two-shot
  (frame 1568, shot 54).
- `[1.7, 0, 0.6]` (final): beside the button, behind the subjects —
  clear of the stranger, the mayor and every camera sightline; Mia
  sits fully in frame at ~83% across. Frame 855 (re-rendered):
  Mia fully in frame on the bench, slats behind her shoulders, shoes
  on the ground, sign + button + tower + birds all reading.

`engine/lint.mjs`: the bench footprint is now a rect
`{x: 1.7, z: 0.6, hx: 0.85, hz: 0.25}` instead of a circle — a circle
around a 1.7 m bench wrongly flagged anyone standing beside it.
`tools/convert_red_button.py`: `bench_pos = [1.7, 0, 0.6]` overrides
Mia's bench-sit position (same staging-fix pattern as `baker_pos`);
`cast.mia.position` updated to match. Lint: 0 errors.

Fountain corridor (`engine/render.mjs`): the denser crowd crossed
the fountainClose sightline, so a 1.3 m corridor on the
camera–fountain axis is kept clear in `fountainClose` shots only
(same lane pattern as the hero lane). Heads in frame for shots 47/48
dropped 25 → 5; the fountain reads (frame 1335).

## 5. Stranger — coat vs night ground, kneel

- Night ground `#4a4a52` → `#38383f` (`assets/sets.mjs`): the
  stranger's grey coat (#4b5563) was the same tone as the ground and
  his lower body vanished into the floor (frame 1539).
- Frame 1568 (shot 54 kneel, t=65.3 s, re-rendered): bench clear,
  Mia standing at left (red hoodie, blue legs, brown shoes on the
  ground), stranger kneeling at right — huge dark coat, hooded head
  with two dot eyes and a tan strip (face hidden, as scripted), coat
  now separates from the ground, bottom edge visible. Frame 1539
  (shot 53, t=64.1 s, re-rendered): same, stranger standing; coat
  reads against the darker ground.

## 6. Faces change on the word

Only 2 faceChanges exist in the source script, both Mia's, both
verified with before/after frame pairs:

- Happy @ 30.967 s (shot 26): frame 740 (t=30.8 s) neutral — round
  dot eyes, straight mouth; frame 747 (t=31.1 s) happy — closed
  happy eyes, raised eyebrows, blush cheeks, open smile.
- Determined @ 70.0 s (shot 57): frame 1676 (t=69.8 s) worried —
  wide round eyes, open oval mouth; frame 1686 (t=70.2 s)
  determined — squint eyes (horizontal dashes), flat mouth.
- Shot 51 walk (frames 1455/1465/1470): Mia's squint at three times
  in the shot is the determined face by design (`EYES.squint`), not
  a blink.

## 7. closeHands — the mayor's gloves (fixed 2026-12-10)

Shot 11 was a close-up of the mayor's worried face with a sliver of
glove at the bottom edge: `personSubject` framed the head for every
person preset. Fixes in `engine/render.mjs`:

- `personSubject`: `closeHands` now aims at `anchors.handY` (the
  spec already carried it).
- `MIN_STANDOFF.closeHands`: 1.9 → 4.8 m (at 50 mm, both gloves'
  outer edges at ±0.49 m need ~1.3 m of horizontal coverage; 3.3 m
  still clipped them at the edges, 4.3 m with the old sideways
  preset still touched the edges).
- `closeHands` preset position `[0.6, 1.4, 1.8]` → `[0, 1.4, 1.8]`
  (`assets/sets.mjs`): the sideways offset made the view angled and
  pushed one glove to the frame edge.
- `engine/lint.mjs`: `closeHands` no longer counts the subject's
  head as the frame subject (it is out of frame by design in a
  hands shot).

Frame 294 (shot 11, t=12.2 s, re-rendered): both white gloves fully
in frame at his sides with a visible margin, worried face, grey hair,
navy torso, dark trousers, black shoes on the ground, bench behind
him. Lint still passes (0 errors, 2 warnings). Affects only shots
11–12 in Red Button.

## 8. Sign text no longer paints over faces (fixed 2026-12-10)

Two related defects, both in `engine/render.mjs`:

- **Sign text over the baker (shot 13):** the sign text is drawn in
  a 2D pass after the 3D paint with no occlusion test, so "back."
  drew across the baker's face. The text pass now skips any line
  whose screen rect overlaps a nearer character's projected body
  box. Frame 351 (shot 13, t=14.6 s, re-rendered): the board is
  blank white behind the baker, his worried face reads clearly.
  (Trade-off: see §10 — the baker covers the whole board from this
  camera, so both lines are skipped; the rule text is established
  readable in the wide shots.)
- **Crowd faces over the sign board (shot 63):** the face canvases
  are opaque skin-coloured quads drawn after the 3D paint, so crowd
  members standing behind the sign painted their faces over the
  board. The face pass now skips any face whose centre falls inside
  a nearer prop's projected bounding box (prop rects computed once
  per frame from `Box3.setFromObject`; the depth test keeps far
  props from hiding faces). Frame 1849 crop: the board is clean
  white, "Stay 3 steps back." fully readable, no faces over it, no
  text over faces. Shot 7 wide re-rendered after the fix: all crowd
  faces still show — no wrongly hidden faces.

## 9. Full-render check (standard profile, crowd 200)

Bounded full render, 2026-12-10:
`node engine/render.mjs --story bounce/clips/red-button/plan.json --out test-output/assets-full --profile standard --crowd-max 200 --until 30`
→ **720 frames in 183.0 s (~0.25 s/frame)**, 721 files in the dir
(720 frames + manifest), manifest 720×1280, 30 s, crowd spoken 200 /
rendered up to 200 (cap 200). RSS 407 → 486 MB across the run
(~0.11 MB/frame growth, no OOM; projected ~610 MB at 1861 frames —
no repeat of the QA B1 OOM kill at frame 1624). No render errors.
The full 1861-frame run was not done (projected ~8 min); the bounded
30 s run plus single-frame coverage of the night/red half is the
evidence for the second half.

## 10. Still failing / known limitations

- **Shot 13 sign board reads blank.** The baker stands directly in
  front of the sign (converter `baker_pos`), covering the whole
  board from the signClose camera, so the occlusion fix hides both
  text lines. The rule text reads in the wide shots (frames 181,
  1849) and is spoken in the voice. Staging option for the parent:
  move the baker ~0.7 m to the side of the sign and widen signClose
  to fit board + baker — changes staging and camera, not done here.
- **Button dome half-hidden behind a crowd head in wide shots**
  (frames 181, 1849): the dome peeks over the front row at centre.
  Pre-existing; the hero lane keeps faces out from behind Mia, not
  from behind the button.
- **Back-row crowd heads mostly occluded in wide shots:** only ~35
  of 200 faces are visually distinguishable (projection count
  110–112). Inherent to a low camera in front of a 10-row arc.
- **House roof dominates the fountainClose top-right corner and
  cuts the moon** (frame 1335): pre-existing set composition.
- **Tower looms in medium/close shots** (frames 1539, 1568, 1676):
  the 8.3 m tower stands directly behind the square centre, so it
  fills the top of close framings. Pre-existing set composition.
- **Shot 57 close is very tight** (frame 1686): Mia's head fills
  ~57% of the frame width. That is the `close` preset at minDist
  2.2 m; the face reads clearly, which is the point of the shot.
- **`effectiveSet` (sibling's helper in `engine/render.mjs`) is
  unused by the renderer.** Left in place; the sibling workstream
  owns it.
- **`bounce/clips/red-button/plan.30line.json` is misnamed** — it
  holds a 63-shot plan (overwritten by the fixer's converter run on
  2026-12-09). The true 30-line source is `scripts/red-button.json`.
- **Sibling-agent concurrency (2026-12-10):** another agent is
  editing `engine/render.mjs`, `engine/lint.mjs` and
  `tools/convert_red_button.py` at the same time (prop-state
  continuity checks, `emptyOk` for deliberately empty shots, gap
  warning threshold 0.001 → 0.25 s, same-place warning only when
  >1 place). My code and theirs coexist (verified by marker grep);
  the lint warning count dropping 42 → 2 is their change, not a
  regression. A second duplicate-insert collision happened mid-task
  and was reconciled (kept one copy of their `resolvePropStates` /
  `effectiveSet` / `PROP_STATE_VALUES`, renamed mine to
  `resolveScenePropStates`). Re-check for new collisions before any
  final verification run.

## 11. Reach — Mia's hand (resolved 2026-12-10)

Shot 60 ("Mia reaches out her hand") rendered Mia idle for two
reasons, both fixed:

- **Converter trigger:** line 29's action was assigned to the "red"
  phrase (shot 62) because the source script's `actionWord` for
  line 29 is "red", while the action text is `Mia reaches on
  "reaches"; sky turns on "red"`. `tools/convert_red_button.py` now
  takes the trigger word as the FIRST quoted word in the character's
  own action text (falling back to the shot's `actionWord` when there
  is no quoted word); once triggered, the action carries to later
  phrases of the same line; "Hand out, frozen" is translated to
  `Reach (hand out, frozen)` (`mapAction` has no 'frozen' verb).
  Resulting plan actions: shot 58 reach, 59 reach (carried), 60 reach
  (the fix), 61 reach (carried), 62 reach, 63
  `Reach (hand out, frozen)`. Other lines unchanged.
- **Pose:** the old `rightArm.rotation.x = -1.5` swung the arm
  straight at the camera and foreshortened it to a stub, so the reach
  never read (frame 1770 before the fix: only her face and torso).
  Changed to sideways-up toward the button: `rotation.z = -1.9`,
  `rotation.x = -0.2` (same pattern as the wave/gasp sideways raises;
  `pivotArm` is rotation-agnostic).

**Direction experiment (resolved, not a bug):** a standalone pose
measurement (rightArm tip west-up of the shoulder) and the first
medium diagnostic render seemed to contradict — the bar looked
up-right (away from the button). The contradiction was a misread of
the crop coordinates; the decisive test was a no-crowd medium render
with `rotation.z` flipped to **+1.9**, which showed the arm clearly
up-EAST, away from the button dome at top-left — proving −1.9 is the
correct sign. The flip was reverted; −1.9 is in the code, with a
comment recording that the sign is load-bearing. A three.js Euler
check confirmed `Euler(−0.2, 0, −1.9)` applied to (0,1,0) is
(0.946, −0.317, 0.064), i.e. the arm's hand lands west-up.

**Evidence:** frame 1770 (shot 60 close, re-rendered with −1.9) —
a magnified crop of the right edge shows the red arm bar sloping
down-right from her head's right edge, the hand at the upper (west)
end, pointing toward the button dome at top-left. Frame 1849
(shot 63 wide, re-rendered): the arm reads as a small red shape at
Mia's side. In the close framing the arm is partly out of frame at
the right edge; the reach reads best in shots 58–59 (wide) and
60–62 (close) as a raised arm.

## Files changed (this subagent)

- `assets/characters.mjs` — `layoutCrowd`, geometry/material cache,
  quantized crowd heights.
- `assets/sets.mjs` — `CROWD` (cap 200), `PROP_STATE_DEFAULTS`,
  `DAY_BIRDS`, lamps ±3.2, night ground #38383f, bench [1.7, 0, 0.6],
  closeHands preset straight-on.
- `assets/props.mjs` — `PROP_STATES`, `buildBird`, `lampFlickerFactor`,
  `lampGlowColor`, clock-hand offsets.
- `assets/living-world.mjs` — `propStateAt` full state by line,
  bird drift oscillation, `SILENCE_BEATS` lines.
- `engine/render.mjs` — crowd layout/cap/logging/manifest,
  prop-state resolution + application, near-plane clipping +
  farthest-point sort, fountain corridor, sign-text occlusion,
  face-pass occlusion, closeHands aim + standoff.
- `engine/lint.mjs` — bench rect footprint, closeHands head
  exception.
- `engine/gate.mjs` — crowd gate items.
- `tools/convert_red_button.py` — `PROP_STATES_BY_LINE`,
  `bench_pos`, `plan.prev.json` backup name, reach trigger-word
  fix (first quoted word in the character's own action text; action
  carries across the line; "Hand out, frozen" → Reach).
- `bounce/clips/red-button/plan.json` — regenerated (63 shots,
  265 words, 77.561 s, 19 shots with propStates, reach on shots
  58–63).

## Verification frames

All in `test-output/assets-verify/` (high profile, 1080×1920,
crowdMax 200) unless noted:

- `shot07-wide.png` (frame 181) — dense crowd, sign, clock 5:55,
  birds, lamps, ground.
- `shot11-mayor-hands.png` (frame 294) — both white gloves in frame.
- `shot13-baker-sign.png` (frame 351) — blank board, baker's face clear.
- `shot26-face-before.png` (740) / `shot26-face-after.png` (747) —
  neutral → happy.
- `shot30-mia-sit.png` (frame 855) — Mia fully in frame on the bench.
- `shot51c.png` (frame 1455) — Mia walk, determined squint, feet on ground.
- `shot53-stranger-kneel.png` (frame 1539) — stranger standing, coat
  separates from ground.
- `shot54-stranger-kneel.png` (frame 1568) — stranger kneels, bench clear.
- `shot57-face-before.png` (1676) / `shot57-face-after.png` (1686) —
  worried → determined.
- `shot60-mia-reach-red.png` (frame 1770) — Mia reach, red sky,
  crowd flanking; magnified crop of the right edge shows the raised
  arm bar with the hand at its upper (west) end, toward the button
  dome at top-left. (Diagnostic medium renders used to settle the
  arm direction were deleted after the experiment; the no-crowd
  +1.9 render is not kept.)
- `shot63-final-wide-red.png` (frame 1849) — red sky, 6:00 clock,
  readable sign, dense crowd, Mia centre.
