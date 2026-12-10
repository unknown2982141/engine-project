# QA — lint, gates, thresholds, publish kit

## Pre-render: drift lint (`engine/lint.mjs`)

Fails on: geometry leaks (character inside a prop, camera inside
a character, head outside the frame), unreadable faces/signs,
face changes or cuts not on a word boundary, shots over 5 words
or over 2 s (opener excepted), pauses over 0.8 s, prop-state
reversals (a pressed button un-pressing), a beat without
angle · lens · light. Warns on: jump cuts, shot variety, opening
head-height band, caption overlap with a head.

## Asset Gate (`engine/gate.mjs`)

One row per item — character + expression set, set piece, prop,
voice timings, narration, music bed, effect — present/missing.
The renderer refuses to render with `--gate` until the verdict
is `pass`. A missing item found during/after rendering is a gate
failure: repair it, re-run the gate, re-render only the affected
shots.

## Stills-first gate (`engine/stills.mjs`)

3 stills per shot (start / middle / end) + the first 3 seconds as
a 0.25 s strip + faces at full size, sheeted into
`contact-sheet.png`. A human looks, fixes everything in one pass,
approves (`--approve`). No approval file, no final render.
Re-render changed frames only (`--only 1,3`).

## Place-first approval

Render place 1 (5–15 s) and get a yes before the rest
(`make_video.py place1` → `approve-place1`).

## Automated QA (`engine/qa.mjs`)

Black / white / frozen / pop frames, loudness (target −14 LUFS),
caption safe-zone (captions inside y 8–88%, width ≤ 90%, never
covering a head), and the measured viral baseline as thresholds:
readable character by 1.5 s, rule visible sound-off, opening head
10–15%, cuts staying in place 50–85%, median shot 1.4–2.6 s,
2+ people in 25–60% of shots, captions in sync. Small samples —
tendencies, not laws. The story decides.

## Publish kit (`engine/publish.mjs`)

Covers (9:16, 3:4, clean), first-1.5-s strip, contact sheet,
posting copy, delivery check (format, colour tags, loudness,
silence, black/frozen frames, readable face in the opening,
captions in sync).

## HIDUP — living-world QC

Watched with sound off, no 3 seconds may feel dead except a
deliberate silence beat: breathing, blinking, reaction delays,
ambient motion, breathing camera, prop-state continuity. The
renderer applies these always-on rules; see `bounce/ENGINE.md`.
