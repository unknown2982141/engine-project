# Roblox Shorts Engine v3 — Factory Plan

**Status:** Plan only. No code, no models, no audio, no video in this
document. Nothing here has been built, rendered, or pushed yet.
**Date:** 2026-12-09.
**Target repo:** `unknown2982141/engine-project`, branch `main`.
Do not create a new repo. Do not push from this task.
**Test case:** the Red Button script as supplied by the user
(Mia, 9, the big red button, 200 people 3 steps back, a stranger
in a long grey coat, the sky turns red). Keep it as supplied;
do not rewrite it without the user's yes.
**Quality bar:** the SensBlox formula as verified by the
2026-12-09 browser study (see §2). Nothing in v3 may weaken it.

## How this plan was made, and what it does not do

v3 is a factory: a repeatable line that turns one approved script
into one finished Short, and ten approved scripts into a batch of
ten, without rebuilding the world, the cast, or the checks each
time. v2 proved the single-Short workflow on paper. v3 keeps v2's
workflow and adds the factory around it: shared sets and
characters, a series bible, batch scheduling, a build log per
Short, and a stop-the-line rule at every gate.

Two sources fed this plan, and they are not equal:

1. **The verified SensBlox formula and the v2 QA checklist.**
   These win every disagreement. They are the quality bar.
2. **The user's original v1 ZIP, inspected read-only as a
   structural starting point.** Its folder shape, its
   story-file shape, its scene-file shape, and its audio-kit
   idea are useful. Its code was not run, not installed, not
   copied, and not trusted. Where it disagrees with the
   formula or the QA checklist, the formula and the checklist
   win, and the disagreement is listed in §12.

No file from the ZIP is reproduced here. No prompt, transcript,
or line of ZIP code is copied. Everything below is written in
this plan's own words.

---

## 1. One-page summary

| Area | v3 in one line |
| --- | --- |
| Goal | A factory that makes Roblox-style story Shorts in real 3D, one after another, to the SensBlox bar, without starting over each time |
| Product | Vertical Short, 1080×1920, 24 fps, EEVEE, real rigged characters, voice first, word-timed captions |
| Story shape | 10 beats in order: World hook, Wonder, Rule, Omen, Underdog, Wisdom, Disaster, Realisation, Underdog wins, Warm button, then loop; cliffhanger only when supplied that way |
| Length | About 2 minutes / about 410 words at about 205 words a minute; shorter lengths are a deliberate choice, never a sped-up voice |
| Pipeline | 11 stages: Measure → Ideas → Script → Voice → Plan → Build → Animate → Preview → Render → Finish → Publish (see §3) |
| Gates | 9 human approval stops (G0 bible, G1 idea, G2 script, G3 voice, AG assets, G4 look, FP first place, G5 preview, G6 final + publish) plus manual checks at every stage; a failed critical check stops the line |
| One Short | One script file drives one shot list, one voice file, one word-timing file, one scene build, one render, one export |
| Ten Shorts | One shared world and cast, one series bible, episodes built in parallel after the pilot passes, released on a schedule, not all at once |
| Reuse | Sets, characters, faces, lighting moods, crowd groups, sound kit, and caption style are built once and reused; only the story, the shots, and the hero props change |
| Roles | AI drafts, builds, checks, and renders; manual checks catch format and timing errors; the human approves story, voice, look, preview, final, and publish — and only the human can restart a stopped line |
| What stops the line | Unapproved script, bad voice or timings, failed look check, failed preview, failed render QA, missing files, any spend without approval |
| Recovery | Every stage keeps its inputs and outputs, so a failure is fixed at that stage and re-checked there — never by rebuilding the whole Short |
| Acceptance | A Short is finished only when its full QA checklist passes; v3 is "better" only when the Red Button pilot passes every critical item and a real render is watched frame by frame |
| Never in v3 | No AI-video-generator final footage, no publishing without a human yes, no key or password in chat, no render gated on subscribing to any channel, no silent download or install of outside software |

---

## 2. The quality bar v3 must hit

These are the fixed targets. A batch that misses them is not a
factory success, however fast it ran.

- **Story:** first line names a visible rule, on screen within
  2 seconds. First word of voice at 0.0 seconds. The town lives
  with the rule in 3–4 visible beats. One narrator, first
  person, with one flaw or fear that later saves the day
  (Red Button is the recorded supplied-script exception:
  third-person, no narrator flaw — see `CHECKLIST.md`
  Gate 2). A small piece of advice planted early is the ending. A twist
  every 15–20 seconds, a bigger twist at about 75%, and a last
  line that flips the first line — or a cliffhanger, only when
  the supplied script is one.
- **Pace:** about 205 words a minute. About 410 words for a
  2-minute Short. Pauses in the voice cut to under 0.25
  seconds. The voice is never sped up to fit a length; the
  script is trimmed or the length is accepted instead.
- **Shots:** one shot per script line, about one new shot every
  1.5 seconds, one camera per shot, every shot moving (named
  move only: steady push-in, slow creep, fast push on a beat,
  quick whip). Cuts land on word timings; faces change on the
  word, not after it. Close-up for feeling, wide for place.
- **Look:** real 3D, built sets, rigged blocky characters, one
  strong colour per main character, dressed sets, clean bright
  lighting with one mood change (day, then night / danger /
  red sky as the story needs). No flicker, blur, missing hair,
  or missing face. No keyframe on a cut frame. Camera on the
  side the character faces. Riding objects share the keyframe
  type of what they ride.
- **Acting:** walk, run, and idle are cycles, not poses. Feet
  touch the ground. Nobody stands still with dead arms unless
  the story says they are frozen. The body says the line
  before the voice does. Crowds react together with a
  half-beat spread, never in perfect unison.
- **Sound:** voice first, music and effects under it, never
  over it. One clear sound per beat. Silence is used where the
  story stops (fountain, wind, birds).
- **Captions:** burned in, built from the same word-timing file
  as the voice, big white word-at-a-time text with a black
  outline, plus smaller full-line captions. Numbers as digits.
- **Render:** EEVEE, 1080×1920 vertical, 24 fps, 100%, to
  image frames first, then assembled with FFmpeg into one MP4
  with audio. Render settings (including the sample count,
  which is an unresolved 16-vs-64 question from the tutorial
  study) are written in the build log and tested on stills,
  never guessed and never hidden.
- **Voice (starting point from the tutorial workflow):**
  ElevenLabs 11 v3, Stability 0.5, Similarity 0.8, Style 0.3,
  Speed 1.05, first-person young-boy narration. The voice
  choice itself is the human's, from the three options in §3
  Stage 4; the settings above are the starting point, not a
  lock-in, and the first 10 seconds are listened to before
  the rest is voiced.

---

## 3. Factory workflow stages — idea to published Short

Each stage lists its input, what happens, its output, who does
it, and what stops the line. Stages run in order for one Short.
In a batch, Stages 0–1 and the shared assets in Stage 6 run once
for the whole batch (see §7).

### Stage 0 — Measure (research, once per series, refreshed per batch)

- **Input:** the channel and Shorts to learn from; the v2
  formula notes.
- **Work:** watch the most-viewed Shorts again. For each, note
  when the voice starts, words per minute, shot length, camera
  moves, when the twist lands, and how it ends. Write the
  common pattern in one measurement table. Do not write a
  story until the table exists.
- **Output:** `series/measurement-table.md` — one table, dated,
  with the pattern and anything still unverified marked as such.
- **Who:** AI researches and writes the table; human confirms
  the sources are the right ones.
- **Manual check:** table exists, has a date, names its
  sources, and marks unverified items.
- **Stops the line:** no table, or a table copied from an old
  batch without re-checking the numbers.

### Stage 1 — Series bible (once per series)

- **Input:** measurement table; the world the batch lives in.
- **Work:** fix the shared world (one town, its square, its
  streets, its rules of the world), the returning cast, the
  colour per character, the lighting moods, the caption style,
  the voice choice, and the release schedule. Name what is
  shared and what changes per episode.
- **Output:** `series/bible.md` — world, cast, colours, moods,
  recurring props, naming rules, schedule.
- **Who:** AI drafts; human approves the world and cast.
- **Stops the line:** bible not approved; two main characters
  sharing a colour; a hero prop that changes between episodes.

### Stage 2 — Story ideas (per Short)

- **Input:** series bible; any idea, rule, or script the human
  brought.
- **Work:** if the human brought a script, use it word for
  word except for line splits; suggest at most 3 changes and
  make none without a yes. If they brought only an idea or a
  rule, keep their wording and ask whether to shape it to the
  proven shape. If they brought nothing, show exactly 6 ideas
  as a table (opening line, what you see, who it is about,
  last line, which shape), across at least 3 shapes, mark the
  top 3 with one line each on why, and always add a final row
  for the human's own idea.
- **Output:** `episodes/<slug>/ideas.md` — the 6 ideas (or the
  supplied script noted as supplied), the pick, and the reason.
- **Gate G1 — HUMAN APPROVAL (STOP):** the human picks one
  idea or supplies their own. Nothing is written until they do.
- **Stops the line:** no pick; a reused finished example
  script; an idea that names a brand, a game, or another
  channel's hero or outfit.

### Stage 3 — Script (per Short)

- **Input:** the picked idea; the chosen length.
- **Work:** ask the length first and wait (30 s, 40 s, 60 s,
  or the full ~2-minute format; any other length the human
  names is used as named). Then write the complete narration
  to that length at about 205 words a minute (about 100 words
  for 30 s, 135 for 40 s, 200 for 60 s, 410 for 120 s). Count
  the words and show the count. Show every plain line in story
  order, one line per shot, with the title and word count above
  them. Check the 10 beats in order, the visible rule in line
  1, the twist timing, the planted advice, the flipped or
  cut-off ending, short sentences, kid-safe content, and
  numbers as digits.
- **Output:** `episodes/<slug>/script.md` — title, word count,
  length, every line in order, beat map, and the length
  decision if the supplied word count does not match the
  length (see the Red Button note in §6).
- **Gate G2 — HUMAN APPROVAL (STOP):** the human approves or
  declines the script, word for word. This is a hard stop.
- **Manual check:** word count is counted, not guessed;
  every beat is present in order; line 1 names a visible rule;
  no line is longer than one breath.
- **Stops the line:** script not approved; word count does not
  match the length and no decision is recorded; voice work
  attempted before this gate passes (voice begins only after
  script approval — no exceptions).

### Stage 4 — Voice and word timings (per Short)

- **Input:** approved `script.md`.
- **Work:** write the shot list first (one shot per line, each
  starting on its word). Then the human picks one of three
  voice routes only: (1) a local free text-to-speech voice set
  up on the build machine, (2) a cloud AI voice the human
  signs into themselves, never pasting a key into chat, or
  (3) the human's own uploaded audio. Test on the first 10
  seconds and listen before voicing the rest. Read the script
  word for word, with no changes. Cut pauses over 0.25
  seconds. Never speed up the voice. Get the start time of
  every word and save it as the single word-timing file that
  shots, lip-sync, and captions all use.
- **Output:** `episodes/<slug>/audio/voice.mp3` (or the
  machine's voice file), `audio/timing.json` (one start time
  per word), `audio/lipsync.json` if the build uses one, plus
  `audio/voice-note.md` (voice route, settings, duration,
  line count).
- **Gate G3 — HUMAN APPROVAL (STOP):** the human picks the
  voice route, then listens to the finished voice and approves
  it. If they dislike the voice, regenerate with another
  voice instead of arguing.
- **Manual check:** voice file exists; timing file exists
  with a start time for every word; first word at 0.0 s; no
  pause over 0.25 s; duration and line count recorded.
- **Stops the line:** any of the three files missing; voice
  does not match the approved script word for word; voice
  sped up; first 10 seconds not listened to.

### Stage 5 — Plan (per Short, no stop)

- **Input:** approved script, shot list, timings, series bible.
- **Work:** write a short plan (5–8 lines to the human, full
  detail in the file): cast with one strong colour each;
  places, one per beat, as real built sets; every prop a line
  names as a real model or a named prop to build; effects line
  by line, only where the line really has an event; moods per
  section; lighting theme and a seed different from the last
  Short. Reuse shared sets and characters from the bible
  first; build new only what the story asks for.
- **Output:** `episodes/<slug>/plan.md` — cast, places, props,
  effects, moods, theme, seed, and what is reused vs new.
- **Manual check:** every line has a place; every named
  prop is listed; every main character has one colour and no
  colour is shared; seed differs from the last Short.
- **Stops the line:** a line with no place; a named prop with
  no model and no build note; a new set proposed where a
  shared set already fits, with no reason given.

### Stage 5b — Asset Gate (per Short, STOP before any scene work)

- **Input:** `plan.md`, series bible.
- **Work:** write a per-episode asset checklist: every asset
  the plan needs, listed as present or missing — sets,
  characters, faces, outfits, hero props, lighting moods,
  sound items, caption style. Every missing item is built and
  verified on a read-back still before rendering.
- **Output:** the episode's asset checklist, all items present
  or verified.
- **Gate AG — HUMAN APPROVAL (STOP):** no scene work starts
  until the gate passes.
- **Stops the line:** any asset missing and unverified.

### Stage 6 — Build sets and characters (per Short, shared parts once)

- **Input:** `plan.md`, series bible, shared asset library.
- **Work:** build or reuse the sets; dress each one (a square
  is not a flat floor — stalls, streets, background people).
  Build or reuse the cast from Starter Rigs, with a face set
  of at least 12 expressions per main character and an outfit
  per look. Check every imported free model by opening it and
  looking at it; never use one with a hidden script, a hidden
  part, or a part that does not belong. Render a test still
  from every camera. Make a contact sheet: one frame from
  every shot, on one page, plus 3 stills per shot (start,
  middle, end). Run the bug-check pass: no limbs inside walls,
  no people inside trees or cars, no camera behind a fence or
  inside a tree, clock showing the right time, face matching
  the line, feet on the floor, hands touching what they hold.
- **Output:** `episodes/<slug>/blender/<slug>.blend`,
  `episodes/<slug>/stills/contact-sheet.png`,
  `episodes/<slug>/stills/shot-###-start|mid|end.png`,
  `episodes/<slug>/build-log.md` (versions, settings, what was
  reused, what was new).
- **Gate G4 — HUMAN APPROVAL (STOP):** the human approves the
  look from the contact sheet. Do not render the full video
  until they say yes.
- **Manual check:** contact sheet exists with one frame per
  shot; 3 stills per shot exist; every camera has a test still;
  hero prop is the same model in every shot; every character
  has a face set and a test still, front and side.
- **Stops the line:** any failed bug-check item (fix it, then
  re-check — do not just note it); contact sheet not approved;
  first 10 seconds not built and approved before the rest is
  animated.

### Stage 6b — First place only (per Short, STOP)

- **Input:** approved look, voice, timings, shot list.
- **Work:** render and approve the first place only (5–15
  seconds) — picture, voice, captions, camera — before the
  rest of the video is built. The first place must include
  the rule on screen in the first 2 seconds. The first 10
  seconds are the first milestone inside this gate.
- **Output:** the first-place render, approved.
- **Gate FP — HUMAN APPROVAL (STOP):** the person approves
  the first place before the rest is built.
- **Stops the line:** first place not approved; the opening
  does not read.

### Stage 7 — Animate and preview (per Short)

- **Input:** approved look, voice, timings, shot list.
- **Work:** animate shot by shot, in story order. Animate the
  first 40 seconds first — and the first 10 seconds as the
  first milestone — before animating the rest. Follow the
  three animation rules (no keyframe on the cut frame; camera
  on the side the character faces; riding objects share the
  keyframe type of what they ride). One camera per shot, named
  move per shot, faces changing on the word, feet on the
  ground, heads turning before bodies. Make a moving draft
  preview of the whole Short at low resolution (25%,
  2 samples, MP4), watched end to end, and run the QA round
  shot by shot, re-rendering only the broken shots. Check
  every cut for a ghost frame.
- **Output:** `episodes/<slug>/preview/<slug>-preview.mp4`,
  `episodes/<slug>/preview/qa-notes.md` (per-shot pass/fail
  and fixes).
- **Gate G5 — HUMAN APPROVAL (STOP):** the human watches the
  preview and gives changes or approves it. Fix the list
  before rendering.
- **Manual check:** preview exists and covers the whole
  Short; every cut checked for a ghost frame; QA notes exist
  per shot.
- **Stops the line:** preview not watched; ghost frame found
  and not fixed; a failed critical QA item.

### Stage 8 — Render (per Short)

- **Input:** approved preview, fixed QA list.
- **Work:** render EEVEE, 24 fps, 1080×1920 vertical, 100%,
  to PNG frames, frame by frame so a stopped render can resume
  from the last frame. Record the sample count, machine, render
  time, and any cloud GPU use and cost in the build log — and
  say so before spending anything on a cloud GPU. Check every
  cut again for ghost frames after rendering. Check for
  flicker, blur, missing hair, or missing faces, and that the
  lighting moods are right.
- **Output:** `episodes/<slug>/frames/frame-####.png`,
  `episodes/<slug>/build-log.md` updated with render time,
  machine, sample count, and cost.
- **Manual check:** frame count matches the expected frame
  count for the duration at 24 fps; no frames missing in the
  sequence; every cut re-checked.
- **Stops the line:** missing frames; ghost frame in the
  render; flicker, blur, or missing hair/face; render settings
  differ from the build log; any spend not approved in advance.

### Stage 9 — Sound, captions, export (per Short)

- **Input:** rendered frames, voice, timings, sound kit.
- **Work:** mix music and sound effects under the voice, never
  over it; one clear sound per beat; silence where the story
  stops. Add burned-in captions from the word-timing file —
  same file as the voice, word for word, on time. Assemble
  frames and mixed audio with FFmpeg into one MP4, 1080×1920,
  24 fps, with audio. Watch the finished file all the way
  through, frame by frame at the cuts.
- **Output:** `episodes/<slug>/out/<slug>.mp4`,
  `episodes/<slug>/out/<slug>-captions.srt` (if kept),
  `episodes/<slug>/qa/final-checklist.md` (the full QA
  checklist, marked pass/fail with evidence per item).
- **Manual check:** captions match the voice word for word
  and on time; numbers are digits; export is the right size,
  frame rate, and has an audio track; file is not silent.
- **Stops the line:** captions out of sync (fix the timing
  file, then rebuild the captions — do not hand-edit caption
  times); music over the voice; export without audio; final
  checklist not fully passed.

### Stage 10 — Publish (per Short, human only)

- **Input:** finished MP4, final checklist passed, title,
  description, thumbnail choice.
- **Work:** the human writes or approves the title (3–6 words
  plus one emoji, naming the rule or the wonder), the
  description, and the thumbnail, and chooses where and when
  it goes out. The AI prepares the files and the metadata
  draft; it never posts, uploads, or publishes anything on
  its own.
- **Output:** `episodes/<slug>/publish.md` (title, description,
  thumbnail, platform, scheduled time, link once live) and the
  Short moved to `done/<slug>/` with its script, voice,
  build log, and checklist.
- **Gate G6 — HUMAN APPROVAL (STOP):** the human approves the
  title, the finished video, and the publish decision. No
  publish without this yes.
- **Stops the line:** final checklist not passed; title or
  metadata not approved; publish attempted by the AI alone.

---

## 4. Gates and approvals — the complete list

| Gate | Stage | What is shown | Who approves | How | If declined |
| --- | --- | --- | --- | --- | --- |
| G0 | 0–1 | Measurement table, series bible | Human | Read and yes | Rework the table / bible; no ideas until it passes |
| G1 | 2 | 6 ideas, top 3 marked, plus custom row | Human | Picks one | New ideas; never invent a custom idea for them |
| G2 | 3 | Full script, length, word count | Human | Approve / decline, word for word | Rewrite; voice work stays locked until it passes |
| G3 | 4 | Voice route choice, then finished voice + timings | Human | Picks route, then listens and approves | Regenerate with another voice; never argue |
| AG | 5b | Asset checklist: every asset present / missing, missing ones verified on a still | Human (builder runs it) | Passes the gate | Build the missing assets; no scene work until it passes |
| G4 | 6 | Contact sheet + 3 stills per shot | Human | Approves the look | Fix sets, faces, lighting, cameras; re-shoot stills |
| FP | 6b | First place only, 5–15 s, with voice and captions | Human | Approves the first place | Fix the opening; do not build the rest around it |
| G5 | 7 | Moving draft preview, whole Short | Human | Watches, gives changes or approves | Fix the change list; re-preview the changed shots |
| G6 | 8–10 | Finished MP4 (Stage 9 first showing), title, metadata, publish plan (Stage 10) | Human | Approves video + publish | Fix and re-check; do not publish |

Manual checks run inside every stage (file-exists checks,
word counts, timing checks, frame-sequence checks, caption
checks). A manual check can stop the line, but it can never
approve a gate: only a human approves G0–G6, AG, and FP. A gate is never
skipped because the last Short passed it.

---

## 5. Roles — who does what

| Work | AI | Manual check | Human |
| --- | --- | --- | --- |
| Research and measurement | Watches, notes, writes the table | Table exists, dated, sources named | Confirms the right sources |
| Series bible | Drafts world, cast, schedule | Colours unique, seed differs | Approves world, cast, schedule |
| Ideas | Writes 6, marks top 3 | No reused example, no brands | Picks one / supplies own |
| Script | Writes to the formula, counts words | Beats in order, word count real | Approves or declines, word for word |
| Voice | Generates / imports, cuts pauses, writes timings | Files exist, first word 0.0 s, pauses ≤ 0.25 s | Picks route, listens, approves |
| Plan | Writes cast, places, props, effects, moods | Every line has a place and prop | Reads the 5–8 line summary |
| Build | Builds / reuses sets and characters, renders stills | Contact sheet complete, bug-check pass | Approves the look |
| Animate | Animates shot by shot, makes preview | Ghost-frame check per cut | Watches preview, gives changes |
| Render | Renders frames, logs settings and cost | Frame sequence complete | Approves any cloud spend in advance |
| Finish | Mixes sound, builds captions, exports | Captions match timings, audio present | Watches the finished file |
| Publish | Prepares files and metadata draft | Checklist fully passed | Approves title, video, publish |
| Recovery | Diagnoses the failed stage, fixes there, re-checks | Re-check passes before moving on | Approves any change to an approved script, voice, or look |

What the AI never does: publish or upload; ask for a key,
password, or payment in chat; install or download outside
software without a yes; claim a Short is finished before its
checklist passes; rewrite an approved script, voice, or look
without a fresh yes.

What the human must do (no shortcut): pick the idea, approve
the script, pick the voice route, approve the voice, approve
the look, watch the preview, approve the final video and the
publish. If the human is not available, the line waits. It does
not proceed on an assumed yes.

---

## 6. How one script becomes a finished Short — step by step

This is the single-Short path, using the Red Button as the
worked example. Every step names its file, so nothing is lost.

1. **Script in.** `episodes/red-button/script.md` holds the
   supplied script as-is: Mia, 9; the big red button on a pole
   in the square; the sign "Stay 3 steps back."; Grandpa Ned;
   the last night of the year; 200 people standing exactly 3
   steps back; the clock tower humming; the fountain, the wind,
   and the birds stopping; Mia walking forward one, two, three
   steps; the stranger in the long grey coat whispering it must
   be pressed before the last bell; the clock striking 6; Mia
   reaching out as the whole sky turns red — and someone pressed
   it first.
2. **Length decision, recorded before any voice work.** The
   script as supplied is listed as 265 words for one minute.
   At the SensBlox pace of about 205 words a minute that is
   about 80 seconds, not 60. The human picks one, and the
   choice is written in the script file: (a) expand to about
   410 words for a 2-minute Short, with the human's approval
   for the new words; (b) keep it as a 60–80-second Short at
   SensBlox pace; or (c) trim to about 200 words for 60
   seconds, with the human's approval. Do not silently speed
   up the voice. Do not rewrite the script without a yes.
3. **Shot list.** One shot per line — 30 shots as supplied
   (line 24 split into 3 sub-shots, two short line-pairs
   merged; see `scripts/red-button.md`), about 80 if expanded
   to 2 minutes — each starting on its word, from the
   word-timing file. The first shot is the button, large and
   centred, in the first 2 seconds. The last shot is Mia's
   hand reaching and the red sky, held a beat longer than the
   other shots.
4. **Voice.** The human picks the voice route. The first 10
   seconds are voiced and listened to first. Then the whole
   script, word for word. Pauses cut to under 0.25 seconds.
   One timing file, one start time per word.
5. **Plan.** One set (the town square) with two lighting moods
   (day, then night, then red sky as a third mood for the last
   shot — built as lighting setups, not a filter added later).
   Cast: Mia, the mayor, the baker, Grandpa Ned, the stranger,
   and the crowd as a repeatable group, not 200 one-off
   characters. Props that must be real models: button, pole,
   bench, sign, clock tower, fountain.
6. **First 10 seconds first.** Square, button, Mia on the
   bench, one camera, one face, one walk. Stills, then a short
   moving preview. Approve those 10 seconds before building
   the rest. Then the first 40 seconds. Then the whole Short.
7. **Contact sheet.** One frame per shot, 3 stills per shot,
   bug-check pass, human approves the look. The button must
   read in the first 2 seconds or nothing else matters. Mia's
   face set carries the Short — check it first.
8. **Animate, preview, fix.** Shot by shot, in story order.
   Crowd gasp and held-breath beats get a half-beat spread.
   Preview watched end to end; changes fixed, not just noted.
9. **Render, finish, check.** EEVEE frames, ghost-frame check
   at every cut, sound mixed under the voice, captions from
   the timing file, FFmpeg export. Full QA checklist marked
   with evidence per item. Human watches the finished file.
10. **Publish.** Title, description, thumbnail approved by the
    human. Files moved to `done/red-button/` with the script,
    voice, build log, and checklist. The next Short starts
    from the same square, the same Mia, and the same checklist.


---

## 7. How 10 Shorts are made in a batch

A batch is a series: same world, same returning cast, ten
different stories. The point of the factory is that Shorts 2–10
are cheaper than Short 1, because the world already exists.

### 7.1 Batch order

1. **Pilot first (Short 1, the Red Button).** Run the full
   single-Short path in §6, end to end, through every gate.
   Do not start Short 2 until the pilot passes its full QA
   checklist and a real render is watched frame by frame.
   The pilot proves the world, the cast, the lighting moods,
   the voice, the caption style, and the render settings.
   Anything the pilot fixes is fixed once, for all ten.
2. **Batch planning.** With the pilot done, write the batch
   slate: ten titles, ten rules, ten twists, ten endings, and
   which shared sets, characters, and moods each one uses.
   Check the slate as a whole: no two Shorts with the same
   rule, the same twist, or the same ending; no two in a row
   with the same place or the same mood; the cliffhanger
   episodes spaced out, not back to back. The human approves
   the slate (Gate G1, per Short, still applies — the slate
   is a plan, not a substitute for approving each script).
3. **Scripts in order, voices in order.** Write and approve
   all ten scripts before voicing any of them, or voice in
   small groups (3–4 at a time) if the human prefers. Never
   voice a script that is not approved. Keep one voice for
   the whole batch unless the human asks for a change; a voice
   change mid-batch is a deliberate decision, recorded in the
   batch log.
4. **Shared build, then per-episode build.** The square, the
   streets, the returning cast, the face sets, the crowd
   groups, the lighting moods, and the sound kit are built
   once (in the pilot) and reused. Each episode then builds
   only what is new: its hero prop, its new place if any, its
   new character if any, and its shots.
5. **Animate and preview in waves.** Animate in story order
   per episode, preview per episode, and fix per episode.
   Do not render episode N+1 while episode N's preview is
   still failing — a shared-asset fault found in one preview
   is fixed once and re-checked in every episode that uses
   that asset.
6. **Render in a queue.** Renders run one at a time on the
   build machine (or one cloud job at a time, with cost
   approved in advance per job). Frames are kept until the
   export is checked, then archived per episode. A render
   that stops halfway resumes from the last frame; it is
   never restarted from zero without a reason written down.
7. **Finish and release on a schedule, not all at once.**
   Each finished Short waits for its own G6 publish approval
   and its slot in the schedule. Publish one, watch how it
   lands, and feed what was learned into the next episode's
   plan — the factory learns between episodes, not just
   between batches.

### 7.2 What is shared across the batch

| Shared (built once) | Per episode (built fresh) |
| --- | --- |
| Town square set, streets, shops, clock tower, fountain | Hero prop if new (the button stays shared) |
| Lighting moods: day, night, danger/red, memory, cold | Mood per section, chosen from the shared set |
| Returning cast: rigs, faces, outfits, colours | New character if the story needs one |
| Crowd groups and reaction spreads | Crowd blocking per episode |
| Caption style, title style, sound kit, music bed | Sound effects per beat, captions from that episode's timings |
| Shot-list template, QA checklist, build-log template | Shot list, timings, preview, render, checklist per episode |
| Series bible, measurement table | Script, plan, publish note per episode |

### 7.3 Batch scheduling (template — fill in real dates per batch)

| Slot | Work | Gate before it |
| --- | --- | --- |
| Week 0 | Measure, bible, slate | G0 |
| Pilot | Red Button, full path | G1–G6, one by one |
| Wave 1 (eps 2–4) | Scripts approved, voices, builds, previews | G2, G3, G4, G5 per episode |
| Wave 2 (eps 5–7) | Same, reusing pilot fixes | Same |
| Wave 3 (eps 8–10) | Same | Same |
| Release | One Short per slot, each with G6 | G6 per Short |

Times are not promised here: the first setup is long (several
hours, once), and render time depends on the build machine.
Write real times in the batch log after the pilot, from the
pilot's measured times — never from a guess.

### 7.4 Batch rules that keep quality from drifting

- The pilot's render settings are frozen for the batch. A
  settings change mid-batch needs a reason, a test still, and
  a note in the batch log — and a re-render of any episode
  already rendered with the old settings is a human decision.
- A new seed and a new theme per episode, and never the same
  kind of place as the last episode.
- The same character never changes face, outfit, size, or
  colour between episodes. If a character must change, that
  is a new character in the bible, not a quiet edit.
- Every episode keeps its own folder, its own timing file,
  and its own checklist. Shared files are never edited to fix
  one episode; a shared fix is made in the shared library and
  re-checked in every episode that uses it.
- The batch stops if two episodes in a row fail the same
  gate for the same reason. That is a factory fault, not two
  episode faults: stop, fix the shared cause, re-check, then
  continue.

---

## 8. File layout for v3

Everything v3 plans to contain. Nothing here is built yet; this
is the map the build follows. Names are lowercase, hyphenated,
no spaces. One Short, one folder. Shared things live once, at
the top, never copied per episode.

**Two names for two things — do not confuse them.** This
section is the **build layout**: the folders the first build
creates (`series/`, `shared/`, `episodes/`, `done/`, `tools/`,
`docs/`). The **design package** is the files at the repo root
(`PLAN.md`, `README.md`, `FORMULA.md`, `SKILL.md`, `STYLE.md`,
`QUALITY.md`, `CHECKLIST.md`, `REFERENCE.md`) plus `scripts/`
and `research/`. The design package is what you read; the
build layout is what you create.

```
roblox-shorts-v3/
  PLAN.md                  — this file: the factory plan
  README.md                — what v3 is, quickstart, where to start
  FORMULA.md               — the SensBlox formula, in detail (v3 wording)
  SKILL.md                 — the working skill: steps, gates, rules
  CHECKLIST.md             — the QA checklist, per Short, with fail log
  series/
    bible.md               — world, returning cast, colours, moods, schedule
    measurement-table.md   — dated research table, sources, unverified items
    batch-log.md           — batch slate, dates, measured times, shared fixes
    batch-01/
      slate.md             — 10 titles, rules, twists, endings, shared assets
  shared/
    sets/
      town-square/         — the square: set file, props, lighting moods
      streets/             — streets, shops, stalls
      interiors/           — rooms used across episodes
    characters/
      mia/                 — rig, faces, outfit, test stills
      mayor/               — same per character
      baker/
      grandpa-ned/
      stranger/
      crowd/               — crowd groups, variants, reaction spreads
    faces/
      face-set.md          — the 12+ expressions, when each is used
    lighting/
      moods.md             — day, night, danger/red, memory, cold setups
    audio/
      sound-kit.md         — sound list, music bed, mix rules
      sfx/                 — one clear sound per beat, named per use
    captions/
      caption-style.md     — size, colour, outline, timing rules
    templates/
      script-template.md   — blank script with beat map
      shot-list-template.md
      build-log-template.md
      publish-template.md
  episodes/
    red-button/            — pilot episode; every episode follows this shape
      script.md            — title, word count, length, lines, beat map
      ideas.md             — ideas, pick, reason (or "supplied script")
      plan.md              — cast, places, props, effects, moods, seed
      shot-list.md         — one shot per line, camera, move, face
      audio/
        voice.mp3          — finished voice
        timing.json        — one start time per word
        lipsync.json       — if the build uses one
        voice-note.md      — route, settings, duration, line count
      blender/
        red-button.blend   — scene build
        setup-note.md      — Blender / Studio / tool versions used
      stills/
        contact-sheet.png  — one frame per shot, one page
        shot-001-start.png — 3 stills per shot: start, mid, end
        ...
      preview/
        red-button-preview.mp4
        qa-notes.md        — per-shot pass/fail and fixes
      frames/
        frame-0001.png     — rendered frames, in sequence
        ...
      out/
        red-button.mp4     — finished Short
      qa/
        final-checklist.md — full checklist, marked with evidence
        fail-log.md        — every failure and its fix
      build-log.md         — versions, settings, times, costs, approvals
      publish.md           — title, description, thumbnail, slot, link
    <next-slug>/           — same shape, one folder per episode
    ...
  done/
    red-button/            — finished Short + script + voice + logs + checklist
    ...
  tools/                   — (planned helpers, not shipped; the
                             checks in §9.1 are manual until these exist)
    README.md              — what each helper would do, in plain words
    check-script.py        — counts words, checks beats, checks line lengths
    check-timings.py       — checks timing file covers every word, first word 0.0 s
    check-frames.py        — checks frame sequence is complete
    check-captions.py      — checks captions match voice word for word, on time
    make-contact-sheet.py  — builds the contact sheet from shot stills
  docs/
    setup.md               — (to be written) Blender / Studio / voice / FFmpeg setup, build machine — setup is manual until then
    recovery.md            — the failure table from §10, as a runbook
    publishing.md          — title, description, thumbnail, schedule rules
```

### Naming rules

- Episode folders: the Short's short name, lowercase,
  hyphenated (`red-button`, `ocean-pulls-back` is not ours —
  use our own titles). Never reuse a finished episode's slug.
- Files: `<slug>-<thing>.<ext>` (`red-button-preview.mp4`,
  `red-button.mp4`). Frames: `frame-0001.png`, zero-padded,
  in order, no gaps.
- Shots: `shot-001`, `shot-002`, … in story order, matching
  the shot list line for line.
- Versions: `v3.0.0` for the first v3 release; a settings
  change that affects renders bumps the minor version and is
  noted in the batch log.
- Secrets: never in the repo, never in chat. Any token a
  build needs lives in a local file in the project folder
  (for example a `.sketchfab_token`-style file), listed in
  `.gitignore`, never committed, never pasted into chat.

### What is not in the repo

No rendered video, no voice file, and no finished MP4 are
committed as part of the design package. Those are made during
a build, live in the episode folder, and move to `done/` when
published. No key, password, token, or payment detail is ever
committed. No file from the v1 ZIP and no file from the
installed v1 skill is copied into this repo.

---

## 9. What is manual vs human-approved, and what stops the line

### 9.1 Manual checks (the builder checks by hand — no helper script ships with v3)

- Word count, beat order, line lengths, numbers as digits
  (Stage 3 — read `script.md` and count by hand).
- Voice file exists; timing file covers every word; first
  word at 0.0 s; no pause over 0.25 s (Stage 4 — read
  `audio/timing.json` and check by hand).
- Contact sheet complete; 3 stills per shot; every camera has
  a test still (Stage 6 — look at the stills and count).
- Frame sequence complete, no gaps, count matches duration
  at 24 fps (Stage 8 — list the frames and count).
- Captions match the voice word for word and on time; export
  has audio, right size, right frame rate
  (Stage 9 — compare captions to the voice and check the
  export by hand).
- File and folder naming follows §8; build log fields filled in.

The `tools/` helpers listed in §8 would automate these one
day; until they exist, the checks are manual. A manual check
that fails stops the line at that stage. It never approves a
gate, and it never overrides a human no.

### 9.2 Human-approved (only a human can say yes)

G0 bible, G1 idea, G2 script, G3 voice, G4 look, G5 preview,
G6 final + publish (see §4). Plus: any spend (cloud GPU or
otherwise) before it happens; any change to an approved script,
voice, or look; any change to frozen batch render settings;
any publish.

### 9.3 What stops the line — the complete list

| Stop | Stage | Who can restart it |
| --- | --- | --- |
| No measurement table / no bible | 0–1 | Human approves the table / bible |
| No idea picked | 2 | Human picks |
| Script not approved / word count mismatch with no decision | 3 | Human approves script + length decision |
| Voice files missing / voice not matching script / voice sped up | 4 | Human approves a regenerated voice |
| Line with no place / prop with no model | 5 | AI fixes the plan; human reads the new plan |
| Bug-check item failed / contact sheet not approved / first 10 s not approved | 6 | AI fixes, re-shoots stills; human re-approves look |
| Preview not watched / ghost frame / critical QA fail | 7 | AI fixes the change list; human re-watches |
| Missing frames / ghost frame in render / render settings differ from log | 8 | AI re-renders the broken shots; human approves any spend |
| Captions out of sync / music over voice / export without audio | 9 | AI fixes timings or mix, re-exports; human watches again |
| Final checklist not passed / publish not approved | 10 | AI fixes and re-checks; human approves publish |
| Two episodes in a row fail the same gate for the same reason | Batch | Stop the batch; fix the shared cause; human confirms the fix before continuing |
| Any spend not approved in advance | Any | Human approves the spend, or the work waits |

**The stop-the-line rule:** when a stage stops, work on later
stages for that Short stops too. Do not animate around a failed
look, do not render around a failed preview, do not publish
around a failed checklist. Fix at the failed stage, re-check
there, then continue.

---

## 10. Risks, failure modes, and recovery without starting over

Every stage keeps its inputs and outputs (script, timings,
stills, preview, frames, logs), so a failure is fixed where it
happened. The table below is also the runbook in `docs/recovery.md`.

| Failure | Symptom | Likely cause | Fix (at that stage only) | Retest |
| --- | --- | --- | --- | --- |
| Script does not fit the length | Word count vs length mismatch | Pace assumed, not counted | Count again; pick expand / keep / trim with a human yes; never speed up the voice | Re-run the script check; re-approve |
| Voice sounds wrong | Human dislikes it; words unclear | Wrong voice or settings | Regenerate with another voice; test first 10 s first | Listen to first 10 s, then all |
| Timings wrong | Captions drift; cuts land late | Timing file from a different take | Re-derive timings from the actual voice file; rebuild captions from the new file | Check timings, then captions |
| Button / hero prop does not read | First shot is unclear | Prop too small, wrong colour, bad camera | Enlarge or recolour the prop, move the camera — do not move the story | New test still from that camera |
| Character flickers / goes blurry | Stills or render shimmer | Rig, face, or lighting fault | Render a still of that character alone; check rig, face, light | Still passes, then re-render that shot only |
| Hair disappears | Character bald in render | Rig export fault | Re-export that character only; check the face set | Front + side stills pass |
| Camera inside something | Still shows a wall / tree / fence | Bad camera position | Move the camera, not the set | New test still from that camera |
| Feet float / arms dead | Character looks frozen or floating | Missing walk / idle cycle | Add the cycle; check ground contact in the stills | 3 stills per shot pass |
| Ghost frame on a cut | Smear of the old shot in the new shot's first frame | Keyframe on the cut frame, or a cut error | Check first frame of the new shot and last of the old; fix the cut; remove the key on the cut frame | Re-check that cut, frame by frame |
| Crowd looks copy-pasted | All 200 react on the same frame | No spread applied | Apply a half-beat spread to the crowd reaction | Preview the crowd beat again |
| Lighting mood wrong | Day looks like night, red sky looks pink | Wrong mood setup | Fix the lighting setup for that section (not a post filter) | Stills for that section pass |
| Render too slow | Render will not finish in time | Machine too slow, settings too high | Render a low-sample preview, fix animation, then render final at full quality; cloud GPU only with a yes and a cost note | Log the time and cost |
| Render stops halfway | Frames missing in the middle | Crash, disk full, power | Free disk, resume from the last good frame — never restart from zero without a written reason | Frame-sequence check passes |
| Captions out of sync | Words on screen lag or lead the voice | Wrong timing file used for captions | Fix the timing file, rebuild captions from it | Caption check passes |
| Music over voice | Voice hard to hear | Mix too loud | Lower music and effects under the voice; one clear sound per beat | Listen to the mix |
| Shared asset breaks mid-batch | Two episodes fail the same check | Shared set / character / setting fault | Stop the batch; fix the shared asset once; re-check every episode using it | All affected episodes re-pass |
| Human unavailable | A gate waits | No approval yet | The line waits. Do not proceed on an assumed yes | Gate passes when the human returns |
| Build machine changes | Versions differ from the log | New Blender / tool version | Write the new versions in the build log; re-run the test still before continuing | Test still passes |

**Recovery principles:**

1. Fix at the failed stage, re-check there, then continue.
   Never rebuild the whole Short for a one-stage fault.
2. Re-render only the broken shots. A full re-render needs a
   reason written in the build log.
3. Write every failure in the episode's fail log (date, gate,
   what failed, what was done, retest result) so the next
   episode does not repeat it.
4. If it is not written down, it did not happen. The build
   log is the memory of the factory.

---

## 11. Acceptance — when v3 can be called better

v3 is not "better" because it is newer, bigger, or faster. It is
better only when all of these are true, measured on the Red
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

## 12. Where the v1 ZIP disagrees with the formula — and what v3 does

The ZIP was inspected read-only (structure and documents only;
no code run, no install, no render). Its shape is useful. Its
choices are not trusted. Where it conflicts with the verified
formula or the QA checklist, the formula and the checklist win.

| Area | What the ZIP's structure suggests | What v3 does instead (formula / QA wins) | Why |
| --- | --- | --- | --- |
| Renderer | A browser 3D engine drawing frames in code, no Blender or Studio needed | Real 3D in Blender (EEVEE), rigs from Studio, frames to PNG, FFmpeg export | The verified workflow is Blender + real rigs; that is what keeps the same character and set across shots |
| Frame rate | 30 fps in its example story file | 24 fps | Verified tutorial render is 24 fps |
| Pace | About 250–260 words a minute in its script rules | About 205 words a minute, about 410 words / 2 min | Verified SensBlox pace from the browser study |
| Shot cadence | About one shot a second, 2–3 sub-shots per line | One shot per line, about every 1.5 s, one camera per shot | Verified formula: one camera per shot, cuts on word timings |
| Story shapes | Five shapes (rule-as-rescue, greedy caught, wrong-reason fear, dark twist, cliffhanger) | The 10-beat formula in order, cliffhanger only when supplied that way | The 10-beat shape is what the watched SensBlox Shorts actually do |
| Places | Kits fetched from an outside kit service, plus hand-built rooms | Sets built in Studio / Blender from checked free models; kits only if the source is checked first | A fetched kit is not trusted until it is opened and checked for hidden scripts or stray parts |
| Voice routes | Local TTS download, a cloud AI Studio browser flow, or own audio | Same three routes in principle (local, cloud signed in by the human, own audio) — but no outside software downloaded or installed without a yes, and no browser automation that copies a profile or drives a signed-in session | Downloads and profile handling are the risky parts; the route choice stays the human's, the mechanism stays explicit and approved |
| Voice settings | Its own provider and voice IDs in the example file | Tutorial starting point: ElevenLabs 11 v3, Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05; human picks the voice | The example file's provider is an example, not a lock-in |
| Subscription gate | Rendering blocked until the human subscribes to a named YouTube channel, confirmed in the browser | **Not in v3, ever.** Nothing in v3 is gated on subscribing to, following, or promoting any channel | A subscribe-gate is coercive, has nothing to do with quality, and was not part of the user's story or the formula. The human's yes at G2–G6 is the only gate that matters |
| Workspace | One video at a time in a single workspace folder, old video moved to `done/` before the next starts | One folder per episode, shared library once, `done/` only when published | A factory needs episodes side by side; a single-folder line cannot batch |
| Story file | One JSON file per story (beats, places, keys, sound) with an example story inside the template | One JSON-shaped story record per episode is a good idea and v3 keeps the shape (title, beats, places, sound) — but the example story is not reused, and the record is written from the approved script, never copied from a template example | The shape is sound; the example content is not ours |
| Audio kit | A bundled sound-effect kit and a music bed | v3 keeps the idea (a shared sound kit, one clear sound per beat, music under the voice) with its own kit, listed in `shared/audio/sound-kit.md` | Reusing the idea is fine; copying the kit files is not the plan |

**What v3 takes from the ZIP (structure only):** the doc split
(skill + script rules + look rules + API + examples), the
story-record shape (beats with lines, places with line ranges,
sound note), the scene-file shape (build once, update per line,
render, overlay captions), the helper idea (shot presets, face
changes on the word, effects per line, a living world with
extras), and the audio-kit idea. All rebuilt in v3's own words, to the formula above.

**What v3 does not take:** any code, any copied text, any
example story, any provider ID, any download or install step,
any browser-automation step, and the subscription gate.

---

## 13. Publishing, versioning, and what happens after v3

- **Versioning:** v3.0.0 is the first v3 release (this plan plus
  the files in §8). A render-settings change bumps the minor
  version and is noted in the batch log. A formula correction
  (from a fresh measurement) bumps the plan and the formula
  file together, with a date.
- **Publishing a Short:** per Stage 10 only — human approves
  the title (3–6 words plus one emoji), description,
  thumbnail, platform, and slot. The AI never publishes.
- **After the batch:** review the batch log as a whole — which
  gates failed most, which shared asset broke, which episode
  took longest, what the pilot's measured times say about the
  next batch. Write the lessons into the bible and the
  checklist before the next batch starts. A factory that does
  not learn between batches is just ten single Shorts.
- **Unresolved items to settle during the pilot (not by
  guessing):** render sample count (16 vs 64 from the tutorial
  study — test on stills, record the value used); the exact
  music track (not identified in the study — pick and record
  one, or run without a prominent bed as the watched Shorts
  suggest); exact shot lengths (estimates only — measure from
  the pilot's timings, not from memory).

---

## Appendix A — Red Button, at a glance (for the pilot builder)

- Hero prop: the big red button, one model, same size, same
  red, same place on the pole, in every shot.
- Hero character: Mia, 9, one colour of her own (not the
  button's red), face set checked first.
- Crowd: 200 people as a repeatable group, varied, half-beat
  spread on the gasp and the held breath.
- Set: one town square, two moods (day, then night), red sky
  as the third mood for the last shot.
- Hard parts, in order: the button reading in the first 2
  seconds; Mia's three steps with clear ground contact; the
  stranger's whisper (face mostly hidden, voice quoted by the
  narrator); the clock striking 6; the red sky held, then cut
  — do not explain who pressed it. That is the next Short.
- Length decision: see §6 step 2. Record it before any voice work.

## Appendix B — Definitions used in this plan

- **Beat:** one of the 10 story steps in §2, in order.
- **Shot:** one camera setup, starting on its word, ending
  when the next line starts.
- **Sub-shot:** a shot inside one script line. One shot per
  line is the default; a line is split into 2–3 sub-shots
  only where it has two or more clear pictures (Red Button
  line 24 — "Mia walks forward. One step. Two steps. Three
  steps." — is 3 sub-shots), and two short lines that are one
  spoken breath may share one shot (the whisper, lines 26–27;
  the reach, lines 29–30). Every split or merge is recorded
  in the shot list; the per-sentence plan is the source of
  truth. One camera per shot, always.
- **Contact sheet:** one frame from every shot, on one page.
- **Ghost frame:** a smear of the old shot in the first frame
  of the new shot.
- **Build log:** the per-episode record of versions, settings,
  times, costs, and approvals. If it is not written down, it
  did not happen.
- **Stop the line:** work on later stages halts until the
  failed stage is fixed and re-checked.
- **Pilot:** the first episode of a batch (here, the Red Button),
  which proves the factory before the batch runs.
