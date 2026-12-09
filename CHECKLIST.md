# QA Checklist — Roblox Shorts Suite v2

A fail-proof checklist. A Short is **not finished** until every
critical item passes. A failed critical item stops the build
until it is fixed. A failed non-critical item must be written
down, with a reason, before the Short is called done.

**How to use it:** copy this table into the build log for the
Short. Mark each item Pass, Fail, or N/A. Write the evidence —
a still, a timestamp, a file name — next to it. Do not mark an
item Pass because it "looked fine". Mark it Pass because you
checked it.

**Do not claim v2 is "100% better" until this checklist passes
in full on the Red Button build, the browser study has returned,
and a real render has been watched frame by frame.**

---

## Gate 0 — Formula verified

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 0.1 | `FORMULA.md` has been read, and any UNVERIFIED item that affects this Short has been checked against the browser study | Yes | | |
| 0.2 | The top-10 measurement table (Step 0 in `SKILL.md`) exists for this Short, or the reason it does not is written down | Yes | | |
| 0.3 | The story shape is named: the 10 beats in order (World hook, Wonder, Rule, Omen, Underdog, Wisdom, Disaster, Realisation, Underdog wins, Warm button), or a cliffhanger ending with a reason | Yes | | |
| 0.4 | Named approval gates are in order and none is skipped: script approved → voice listened to → look-dev stills approved → moving draft preview watched → final render | Yes | | |

## Gate 1 — Script

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 1.1 | Script is approved by the person, word for word | Yes | | |
| 1.2 | Line 1 names a rule you can see | Yes | | |
| 1.3 | Narrator is first-person, with one clear flaw or fear | Yes | | |
| 1.4 | One person is different from everyone else | Yes | | |
| 1.5 | The town lives with the rule in 3–4 visible beats | Yes | | |
| 1.6 | A twist comes every 15–20 seconds, and a bigger twist at ~75% | Yes | | |
| 1.7 | The last line flips the first line, or cuts off mid-event | Yes | | |
| 1.8 | Word count is counted, not guessed, and matches the length | Yes | | |
| 1.9 | Short sentences, one idea per sentence | No | | |
| 1.10 | Kid-safe: nobody hurt, no brands, no game names | Yes | | |
| 1.11 | Numbers are digits, and a number that matters comes back at the end | No | | |

**Red Button specific:** word count as supplied is 265 words
for 60 seconds, vs the SensBlox format of ~410 words / ~2 min
(~205 wpm). Before recording, write the decision here:
expand the script to ~410 words for a 2-minute Short, with the
user's approval / accept a shorter 60–80-second version at
SensBlox pace / trim to ~200 words for 60 seconds. Do not
rewrite the user's script without their yes, and do not speed
up the voice. Decision: _______________

## Gate 2 — Voice and timings

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2.1 | Voice file exists, and is the approved script word for word | Yes | | |
| 2.2 | First word starts at 0.0 seconds | Yes | | |
| 2.3 | No pause longer than 0.25 seconds | Yes | | |
| 2.4 | Voice was not sped up to fit the length | Yes | | |
| 2.9 | Voice settings are written down (tutorial starting point: ElevenLabs 11 v3, Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05) | No | | |
| 2.5 | Word-timing file exists, with a start time for every word | Yes | | |
| 2.6 | Lip-sync file exists, if the build uses one | No | | |
| 2.7 | Voice duration and line count are written down | No | | |
| 2.8 | First 10 seconds listened to, voice matches timings | Yes | | |

## Gate 3 — Shot list

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 3.1 | Shot list exists: one shot per line, each starting on its word | Yes | | |
| 3.2 | A new shot about every 1.5 seconds (about 40 shots for 60 s) | Yes | | |
| 3.3 | One camera per shot, named in the shot list | Yes | | |
| 3.4 | Every shot moves — push in or slow drift, almost never pan | Yes | | |
| 3.5 | First shot is the rule, on screen by 2 seconds | Yes | | |
| 3.6 | Last shot is the flip / cliffhanger, held a beat longer | Yes | | |

## Gate 4 — Sets and characters

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 4.1 | Every place in the script has a built set | Yes | | |
| 4.2 | Every prop a line names is a real model in the set | Yes | | |
| 4.3 | The button / hero prop is the same model in every shot | Yes | | |
| 4.4 | Every main character has a Starter Rig, with hair checked | Yes | | |
| 4.5 | Every main character has at least 12 faces, and they render | Yes | | |
| 4.6 | Every main character has one strong colour, not shared with another main character | No | | |
| 4.7 | Crowd characters are varied, not copy-pasted in perfect unison | No | | |
| 4.8 | No free model contains a hidden script or a part that does not belong | Yes | | |
| 4.9 | Test still from every camera exists and is clean | Yes | | |

## Gate 5 — Contact sheet (STOP)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 5.1 | Contact sheet exists: one frame from every shot, on one page | Yes | | |
| 5.2 | Person approved the look, in writing / in chat | Yes | | |
| 5.3 | No camera is inside a tree, wall, or character in any still | Yes | | |
| 5.4 | No character flickers, blurs, or loses hair in any still | Yes | | |
| 5.5 | Faces are readable in close-ups, places are readable in wides | Yes | | |
| 5.6 | Lighting mood is right for each section (day / night / red sky) | Yes | | |
| 5.7 | Bug-check pass: no limbs inside walls, no people inside trees or cars, no camera behind a fence | Yes | | |
| 5.8 | Bug-check pass: clock shows the right time, face matches the line, feet on the floor, hands touch what they hold | Yes | | |
| 5.9 | A failed bug-check item stopped the build until fixed (not just noted) | Yes | | |
| 5.10 | 3 stills per shot exist (start, middle, end), not just one frame per shot | Yes | | |
| 5.11 | First 10 seconds built, voiced, and approved before the rest was animated | Yes | | |

**Do not render the full video until Gate 5 passes.**

## Gate 6 — Animation

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 6.1 | First 40 SECONDS were built and checked before animating the rest (not 40 frames — corrected 9 Dec 2026) | Yes | | |
| 6.12 | No keyframe on any cut frame | Yes | | |
| 6.13 | Camera is on the side each character faces | Yes | | |
| 6.14 | Riding objects share the keyframe type of what they ride | Yes | | |
| 6.15 | Camera move is named per shot (steady push-in, slow creep, fast push, quick whip) | No | | |
| 6.2 | Feet touch the ground in every walk, run, and landing | Yes | | |
| 6.3 | No character stands perfectly still with dead arms, unless the story says frozen | Yes | | |
| 6.4 | Heads turn before bodies turn | No | | |
| 6.5 | Eyes look at what the character is talking about | Yes | | |
| 6.6 | Faces change on the word, not after it | Yes | | |
| 6.7 | One emotion per shot | No | | |
| 6.8 | Gestures start small and end big | No | | |
| 6.9 | Walk / run / jump have weight: squash before, settle after | No | | |
| 6.10 | Crowd reactions have a half-beat spread, not perfect unison | No | | |
| 6.11 | Body says the line before the voice does (shrink, step forward, lean) | No | | |

## Gate 7 — Preview (STOP)

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 7.1 | Moving draft preview of the whole Short exists (25% resolution, 2 samples, MP4), watched end to end | Yes | | |
| 7.2 | Person watched the preview and gave changes, or approved it | Yes | | |
| 7.3 | Every cut checked for a ghost frame in the preview | Yes | | |
| 7.4 | Changes from the preview are fixed, not just noted | Yes | | |

## Gate 8 — Render

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 8.1 | Render is EEVEE, 24 fps, 1080 × 1920 vertical, 100%, to PNG frames | Yes | | |
| 8.2 | Sample count is written down, and the samples conflict is recorded, not resolved by guessing: 16 (spoken / annotated list) vs 64 in a screenshot (Viewport 16) | Yes | | |
| 8.3 | Render is frame by frame, to image files, resumable | No | | |
| 8.4 | Every cut checked again for a ghost frame after rendering | Yes | | |
| 8.5 | No flicker, blur, missing hair, or missing face in the render | Yes | | |
| 8.6 | Lighting moods are correct in the render (day / night / red sky) | Yes | | |
| 8.7 | Render time, machine, and any cloud GPU cost are written down | No | | |

## Gate 9 — Sound, captions, export

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 9.1 | Music and SFX are mixed under the voice, never over it | Yes | | |
| 9.2 | One clear sound per beat, not a pile of sounds at once | No | | |
| 9.3 | Silence is used where the story stops (fountain, wind, birds) | No | | |
| 9.4 | Captions are burned in, from the word-timing file | Yes | | |
| 9.5 | Captions match the voice, word for word, on time | Yes | | |
| 9.6 | Numbers in captions are digits | No | | |
| 9.7 | Export is FFmpeg, MP4, 1080 × 1920, 24 fps, with audio | Yes | | |
| 9.9 | Captions are big white word-at-a-time with black outline, plus smaller full-line captions | No | | |
| 9.8 | Finished file watched all the way through, frame by frame at the cuts | Yes | | |

## Gate 10 — Final claim

| # | Check | Critical? | Result | Evidence |
| --- | --- | --- | --- | --- |
| 10.1 | All critical items above pass | Yes | | |
| 10.2 | All failed non-critical items are written down with a reason | Yes | | |
| 10.3 | The finished video was compared, shot by shot, to the SensBlox formula in `FORMULA.md` | Yes | | |
| 10.4 | The builder can name, in one sentence each, what is better than the AI-clip approach — and show it in the video | Yes | | |

**Only when Gate 10 passes may the builder say the Short is
finished, or that v2 is better. Until then, say what is done,
what failed, and what is next.**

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
- Blender version:
- Studio version:
- Python / FFmpeg version:
- Sample count / resolution / fps:
- Voice tool / duration / line count:
- Contact sheet approved: yes / no, by whom, when:
- Preview approved: yes / no, changes:
- Render time / machine / cloud GPU cost:
- Checklist result: pass / fail, failed items:
