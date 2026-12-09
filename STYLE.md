# Visual Style — Roblox Shorts Engine v3

**Status:** working style guide, 2026-12-09. Built from the
verified SensBlox study (v2, watched 9 Dec 2026), the tutorial
workflow, and the v3 research. Items the watch did not measure
are marked **UNVERIFIED**. Where the ZIP or an example repo
disagrees with this guide, this guide wins; the disagreement
is noted in `README.md`.

This file is about how a Short looks, sounds, and moves. Story
rules live in `FORMULA.md`. Checks live in `QUALITY.md` and
`CHECKLIST.md`.

---

## 1. The look, in one paragraph

Real 3D, built sets, rigged blocky characters, one strong colour
per main character, dressed sets, clean bright lighting with one
mood change. Bright, saturated, clean Roblox rendering, colour-
coded per world. The picture should read on a phone held at arm's
length: a face fills the frame when the emotion changes, a wide
shot shows the place and the scale of the danger, and the hero
prop is unmistakable in the first 2 seconds. Nothing flat, nothing
empty, nothing that looks like a screenshot of a game menu.

---

## 2. Characters

### Bodies

- Blocky R6-style bodies from Roblox Starter Rigs. Use the rigs;
  do not invent a new body shape.
- One rig per main character. The crowd reuses a small set of
  rigs with different tops, hair, and colours — never 200
  one-off characters.
- Sizes stay fixed: a child stays small, an adult stays tall,
  in every shot of every episode. A character never changes
  size, outfit, or colour between shots or between episodes.
  If a character must change, that is a new character in the
  series bible, not a quiet edit.
- Hair is checked on every rig, front and side, in a test still
  before animating. Hair that silently disappears in a render
  is a known trap — re-export that character only if it happens.

### Faces

- The tutorial workflow uses the Blocky Rig with 300+ faces.
  At least 12 expressions per main character: neutral, happy,
  worried, scared, shocked, sad, angry, determined, calm,
  whispering, laughing, and asleep / eyes shut.
- One face per line, set before the line starts, changed on the
  word, not after it. One emotion per shot — if a character is
  scared and brave in the same shot, split it into two shots.
- Eyes do the acting. Wide eyes for fear. Eyes shut for calm or
  for hiding. Eyes looking at the thing the character is talking
  about. Eyes that do not move look dead.
- Mouths are simple. Open for a gasp or a shout, small for a
  whisper, closed for determination. Lip-sync follows the word
  timings — it does not need to be perfect on every sound, but
  the mouth must open and close with the words.
- **Watched 9 Dec 2026:** the watch saw flat printed faces
  swapping between neutral, worried, wide-eyed panic and smile,
  with emotion carried by head tilt, posture and gestures.
  **UNVERIFIED:** how many faces SensBlox actually uses, and
  whether the faces are flat decals, 3D mouths, or a mix.
- Faces stay readable in close-ups. A face in shadow when the
  line is emotional is a lighting failure, not a mood choice.
- The stranger's face stays mostly hidden (hood, hat, shadow)
  until the whisper — that is a story choice for Red Button,
  not a general rule. A hidden face must still read as a face
  in shadow, not as a missing face.

### Colour — one strong colour per character

- Every main character gets one strong colour, and no two main
  characters share one. The colour is in the series bible and
  does not change.
- Red Button cast (from the supplied script):
  - Mia, 9 — her own colour, warm yellow, not the button's red.
    Small blocky girl, brown hair, plain top and trousers,
    small shoes.
  - The mayor — dark blue. Taller blocky adult, suit, gloves.
  - The baker — white / cream. Blocky adult, apron, hat.
  - Grandpa Ned — brown. Older blocky adult, grey hair, walking stick.
  - The stranger — grey. Tall blocky adult, long grey coat, hood
    or hat, face mostly in shadow.
  - The crowd — varied, muted colours, varied tops and hair, no
    two main colours repeated.
- The hero prop's colour belongs to the prop. The button is red;
  no main character is button-red. That is why Mia is warm
  yellow, not red.

### Dressing characters

- Dress each rig from the Roblox catalog, for every look in the
  story. Check the contact sheet before saying yes — an ID
  expected to be a shirt can turn out to be hair.
- Never reuse another channel's hero outfit. Every character is
  original.

---

## 3. Sets

### The rule for sets

- A set is built, not blank. A square is not a flat floor: it
  has a pole, a bench, a fountain, a clock tower, stalls,
  streets, and people in the background. A beach has wet sand,
  seaweed, and a boat. An empty set looks unfinished.
- One place per beat. Every line has a place the story asks for.
- Every prop a line names is a real 3D model in the set, not a
  caption: the button, the pole, the bench, the sign, the clock
  tower, the fountain. If a prop is missing, the line cannot be
  animated.
- The hero prop is the same model in every shot — same size,
  same red, same place on the pole. The button must read in the
  first 2 seconds or nothing else matters.

### Building sets

- Build the place in Studio first, export it, and import it into
  Blender — or build from checked free models. Use one route per
  place, and write down which one was used.
- Build the world from free models only from sources you have
  checked. Open every imported model and look at it before
  rendering. Never use a free model with a hidden script, a
  hidden part, or a part that does not belong in the set.
- Dress each set for the story. A square needs stalls, streets,
  and background people. Background people are part of the set,
  not an afterthought — they are the living-world layer
  (`SKILL.md` Stage 7).
- Shared sets live once in `shared/sets/` and are reused across
  episodes. A new set is built only where a shared set does not
  fit, and the reason is written in the plan.

### The town square (Red Button)

One set, three lighting moods (see §4):

- **Day:** pole, big red button, bench, fountain, clock tower,
  baker's shop and sign, mayor's route, streets, stalls.
  Sunny, clear, bright.
- **Night:** the same set, darker, colder, street lights on,
  clock tower lit.
- **Red sky:** the same set, the whole sky red, for the last
  shot — a lighting setup, not a filter added after the render.

---

## 4. Lighting and mood

- Use a warm light, with one light per character, so faces are
  lit even when the set is dark. A soft fill light stops faces
  going black on one side.
- Do not use a flat, even light with no shadows. That is one of
  the things that makes a render look cheap.
- Light must bounce: a key light, a sky light, and a coloured
  bounce fill. No flat colours on materials — every material
  gets some noise, dirt, or roughness variation.
- **Lighting values — from the tutorial workflow, 9 Dec 2026
  (test them on stills and write the working values in the
  build log):** World #2B2F4A, Sun 2.5 #FFE6B8 at (30, 0, -45),
  Hemisphere 1.2 #E8F0FF, Character Light 2.0 #FFF0D0 at 5m.
- **Moods:** one mood per section, chosen from the shared set:
  day, night, danger / red, memory (black-and-white), cold
  (winter). The Red Button Short needs day, then night, then
  red sky. A mood change is a lighting setup, never a filter
  added after the render.
- Check faces in the test stills. If a face is in shadow when
  the line is emotional, move the light or the camera.
- A new lighting theme and a new seed per episode; never the
  same kind of place as the last episode.

---

## 5. Camera

- **One camera per shot.** The camera is set for that shot only.
- **Camera spec per beat:** write every beat's camera as angle,
  lens, and light — never a vague word like "cinematic".
- **Named moves only:** steady push-in, slow creep (drift), fast
  push on a story beat, quick whip between two shots. Pick the
  move in the shot list, and say why that move, for that beat.
- **Every shot moves.** Push in, or slow drift. Almost never pan.
  A still camera looks frozen; a panning camera looks cheap in
  this style.
- **Camera on the side the character faces.** The camera sits on
  the side the character is facing, so the face is visible and
  the character is not walking away from the audience.
- **Close-up for feeling, wide for place.** A face fills the
  frame when the emotion changes. A wide shot shows the square,
  the crowd, the creature, or the scale of the danger.
- **Two zoom-ins in a row must come from different positions,**
  not the same axis.
- **The first shot is the rule** — large, centred, unmistakable,
  in the first 2 seconds. **The last shot is the flip** — hold it
  a beat longer than the other shots.
- **Camera at eye level, looking into the space** — not from
  above looking down at a flat floor, and never from inside a
  tree, a wall, a fence, or a character. If a camera is inside
  something, move the camera, not the set.
- **UNVERIFIED:** exact camera distances and field-of-view
  ranges. A useful starting point from the example projects is
  a minimum distance from a face and a field-of-view range
  around 46–52 — treat those as starting points to test, not
  as verified SensBlox numbers.

---

## 6. Animation and acting

- **Walk, run, and idle are cycles, not poses.** A walk has a
  clear step, an arm swing, and a small bounce. A run has a
  lean forward. An idle has a small breath or a look around.
- **Gestures start small and end big.** A wave starts at the
  shoulder and ends wide. A reach starts close and ends at the
  button. A point starts low and ends at the thing.
- **The body says the line before the voice does.** A scared
  character shrinks first, then speaks. A brave character steps
  forward first, then speaks. A character who is about to run
  leans first, then runs.
- **Weight matters.** A jump has a squash before it and a
  settle after landing. A heavy thing moves slowly. A small
  thing moves fast.
- **Feet touch the ground** in every walk, run, and landing.
  Nobody stands perfectly still with dead arms unless the story
  says they are frozen. Heads turn before bodies turn.
- **Three animation rules (verified):** never a keyframe on the
  cut frame; camera on the side the character faces; riding
  objects share the keyframe type of what they ride.
- **Crowds react together, with a spread.** 200 people gasp
  together, but not on the exact same frame. A half-beat of
  spread makes a crowd look real. A perfectly synced crowd
  looks like a copy-paste.
- **Reactions are the story.** The town's reaction to the rule
  is as important as the rule itself.
- **Living-world layer:** breath and blink cycles, reaction
  delay, ambient motion (background people walking, cars
  driving), a breathing camera, props that keep their state
  across beats. Added after the story beats work.

---

## 7. Captions and text on screen

- **Burned-in captions, word-timed.** Captions come from the
  same word-timing file as the voice. They match the voice,
  word for word, on time.
- **Watched 9 Dec 2026:** big white word-at-a-time captions
  with a black outline, plus smaller full-line captions. The
  word on screen changes on the word in the voice.
- **Deliver captions two ways:** burned in, plus a separate
  green-screen / alpha clip — both checked against the Shorts
  safe zone. (Adopted from playlikemen; see `REFERENCE.md`.)
- **Short lines, big text.** One short phrase per caption. Never
  a whole paragraph on screen at once. Numbers as digits.
- **Key words** may be highlighted in a second colour (yellow
  is the ZIP's choice) — pick one highlight rule per format
  and use it consistently; do not highlight at random.
- **Counted numbers shown big on screen** for the moment they
  are said — "200 people, 3 steps back" is the Red Button
  example: the number is a picture, not just a word.
- **Faces and the main subject stay out of the caption band.**
  Captions never cover a face.
- **Caption position — UNRESOLVED:** the ZIP puts captions low
  in the frame (about two-thirds down); the Kreelux / Xenost
  notes put one-word captions near the top (13–15% from the
  top). Pick one placement per format and test it; do not mix
  both in one Short. Record the choice in the build log.
- **The rule is also a sign in the world.** "Stay 3 steps
  back." A sign in the set is stronger than a caption, because
  the characters can see it. The sign's words match the voice.
- **Title:** 3–6 words plus one emoji. Short, plain, naming
  the rule or the wonder — not a sentence.

---

## 8. Sound

- **Voice first, everything else under it.** Music and sound
  effects sit under the narration, never over it.
- **Music sets the mood, then gets out of the way.** Gentle and
  playful for normal town life. Tense and quiet for the night
  the square fills up. Dramatic for the last 10 seconds.
- **Sound effects are the punctuation.** A crack for thunder,
  a hum for the clock tower, a flicker for the lights, a gasp
  for the crowd, a stop for the fountain and the wind. One
  clear sound per beat, not a pile of sounds at once. One sound
  per visible thing, landing on its frame.
- **Silence is a sound.** The fountain stops. The wind stops.
  Even the birds stop. A half-second of near-silence before
  Mia walks forward makes the steps louder.
- **Watched 9 Dec 2026 — correction:** in the watched Shorts,
  narration dominated and no prominent background music was
  identified in the listened audio. Emphasis came from voiced
  sound-effect words in the narration and from story sound
  images. Do not assume SensBlox always uses mood music under
  the voice. **UNVERIFIED:** the exact music track was not
  identified. If there is no licensed music bed, use a simple
  original bed, or silence plus sound effects — never a
  copyrighted track found online.
- **Mastering:** the shared sound kit is mastered to −14 LUFS
  (the level used by the example projects). Music is ducked
  under the voice.
- **Voice:** one calm, clear, young male first-person narrator,
  no other voiced dialogue — other characters' lines are quoted
  by the narrator. Tutorial workflow starting point: ElevenLabs
  11 v3, Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05.
  The voice choice itself is the person's, from the three routes
  in `SKILL.md` Stage 4. Red Button is the recorded exception:
  third-person narration, not young-boy narration (see
  `CHECKLIST.md` Gate 2).

---

## 9. Render

- EEVEE, 1080 × 1920 vertical, 24 fps, 100%, to PNG frames,
  then assembled with FFmpeg into one MP4 with audio.
- **Samples conflict — UNRESOLVED:** the spoken tutorial and
  its annotated list say 16 samples, while a screenshot in the
  tutorial shows 64 (Viewport 16). Record the value used in the
  build log, test it on stills, and do not claim either number
  is the tutorial's final setting until a test render resolves it.
- Render frame by frame, to image files, not straight to video,
  so a stopped render resumes from the last frame.
- Preview first: a 25% resolution, 2-sample MP4 preview of the
  whole Short, watched end to end, before the full render.
- 3 stills per shot (start, middle, end), plus a contact sheet
  with one frame from every shot, on one page.
