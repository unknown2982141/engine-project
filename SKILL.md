# Roblox Shorts Suite v2 — Skill

## Name

Roblox Shorts Suite v2

## Description

Use when someone asks to make a Roblox story Short, an "In this
town" / "In this world" video, a blocky 3D story for YouTube Shorts,
TikTok, or Reels, or says "make me a Roblox story" in the SensBlox
style. Also use to set up, voice, preview, fix, or re-render one
of these videos.

This skill is a workflow, not a renderer. It tells a builder what
to do, in what order, and what must pass before the next step.
It does not contain copied code from any earlier skill. The builder
writes their own Blender and Studio work, guided by
`blender/SETUP.md` and `FORMULA.md`.

The person only makes choices. The builder runs every step and
writes every file. Explain in plain words, never show code unless
asked. Never ask the person to paste a key into chat.

---

## The flow

Do the steps in order. A step marked **STOP** ends the turn: show
the thing, ask, and wait. If the person already gave a rule, a
story, or a script, skip to the step after it. If they say "just
make it", pick your top idea, write the whole script, and still
stop at Step 3 so they can approve the words.

**Named approval gates, in order — each one is a STOP:**
script approved → voice listened to → look-dev stills approved
→ moving draft preview watched → final render.
No gate is skipped because the last one went well.

**Project folders, for every Short:**
`01_research` / `02_script` / `03_audio` / `04_blender` /
`05_output`. Keep each video in its own project folder under
those five folders. Do not start a new story in a folder that
already has one until the finished video and its files are
moved to `done/<short-name>/`.

**Script first, always.** Until the script in Step 3 is written
and approved, do not mention, ask about, check, pick, sample, or
generate any voice. Voice begins only after that approval.

| # | Step | The person gets | Stop? |
| --- | --- | --- | --- |
| 0 | Measure | the formula, in one page | no |
| 1 | Set up (first time only) | "Ready" | no |
| 2 | Story ideas | 6 ideas, top 3 marked, plus a custom option | **STOP: they pick one** |
| 3 | Script | the full script, its length, and its word count | **STOP: they approve or edit** |
| 4 | Voice | the finished voice audio, with word timings | **STOP: they pick a voice** |
| 5 | Plan | cast, places, moods, in 5–8 lines | no |
| 6 | Build and check | a contact sheet of stills, one per shot | **STOP: they approve the look** |
| 7 | Animate and preview | a low-quality preview of the whole Short | **STOP: what to change?** |
| 8 | Render and finish | the video file, with sound and captions | **STOP: what to change?** |

One video at a time, in the five folders above.

---

## Step 0 — Measure (before writing)

Before writing a new story, look at the best Shorts again.

- Pick the 10 most-viewed Shorts from the channel you are
  copying. For SensBlox, that means the top of its Shorts list.
- For each one, note: when the voice starts, how many words per
  minute, how long each shot lasts, how the camera moves, when
  the twist happens, and how it ends.
- Write the common pattern in one table. Do not write a story
  until the table is done.

If the browser study has not returned yet, say so plainly, use
`FORMULA.md` as the working pattern, and mark the build as
"formula unverified" in `CHECKLIST.md`.

## Step 1 — Set up (first time only)

Follow `blender/SETUP.md`. In brief:

1. Install Blender, Python, and FFmpeg on the build machine.
2. Install Roblox Studio, sign in, and turn on Studio as an
   MCP server.
3. Connect the builder to Studio, and check the connection with
   a tiny test place.
4. Build one test character from a Roblox Starter Rig and one
   test set. Render one still. If that still is not clean, fix
   the setup before starting a story.
5. Tell the person "Ready". Say nothing about voices, keys, or
   providers here — that belongs to Step 4, after the script is
   approved.

## Step 2 — Story ideas (STOP)

If the person gave a story or a script, use it word for word
except for line splits. Suggest at most 3 changes and make none
without a yes.

With nothing given, show **exactly 6 ideas** as a table: the
opening line, what you see, who it is about, the last line, and
which story shape it uses. Cover at least 3 shapes. Mark your
top 3, with one line each on why. Always add a final row,
**7 — Your own story (custom idea)**. If they pick 7, ask them
to provide their rule, idea, or script and **STOP**. Do not
invent one for them.

Never reuse a finished example script. Every story must be
original, with original characters.

## Step 3 — Script (STOP)

**After they pick the idea, first ask for the video length and
STOP.** Ask exactly: "How long should the video be? 1) 30 seconds
2) 40 seconds 3) One minute." Wait for their answer. Do not write
or show the script before they choose. If they name another
length, use it.

Then write the complete narration script to that length:

- 30 seconds: about 100 words
- 40 seconds: about 135 words
- 60 seconds: about 200 words
- 105 seconds: about 350 words
- 120 seconds: about 410 words (the SensBlox format —
  about 205 words a minute)

Count the words and show the count. Show **every plain line**
in story order, one line per shot, with the title and the word
count above them — never as a numbered table. Ask in bold,
exactly: **APPROVE OR DECLINE SCRIPT?** This is a **STOP**.

### The script formula — the verified 10-beat shape

Every script must follow the 10 beats in `FORMULA.md` §2, in
order: World hook, Wonder, The rule, Omen, Underdog, Wisdom,
Disaster, Realisation, Underdog wins, Warm button — then loop
back to the opening. The only accepted alternative ending is
a cliffhanger, as in Climb The Well; use it only when the
person asked for a cliffhanger.

Every script must also pass all of these:

- [ ] Line 1 names a rule you can see, in the town or the world.
  Example shape: "In this town, there is one big red button."
- [ ] The narrator is first-person, and has one clear flaw or
  fear.
- [ ] One person is different from everyone else.
- [ ] The town lives with the rule in 3–4 short, visible beats.
  Each beat is something you can draw, not just something you
  can say.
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

On approval, go to Step 4. Writing the shot list is its first
action.

## Step 4 — Voice (STOP)

Write the shot list first: one shot per line of the script, each
shot starting on its word, a new shot about every 1.5 seconds.
Every shot moves — push in or slow drift, almost never pan.

Then ask the person to choose a voice. Offer three clear options
only:

1. A local free text-to-speech voice, set up on the build machine.
2. A cloud AI voice, where the person signs in themselves and
   never pastes a key into chat.
3. The person's own audio, uploaded by them.

Do not offer any other provider, key, or service here. Do not
install anything before they pick.

After they pick:

- If the voice is the tutorial workflow's cloud AI voice, use
  these settings as the starting point: ElevenLabs 11 v3,
  Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05.
  First-person, young-boy narration. Test on the first
  10 seconds and listen before voicing the rest.
- Read the approved script, word for word. Do not change a word.
- Cut every pause longer than 0.25 seconds. Never speed up the
  voice to fit the length.
- Get the start time of every word. Save it as the word-timing
  file. Captions, shots, and lip-sync all use this one file.
- The first word starts at 0.0 seconds. Danger, or the rule,
  must be on screen by 2 seconds.
- Check the voice file, the timing file, and the lip-sync file
  all exist before continuing.
- Tell the person in bold that the audio is ready, with its
  duration and line count, for example:
  `**AUDIO READY — voice ready (60.0 s, 30 lines).**`
  Only after that message, go to Step 5.

If the person later says they dislike the voice, regenerate it
with another voice instead of arguing.

## Step 5 — Plan (no stop)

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
  an event. Never add a drawing to a story that is not about
  drawing.
- **Moods:** which shots go night, danger, memory, warm, or cold.
- **Theme and seed:** pick a lighting theme (sunny, pastel,
  autumn, snow, night) and a seed that is different from the
  last video.

Write the plan into the project file before building.

## Step 6 — Build and check (STOP)

1. Build the sets. Dress each one for the story. Render a test
   still from every camera.
2. Build the cast from Starter Rigs. Give each character a face
   set of at least 12 expressions and an outfit for every look
   in the story. Check every shot against the story.
3. Make a contact sheet: one frame from every shot, on one page.
   Dress characters from the Roblox catalog only after checking
   the contact sheet — an ID expected to be a shirt can turn
   out to be hair.
4. Run the bug-check pass in `CHECKLIST.md` Gate 5: limbs inside
   walls, people inside trees or cars, camera behind a fence,
   clock showing the wrong time, face not matching the line,
   feet off the floor, hands not touching what they hold.
   A failed item stops the build. Fix it, then re-check.
5. Show the contact sheet to the person and **STOP**. Ask them
   to approve the look. Do not render the full video until they
   say yes.

## Step 7 — Animate and preview (STOP)

Animate shot by shot, in story order.

### Animation rules

- **CORRECTION: animate the first 40 SECONDS first, not
  40 frames.** Build, voice, and approve the first 40 seconds
  — and the first 10 seconds as the first milestone — before
  animating the rest. If the first 40 seconds do not read,
  do not animate the rest.
- **Three animation rules (verified):** never a keyframe on
  the cut frame; camera on the side the character faces;
  riding objects share the keyframe type of what they ride.
- **Camera moves, named:** steady push-in, slow creep,
  fast push on a story beat, quick whip between two shots.
  Name the move for each shot in the shot list.
- One camera per shot. The camera moves — push in or slow
  drift — almost never pan, and never cut to a second camera
  inside one shot.
- A new shot about every 1.5 seconds. A shot that does not
  move looks frozen. A shot that moves too fast looks cheap.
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

### Expression, movement, and acting — quick guide

See `FORMULA.md` for the full guide. In short:

- **Expression:** big, readable, and simple. Eyes wide for fear,
  eyes closed for calm, mouth open for a gasp, mouth small for
  a whisper. One emotion per shot. Close-ups are for feelings;
  wide shots are for places and crowds.
- **Movement:** blocky, but not stiff. Walk with a clear step,
  run with a lean, jump with a squash before the jump and a
  settle after landing. A gesture starts small and ends big.
- **Acting:** the body says the line before the voice does.
  A scared character shrinks first, then speaks. A brave
  character steps forward first, then speaks. A crowd reacts
  together, but not in perfect unison — a half-beat of spread
  makes 200 people look real.

Make a moving draft preview of the whole Short — not just
stills: a 25% resolution, 2-sample MP4 preview, watched end
to end, so pacing and acting can be judged in motion.
Take 3 stills per shot (start, middle, end) and run the QA
round shot by shot, re-rendering only the broken shots.
Show the preview to the person and **STOP**. Ask what to
change. Fix the list before rendering.

## Step 8 — Render and finish (STOP)

1. Render with EEVEE, 24 fps, 1080 × 1920 (vertical), 100%,
   to PNG frames. **Samples conflict, unresolved:** the
   spoken tutorial and its annotated list say 16 samples,
   a screenshot shows 64 (Viewport 16). Do not pick one as
   fact — record the value used in the build log and test it
   on stills first. Use a cloud GPU only if the local machine
   is too slow — and say so before spending anything.
2. Check every cut again for ghost frames.
3. Add music and sound effects. Mix them under the voice, never
   over it.
4. Add burned-in captions from the word-timing file. Captions
   must match the voice, word for word, on time.
5. Export with FFmpeg. Keep the audio track.
6. Show the finished video to the person and **STOP**. Ask what
   to change.

## What this skill never does

- Never copies a transcript, a prompt, or code from another
  skill, tutorial, or ZIP.
- Never uses an AI video generator for the final Short. The
  final Short is real 3D renders, frame by frame.
- Never posts, uploads, or publishes anything for the person.
- Never asks for a key, a password, or a payment in chat.
- Never claims a video is finished until `CHECKLIST.md` is
  fully passed.
