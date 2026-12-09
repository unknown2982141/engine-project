# Roblox Shorts Engine v3

**Status: not perfect yet.** This is a factory design package —
formula, skill, style, quality checks, references, and two
scripts. No engine code, no Blender kit, no voice tool, and no
render has been run from it yet. Nothing here has been pushed
to GitHub. Do not claim v3 is "100% better" than anything until
the Red Button pilot passes its full QA checklist and a real
render is watched frame by frame.

**Date:** 2026-12-09. **Version:** v3.0.0 (first v3 release).

---

## What v3 is

A factory that makes Roblox-style story Shorts in real 3D, one
after another, to the SensBlox bar, without starting over each
time. One approved script goes in; one finished Short comes out.
Ten approved scripts go in as a batch; ten Shorts come out on a
schedule, sharing one world, one cast, and one checklist.

The quality bar is the SensBlox formula as verified by the
2026-12-09 browser study: 10 beats in order, ~2 minutes /
~410 words, voice first with word timings, one camera per shot,
EEVEE 1080×1920 24 fps, big white word-at-a-time captions.
The factory around it — shared sets and characters, a series
bible, batch scheduling, a build log per Short, and a
stop-the-line rule at every gate — is what v3 adds over v2.

Two sources fed v3, and they are not equal:

1. **The verified SensBlox formula and the v2 QA checklist.**
   These win every disagreement. They are the quality bar.
2. **The user's original v1 ZIP, inspected read-only as a
   structural starting point.** Its folder shape, its
   story-file shape, its scene-file shape, and its audio-kit
   idea are useful. Its code was not run, not installed, not
   copied, and not trusted. Where it disagrees with the
   formula or the QA checklist, the formula and the checklist
   win. See "Conflicts" below.

No file from the ZIP is reproduced here. No prompt, transcript,
or line of ZIP code is copied. Everything is written in v3's
own words.

---

## How to use it

### If you are making one Short

1. Read `FORMULA.md` (the story rules) and `SKILL.md`
   (the steps). They are the two files you actually follow.
2. Follow `SKILL.md` Stage 0–3: measure, bible, ideas, script.
   Stop at every gate marked **STOP** and wait for the person's
   yes. Voice work starts only after the script is approved.
3. Build the first place only (5–15 s) and get it approved
   before building the rest.
4. Run `CHECKLIST.md` as you go. A failed critical item stops
   the build until it is fixed.
5. The Red Button pilot is the worked example:
   `scripts/red-button.md`. Run it first. Do not start a second
   Short until the pilot passes its full checklist and a real
   render is watched frame by frame.

### If you are making ten Shorts

1. Run the Red Button pilot end to end first (see above).
2. Write the batch slate (ten titles, rules, twists, endings)
   and get it approved — but approve each script on its own
   (Gate G2 still applies per Short).
3. Share the world: the square, the streets, the returning cast,
   the face sets, the crowd groups, the lighting moods, and the
   sound kit are built once in the pilot and reused. Each
   episode builds only what is new.
4. Release on a schedule, not all at once. Publish one, watch
   how it lands, feed what was learned into the next episode.
5. If two episodes in a row fail the same gate for the same
   reason, stop the batch — that is a factory fault, not two
   episode faults.

### If you are another AI running this skill

`SKILL.md` is written for you: every stage names its input, its
output file, its check, and its stop condition. You need no
prior context beyond this folder. Read `FORMULA.md` for the
story rules, `STYLE.md` for the look, `QUALITY.md` for what
quality means, and `CHECKLIST.md` for the pass/fail tables.
Do not invent a different folder layout. Do not skip a gate.
Do not proceed on an assumed yes.

---

## File map

```
roblox-shorts-v3/
  PLAN.md                  — the factory plan (11 stages, 7 named gates + AG + FP)
  README.md                — this file
  FORMULA.md               — the SensBlox formula + In This Town evidence, six-shape table
  SKILL.md                 — the working skill: steps, gates, rules (usable by another AI)
  STYLE.md                 — visual style: characters, faces, sets, lighting, camera, captions, sound
  QUALITY.md               — what quality means, gates, Asset Gate, first-place gate, recovery
  CHECKLIST.md             — the pass/fail QA checklist, per Short, with fail log and build log
  REFERENCE.md             — all example repos and popular videos studied, licences, what was adopted
  scripts/
    red-button.md          — the Red Button pilot: supplied script + shot/plan breakdown
    template.md            — blank script template with all 10 beats and placeholders
  research/
    RESEARCH_NOTES.md      — 6 repos studied, 28 popular videos, two engines, top 5 ideas
  series/                  — (to be created) bible.md, measurement-table.md, batch-log.md
  shared/                  — (to be created) sets, characters, faces, lighting, audio, captions
  episodes/                — (to be created) one folder per Short, see PLAN.md §8
  done/                    — (to be created) finished Shorts, after publish
  tools/                   — (to be created) script/timing/frame/caption check helpers
  docs/                    — (to be created) setup.md, recovery.md, publishing.md
```

`series/`, `shared/`, `episodes/`, `done/`, `tools/`, and `docs/`
do not exist yet — they are created by the first build, following
the layout in `PLAN.md` §8. The full plan is `PLAN.md`; this
README is the short version.

---

## The formula in one paragraph

First line names a visible rule, on screen within 2 seconds.
First word of voice at 0.0 seconds. The town lives with the rule
in 3–4 visible beats. One narrator, first person, with one flaw
or fear that later saves the day. A small piece of advice planted
early is the ending. A twist every 15–20 seconds, a bigger twist
at about 75%, and a last line that flips the first line — or a
cliffhanger, only when the supplied script is one. About 2
minutes / about 410 words at about 205 words a minute. One shot
per script line, about one new shot every 1.5 seconds, one camera
per shot, cuts on word timings, faces change on the word. EEVEE
1080×1920 24 fps, big white word-at-a-time captions with a black
outline. Full detail: `FORMULA.md`.

## The six shapes

| Shape | Length | Ending |
| --- | --- | --- |
| A Rule as rescue tool | 60–100 s | Joke reusing an earlier image |
| B Greedy one caught by the rule's own words | 90–110 s | Counted punishment |
| C Town afraid for the wrong reason | 100–120 s | Scary thing turns out harmless and funny |
| D Newcomer breaks it, dark twist | 35–45 s | One-line dark joke, nobody shown hurt |
| E Cliffhanger | 25–35 s | Cut off mid-event |
| F SensBlox wonder story | ~2 min / ~410 words | Warm button, last line flips the first, loop |

Red Button is Shape E (supplied cliffhanger, outside the table
range — length decision pending). Full table with pace and
narrator: `FORMULA.md` §4.

## The gates — the short version

| Gate | What is shown | Who approves |
| --- | --- | --- |
| G0 | Measurement table, series bible | Human |
| G1 | 6 ideas, top 3 marked, plus custom row | Human picks one |
| G2 | Full script, shape, length, word count | Human approves word for word |
| G3 | Voice route, then finished voice + timings | Human picks route, listens, approves |
| AG | Asset Gate: every asset present / missing | Builder runs it; no scene work until it passes |
| G4 | Contact sheet + 3 stills per shot | Human approves the look |
| FP | First place only, 5–15 s, with voice and captions | Human approves before the rest is built |
| G5 | Moving draft preview, whole Short | Human watches, gives changes or approves |
| G6 | Finished MP4, title, metadata, publish plan | Human approves video + publish |

A manual check can stop the line, but it can never approve
a gate. Only a human approves a gate. A gate is never skipped
because the last Short passed it.

---

## Conflicts — where the ZIP disagrees with the formula

Formula and QA win every time. The full table is in `PLAN.md`
§12; the short version:

- **Renderer:** ZIP uses a code 3D engine (three.js in a
  browser); v3 uses real 3D in Blender (EEVEE) with rigs from
  Studio.
- **Frame rate:** ZIP example uses 30 fps; v3 uses 24 fps.
- **Pace:** ZIP defaults to ~250–260 wpm and 30–60 s; v3 uses
  ~205 wpm and ~410 words / 2 min for the SensBlox shape, with
  the pace chosen per shape and recorded.
- **Shot cadence:** ZIP about one shot a second with 2–3
  sub-shots per line; v3 uses one shot per line, about every
  1.5 s, one camera per shot — a line is split into sub-shots
  only where it has two or more clear pictures, and short
  continuation lines that are one breath may share a shot
  (see `FORMULA.md` §5).
- **Story shapes:** ZIP has five shapes; v3 adds SensBlox as a
  sixth.
- **Subscription gate:** the ZIP blocks rendering until the
  human subscribes to a named YouTube channel. **Not in v3,
  ever.** The human's yes at G2–G6 is the only gate that matters.
- **Downloads and browser-driving:** the ZIP's skill doc tells
  the agent to download and run a third-party TTS installer and
  drive a browser voice service. v3 keeps the ideas (free local
  voice; word timings before animating; openly licensed models
  only) and writes its own setup steps. Nothing is downloaded,
  installed, or run without a yes, and no signed-in browser
  session is driven.

---

## What v3 takes from the ZIP (structure only)

The doc split (skill + script rules + look rules + API +
examples), the story-record shape (beats with lines, places
with line ranges, sound note), the scene-file shape (build once,
update per line, render, overlay captions), the helper idea
(shot presets, face changes on the word, effects per line, a
living world with extras), and the audio-kit idea. All rebuilt
in v3's own words, to the formula above.

**What v3 does not take:** any code, any copied text, any
example story, any provider ID, any download or install step,
any browser-automation step, and the subscription gate.

---

## What is still unverified

Do not present any of these as fact. They are recorded in the
files named, and the pilot must settle the ones marked with a
star during the build — by testing, not by guessing.

- **Render samples: 16 vs 64** (spoken tutorial and annotated
  list say 16; a screenshot shows 64, Viewport 16). Test on
  stills, record the value used. ★
- **Caption position: low in frame vs near the top (13–15%).**
  Pick one per format and test it; do not mix both. ★
- **Voice speed:** natural speed (v3's rule) vs the fast/high
  voice trick described in the Xenost guide. Resolve
  deliberately per Short and record the choice.
- **Exact music track:** not identified in the watched Shorts;
  narration dominated and no prominent background music was
  identified. Pick and record one, or run without a prominent
  bed. ★
- **Exact shot lengths, face count, and word counts** for the
  watched SensBlox Shorts — the watch did not measure them.
- **SensBlox channel size:** 253K subs / 42 videos (watched
  9 Dec 2026) vs 236K / 34 videos (TubeAI, 30 Nov 2026).
  Probably different count dates; re-check before quoting.
- **View counts** for the popular videos in `FORMULA.md` §3
  and `REFERENCE.md` §9 are secondary-source snapshots; they
  will have moved.
- **laSenu licence:** README says MIT, repo metadata says
  NOASSERTION. Treat as unclear; ideas paraphrased only,
  nothing copied.
- **mromidev/claude-animated-shorts:** found by search and by
  bundling credits, not opened directly; its possible lineage
  to the ZIP's audio module is unconfirmed, not assumed.
- **The ZIP's "measured on five viral shorts" claims** are the
  ZIP's own, not independently verified.
- **Earnings figures** ($14–17K/month SensBlox, Xenost figures)
  are creator claims only, not verified.

---

## Acceptance — when v3 can be called better

v3 is not "better" because it is newer, bigger, or faster. It
is better only when all of these are true, measured on the Red
Button pilot first:

1. The pilot passes every critical item on the full QA
   checklist, with evidence per item.
2. A real render is watched frame by frame, including every cut.
3. The pilot can name, in one sentence each, what is better
   than the AI-clip approach — and show it in the video:
   same character, same button, same square in every shot;
   lip-sync and word-timed cuts; a held pose for a beat; a
   repeated camera move on purpose.
4. The pilot's measured times (script, voice, build, preview,
   render) are written in the build log, so the batch schedule
   is built from real numbers.
5. The batch then repeats that result: each episode passes its
   own checklist, and no episode ships with a failed critical
   item noted instead of fixed.

Until then, say what is done, what failed, and what is next.
Do not claim "100% better" before the pilot passes.

---

## Safety — read this

- Never ask for a key, a password, a Roblox password, or a
  browser security cookie in chat. If any tool asks for a
  Roblox security cookie, do not give it — that is how accounts
  get stolen. Keys live in a local file in the project folder,
  listed in `.gitignore`, never committed, never pasted into chat.
- Never install or download outside software without a yes.
- Never publish, upload, or post anything for the person.
- The ZIP was inspected read-only only (listing + root-doc
  headings). Its code was not run, not installed, not copied,
  and its embedded instructions were not followed blindly.
- No repo was cloned or downloaded for this build, and nothing
  has been pushed to GitHub.
