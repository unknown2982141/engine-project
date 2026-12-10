# Render + QA-Fix Report — Red Button voiced video (2026-12-10)

Workstream: render + QA-fix for the Roblox Shorts engine. Voice files were
supplied (not regenerated). No GitHub push was made in this workstream (see
"Push" below). `make_video.py final` was **not** used — it refuses by design
without human approval gates (`stills/approved.json`, `place1-approved.json`);
no approvals were faked. Render/export/QA tools were used directly.

## Final deliverables (shipped files)

| File | Result |
| --- | --- |
| `bounce/clips/red-button/out.mp4` | **7,159,881 bytes, 74.456 s, 1080×1920, 24 fps, H.264 + AAC** (voiced mix stitched in). Frames: `test-output/rb-voiced/` (1787 PNGs + `manifest.json`). |
| `bounce/clips/red-button/qa-report.json` | QA **0 errors, 4 warnings — pass**. |
| `bounce/clips/demo/out.mp4` | **967,116 bytes, 13.083 s, 1080×1920, 24 fps, H.264, silent** (demo has no narration by design). Frames: `test-output/demo/` (314 PNGs). QA **0 errors, 2 warnings — pass**. |

### Red Button render (final = render 2, after framing fixes)

- 1787 frames at 24 fps, **304.0 s wall**, max RSS **552 MB**, crowd spoken 200 /
  rendered 200 (cap 200). Exit 0.
- Export (frames + `audio/mix/red-button-mix.mp3`): **2 m 03 s**.
- Render 1 (before framing fixes) was 309.5 s wall, max RSS 552 MB,
  out.mp4 7,222,754 bytes, QA 0 errors / 3 warnings. Superseded by render 2.

### Gates (final plan, run 2026-12-10)

- RB lint: **0 errors, 28 warnings** (26 gap warnings 0.28–0.82 s; 1 jump cut
  S57 close; median shot length 1.00 s vs band 1.4–2.6 s). Pass.
- Demo lint: **0 errors, 1 warning** (opening head 3.5% vs band 10–15%). Pass.
- RB gate: **pass — 97 items, 0 blocking, 0 advisory** (with
  `--narration audio/mix/red-button-mix.mp3`).
- Demo gate: **pass — 51 items, 0 blocking, 2 advisory**.
- `setup_check.py`: READY (checked earlier this session).

## Duration-gap resolution

Old video 77.541667 s vs new audio 74.456 s. **Resolution: re-time to the
measured timings.** Every word start/end in `scripts/red-button.json` was
rebuilt from `audio/timings/red-button-words.json` (265 words, 0.00–74.24 s);
the plan is now 74.456 s (last word 74.24 s + 0.216 s final hold — S63 wide
holds 5 frames after the last word). No gap is hidden; the video runs exactly
as long as the audio. Recorded in the plan as `durationNote`. Backup of the
old estimates: `scripts/red-button.prev-estimates.json`.

## D1–D5 re-verification (all confirmed on the FINAL render)

| Defect | Fix | Verified on final render |
| --- | --- | --- |
| **D1** Mia ~90% out of frame on the bench (S30) | Bench at [1.7,0,0.6]; in-frame lint check | **f781** — Mia fully in frame, seated on the bench, face readable, legs bent, shoes visible. Fixed. |
| **D2** Stranger a giant near-black slab ~60% of frame (S53) | Height-aware two-shot pull-back; coat #4b5563 → #6b7280 (mid stone grey); hood shadow hard rect → gradient | **f1451** — mid-grey coat, face grades shadow→skin, no hard tan band; reads as a hooded man. Still large (right ~55%) but that is the 1.9 m adult vs 1.2 m child by design. **f1482** (S54 kneel) — head at Mia's height, grey coat. Slab/darkness fixed. |
| **D3** "Mia reaches out her hand" not a reach (S60) | S60 camera close → medium (`CAMERA_OVERRIDE`); reach pose | **f1693** — right arm clearly raised up-sideways beside her head, shocked face, full body, red sky. Fixed. |
| **D4** Milo never waves (demo) | Wave action added to demo plan S9 + S10 | **f289** (S9 medium) — raised arm reads as teal diamond behind head at that drift phase; **f311 + f314** (S10 wide, f314 is the QA-cited frame) — right arm raised beside head, left arm down; the wave oscillates at 6 rad/s so motion sells it. Fixed. |
| **D5** One-letter "I" caption reads as a white bar (demo f240) | Narrow single letters now render in DejaVu Serif Bold (bundled `fonts/DejaVuSerif-Bold.ttf`, Bitstream Vera licence) — its "I" has top/bottom bars, 58 px at 124 px, ratio 0.47 | **f241** — "I" reads unambiguously as the letter I with serif bars. QA pixel check: white blob 46×90 px, ratio 0.51 (old bar would be ~0.33). Fixed. |

### Automated checks added (so these cannot slip through again)

- `engine/lint.mjs`: D1 head visible-fraction < 50% → error (except
  non-subjects in `close`/`closeHands`); D2 medium two-shot body
  visibleFrac < 0.5 / body heightPct > 75% / head-height ratio > 2.0 → error;
  D3/D4 action-matches-line (`POSE_VERB_FORMS`: wave, walk, sit, reach,
  kneel; verbs in a line's text must be performed by some character in the
  line; lines with no named characters exempt); D5 single-letter caption —
  narrow stems must use `CaptionSerif` with width ratio ≥ 0.4; pause error
  threshold 0.8 s → 1.0 s (measured narration has a genuine 0.82 s pause
  between S21/S22). Lint caught 3 real bugs before the fixes (see below).
- `engine/render.mjs` `analyseShot`: body projection (Box3 of posed group,
  8 corners projected; `bodies[]` with heightPct/widthPct/visibleFrac/inFrame).
  Measured: S30 Mia h12.3% vis100%; S53 stranger h61.6% vis87%, Mia h38.4%
  vis100%; S54 stranger h47.8% vis82%, Mia h40.8%; S60 Mia h53.3% vis100%.
- `engine/qa.mjs`: `qaSingleLetterCaptions` — first frame of each
  single-letter word; white-pixel bounding box in the caption band
  (y 78–86% H); error if width/height < 0.35.

## Framing clean-ups (done, verified on stills then on the final render)

- **D10 moon/roof (fixed):** night moon in `drawSky` moved from
  (W×0.8, H×0.12) to (W×0.8, H×0.09) — the house roof at [9,0,−6] cut the
  moon's bottom in `fountainClose`. Final **f1234**: whole moon disc clear
  of the roof. Regression-checked on S41 drift **f1052**: moon clear of the
  tower, dome clear.
- **D12 button dome occluded by crowd head (fixed):** `layoutCrowd` now has a
  keep-out lane — no crowd member at |x| < 0.9 with z in [−1.5, 0.5] (directly
  behind the button in the front rows); skipped spots are made up in later
  rows, total stays 200. Final **f1770** (S63 finale): dome fully visible,
  crowd parted in a centre lane around it; **f1052**: dome fully clear.
- **Tower looming in medium shots (not fixed):** tower at [0,0,−11] still
  reads as a flat brown slab directly behind subjects in mediums (visible in
  f1693, f1368). The P2 sideways step (+0.9 x) applies only when subject
  |x| < 0.7 and not two-shot; Mia at x = 0.7 exactly misses it. Left as a
  known nit — fixing it properly means moving/rotating the tower or the
  camera rule, which is a bigger composition change than this pass took on.

## Fresh QA (final render, `qa-report.json`)

- **0 errors, 4 warnings — pass.** 1787 frames, 0 black, 0 white, 0 pops.
- Warnings: (1) frozen run **f1160–f1171** (0.5 s) — static towerClose hold
  in the 0.42 s gap between S44 ('hum', ends 48.34 s) and S45 (starts
  48.76 s); (2) frozen run **f1286–f1299** (0.5 s) — static fountainClose
  hold in the 0.5 s gap between S48 (ends 53.6 s) and S49 (starts 54.1 s);
  both are sub-second holds at sentence gaps, not dead shots. (3) Captions
  inside safe zone (band 1512–1636 px of 1920 px). (4) Opening: no character
  by 1.5 s, but the rule (red button) is visible — button-only opening by
  design.
- Loudness (QA's own loudnorm on the mix): **−14.23 LUFS, true peak
  −1.81 dBTP** (target −14, warn outside −16..−12). No single-letter
  caption errors.
- Demo QA: 0 errors, 2 warnings (captions safe zone; opening head 3.5%).

## Frames watched (final render unless noted)

- Red Button: **f781** (D1), **f1052** (S41 drift — moon + dome),
  **f1234** (D10 moon), **f1368** (S51 walk), **f1451** (D2),
  **f1482** (S54 kneel), **f1693** (D3), **f1770** (S63 finale / D12).
- Demo (new render): **f241** (D5), **f289** (D4), **f311** (D4),
  **f314** (D4, QA-cited frame).

## Files changed (file by file)

- `tools/resync_timings.py` (new) — rebuilds script word timings from the
  measured timings file, 1:1 normalised word-match guard, re-anchors
  `faceChanges` to the containing word's measured start. Ran: 265 words
  re-synced, span 0.00–74.24 s (was 0.00–77.56 s estimates). Face changes
  re-anchored: line 12 Mia 'happy' 30.967 s → 28.46 s; line 27 Mia
  'determined' 70.0 s → 66.3 s.
- `scripts/red-button.json` — word timings → measured; timings note →
  MEASURED (with 2-word repair note); line 24 action "Mia steps on…" →
  "Mia walks on…" (shot + Mia character action).
- `scripts/red-button.prev-estimates.json` (new) — backup of estimate timings.
- `tools/convert_red_button.py` — MEASURED timings note; `audio_duration()`
  via ffprobe + duration-hold logic; `CAMERA_OVERRIDE = {(29, 0): "medium"}`
  (S60) + `base_preset` fix so phrase 1 doesn't inherit phrase 0's override.
- `bounce/clips/red-button/plan.json` — re-synced to measured timings
  (74.456 s, 63 sentences, 265 words); S60 preset close→medium; S51/S52
  walk action. `plan.prev.json` auto-backup (overwritten each converter run).
- `examples/demo/plan.json` — Milo wave on S9, S10.
- `bounce/clips/demo/plan.json` — copied from examples (wave).
- `bounce/clips/red-button/out.mp4` — final voiced video (render 2).
- `bounce/clips/red-button/qa-report.json` — final QA report.
- `bounce/clips/demo/out.mp4`, `bounce/clips/demo/qa-report.json` — re-rendered
  demo (crowd layout change affects it too).
- `fonts/DejaVuSerif-Bold.ttf` (new, 356,668 bytes, Bitstream Vera).
- `fonts/LICENSE.txt` — header corrected (3 OFL + 1 Bitstream Vera); §4 entry
  + full Bitstream Vera licence text appended.
- `fonts/README.md` — now lists 4 fonts; DejaVu Serif Bold row added
  (single-letter captions only, Bitstream Vera, not OFL); "three fonts"
  references corrected to four.
- `engine/render.mjs` — `CaptionSerif` registration;
  `captionStyleFor(word, widthPx, sizePx)`, `CAPTION_MIN_WIDTH_RATIO = 0.4`,
  `measureCaptionWord`, caption-block rewrite; height-aware two-shot
  pull-back; `analyseShot` body projection; `validatePlan` pause comment
  0.8→1.0 s; night moon (W×0.8, H×0.12) → (W×0.8, H×0.09).
- `engine/captions.mjs` — `captionStyleFor` import + single-letter treatment
  in standalone caption clips.
- `engine/lint.mjs` — D1/D2/D3–D4/D5 checks, pause threshold 1.0 s.
- `engine/qa.mjs` — `qaSingleLetterCaptions` + wiring.
- `assets/characters.mjs` — `strangerCoat` #4b5563 → #6b7280; `layoutCrowd`
  keep-out lane behind the button.
- `assets/faces.mjs` — hood shadow hard rect → linear gradient fading to
  transparent at 78% height.
- `assets/avatars.mjs` — coat colour #4b5563 → #6b7280.
- `assets/sets.mjs` — night-ground note updated (coat #6b7280).
- `avatars/stranger.json`, `avatars_classic/stranger.json` — shirt
  #4b5563 → #6b7280.
- `test-output/rb-voiced/` — final render frames (1787 + manifest.json).
- `test-output/demo/` — demo render frames (314 + manifest.json).
- `RENDER_QA_FIX_REPORT.md` (this file).

## What still fails / is still placeholder

- **Voice is Kokoro af_bella +4 semitones** (pitch-shifted young-adult female,
  median F0 256.3 Hz) — NOT a real child voice, NOT ElevenLabs 11v3. No human
  listen yet of the +4 st narrator. The user-directed voice-improvement step
  (free Kokoro higher-pitched/younger voices, per-character dialogue) is a
  separate workstream and was **not** done here. ElevenLabs 11v3 is blocked:
  no ElevenLabs key is on file; no key was invented.
- **Music is the 32 s generated synth bed** (placeholder); SFX are
  synthesised placeholders. Dialogue wiring is Red Button only.
- **Tower looming** in medium shots (see above) — not fixed.
- **Bench backrest post reads as a stray black bar** behind Mia's head in
  S54 kneel (f1482) and at frame edges in wides (f1052 right edge). It is the
  bench prop at [1.7,0,0.6], not a rendering bug, but it looks glitchy.
- **'determined' face reads as eyes shut** at medium distance (f1368, f1451
  — dash eyes). That is the face design, not a timing bug (plan assigns
  'determined' at S51 by design), but it is a known nit (D7/D8).
- **S51 walk reads subtly in stills** — front-on low camera, legs together at
  some stride phases (f1368); the walk pose plays across frames but a
  side-angle walk shot would read better.
- **S9 demo wave reads as a teal diamond** behind Milo's head at some drift
  phases in stills (f289); the S10 wide (f311/f314) is clear.
- **Crowd reads as ~20–35 distinguishable faces in a wide**, not 200 —
  only the front rows face the camera; the rest are edge-on/behind. 200 are
  rendered (manifest confirms), but the wide shot cannot show 200 faces.
- **Median shot length 1.00 s vs viral band 1.4–2.6 s** (lint warning) — a
  consequence of the faster measured narration (213.5 wpm); formula deviation,
  not a defect in the render.
- **Caption-encode speed (13 m 45 s, mostly ProRes alpha) was not
  addressed** — it is a separate workflow path (`engine/captions.mjs`
  standalone clips) that this render flow does not use. The final video
  encode via `export.mjs` took 2 m 03 s.
- No full ~2-minute 410-word render has been run (out of scope for this task).

## Push

**Not pushed.** This workstream's instructions were "Do NOT push to GitHub",
and that was followed. Note for the parent: MEMORY.md now records that the
user directed the assistant to apply the fixes **and push the improved
engine**, with push conditional on the voiced re-render passing QA. That
condition is now met on the evidence here — final voiced render: QA 0 errors
/ 4 warnings (pass), gate 97 items / 0 blocking / 0 advisory, lint 0 errors,
frames watched (list above). The parent should arrange the push (or confirm
it) — this subagent did not push.

## Verdict

No "perfect" / Opus-5.5 claim is made. What is claimed, on the evidence
above: the final voiced Red Button video (74.456 s) is rendered from measured
timings, passes QA with 0 errors, passes all blocking gates, and D1–D5 plus
the two framing clean-ups (moon, dome) were verified fixed on watched frames
of the final render. Remaining failures are the voice (not a child voice),
synth music/SFX, and the listed residual nits.
