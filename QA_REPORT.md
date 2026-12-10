# QA Report — Roblox Shorts Engine (`roblox-shorts-engine/`)

**Date:** 2026-12-10 · **QA agent:** quality-bar subagent (Opus-5.5 bar — no invented numbers, every claim backed by a real run)
**Scope:** fresh re-measurement of the engine as found in `~/workspace/roblox-shorts-engine/`. No source files changed, no GitHub push, no ZIP code executed or copied. All numbers below were measured in this run (2026-12-10); nothing was copied from `QA_REPORT.md` (2026-12-09) or `FIX_REPORT.md` (2026-12-09). Where a FIX_REPORT claim did not reproduce, it is named in §9.
**Quality bar applied:** `docs/QUALITY.md` §14 and `docs/CHECKLIST.md` Gate 14 (added in this run) — setup READY, demo < 2 min 0 errors, full Red Button render + stitch + QA 0 blocking errors, lint 0 errors, gate PASS, captions never cover a face, no floating characters, no unprojectable heads, crowd count honest or explicitly logged as cap, prop states change on the word, no placeholder presented as finished, every number cited with file + command.

## Verdict: NOT READY

Split verdict, stated plainly:

- **The engine pipeline passes its automated gates.** Setup READY; demo renders end to end in 1m33s; the full Red Button render completes at high profile (1861/1861 frames, 281.2 s, max RSS 502 MB — no OOM); lint 0 errors; gate PASS (93 items, 0 blocking); QA on rendered frames 0 errors. All five 2026-12-09 blockers (B1 OOM, B2 empty square, B3 lint, B4 broken cameras, B5 lint blind spot + B6 clock tower) are confirmed fixed by fresh measurement.
- **The Red Button pilot is NOT READY as a finished Short.** Watched-frame inspection (15 frames: 6 demo + 9 Red Button) found two blocking composition failures the automated gates do not catch — S30 wide has Mia ~90% out of frame, and the S53 stranger two-shot renders the stranger as a giant near-black slab — plus three missing gestures the lines require (Mia never reaches, the stranger never kneels, Milo never waves), and no real voice: the placeholder narration is digital silence (−91 dB). The pilot cannot be called finished, and the engine cannot be called "perfect" / "100% better", until these are fixed and re-watched.

## 1. Setup check — PASS

Command: `python3 setup_check.py` → exit 0, **READY**

```
[ok  ] node >= 20: node 24.22.1
[ok  ] npm dependencies: three + @napi-rs/canvas installed
[ok  ] ffmpeg: ffmpeg version 8.1.2
[ok  ] python >= 3.10: python 3.12.3
[ok  ] fonts: 3 bundled font(s) in fonts/
[ok  ] blender (optional): blender not installed (optional — Node renderer does not need it)
```

## 2. Demo end-to-end — PASS (gates), FAIL (watched frames)

Command: `time python3 make_video.py demo` → **1m32.7 s wall, exit 0**.

- Render: 314 frames in 41.3 s, max RSS 389 MB.
- Output: `bounce/clips/demo/out.mp4` — **844,469 bytes, 1080×1920, 24 fps, 13.083 s**, H.264, silent (no audio passed to export).
- QA: `bounce/clips/demo/qa-report.json` — **0 errors, 2 warnings** (captions inside safe zone, band 1512–1636 px of 1920 px; opening head 3.5% of frame height at 1.5 s, band 10–15%). Pass.
- Lint: `node engine/lint.mjs --story bounce/clips/demo/plan.json` → **0 errors, 10 warnings** (9× 0.12 s inter-sentence gaps; opening head 3.5%). Pass.

### Frame inspection (demo) — 6 frames watched

| Frame | Time / shot | What I see |
|---|---|---|
| 1 | 0.0 s, S1 wide | Works. Milo (teal shirt, `avatars/milo.json` colour) centre, worried crowd behind, sign reads "Stay 3 steps back." whole, clock tower roof seated, clock face visible with hands (~11:25). Caption "In" clear, no face covered. Nits: crowd heads occlude the sign's lower half (text still readable); button dome partly hidden behind a crowd head. |
| 90 | 3.75 s, S2 `signClose` | Fixed vs 2026-12-09: whole sign reads. Defect (minor): the button pole is clipped at the right edge — only half the button is visible. |
| 110 | 4.6 s, S3 medium | Milo's face readable, neutral; button no longer on his head (fixed). Defect (composition): the tower's brown block fills the entire left half of the frame as a flat, featureless slab; a red sliver of the button is cut at the left edge. |
| 130 | 5.4 s, S4 `close` | Fixed vs 2026-12-09: no brown screen — Milo's face readable, teal shirt. Same flat-brown-tower defect fills the left half. Head ~46% of frame height. Caption "My" on his torso, readable. |
| 200 | 8.3 s, S6 `low`, night | Fixed vs 2026-12-09: Milo full body, feet/shoes on the ground, button pole beside him (not on his head), clock face visible behind him, night mood works (stars, moon). His arms are barely visible as stubs at his sides. |
| 240 | 10.0 s, S8 wide | **DEFECT D5:** the one-letter caption "I" still reads as a white vertical bar with black outline, not a letter — the FIX_REPORT P6 fix (drawn 1.6× wider) does not make it readable. **DEFECT D4:** the line is "I stand in the middle of the square and wave" — Milo's arms are down; no wave is performed (the demo plan has no `action`/`pose` field on any character). |
| 314 | 13.1 s, S10 wide | Wide works, caption "wave." clear. Same defect as frame 240: Milo is not waving in the final shot either. |

## 3. Red Button — gates PASS, watched frames FAIL

### 3.1 Lint — PASS (0 errors, 42 warnings)

Command: `node engine/lint.mjs --story bounce/clips/red-button/plan.json` → **0 errors, 42 warnings, exit 0**.

Warning breakdown (counted from the output): 31× inter-sentence gap 0.06–0.19 s ("previous shot holds"); 7× empty shot (sentences 1–5, 43, 44 — deliberate opening/tower shots); 1× jump cut (sentence 57, same `close` preset as previous shot); 1× same-place cuts 97% (viral band 50–85%); 1× median shot length 1.29 s (viral band 1.4–2.6 s); 1× crowd-cap note (not a warning). **0 caption-over-head warnings** — see §9.

### 3.2 Asset Gate — PASS (93 items, 0 blocking, 1 advisory)

Command: `node engine/gate.mjs --story bounce/clips/red-button/plan.json --clip bounce/clips/red-button` → **exit 0, verdict `pass`, 93 items, 0 blocking miss(es), 1 advisory**: `narration: narration.mp3 — no narration audio — the final MP4 will be silent until voice is added`. All characters, expressions, sets, props, and effects pass, including `cast: at least one character in the plan` and effect `Flicker`.

Command: `python3 make_video.py check red-button` → **pass, exit 0** (render `--check` + lint + gate).

### 3.3 Full high-profile render — PASS (completes, no OOM)

Command: `node --expose-gc engine/render.mjs --story bounce/clips/red-button/plan.json --out test-output/qa-rb-high --profile high` → **exit 0, 1861/1861 frames, 281.2 s wall, max RSS 502 MB** (RSS log: 280 MB early, peak 502 MB, ~370 MB at end; 6 GB cgroup). B1 is fixed — the 2026-12-09 OOM kill at frame 1624/1861 does not reproduce.

- Render log, once: `[note] crowd 200 in story, rendering 40 visible (cap --crowd-max)`.
- Plan (measured, not copied): **63 sentences, 265 words, max 5 words/shot**; `crowd` in 35 sentences with `count: 200`; `propStates` on sentences 45–63 (19 sentences).

### 3.4 Stitch + export — PASS

Command: `node --expose-gc engine/export.mjs --frames test-output/qa-rb-high --out test-output/qa-rb-high.mp4` → **2m20.4 s, exit 0**. Output: **4,802,856 bytes, 1080×1920, 24 fps, 77.541667 s**, H.264. Silent — this export was frames-only (no audio passed); the shipped `bounce/clips/red-button/out.mp4` (6,088,854 bytes, 77.541667 s) carries an AAC track of 77.525 s (see §5 for what is in it).

### 3.5 QA on rendered frames — PASS (0 errors, 7 warnings)

Command: `node --expose-gc engine/qa.mjs --frames test-output/qa-rb-high --story bounce/clips/red-button/plan.json --out test-output/qa-rb-high-qa.json` → **36.4 s, 0 errors, 7 warnings, pass** (`test-output/qa-rb-high-qa.json`).

Warnings: 5× frozen run (see §3.6), captions inside safe zone (band 1512–1636 px of 1920 px), opening "no character by 1.5 s, but the rule (red button) is visible — button-only opening by design".

### 3.6 Frozen runs — justified, advisory (not truly frozen)

| Frozen range | Shot | Full-resolution check |
|---|---|---|
| frame_000020–32 | S1 wide (button-only opening) | Real but tiny change: frame 20 vs 32 differ in 0.58% of pixels (>10 grey levels) — a very slow push-in, below the 54×96 downsample threshold |
| frame_000891–902 | S31 wide | Slow push-in, same cause |
| frame_001104–1118 | S39 wide | Slow push-in, same cause |
| frame_001283–1295 | S45 wide | Slow push-in, same cause |
| frame_001339–1354 | S47 `fountainClose` | Frame 1335 vs 1350 differ in 1.27% of pixels — the camera push-in moves, the stopped fountain correctly does not |

All five are wide/`fountainClose` shots whose camera move is too slow to register at QA's 54×96 downsample. Not truly frozen; the threshold is the sensitive part. Advisory, not blocking — but it means QA's frozen check cannot distinguish a dead shot from a slow push-in.

### 3.7 Frame inspection (Red Button) — 9 frames watched

| Frame | Time / shot | What I see |
|---|---|---|
| 145 | 6.0 s, S6 wide, day | Crowd gathered around the button — ~20–25 visible heads, curious/happy faces, sign readable, clock face visible. Caption "year" clear. Crowd reads as ~20 people, not 200 (cap 40 visible, logged). |
| 740 | 30.8 s, S26 medium | Mia introduced: centred, neutral face readable, red shirt, on the bench, legs forward with brown shoes. **Nit D6:** her legs run straight down hip-to-ground, shoes on the floor — she reads as standing behind the bench, not sitting on it (no bent knee / seated thigh). Tower brown slab fills the left third. |
| 855 | 35.6 s, S30 wide | **BLOCKING DEFECT D1:** the line is "She sits on the bench" but Mia is ~90% out of frame — only a sliver of red shirt, part of her yellow face, and blue legs are visible at the right edge; her face is unreadable. The wide preset centres the button; Mia sits at [2.4, 0, 1.4] and the camera never frames her. Lint does not catch this: `wide` is a place preset, so an off-frame character is not an error. |
| 1160 | 48.3 s, S41 `drift`, night | 200 people at night: a tight ring around the button, faces readable, button dome partly hidden behind a crowd head, clock top cut off at the frame top, tower a flat brown mass. Reads as ~8–10 people in one row. Caption "stand" sits on the button base, readable, no face covered. |
| 1335 | 55.6 s, S47 `fountainClose`, night | Fountain reads whole: basin, still water, column, top bowl — the stopped state is honoured (see §4). **Nit D10:** the house behind is a flat olive wall with one pale rectangle; its roof is a giant dark diagonal slab that slices the moon in half across the top-right corner; a crowd member is cut at the left edge. Caption "stops" clear. |
| 1465 | 61.0 s, S51 `low`, night | Mia walks forward: red shirt, feet/shoes on the ground, crowd parted behind her — the low shot works. **Nit D7:** her face is `determined`, which is drawn as `EYES.squint` (`assets/faces.mjs:224`) — at this size it reads as eyes shut while she walks forward. Left edge has a half-cut crowd face above a stack of beige slabs that reads as a glitch. |
| 1540 | 64.2 s, S53 medium | **BLOCKING DEFECT D2:** the stranger is a giant near-black slab filling the right ~60% of the frame; his head is a dark rectangle with two dot eyes and an unexplained tan band across its lower half; he reads as a black monolith, not a kneeling man. Mia (small, red, eyes squint-shut) is dwarfed at the left. Root cause in the plan: both characters have `action: "idle"` — the line says "A stranger in a long grey coat kneels beside her" but the plan never asks for a kneel. |
| 1548 | 64.5 s, S53 medium | Same as 1540 (the exact frame FIX_REPORT cited as "both fully in frame" — not reproduced; see §9). |
| 1770 | 73.8 s, S60 `close`, red sky | Mia's shocked face reads well (wide eyes, open round mouth, raised brows); red sky works. **DEFECT D3:** the line is "Mia reaches out her hand" — her `action` is `"idle"`, no arm is raised, and the close-up shows head-and-torso only. A red sliver at the top-left corner and a peach fragment at bottom-right are unexplained. |
| 1850 | 77.1 s, S63 wide, red sky | Strongest frame: red sky, red sun, clock face with hands, Mia in red by the button, gasping crowd (open mouths). Caption "pressed" clear. Crowd still reads as ~20 people; crowd heads occlude the sign's lower half (text readable); button dome partly hidden behind a crowd head; Mia's arms are at her sides — she is not reaching in the finale either. |

Total frames watched this run: **15** (6 demo + 9 Red Button), including crowd, Mia on the bench, the stranger, and the red-sky finale — Gate 14.14 satisfied as an inspection; the video fails it on content (D1, D2).

## 4. Prop states — FIXED (FIX_REPORT's fountain claim does not reproduce)

FIX_REPORT §5 said the fountain keeps running because the plan had no `propStates`. The current plan **does** carry `propStates`: sentences 45–63 include `{'fountain': 'stopped', 'wind': 'stopped', 'birds': 'stopped'}`, and the renderer honours it — `engine/render.mjs:498`: `opts.running = propStates.fountain !== 'stopped'`; documented in `assets/props.mjs:341` ("fountain: 'running' | 'stopped' — water column on, or still water"). Frame 1335 shows still water. The fountain item is closed. (The red-sky set also stops it by default: `assets/sets.mjs:122`.)

## 5. Audio / placeholders — NOT FINISHED

- `audio/narration-placeholder.mp3`: **77.561 s, 1,241,901 bytes, mean volume −91.0 dB, max −91.0 dB — digital silence** (measured with `ffmpeg -af volumedetect`). There is no real voice.
- `audio/music-bed.wav`: **32.0 s, 6,144,044 bytes** (measured with `ffprobe`; the 2026-12-09 report's "8 s synth loop" does not match the file on disk — see §9).
- Gate advisory stands: no `narration.mp3` in the clip; the shipped `bounce/clips/red-button/out.mp4` AAC track (77.525 s) is the placeholder mix, not a finished voice. Per quality bar B-13, the pilot is labelled placeholder and is not "finished" until a real voice exists.

## 6. What still fails / is still placeholder

### Blocking (pilot cannot be called finished until fixed and re-watched)

1. **D1 — S30 wide: Mia ~90% out of frame** (RB frame 855). Wide/place presets must frame a sentence's named character when the line is about them, or the shot must not be a place preset. Lint's place-preset exemption is the hole.
2. **D2 — S53 two-shot: stranger is a giant near-black slab** (RB frames 1540, 1548). The two-shot pull-back does not work for the stranger's size/distance; his `hidden` face (dark rectangle, two dots, tan band) is unreadable at this scale. Plan `action: "idle"` where the line says he kneels.
3. **D3 — Mia never reaches** (RB S60, frame 1770; also S63 finale, frame 1850). Plan `action: "idle"` where the line says she reaches out her hand.
4. **D4 — Milo never waves** (demo S8–S10, frames 240, 314). The demo plan has no action field at all; the final line's action is unperformed.
5. **D5 — No real voice.** Placeholder narration is silence (−91 dB); music bed is a synth loop. (Content gap, not a code gap — but it blocks any "finished" claim.)

### Non-blocking / polish

6. **D6 — Demo "I" caption still reads as a bar** (frame 240). The 1.6× wider draw did not fix legibility; a one-letter word-at-a-time caption in Montserrat ExtraBold is a plain stem. Needs a different treatment (e.g. two-word caption, wider tracking, or a serif/slab "I").
7. **D7 — Mia's sit reads as standing behind the bench** (RB frame 740). Legs vertical, shoes on the floor.
8. **D8 — `determined` squint reads as eyes shut** (RB frames 1465, 1540). By design (`EYES.squint`, `assets/faces.mjs:224`) but unreadable at medium/low distance during the walk-forward and stranger beats.
9. **D9 — Close/medium backgrounds are flat brown slabs** (demo frames 110, 130; RB frames 1160, 1465, 1540). The clock tower fills half the frame with no detail whenever the camera is near it.
10. **D10 — Fountain close-up composition** (RB frame 1335): house roof slices the moon; house wall is a flat olive block.
11. **D11 — Crowd reads as ~20–25, never 200** (RB frames 145, 1160, 1850). Cap is 40 visible and is logged honestly (bar B-11 passes on logging), but the visual never approaches 200.
12. **D12 — Crowd heads occlude the sign's lower half and the button dome** in wides (demo frames 1, 314; RB frames 145, 1850). Text stays readable; cosmetic.
13. **D13 — Sign-close clips the button** (demo frame 90): half the button is out of frame at the right edge.
14. **D14 — Lint warnings unaddressed (42 RB / 10 demo):** median shot 1.29 s (band 1.4–2.6 s), same-place cuts 97% (band 50–85%), 7 empty-shot warnings, 31 gap warnings 0.06–0.19 s, 1 jump-cut (S57), demo opening head 3.5% (band 10–15%). Advisory, but the same-place 97% and median-length items are formula deviations, not noise.
15. **D15 — QA's frozen check cannot tell a dead shot from a slow push-in** (§3.6). The 5 warnings are justified this run, but the check is weak by construction (54×96 downsample).

### Not bugs (verified again this run)

- Headless-GL claim, caption size/placement (124 px, 82% height, safe zone 1512–1636 px), clock tower (roof seated, face visible with hands), sign readability, Milo's teal avatar colour, face changes (neutral → curious → shocked in test-story terms; Mia neutral → shocked here), day/night/red-sky mood switching, crowd arcs in wides.
- No floating characters in any inspected frame; feet/shoes on the ground wherever feet show (demo frame 200, RB frames 740, 1465, 1850).
- No caption covers a face in any inspected frame; lint caption-over-head warnings = 0.
- No unprojectable heads; lint `head cannot be projected` errors = 0.

## 7. Gate 14 scorecard (Opus-5.5 bar, `docs/CHECKLIST.md` Gate 14)

| # | Bar | Result |
|---|---|---|
| 14.1 | setup_check READY | PASS (§1) |
| 14.2 | demo < 2 min, 0 errors | PASS — 1m32.7 s, QA 0 errors (§2) |
| 14.3 | Red Button full render, high profile | PASS — 1861/1861, 281.2 s, max RSS 502 MB (§3.3) |
| 14.4 | stitch + export 77.56 s ± 0.1 s | PASS — 77.541667 s, 1080×1920/24fps (§3.4) |
| 14.5 | lint 0 errors, warnings listed | PASS on errors; warnings listed in §3.1, D14 open |
| 14.6 | gate PASS, 0 blocking | PASS — 93 items, 1 advisory (§3.2) |
| 14.7 | QA 0 errors, frozen runs justified | PASS on errors; 5 frozen runs justified in §3.6 |
| 14.8 | captions never cover a face | PASS — 0 lint warnings, 0 frames observed |
| 14.9 | no floating characters | PASS — feet on ground in all inspected frames |
| 14.10 | no unprojectable heads | PASS — 0 lint errors |
| 14.11 | crowd count honest or logged as cap | PASS on logging — "crowd 200 in story, rendering 40 visible" in the render log; visual ~20–25 (D11) |
| 14.12 | prop states change on the word | PASS — S47+ `propStates` present and honoured (§4) |
| 14.13 | no placeholder presented as finished | PASS as a check — placeholder is labelled here; pilot is NOT finished (§5) |
| 14.14 | ≥ 10 frames watched, defects with frame numbers | PASS as an inspection (15 frames); the video FAILS it on D1, D2 |
| 14.15 | no "perfect" / "100% better" | PASS — not claimed |
| 14.16 | every number cites file + command; unverified items marked UNVERIFIED | PASS — this report; samples 16 vs 64 and earnings $14–17K/month remain UNVERIFIED (see §8) |

## 8. Unverified — still unverified, do not state as fact

- **Render samples 16 vs 64.** Tutorial says 16 (spoken/annotated list); a screenshot shows 64 (Viewport 16). Unresolved; recorded, not resolved by guessing.
- **SensBlox earnings $14–17K/month.** Unverified. Never quoted as the channel's earnings.

## 9. Discrepancies vs FIX_REPORT.md (2026-12-09) — claims this fresh run did NOT reproduce

| FIX_REPORT claim | Fresh measurement (2026-12-10) |
|---|---|
| §5: "caption-band-overlaps-head on 6 sentences" (lint warnings) | Lint on the current plan emits **0** such warnings (re-run twice, grepped). Either fixed after §5 was written or measured on an intermediate plan. Closed either way — current state is 0. |
| §5: "fountain keeps running visually in night shots" (no `propStates`) | Current plan **has** `propStates` on sentences 45–63 and the renderer honours it (`engine/render.mjs:498`). Closed — see §4. |
| §4: "frame 1548 stranger two-shot — Mia and the stranger both fully in frame" | Frame 1548 (this run's render) shows the stranger as a giant near-black slab filling ~60% of the frame, Mia small at the left. **Not reproduced** — D2. |
| §2: P6 "one-letter caption 'I': drawn 1.6× wider; verified readable" | Demo frame 240 still shows a white bar, not a readable letter. **Not reproduced** — D6. |
| §6/§8: music bed described as "8 s synth loop" | `audio/music-bed.wav` measures **32.0 s** (`ffprobe`). The 8 s figure is wrong for the file on disk. |
| §4: demo 1m45s; Red Button high 296.2 s final run | This run: demo **1m32.7 s**; Red Button high **281.2 s**. Same ballpark, re-measured — not a discrepancy of substance, recorded for the record. |

## 10. Test-output files produced by this QA run

- [QA_REPORT.md](sandbox://workspace/roblox-shorts-engine/QA_REPORT.md) — this file (replaces the 2026-12-09 report).
- [docs/QUALITY.md](sandbox://workspace/roblox-shorts-engine/docs/QUALITY.md) — §14 Opus-5.5 quality bar added.
- [docs/CHECKLIST.md](sandbox://workspace/roblox-shorts-engine/docs/CHECKLIST.md) — Gate 14 Opus-5.5 evidence bar added.
- [test-output/qa-rb-high/](sandbox://workspace/roblox-shorts-engine/test-output/qa-rb-high/) — Red Button high-profile render, 1861 frames + manifest (this run).
- [test-output/qa-rb-high.log](sandbox://workspace/roblox-shorts-engine/test-output/qa-rb-high.log) — render log (max RSS 502 MB, crowd-cap line).
- [test-output/qa-rb-high.mp4](sandbox://workspace/roblox-shorts-engine/test-output/qa-rb-high.mp4) — stitched MP4, 4,802,856 bytes, 77.541667 s, 1080×1920/24fps, silent (frames-only export).
- [test-output/qa-rb-high-qa.json](sandbox://workspace/roblox-shorts-engine/test-output/qa-rb-high-qa.json) — QA report, 0 errors, 7 warnings.
- `bounce/clips/demo/` — re-rendered by this run's `make_video.py demo` (314 frames, `out.mp4` 844,469 bytes, `qa-report.json` 0 errors / 2 warnings).

## 11. What must happen before the pilot can be called finished

1. Fix S30 wide framing (D1): the camera must frame Mia on the bench — re-anchor place presets to the sentence's named character, or change the shot. Re-render and watch frame ~855.
2. Fix S53 two-shot (D2): the stranger must read as a kneeling man beside Mia, not a black monolith — fix the two-shot pull-back/scale and give the plan a real `kneel` action (currently `"idle"`).
3. Give the plan real actions for the lines that name them (D3, D4): Mia `reach` (S60), Milo `wave` (demo S8–S10), stranger `kneel` (S53). The plan's `action` field is `"idle"` or absent where the story needs a gesture; a line's verb must be performed on screen.
4. Fix the one-letter "I" caption (D6) so it reads as a letter, and re-check demo frame 240.
5. Record a real voice (D5) — the placeholder is silence; until then the pilot is a silent animatic, not a finished Short.
6. Re-run the full gate set (setup, demo, lint, gate, full high render, QA) and re-watch the fixed shots (S30, S53, S60, demo S8–S10) frame by frame. Only then can Gate 14.15 allow a "finished" claim.
