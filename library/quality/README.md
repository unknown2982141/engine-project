# Library — quality presets

Source: `docs/QUALITY.md` (§14 Opus-5.5 bar, bars B-1–B-15),
`docs/CHECKLIST.md` (Gate 14), `engine/lint.mjs`, `engine/gate.mjs`,
`engine/qa.mjs`. Thresholds are the bar a render must pass — not a
description of a render that already passed.

## Render presets

| Preset | Resolution | FPS | Use | Render command |
| --- | --- | --- | --- | --- |
| **draft** | 1080×1920 at 25% | 24 | Fast check of a new plan | `make_video.py preview <slug>` |
| **preview** | 1080×1920, 2-sample MP4 preview | 24 | Shot-by-shot QA: 3 stills per shot (start / middle / end) | `make_video.py preview <slug>` |
| **final** | **1080×1920, 100%, 24 fps, PNG frames** → FFmpeg to MP4 | 24 | The deliverable | `make_video.py final <slug>` (after approvals) |

Final render reference (Blender / SensBlox): EEVEE, 1080×1920, 100%,
24 fps, PNG frames. **Render samples are unresolved: the tutorial's
spoken list says 16, a screenshot on the same resources page shows 64
(viewport 16). Do not pick one as fact.** This engine's own renderer
is Node + three.js scene graph + `Vector3.project()` + 2D canvas
rasterisation (headless GL does not work in this VM) — say so plainly,
do not call it EEVEE.

Measured runs (Red Button, for scale): 1,861 frames in 281–344 s,
max RSS ~500–530 MB. Demo: 314 frames, ~1m32s–1m52s, out.mp4
13.083 s.

## Lint / gate / QA thresholds — the bar

| Check | Pass |
| --- | --- |
| Lint | **0 errors** (Red Button after the improvement pass: 0 err / 2 warn; demo 0 err / 1 warn). Remaining warnings are structural (median shot 1.29 s, S57 jump cut). |
| Gate | PASS, 97 items, **0 blocking**, 1 advisory. Gate requires at least 1 character in frame. |
| QA on final frames | **0 errors**. Red Button high render: 0 err / 2 warn; demo: 0 err / 2 warn. |
| Captions | Never cover a face (0 overlaps in 126 samples, QA probe). Never more than one word per caption. |
| Characters | No floating characters, no unprojectable heads, feet on the ground, character in frame (D1–D5 checks — see below). |
| Crowd | Spoken count = rendered count, or the cap is explicitly logged. Red Button: 200 placed, cap 200, ~35 faces distinguishable in a wide (back rows occluded — logged, not hidden). |
| Prop states | Change on the word, pixel-verified (see `library/effects/`). |
| Frozen shots | 0 frozen runs (camera breath on). |

D1–D5 (found by QA, must be re-checked on every final render):
D1 Mia out of frame on the bench; D2 stranger a giant dark slab in
the two-shot; D3 "reaches out her hand" with no arm raised; D4 Milo
never waves in the demo; D5 one-letter "I" caption reading as a white
bar. Add a check for each in lint/gate — a defect the gates do not
catch is a defect that will ship again.

## Caption preset

| Setting | Value |
| --- | --- |
| Font | Montserrat ExtraBold, 120 px (110–130 usable range) |
| Colour / outline | White, black outline borderw 8 (6–10 range) |
| Position | Centred, **y = h − 320** (lower third). One position per Short — do not mix. |
| Timing | One word at a time, cut on **measured** Whisper timings. Plus smaller full-line captions underneath. |
| Numbers | As digits (`3`, `200`). Big on-screen numbers (`200`, `One`, `Two`, `Three`) may break the one-word rule. |
| Alternate font | Fredoka SemiBold, same size/position, for display words (sign, big numbers). |

Fallback font: Noto Sans ExtraBold (OFL). See `fonts/README.md`.

## Audio preset

| Setting | Value |
| --- | --- |
| Loudness | **−14 LUFS integrated** (Red Button mix: −14.24 LUFS, independently re-measured) |
| True peak | **−1.72 dBTP** |
| Narration pace | ~205 wpm SensBlox pace; Red Button Kokoro: 214.8 wpm (265 words / 74.025 s) |
| Word timings | **Measured** with faster-whisper (base, CPU int8), not estimates. Drift vs old estimates: mean −2.67 s, max 5.44 s. |

**Timings — re-count after every re-run:** the timings file
(`audio/timings/red-button-words.json`) held **263 timed words, first
word "This"** at one point during this build — Whisper had dropped
the unstressed opening "In" (and one other word). A parallel fix pass
re-ran Whisper and the file now holds **265 words, first word "In"
0.0–0.06 s, last word "first" 74.04–74.24 s** (verified at the end of
this build). Whisper can drop unstressed words, so always re-count
after a re-run before trusting the file.

## Title preset

3–6 words + one emoji. (SensBlox study.)

## What "Opus-5.5 quality" means here

The bar in `docs/QUALITY.md` §14: no invented numbers, every claim
backed by a real run, no placeholder presented as finished, a render
passes all blocking gates **and** its frames have been watched. The
improvement pass verdict at the time this library was built was
**NOT MET yet** (no final voiced video, D1–D5 not re-verified, voice
not a child voice, music/SFX synth, no ~2 min render). Do not claim
it is met until a voiced re-render passes fresh QA.
