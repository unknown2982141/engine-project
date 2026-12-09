# Roblox Shorts Engine v3 — Skill

## Name

Roblox Shorts Engine v3

## Description

Use when someone asks to make a Roblox story Short, an "In this
town" / "In this world" video, a blocky 3D story for YouTube Shorts,
TikTok, or Reels, or says "make me a Roblox story" in the SensBlox
style. Also use to set up, voice, preview, fix, re-render, or batch
one of these videos.

This skill is a workflow, not a renderer. It tells a builder what
to do, in what order, and what must pass before the next step. It
does not contain copied code, prompts, or transcripts from any
earlier skill, tutorial, or ZIP. The builder writes their own
Blender and Studio work, guided by `FORMULA.md`, `STYLE.md`,
`QUALITY.md`, and `CHECKLIST.md` in this folder.

The person only makes choices. The builder runs every step and
writes every file. Explain in plain words, never show code unless
asked. Never ask the person to paste a key, a password, or a
payment detail into chat. Never publish, upload, or post anything
for the person.

This skill is written so another AI (Claude, Gemini, or any
capable model) can run it with no prior context: every step names
its input, its output file, its check, and its stop condition.
If a file named below does not exist yet, write it from this skill
and the formula — do not invent a different layout.

---

## The flow at a glance

Do the steps in order. A step marked **STOP** ends the turn:
show the thing, ask, and wait. If the person already gave a rule,
a story, or a script, skip to the step after it. If they say
"just make it", pick your top idea, write the whole script, and
still stop at Stage 3 so they can approve the words.

**Named approval gates, in order — each one is a STOP:**
G0 series bible → G1 idea picked → G2 script approved →
G3 voice route picked and voice approved → AG asset gate →
G4 look approved from the contact sheet → FP first-place
approval (5–15 s) → G5 moving draft preview watched →
G6 final video and publish approved. No gate is skipped
because the last Short passed it. A manual check can stop
the line, but it can never approve a gate: only a human
approves a gate.

**Folders, for every Short (see `PLAN.md` §8 for the full map):**

```
roblox-shorts-v3/
  series/bible.md            — shared world, cast, colours, moods, schedule
  series/measurement-table.md
  shared/                    — sets, characters, faces, lighting, audio, captions
  episodes/<slug>/           — one folder per Short
    script.md  ideas.md  plan.md  shot-list.md
    audio/  blender/  stills/  preview/  frames/  out/  qa/
    build-log.md  publish.md
  done/<slug>/               — finished Short + script + voice + logs + checklist
```

One Short, one folder. Shared things live once, at the top,
never copied per episode. Names are lowercase, hyphenated, no
spaces. Shots are `shot-001`, `shot-002`, … in story order.
Frames are `frame-0001.png`, zero-padded, in order, no gaps.

**Script first, always.** Until the script in Stage 3 is written
and approved, do not mention, ask about, check, pick, sample, or
generate any voice. Voice begins only after that approval.

| Stage | Step | The person gets | Stop? |
| --- | --- | --- | --- |
| 0 | Measure | the formula, in one page | G0 with Stage 1 |
| 1 | Series bible | world, cast, schedule | **G0 STOP: they approve the bible** |
| 2 | Story ideas | 6 ideas, top 3 marked, plus a custom option | **G1 STOP: they pick one** |
| 3 | Script | the full script, its length, shape, and word count | **G2 STOP: they approve or decline** |
| 4 | Voice | the finished voice audio, with word timings | **G3 STOP: they pick a voice route, then approve the voice** |
| 5 | Plan | cast, places, props, effects, moods, in 5–8 lines | no stop (read the summary) |
| 5b | Asset Gate | every asset listed present / missing, missing ones verified on a still | **STOP: no scene work until the gate passes** |
| 6 | Build and check | a contact sheet of stills, one per shot | **G4 STOP: they approve the look** |
| 6b | First place only | the first place rendered, 5–15 s, with voice and captions | **STOP: they approve it before the rest is built** |
| 7 | Animate and preview | a low-quality moving preview of the whole Short | **G5 STOP: what to change?** |
| 8 | Render | the rendered frames, in sequence | no stop (builder checks every cut; G6 comes at Stage 9) |
| 9 | Sound, captions, export | the finished video file, with sound and captions | **G6 first showing: they watch the finished video — what to change?** |
| 10 | Publish | title, description, thumbnail, schedule | **G6 STOP: they approve the finished video and the publish** |

---

## Stage 0 — Measure (once per series, refreshed per batch)

Before writing a new story, look at the best Shorts again.

- Pick the 10 most-viewed Shorts from the channel you are
  copying. For SensBlox, that means the top of its Shorts list.
- For each one, note: when the voice starts, how many words per
  minute, how long each shot lasts, how the camera moves, when
  the twist happens, and how it ends.
- Write the common pattern in one table, dated, naming its
  sources, marking anything still unverified. Do not write a
  story until the table exists.
- Output: `series/measurement-table.md`.
- Manual check: the table exists, has a date, names its
  sources, and marks unverified items — checked by reading
  it, by hand. No helper script ships with v3; see Setup.
- Stops the line: no table, or a table copied from an old batch
  without re-checking the numbers.

If the research has not returned yet, say so plainly, use
`FORMULA.md` as the working pattern, and mark the build as
"formula unverified" in the checklist.

## Stage 1 — Series bible (once per series, G0 STOP)

- Fix the shared world (one town, its square, its streets, its
  rules of the world), the returning cast, the colour per
  character, the lighting moods, the caption style, the voice
  choice, and the release schedule. Name what is shared and
  what changes per episode.
- Output: `series/bible.md` — world, cast, colours, moods,
  recurring props, naming rules, schedule.
- **G0 STOP:** show the bible, ask the person to approve the
  world and cast, and wait.
- Stops the line: bible not approved; two main characters
  sharing a colour; a hero prop that changes between episodes.

## Stage 2 — Story ideas (G1 STOP)

If the person gave a story or a script, use it word for word
except for line splits. Suggest at most 3 changes and make none
without a yes.

With nothing given, show **exactly 6 ideas** as a table: the
opening line, what you see, who it is about, the last line, and
which story shape it uses (shapes A–F in `FORMULA.md` §4).
Cover at least 3 shapes. Mark your top 3, with one line each on
why. Always add a final row, **7 — Your own story (custom
idea)**. If they pick 7, ask them to provide their rule, idea,
or script and **STOP**. Do not invent one for them.

Never reuse a finished example script. Every story must be
original, with original characters. Never pitch an idea that
names a brand, a game, or another channel's hero or outfit.

Output: `episodes/<slug>/ideas.md` — the 6 ideas (or the
supplied script noted as supplied), the pick, and the reason.

## Stage 3 — Script (G2 STOP)

**After they pick the idea, first ask for the video length and
STOP.** Ask exactly: "How long should the video be? 1) 30 seconds
2) 40 seconds 3) One minute 4) About 2 minutes (the SensBlox
format)." Wait for their answer. Do not write or show the script
before they choose. If they name another length, use it.

Then name the shape (A–F in `FORMULA.md` §4) and write the
complete narration script to that length, at the pace for that
shape:

| Length | Words at SensBlox pace (~205 wpm) | Words at fast pace (~250 wpm) |
| --- | --- | --- |
| 30 s | about 100 | about 130 |
| 40 s | about 135 | about 170 |
| 60 s | about 200 | about 260 |
| 105 s | about 350 | — |
| 120 s | about 410 (the SensBlox format) | — |

Count the words and show the count. Show **every plain line**
in story order, one line per shot, with the title, the shape,
and the word count above them — never as a numbered table.
Ask in bold, exactly: **APPROVE OR DECLINE SCRIPT?** This is
a **STOP**.

### The script formula — the 10 beats

Every SensBlox-shape script must follow the 10 beats in
`FORMULA.md` §2, in order: World hook, Wonder, Rule, Omen,
Underdog, Wisdom, Disaster, Realisation, Underdog wins, Warm
button — then loop back to the opening. The only accepted
alternative ending is a cliffhanger, as in Climb The Well; use
it only when the person asked for a cliffhanger or supplied a
cliffhanger script. For the short shapes (A–E), follow that
shape's own ending in the six-shape table instead, and say
which shape the script uses.

Every script must also pass all of these:

- [ ] Line 1 names a rule you can see, in the town or the world.
- [ ] The narrator is first-person, and has one clear flaw or fear.
- [ ] One person is different from everyone else.
- [ ] The town lives with the rule in 3–4 short, visible beats.
  Each beat is something you can draw, not just something you
  can say.
- [ ] The rule has sizes: a small version and a big version.
- [ ] A twist comes every 15–20 seconds, and a bigger twist
  comes at about 75% of the way through.
- [ ] At about 75%, the thing that seemed scary, annoying, or
  wrong turns out to be protecting someone, hiding, or helping.
- [ ] The last line flips the first line, or cuts off mid-event
  on a cliffhanger.
- [ ] Short sentences. No line is longer than one breath.
- [ ] Kid-safe: nobody is hurt, no brands, no game names.
- [ ] Numbers are digits (3, 6, 9, 100, 200), and a number
  that matters comes back at the end.
- [ ] The ending is a loop or a reversal, not a lesson.

**Supplied-script exception (Red Button):** if the person
supplied the script, rules the script itself breaks are
recorded as supplied exceptions at Gate 2, not failures —
do not rewrite the script to fit them. Red Button is
third-person, not first-person, and has no narrator flaw;
the voice direction is third-person narration, not
young-boy narration (see Stage 4). Its Gate 2 judgement is
recorded in `CHECKLIST.md` Gate 2.

On approval, go to Stage 4. Writing the shot list is its first
action.

**Supplied scripts:** if the person supplied the script, do not
rewrite it. If its word count does not match its stated length
at the chosen pace, record the decision before any voice work:
(a) expand with the person's approval for the new words,
(b) keep it at the pace and accept the longer runtime, or
(c) trim with the person's approval. Never speed up the voice.

## Stage 4 — Voice and word timings (G3 STOP)

**Shot list first, before any voice work.** Write the shot list
before picking a voice route or generating any voice: one shot
per line of the script, each shot starting on its word, a new
shot about every 1.5 seconds in the SensBlox shape (about one
a second in the short shapes). Every shot moves — push in or
slow drift, almost never pan. Every beat's camera is written
as angle, lens, and light. No voice route is picked, and no
voice is generated, until the shot list exists.

Then ask the person to choose a voice. Offer three clear options
only:

1. A local free text-to-speech voice, set up on the build machine.
2. A cloud AI voice, where the person signs in themselves and
   never pastes a key into chat.
3. The person's own audio, uploaded by them.

Do not offer any other provider, key, or service here. Do not
install or download anything before they pick.

After they pick:

- If the voice is the tutorial workflow's cloud AI voice, use
  these settings as the starting point: ElevenLabs 11 v3,
  Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05.
  First-person, young-boy narration — except for a supplied
  script recorded as an exception (Red Button is
  third-person narration, not young-boy narration; see
  Stage 3). Test on the first 10 seconds and listen before
  voicing the rest.
- Read the approved script, word for word. Do not change a word.
- Cut every pause longer than 0.25 seconds. Never speed up the
  voice to fit the length. If a line runs longer than its shot,
  stretch the shot.
- Get the start time of every word. Save it as the word-timing
  file. Captions, shots, and lip-sync all use this one file.
- The first word starts at 0.0 seconds. Danger, or the rule,
  must be on screen by 2 seconds.
- Check the voice file, the timing file, and the lip-sync file
  (if the build uses one) all exist before continuing.
- Tell the person in bold that the audio is ready, with its
  duration and line count, for example:
  `**AUDIO READY — voice ready (60.0 s, 30 lines).**`
- **G3 STOP:** the person listens to the finished voice and
  approves it. If they dislike the voice, regenerate it with
  another voice instead of arguing.

Outputs: `episodes/<slug>/audio/voice.mp3` (or the machine's
voice file), `audio/timing.json` (one start time per word),
`audio/lipsync.json` if the build uses one, plus
`audio/voice-note.md` (voice route, settings, duration, line
count).

## Stage 5 — Plan (no stop)

Tell the person in 5–8 lines, then build without waiting:

- **The cast:** each character's look in a few words (skin, top,
  trousers, hair, size). Every character gets one strong colour.
  Never reuse another channel's hero outfit.
- **The places:** one place per beat. Use a real built set for
  each one — a town square, a bench, a clock tower, a fountain,
  a street — not a blank background. Give every line a place
  the story asks for.
- **The models:** every thing a line names (a button, a pole, a
  bench, a clock, a fountain, a coat) is a real 3D model in the
  set, or a named prop to build. List them.
- **Effects, line by line:** name what each line shows
  happening and how it is animated — appearing, vanishing,
  a knock, a shake, a burst of sparkles or feathers, a sign
  or a clock the story mentions, someone falling or jumping,
  a car driving. Use an effect only where the line really has
  an event.
- **Moods:** which shots go day, night, danger/red, memory,
  warm, or cold.
- **Theme and seed:** pick a lighting theme (sunny, pastel,
  autumn, snow, night) and a seed that is different from the
  last video.

Write the plan into `episodes/<slug>/plan.md` before building.
Manual check: every line has a place; every named prop is
listed; every main character has one colour and no colour is
shared; seed differs from the last Short. Stops the line: a
line with no place; a named prop with no model and no build
note; a new set proposed where a shared set already fits, with
no reason given.

### The per-sentence plan file — the single source of truth

Alongside the prose plan, write `episodes/<slug>/plan.md` so
that for each sentence it records: the place, who stands where,
what each person does on which word, the camera (angle, lens,
light), and the shot's caption words. Everything downstream —
stills, voice timings, render, QA — reads this file. Nothing is
re-invented per step. If the prose plan and the per-sentence
plan disagree, the per-sentence plan wins and the prose plan
is fixed to match it.

## Stage 5b — Asset Gate (STOP before any scene work)

Before any scene work, write a per-episode asset checklist:
every asset the plan needs, listed as present or missing —
sets, characters, faces, outfits, hero props, lighting moods,
sound items, caption style. Every missing item is built and
verified on a read-back still before rendering. No scene work
starts until the gate passes. This is the cheapest way to stop
wasted renders: a missing face or a missing prop found here
costs a still; found in the render, it costs the render.

## Stage 6 — Build and check (G4 STOP)

1. Build the sets. Dress each one for the story. Render a test
   still from every camera. Reuse shared sets and characters
   from the bible first; build new only what the story asks for.
2. Build the cast from Starter Rigs. Give each character a face
   set of at least 12 expressions and an outfit for every look
   in the story. Check every shot against the story.
3. Check every imported free model by opening it and looking
   at it; never use one with a hidden script, a hidden part,
   or a part that does not belong.
4. Make a contact sheet: one frame from every shot, on one page.
   Dress characters from the Roblox catalog only after checking
   the contact sheet — an ID expected to be a shirt can turn
   out to be hair.
5. Run the bug-check pass in `CHECKLIST.md` Gate 7: limbs inside
   walls, people inside trees or cars, camera behind a fence,
   clock showing the wrong time, face not matching the line,
   feet off the floor, hands not touching what they hold.
   A failed item stops the build. Fix it, then re-check.
6. Take 3 stills per shot (start, middle, end).
7. Show the contact sheet to the person and **STOP (G4)**. Ask
   them to approve the look. Do not render the full video until
   they say yes.

Outputs: `episodes/<slug>/blender/<slug>.blend`,
`episodes/<slug>/stills/contact-sheet.png`,
`episodes/<slug>/stills/shot-###-start|mid|end.png`,
`episodes/<slug>/build-log.md` (versions, settings, what was
reused, what was new).

## Stage 6b — First place only (STOP)

Render and approve the first place only (5–15 seconds) — picture,
voice, captions, camera — before the rest of the video is built.
One moving approval beats a stills sheet alone. The first place
must include the rule on screen in the first 2 seconds. If it
does not read, fix it here; do not build the rest around a
broken opening.

## Stage 7 — Animate and preview (G5 STOP)

Animate shot by shot, in story order.

### Animation rules

- **Animate the first 40 SECONDS first, not 40 frames.**
  Build, voice, and approve the first 40 seconds — and the
  first 10 seconds as the first milestone — before animating
  the rest. If the first 40 seconds do not read, do not
  animate the rest.
- **Three animation rules (verified):** never a keyframe on
  the cut frame; camera on the side the character faces;
  riding objects share the keyframe type of what they ride.
- **Camera moves, named:** steady push-in, slow creep,
  fast push on a story beat, quick whip between two shots.
  Name the move for each shot in the shot list.
- One camera per shot. The camera moves — push in or slow
  drift — almost never pan, and never cut to a second camera
  inside one shot.
- A new shot about every 1.5 seconds (SensBlox shape) or about
  every second (short shapes). A shot that does not move looks
  frozen. A shot that moves too fast looks cheap.
- Every character who is on screen is doing something: walking,
  running, gesturing, reacting, or idling with a small motion.
  Nobody stands perfectly still unless the story says they are
  frozen.
- Feet touch the ground. Arms do not hang dead. Heads turn
  before bodies turn. Eyes look at what the character is
  talking about.
- Faces change on the word, not after it. The face for a line
  is set before the line starts.
- Check every cut for a ghost frame: a smear of the old shot
  in the first frame of the new one. If it is there, fix it
  before rendering.

### Living-world overlay — a separate layer, added after the story beats work

After the story beats read, add the living-world layer: breath
and blink cycles on characters, a reaction delay on crowd
beats, ambient motion (background people walking, cars driving,
birds, fountain water), a breathing camera (a tiny, slow drift
even on held shots), three layers of living sound (room tone,
near sounds, far sounds), and props that keep their state across
beats (a sign stays hung, a bench stays where it was sat on).
A dead town never ships because the story was "finished".

### Preview

Make a moving draft preview of the whole Short — not just
stills: a 25% resolution, 2-sample MP4 preview, watched end
to end, so pacing and acting can be judged in motion. Run the
QA round shot by shot, re-rendering only the broken shots.
Do a counted director pass: look at every shot, fix, look
again — two rounds minimum.

Show the preview to the person and **STOP (G5)**. Ask what to
change. Fix the list before rendering.

Outputs: `episodes/<slug>/preview/<slug>-preview.mp4`,
`episodes/<slug>/preview/qa-notes.md` (per-shot pass/fail
and fixes).

## Stage 8 — Render (no human stop)

1. Render with EEVEE, 24 fps, 1080 × 1920 (vertical), 100%,
   to PNG frames, frame by frame so a stopped render can resume
   from the last frame. **Samples conflict, unresolved:** the
   spoken tutorial and its annotated list say 16 samples,
   a screenshot shows 64 (Viewport 16). Do not pick one as
   fact — record the value used in the build log and test it
   on stills first. Use a cloud GPU only if the local machine
   is too slow — and say so before spending anything.
2. Check every cut again for ghost frames. Check for flicker,
   blur, missing hair, or missing faces, and that the lighting
   moods are right.

Outputs: `episodes/<slug>/frames/frame-####.png`.

## Stage 9 — Sound, captions, export (G6 first showing)

1. Add music and sound effects. Mix them under the voice, never
   over it. One clear sound per beat. Silence where the story
   stops.
2. Add burned-in captions from the word-timing file. Captions
   must match the voice, word for word, on time. Deliver
   captions two ways: burned in, plus a separate green-screen /
   alpha clip, both checked against the Shorts safe zone.
3. Export with FFmpeg. Keep the audio track. 1080 × 1920,
   24 fps, MP4, with audio.
4. Watch the finished file all the way through, frame by frame
   at the cuts. Run `CHECKLIST.md` on the finished file.
5. Show the finished video to the person — **G6 first
   showing**. Ask what to change. This is the same G6 gate
   as the Stage 10 publish approval, shown first so changes
   are fixed before the publish decision; it is not a
   second, separate gate.

Outputs: `episodes/<slug>/out/<slug>.mp4`,
`episodes/<slug>/out/<slug>-captions.srt` (if kept),
`episodes/<slug>/qa/final-checklist.md` (the full QA checklist,
marked pass/fail with evidence per item).

## Stage 10 — Publish (human only, G6 STOP)

The person writes or approves the title (3–6 words plus one
emoji, naming the rule or the wonder), the description, and the
thumbnail, and chooses where and when it goes out. The builder
prepares the files and the metadata draft — a publish kit:
cover frame, title options, description, hashtags, and a final
file check (loudness, silence, frozen frames, readable face in
the opening, captions not covering faces). The builder never
posts, uploads, or publishes anything on its own.

Output: `episodes/<slug>/publish.md` (title, description,
thumbnail, platform, scheduled time, link once live) and the
Short moved to `done/<slug>/` with its script, voice, build
log, and checklist.

**G6 STOP:** the person approves the title, the finished video,
and the publish decision. This is the second showing of the
same G6 gate — the first was the finished video at Stage 9.
No publish without this yes.

---

## Batches — making 10 Shorts

1. **Pilot first (Short 1, the Red Button).** Run the full
   single-Short path end to end, through every gate. Do not
   start Short 2 until the pilot passes its full QA checklist
   and a real render is watched frame by frame. Anything the
   pilot fixes is fixed once, for all ten.
2. **Batch slate.** With the pilot done, write the slate: ten
   titles, ten rules, ten twists, ten endings, and which shared
   sets, characters, and moods each one uses. Check the slate
   as a whole: no two Shorts with the same rule, the same twist,
   or the same ending; no two in a row with the same place or
   the same mood; cliffhanger episodes spaced out, not back to
   back. The person approves the slate — but the slate is a
   plan, not a substitute for approving each script (G2 still
   applies per Short).
3. **Scripts in order, voices in order.** Write and approve all
   ten scripts before voicing any of them, or voice in small
   groups (3–4 at a time) if the person prefers. Never voice a
   script that is not approved. Keep one voice for the whole
   batch unless the person asks for a change; a voice change
   mid-batch is a deliberate decision, recorded in the batch log.
4. **Shared build, then per-episode build.** The square, the
   streets, the returning cast, the face sets, the crowd groups,
   the lighting moods, and the sound kit are built once (in the
   pilot) and reused. Each episode then builds only what is new.
5. **Animate and preview in waves.** Do not render episode N+1
   while episode N's preview is still failing — a shared-asset
   fault found in one preview is fixed once and re-checked in
   every episode that uses that asset.
6. **Render in a queue.** Renders run one at a time. Frames are
   kept until the export is checked, then archived per episode.
   A render that stops halfway resumes from the last frame; it
   is never restarted from zero without a reason written down.
7. **Finish and release on a schedule, not all at once.** Each
   finished Short waits for its own G6 publish approval and its
   slot in the schedule. Publish one, watch how it lands, and
   feed what was learned into the next episode's plan.
8. **Batch rules:** the pilot's render settings are frozen for
   the batch (a change needs a reason, a test still, and a note
   in the batch log). A new seed and a new theme per episode,
   never the same kind of place as the last episode. The same
   character never changes face, outfit, size, or colour between
   episodes. Every episode keeps its own folder, its own timing
   file, and its own checklist. Shared files are never edited to
   fix one episode. **The batch stops if two episodes in a row
   fail the same gate for the same reason** — that is a factory
   fault, not two episode faults: stop, fix the shared cause,
   re-check, then continue.
9. **After the batch:** review the batch log as a whole — which
   gates failed most, which shared asset broke, which episode
   took longest, what the pilot's measured times say about the
   next batch. Write the lessons into the bible and the
   checklist before the next batch starts.

---

## Setup (first time only — all manual)

Setup is done by hand; no setup script and no check script
ships with v3, and the checks in this skill are manual
(read the file, count the words, look at the stills) until a
v3 setup doc and helper tools are written. Do not point at
v2's setup doc — it belongs to v2's layout, not v3's.

1. Install Blender, Python, and FFmpeg on the build machine.
   Write the exact versions in the build log.
2. Install Roblox Studio, sign in, and turn on Studio as an
   MCP server. Check the connection with a tiny test place.
3. Build one test character from a Roblox Starter Rig and one
   test set. Render one still. If that still is not clean, fix
   the setup before starting a story. Tell the person "Ready".
4. List by hand what the machine has (Blender, FFmpeg,
   Python, rigs, voice) and what is still missing. Nothing
   points at a fixed folder, so it works across Windows, Mac,
   and Linux.
5. Run a 10-second test project first (a street, two characters,
   five shots, voice, a 10-second MP4) before the Red Button
   build, with a known expected result.

Do not install a render farm, a paid voice, or a paid model
library at setup stage. Do not download or install outside
software without a yes, and never drive a signed-in browser
session or copy a browser profile.

---

## Revisions

- After a draft, the person says the change in one plain
  sentence. The builder edits the story file (or the plan) and
  re-runs the build from the affected stage — never a hand edit
  of the render. A change to an approved script, voice, or look
  needs a fresh yes, and the affected gate is re-run.
- Fix at the failed stage, re-check there, then continue. Never
  rebuild the whole Short for a one-stage fault. Re-render only
  the broken shots. A full re-render needs a reason written in
  the build log.
- Write every failure in the episode's fail log (date, gate,
  what failed, what was done, retest result) so the next
  episode does not repeat it. If it is not written down, it did
  not happen.

---

## What this skill never does

- Never copies a transcript, a prompt, or code from another
  skill, tutorial, or ZIP.
- Never uses an AI video generator for the final Short. The
  final Short is real 3D renders, frame by frame.
- Never posts, uploads, or publishes anything for the person.
- Never asks for a key, a password, a Roblox password, or a
  browser security cookie in chat. If any tool asks for a
  Roblox security cookie, do not give it — that is how
  accounts get stolen. Keys live in a local file in the project
  folder, listed in `.gitignore`, never committed, never pasted
  into chat.
- Never installs or downloads outside software without a yes.
- Never gates a render on subscribing to, following, or
  promoting any channel. The person's yes at G2–G6 is the only
  gate that matters.
- Never claims a video is finished until `CHECKLIST.md` is
  fully passed.
- Never proceeds on an assumed yes. If the person is not
  available, the line waits.
