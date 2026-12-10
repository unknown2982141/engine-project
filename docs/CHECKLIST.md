# QA Checklist — Roblox Shorts Engine v3

A fail-proof checklist. A Short is **not finished** until every
critical item passes. A failed critical item stops the build
until it is fixed. A failed non-critical item must be written
down, with a reason, before the Short is called done.

**How to use it:** copy these tables into the episode's
`qa/final-checklist.md`. Mark each item Pass, Fail, or N/A.
Write the evidence — a still, a timestamp, a file name — next
to it. Do not mark an item Pass because it "looked fine". Mark
it Pass because you checked it.

**Do not claim v3 is "100% better" until this checklist passes
in full on the Red Button pilot, and a real render has been
watched frame by frame.**

---

## Gate 0 — Formula and bible (G0, Stages 0–1)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 0.1 | `FORMULA.md` has been read, and any UNVERIFIED item that affects this Short has been checked | Yes | | |
| 0.2 | The measurement table (`series/measurement-table.md`) exists, is dated, names its sources, and marks unverified items | Yes | | |
| 0.3 | The series bible (`series/bible.md`) is approved by the person | Yes | | |
| 0.4 | The story shape is named (A–F in `FORMULA.md` §4) and the length/pace decision is recorded | Yes | | |
| 0.5 | Gates are in order and none is skipped: G0 → G1 → G2 → G3 → Asset Gate → G4 → first place → G5 → G6 | Yes | | |
| 0.6 | Tension-curve check done: twist marked, strongest moment marked, no stretch over ~20 s with nothing new | No | | |

## Gate 1 — Ideas (G1, Stage 2)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 1.1 | The person picked one idea, or supplied their own (noted as supplied) | Yes | | |
| 1.2 | 6 ideas were shown across at least 3 shapes, top 3 marked, plus a custom row — or a supplied script was used as supplied | Yes | | |
| 1.3 | No reused finished example script; no brand, game, or other channel's hero or outfit named | Yes | | |

## Gate 2 — Script (G2, Stage 3)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2.1 | Script is approved by the person, word for word | Yes | | |
| 2.2 | Line 1 names a rule you can see | Yes | | |
| 2.3 | Narrator is first-person, with one clear flaw or fear | Yes | | |
| 2.4 | One person is different from everyone else | Yes | | |
| 2.5 | The town lives with the rule in 3–4 visible beats | Yes | | |
| 2.6 | The rule has sizes: a small version and a big version | Yes | | |
| 2.7 | A twist comes every 15–20 seconds, and a bigger twist at ~75% | Yes | | |
| 2.8 | The last line flips the first line, or cuts off mid-event on a cliffhanger the script supplied | Yes | | |
| 2.9 | Word count is counted, not guessed, and matches the length and shape | Yes | | |
| 2.10 | Short sentences, one idea per sentence, no line longer than one breath | No | | |
| 2.11 | Kid-safe: nobody hurt, no brands, no game names | Yes | | |
| 2.12 | Numbers are digits, and a number that matters comes back at the end | No | | |
| 2.13 | The 10 beats are present in order (SensBlox shape), or the chosen shape's own ending is followed and named | Yes | | |
| 2.14 | No voice work was attempted before this gate passed | Yes | | |

**Red Button specific:** the script as supplied is 265 words,
30 lines, listed as one minute. At SensBlox pace (~205 wpm)
that is about 80 seconds, not 60. Before recording, write the
decision here: expand the script to ~410 words for a 2-minute
Short, with the user's approval / keep it as a 60–80-second
Short at SensBlox pace / trim to ~200 words for 60 seconds,
with the user's approval. Do not rewrite the user's script
without their yes, and do not speed up the voice.
Decision: _______________

**Red Button Gate 2 judgement (supplied-script exception):**
the script is third-person, not first-person, and has no
narrator flaw — item 2.3 is recorded as a supplied exception
(N/A for this pilot), not a fail. Item 2.6 passes: the small
version of the rule is the 3-step rule (the sign, kids
counting the steps); the big version is 200 people standing
3 steps back, and the sky turning red. Item 2.12 passes: the
number 3 returns as Mia's three steps ("One step. Two steps.
Three steps.", script line 24); 200 returns as "All 200 people
hold their breath together." (script line 23).

## Gate 3 — Voice and timings (G3, Stage 4)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 3.1 | Voice file exists, and is the approved script word for word | Yes | | |
| 3.2 | First word starts at 0.0 seconds | Yes | | |
| 3.3 | No pause longer than 0.25 seconds | Yes | | |
| 3.4 | Voice was not sped up to fit the length | Yes | | |
| 3.5 | Word-timing file exists, with a start time for every word | Yes | | |
| 3.6 | Lip-sync file exists, if the build uses one | No | | |
| 3.7 | Voice duration and line count are written down | No | | |
| 3.8 | First 10 seconds listened to, voice matches timings | Yes | | |
| 3.9 | Voice settings are written down (tutorial starting point: ElevenLabs 11 v3, Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05) | No | | |
| 3.10 | Person picked the voice route, then listened to and approved the finished voice | Yes | | |

## Gate 4 — Shot list and plan (Stage 5 — no human gate; feeds the G4 look approval)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 4.1 | Shot list exists: one shot per line, each starting on its word | Yes | | |
| 4.2 | A new shot about every 1.5 seconds (SensBlox shape) or about every second (short shapes); shot count matches the length | Yes | | |
| 4.3 | One camera per shot, named in the shot list as angle, lens, and light | Yes | | |
| 4.4 | Every shot moves — named move only (steady push-in, slow creep, fast push, quick whip) | Yes | | |
| 4.5 | First shot is the rule, on screen by 2 seconds | Yes | | |
| 4.6 | Last shot is the flip / cliffhanger, held a beat longer | Yes | | |
| 4.7 | Per-sentence plan file exists: place, who stands where, what they do on which word, camera, caption words — and it is the single source of truth | Yes | | |
| 4.8 | Every line has a place; every named prop is listed; every main character has one colour and no colour is shared; seed differs from the last Short | Yes | | |

## Gate 5 — Asset Gate (AG, Stage 5b, before any scene work)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 5.1 | Asset checklist exists: every asset listed as present / missing | Yes | | |
| 5.2 | Every missing asset was built and verified on a read-back still before rendering | Yes | | |
| 5.3 | No scene work started before this gate passed | Yes | | |

## Gate 6 — Sets, characters, contact sheet (G4 STOP, Stage 6)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 6.1 | Every place in the script has a built set | Yes | | |
| 6.2 | Every prop a line names is a real model in the set | Yes | | |
| 6.3 | The button / hero prop is the same model in every shot | Yes | | |
| 6.4 | Every main character has a Starter Rig, with hair checked front and side | Yes | | |
| 6.5 | Every main character has at least 12 faces, and they render | Yes | | |
| 6.6 | Every main character has one strong colour, not shared with another main character | No | | |
| 6.7 | Crowd characters are varied, not copy-pasted in perfect unison | No | | |
| 6.8 | No free model contains a hidden script or a part that does not belong | Yes | | |
| 6.9 | Test still from every camera exists and is clean | Yes | | |
| 6.10 | Contact sheet exists: one frame from every shot, on one page | Yes | | |
| 6.11 | Person approved the look, in writing / in chat | Yes | | |
| 6.12 | 3 stills per shot exist (start, middle, end), not just one frame per shot | Yes | | |
| 6.13 | Lighting mood is right for each section (day / night / red sky) | Yes | | |
| 6.14 | Director pass done: two rounds minimum — look at every shot, fix, look again | No | | |

**Do not render the full video until Gate 6 passes.**

## Gate 7 — Bug-check pass (Stage 6, before G4 — no separate G-name)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 7.1 | No limbs inside walls | Yes | | |
| 7.2 | No people inside trees or cars | Yes | | |
| 7.3 | No camera behind a fence, inside a tree, inside a wall, or inside a character | Yes | | |
| 7.4 | Clock shows the right time | Yes | | |
| 7.5 | Face matches the line | Yes | | |
| 7.6 | Feet on the floor | Yes | | |
| 7.7 | Hands touch what they hold | Yes | | |
| 7.8 | No character flickers, blurs, or loses hair in any still | Yes | | |
| 7.9 | Faces are readable in close-ups, places are readable in wides | Yes | | |
| 7.10 | A failed bug-check item stopped the build until fixed (not just noted) | Yes | | |

## Gate 8 — First place only (FP STOP, Stage 6b)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 8.1 | First place rendered, 5–15 s, with voice and captions | Yes | | |
| 8.2 | Rule on screen in the first 2 seconds; first word at 0.0 s | Yes | | |
| 8.3 | Person approved the first place before the rest was built | Yes | | |
| 8.4 | First 10 seconds built, voiced, and approved before the rest was animated | Yes | | |

## Gate 9 — Animation (Stage 7 — no separate G-name; feeds the G5 preview)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 9.1 | First 40 SECONDS were built and checked before animating the rest (not 40 frames) | Yes | | |
| 9.2 | No keyframe on any cut frame | Yes | | |
| 9.3 | Camera is on the side each character faces | Yes | | |
| 9.4 | Riding objects share the keyframe type of what they ride | Yes | | |
| 9.5 | Camera move is named per shot | No | | |
| 9.6 | Feet touch the ground in every walk, run, and landing | Yes | | |
| 9.7 | No character stands perfectly still with dead arms, unless the story says frozen | Yes | | |
| 9.8 | Heads turn before bodies turn | No | | |
| 9.9 | Eyes look at what the character is talking about | Yes | | |
| 9.10 | Faces change on the word, not after it | Yes | | |
| 9.11 | One emotion per shot | No | | |
| 9.12 | Gestures start small and end big | No | | |
| 9.13 | Walk / run / jump have weight: squash before, settle after | No | | |
| 9.14 | Crowd reactions have a half-beat spread, not perfect unison | No | | |
| 9.15 | Body says the line before the voice does (shrink, step forward, lean) | No | | |
| 9.16 | Living-world overlay added: breath/blink, reaction delay, ambient motion, props keep their state | No | | |

## Gate 10 — Preview (G5 STOP, Stage 7)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 10.1 | Moving draft preview of the whole Short exists (25% resolution, 2 samples, MP4), watched end to end | Yes | | |
| 10.2 | Person watched the preview and gave changes, or approved it | Yes | | |
| 10.3 | Every cut checked for a ghost frame in the preview | Yes | | |
| 10.4 | Changes from the preview are fixed, not just noted | Yes | | |
| 10.5 | QA notes exist per shot (pass/fail and fixes) | Yes | | |

## Gate 11 — Render (Stage 8, under G6)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 11.1 | Render is EEVEE, 24 fps, 1080 × 1920 vertical, 100%, to PNG frames | Yes | | |
| 11.2 | Sample count is written down, and the samples conflict is recorded, not resolved by guessing: 16 (spoken / annotated list) vs 64 in a screenshot (Viewport 16) | Yes | | |
| 11.3 | Render is frame by frame, to image files, resumable; frame count matches duration at 24 fps; no frames missing | Yes | | |
| 11.4 | Every cut checked again for a ghost frame after rendering | Yes | | |
| 11.5 | No flicker, blur, missing hair, or missing face in the render | Yes | | |
| 11.6 | Lighting moods are correct in the render (day / night / red sky) | Yes | | |
| 11.7 | Render time, machine, and any cloud GPU cost are written down; any spend was approved in advance | No | | |

## Gate 12 — Sound, captions, export (Stage 9, under G6 — G6 first showing)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 12.1 | Music and SFX are mixed under the voice, never over it | Yes | | |
| 12.2 | One clear sound per beat, not a pile of sounds at once | No | | |
| 12.3 | Silence is used where the story stops (fountain, wind, birds) | No | | |
| 12.4 | Captions are burned in, from the word-timing file | Yes | | |
| 12.5 | Captions match the voice, word for word, on time | Yes | | |
| 12.6 | Numbers in captions are digits | No | | |
| 12.7 | Export is FFmpeg, MP4, 1080 × 1920, 24 fps, with audio; file is not silent | Yes | | |
| 12.8 | Captions are big white word-at-a-time with black outline, plus smaller full-line captions; captions never cover a face | No | | |
| 12.9 | Captions also delivered as a separate green-screen / alpha clip, checked against the Shorts safe zone (or N/A with a reason) | No | | |
| 12.10 | Finished file watched all the way through, frame by frame at the cuts | Yes | | |

## Gate 13 — Publish kit and final claim (G6 STOP, Stage 10)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 13.1 | Publish kit exists: cover frame, title options, description, hashtags, final file check (loudness, silence, frozen frames, readable face in the opening, captions not covering faces) | No | | |
| 13.2 | Title is 3–6 words plus one emoji, naming the rule or the wonder, and is approved by the person | Yes | | |
| 13.3 | Person approved the finished video and the publish decision | Yes | | |
| 13.4 | All critical items above pass | Yes | | |
| 13.5 | All failed non-critical items are written down with a reason | Yes | | |
| 13.6 | The finished video was compared, shot by shot, to the SensBlox formula in `FORMULA.md` | Yes | | |
| 13.7 | The builder can name, in one sentence each, what is better than the AI-clip approach — and show it in the video | Yes | | |

**Only when Gate 13 passes may the builder say the Short is
finished, or that v3 is better. Until then, say what is done,
what failed, and what is next.**

---

## Gate 14 — Opus-5.5 evidence bar (measurable; see `QUALITY.md` §14)

A Short is **not finished** until every item below passes with
evidence from the current run — a file, a command, a frame
number. A number copied from an earlier report is not
evidence; re-measure it.

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 14.1 | `python3 setup_check.py` on a clean checkout: exit 0, `READY` | Yes | | Command + output |
| 14.2 | `python3 make_video.py demo`: wall < 2 min, exit 0, 314 frames, 1080×1920/24fps MP4, QA 0 errors | Yes | | Wall time, exit code, `ffprobe` of `out.mp4` |
| 14.3 | Red Button full render, high profile: all 1861 frames complete, no OOM kill, max RSS < 1 GB | Yes | | Render log tail, frame count, max RSS |
| 14.4 | Stitched MP4: 1080×1920/24fps, 77.56 s ± 0.1 s, plays; not silent when narration exists | Yes | | `ffprobe`, file size |
| 14.5 | Lint on the shipped plan: 0 errors; every warning listed, each fixed or logged with a reason | Yes | | Lint output, warning list |
| 14.6 | Asset Gate on the shipped plan: verdict `pass`, 0 blocking misses; advisories listed by name | Yes | | Gate output, item count |
| 14.7 | QA on the rendered frames: 0 errors; every frozen-run warning named with frame range and justified | Yes | | QA report JSON |
| 14.8 | Captions never cover a face: 0 lint `caption band overlaps a head` warnings, and no inspected frame shows a caption over a face | Yes | | Lint output + frame table |
| 14.9 | No floating characters: feet/shoes on the ground in every inspected frame where feet should show | Yes | | Frame table |
| 14.10 | No unprojectable heads: 0 lint `head cannot be projected` errors | Yes | | Lint output |
| 14.11 | Crowd count honest: rendered count equals the spoken count, OR the cap is logged in the run output and stated in the QA report (e.g. "200 spoken, 40 visible, cap `--crowd-max 40`") | Yes | | Render log line + QA report |
| 14.12 | Prop states change on the word: every line naming a prop-state change has a matching `propStates` entry, and the rendered frames show the change | Yes | | Plan grep + frame table |
| 14.13 | No placeholder presented as finished: placeholder/silent narration or synth bed is labelled placeholder in every report; the Short is not called "finished" while it uses one | Yes | | Audio inventory |
| 14.14 | Frame inspection: ≥ 10 frames watched across demo + pilot, including crowd, Mia on the bench, the stranger, and the red-sky finale; every defect listed with a frame number | Yes | | Frame-inspection table |
| 14.15 | No "perfect" / "100% better" claim unless 14.1–14.14 all pass AND the full final render was watched frame by frame at the cuts | Yes | | Verdict line |
| 14.16 | Every number in the QA report cites the file and command that produced it, with the date; unverified numbers (render samples 16 vs 64; SensBlox earnings $14–17K/month) are marked UNVERIFIED, never stated as fact | Yes | | QA report citations |

---

## Fail log

Use this table for every failure, so the same failure is not
repeated on the next Short.

| Date | Gate / item | What failed | What was done | Retest result |
| --- | --- | --- | --- | --- |
| | | | | |
| | | | | |
| | | | | |

## Build log — fill in every time

- Short name:
- Date:
- Shape (A–F) and length decision:
- Blender version:
- Studio version:
- Python / FFmpeg version:
- Sample count / resolution / fps:
- Caption placement (low / near-top) and highlight rule:
- Voice tool / route / settings / duration / line count:
- Asset Gate passed: yes / no, when:
- First place approved: yes / no, by whom, when:
- Contact sheet approved: yes / no, by whom, when:
- Preview approved: yes / no, changes:
- Render time / machine / cloud GPU cost:
- Checklist result: pass / fail, failed items:
