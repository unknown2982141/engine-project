# Reference Projects — what v2 can learn from

Research date: 2026-12-09. All notes below are paraphrases from the
public repo / resource pages listed. No code, prompts, or transcripts
from these projects were copied into this file or into v2.

Our v2, for comparison: a design-only package in this folder
(`README.md`, `SKILL.md`, `FORMULA.md`, `scripts/red-button.md`,
`blender/SETUP.md`, `CHECKLIST.md`). It follows the SensBlox formula
— visible rule in line 1, town living with it, one different person,
twist at ~75%, last-line flip — built in Blender with Roblox Starter
Rigs, voice first with word timings, one camera per shot, a contact
sheet of stills approved before any render. It has no engine code,
no Blender kit, no voice tool, and no render has been run from it yet.

## Summary table

| Project | What it is, in one line | Best idea for v2 | Licence (as stated on the page) | Size / age on 2026-12-09 |
| --- | --- | --- | --- | --- |
| [snx-style-skills](https://github.com/Stupi9/snx-style-skills) | Three small Claude skills: whole Short, camera moves, 3D bug check — measured from the 20 most-viewed "In this town" Shorts | A separate, automatic bug-check skill | MIT | 11 stars, 4 forks, 10 commits, created 2026-12-04 |
| [roblox-style-video](https://github.com/yuzhang-zhong/roblox-style-video) | Agent skill for R6 blocky Shorts: storyboard, offline 3D preview, director engine, publish kit | Free offline preview before spending anything | MIT | 13 stars, 4 forks, 38 commits, 5 releases, created 2026-11-23 |
| [roblox-shorts-cutscene / roblox-shorts-story](https://github.com/FadhilHumam/roblox-shorts-cutscene) | Roblox Studio plugin that plays a story as a live cutscene in Edit mode, + 22–25 skills | Story as one timed data file; record the Studio viewport | No licence stated on the repo page | 0 stars, 0 forks, 6 commits, created 2026-12-02 |
| [nocodehack-roblox-engine](https://github.com/nocodehack/nocodehack-roblox-engine) | One-line-in, finished Short out: story file, checks, Blender animation, sound, captions | One-sentence revision ("make it slower, make her cry") | Apache-2.0 | 69 stars, 9 forks, 49 commits, 21 releases, created 2026-11-13 |
| [rblx-animates-skill](https://github.com/Harishisonline/rblx-animates-skill) | Claude skill + Blender kit behind the @rblxanimates channel (Blox City, "In this town") | Approval gates at script, voice, and look-dev stills | Code/docs MIT per README; repo metadata says "Other (NOASSERTION)" — treat as unclear, check before reuse | 21 stars, 7 forks, 10 commits, created 2026-11-16 |
| [beta-version-blox-studio](https://github.com/ezpeezee/beta-version-blox-studio) | Idea/script → 9:16 blocky 3D short, code-built characters and places, free Kokoro voice | Free local voice with per-character voices; a 10-second test render | MIT | 47 stars, 3 forks, 11 commits, created 2026-11-12 (now under BetaVersionHQ) |
| [Kreelux — Xenost page](https://kreelux.com/resources/roblox-story-shorts-claude-blender) | Resource pack + guide rebuilding the Xenost format in Blender with Claude | 7-beat formula and the voice-speed trick, in our own words | No licence stated on the page; files described as free to download | Web page, not a repo; Xenost figures are the page's claims |

Counts are snapshots from the pages as crawled on 2026-12-09 and
will move. Income and view figures in these projects are the
projects' own claims, not verified here.

---

## 1. snx-style-skills — Stupi9

- Link: https://github.com/Stupi9/snx-style-skills
- Licence: MIT. Repo code and text MIT; included font under SIL Open
  Font Licence; downloaded rigs/models keep their own licences and
  are not to be re-shared.

### What it does
Three small, separate Claude skills for Roblox-look "In this town"
story Shorts in Blender, with blocky R6 people, big flat faces, a
game-like world, a camera that keeps moving, one-word captions, and
1080×1920 at 60 fps, rendered on the builder's own computer.

- The main skill covers the whole video: setup, script, voice, cast,
  sets, crowds, preview, render, captions, final file.
- A camera skill covers every camera move: steady push-ins, slow
  creeping tilt moves, cuts landing on words, fast pushes and quick
  whips on story beats, plus an automatic camera check.
- A bug-check skill looks for arms inside walls, children inside
  trees, people walking through cars, cameras behind fences, wrong
  clocks, and wrong faces — before a render is wasted.

The look and the camera numbers come from measuring the 20
most-viewed Roblox "In this town" Shorts frame by frame, with the
measurements stored as a data file in the repo. The skills are said
to copy the method and the look, never anyone's story or characters.

Setup asks where the project folder and downloads are, which graphics
card is present, and where Blender lives, writes a small config file,
and runs a setup check that lists what was found and what still needs
downloading, with links. Nothing points at a fixed folder, so it works
across Windows, Mac, and Linux. Required tools are free: Blender
4.2+ (4.5 LTS recommended), FFmpeg, Python with two common packages,
the Roblox Starter Rigs pack (including HD faces), and a voice from
the ElevenLabs free tier or the builder's own recording with a local
word-timing tool.

### What it does better than our v2
- **It is measured, not guessed.** v2's camera and pacing notes are
  still marked UNVERIFIED in `FORMULA.md`; snx stores its
  measurements as data and builds its rules from them.
- **The bug check is its own skill, not a checklist line.** v2 has a
  QA checklist; snx turns the same idea into a repeatable check that
  runs before rendering.
- **Camera is a named system.** v2 says "push in or drift, almost
  never pan"; snx names each move type, when to use it, and checks it
  automatically.
- **Setup check first.** v2 tells the builder to set things up; snx
  runs a check that reports what is missing before any story work.

### What it does worse / what is missing
- Small and new: 11 stars, 10 commits, created 2026-12-04 — less
  battle-tested than the bigger projects below.
- Only three skills; no director engine, no publish kit, no
  story-arc analysis, no free-voice fallback.
- 60 fps is its stated output; v2 (and most of the others) targets
  30 fps, which is cheaper to render and matches the SensBlox
  material v2 studied.

### Ideas we could adopt (in our own words)
1. **A bug-check pass as a named step, not just a checklist.**
   Add to `CHECKLIST.md` a short, explicit list — limbs inside
   walls, people inside trees or cars, camera behind a fence, clock
   showing the wrong time, face not matching the line — and make a
   failed item stop the build, as snx does.
2. **A camera-move vocabulary.** Replace v2's vague "push in or
   drift" with named moves (steady push-in, slow creep, fast push on
   a beat, quick whip between two shots) and a rule for when each
   one is used.
3. **A setup-check step at the start of `SKILL.md`.** Before any
   story work, list what the machine has (Blender, FFmpeg, Python,
   rigs, voice) and what is still missing, with links.

---

## 2. roblox-style-video — yuzhang-zhong

- Link: https://github.com/yuzhang-zhong/roblox-style-video
- Licence: MIT. Version on the page at research time: v1.11.0
  (the brief for this task said v1.8.0 — the project has moved on).

### What it does
An agent skill for Claude Code, Cursor, GitHub Copilot, and Codex
that turns a short story idea into a 9:16 Roblox-style animated
Short. It locks blocky R6 proportions, builds a four-shot vertical
storyboard, renders an offline 3D preview (MP4/GIF) locally that can
be watched before paying for video credits, and optionally writes
prompts for external video models (Kling, Seedance, Hailuo, Wan,
Sora, Runway).

Its core diagnosis: asking a video model for "a Roblox short"
usually drifts — blocky hands sprout human fingers, heads become
cubes, limbs bend like rubber when one clip packs in too many
actions, and characters stare lifelessly. So it splits the work:
lock the look and the acting first, then spend generation credits.

- One clear beat per shot; a 15-second short is four beats (hook,
  two escalations, payoff/loop return). Longer 1–2 minute shorts go
  through a "director" script that picks coverage, shot sizes,
  camera moves, blocking, pacing, transitions, and sound from a
  plain-text script.
- A story-arc tool reads the tension curve, the hero's fortune,
  every turn, and stretches where nothing new arrives, and flags
  openings that ask nothing, a first trouble that comes late, a hero
  whose fortune never changes side, a strongest moment that comes
  too early, and an ending that runs on. It advises; it never blocks
  a render or changes the spec.
- An optional "bounce" motion style: a joint holds, travels to its
  next pose in a few frames, overshoots a little on a spring, swings
  back once, and settles. The director also measures the first
  second from the poses the renderer will draw and says so when
  nothing in it moves — close in spirit to v2's "first 40 seconds"
  rule (corrected 9 Dec 2026).
- A publish kit writes covers, an opening strip, a contact sheet,
  and posting copy per platform, plus a delivery check of the
  finished file (format, loudness, silence, black or frozen frames,
  a readable face in the opening, captions over faces).
- Free-form props, sets, and looks can be built from primitive
  parts in the script, with hand-over beats. An anti-drift check
  looks for style leaks (human fingers, wrong claws, voxel cubes,
  action overload) and for expressions and props staying readable
  on a small phone screen.
- The local renderer runs on Node.js 18+ with no npm dependencies
  and needs no Roblox Studio install or video-model key; FFmpeg is
  only needed to package MP4/GIF. A Blender backend is optional for
  beveled meshes and per-shot stills, and a spec can be exported as
  a runnable Roblox Studio script.

### What it does better than our v2
- **Free offline preview before any cost.** v2's contact sheet is
  the same instinct, but this project renders a watchable moving
  preview locally, so framing, timing, and acting can be judged in
  motion before anything is paid for or fully rendered.
- **A director that turns a script into a shot list.** v2's shot
  breakdown for Red Button was written by hand; this project's
  director picks coverage, pacing, and transitions from the script.
- **Story-arc diagnosis.** v2 checks beats by hand; this project
  draws the tension curve and names the exact weak spots.
- **A publish kit.** v2 stops at the finished MP4; this project
  also makes covers, posting copy, and a delivery check.
- **Breadth.** Twelve built-in story formats, ten languages, and
  tests/validation in the repo.

### What it does worse / what is missing
- **It is not a real-Blender-first workflow.** The finished look
  still leans on external AI video models for the final clips; the
  local preview is geometry-only by default. v2's whole point is
  real 3D renders in Blender, so this project's final step is the
  opposite of v2's.
- **No SensBlox / "In this town" story formula.** Its templates
  are game formats (obby, hotel horror, police chase); the
  first-person rule-world story shape that v2 is built on is not
  its focus.
- **No voice pipeline of its own.** Voice is left to the external
  video model or the builder; v2 (following the tutorial) puts
  voice and word timings first.

### Ideas we could adopt (in our own words)
1. **A moving draft preview, not just stills.** Add a "draft
   animatic" step to `SKILL.md`: a low-quality moving preview of
   the whole Short, watched before the full render, so pacing and
   acting can be judged in motion.
2. **A tension-curve check in `CHECKLIST.md`.** After the script
   is written, sketch the rise and fall of tension and mark the
   twist, the strongest moment, and any stretch longer than ~20
   seconds with nothing new — and fix the script before animating.
3. **A publish kit.** Add a small post-render step: a cover frame,
   a title/description/hashtag note, and a final file check
   (loudness, silence, frozen frames, readable face in the
   opening, captions not covering faces).

---

## 3. roblox-shorts-cutscene (roblox-shorts-story) — FadhilHumam

- Link: https://github.com/FadhilHumam/roblox-shorts-cutscene
- Licence: **none stated on the repo page** (checked 2026-12-09).
  Do not reuse its code or text until a licence is confirmed.
  The task brief described it as "25 skills"; the repo page at
  research time shows 22 skills in `skills/`.

### What it does
A Roblox Studio plugin plus AI skills to direct and record 9:16
story Shorts in Edit mode — no Play/Run, no video editing on the
picture. The flow is: voice script → an agent stages it in Studio
→ the builder presses record on the Studio viewport.

- **The plugin** plays a story as a live cutscene (cast, cameras,
  faces, props, effects) in Edit mode, scrubs frame by frame, sets
  keys, and locks to the shot camera for a clean 9:16 recording
  (the builder records with OBS, 9:16 crop).
- **The engine** turns a story file plus the voice into timed
  cutscene data, with rule checks, blocking stills, and a
  soundtrack. It checks shot length (roughly 0.4–2.5 seconds),
  shot mix, spacing, a 3-second hook, and whether a camera is
  blocked by a head. A failed check is the agent's job to fix.
- **The story is one data file** (Story JSON): scenes with a
  location and frame range, camera shots with start/end positions
  and targets and field of view, characters with a frame, position,
  rotation, animation, expression, face, and a "reach" so hands
  really touch a point, plus prop tracks that attach a model to the
  world or to a limb, and time keys. Frames run at 30 per second.
- **Acting** is procedural poses plus Studio animation clips, walk
  and sprint locked to distance walked, short cross-fades between
  animations, pose snap with overshoot, and a gaze direction.
  Faces, mouths, and extra decals change per keyframe; some rigs
  have animated eyes (blink, lids, brows, pupils).
- **Cameras** offer eases, orbit, roll, glide, creep, handheld
  drift, and shake, in free, freecam, follow, and shot modes.
  9:16 tools include a letterbox matte, rule of thirds, a
  Shorts/TikTok safe zone, and a 3D shot gizmo.
- **Director rules of thumb** on the page: open on someone living
  the premise in the first 3 seconds, 2+ cuts, something pops by
  1.5 seconds; keep the camera at least 7 studs from a face
  (field of view roughly 46–52), never too close, never the back
  of a head on a reaction; two zoom-ins in a row must come from
  different positions, not the same axis; held items get their own
  insert shot; face the direction of travel, no moonwalking.
- **Director pass:** the agent looks at every shot, fixes what
  reads wrong (blocked faces, back of head, props facing away),
  and re-imports. Two rounds minimum.
- Skills cover direction, animation, visual and sound effects,
  asset import, 3D models, and a whole Blender group (director,
  modeller, prop artist, creature artist, environment artist,
  hard-surface, cartoon and low-poly styles, materials, UV
  workflow, export, optimisation, QA review).

### What it does better than our v2
- **It records real Roblox, in Studio.** v2 rebuilds Roblox-like
  characters in Blender; this project uses the actual Studio
  viewport, so the look is Roblox by construction, and no rig
  pack is needed.
- **The story is a single timed data file.** v2's shot breakdown
  is prose in `scripts/red-button.md`; this project's format is
  machine-readable, checkable, and re-importable.
- **A director pass with a minimum of two rounds.** v2 has a
  contact-sheet gate; this project makes "look at every shot,
  fix, re-import, repeat" a counted rule.
- **Concrete camera numbers.** v2 says "close-up for feeling,
  wide for place"; this project gives distances and field-of-view
  ranges.

### What it does worse / what is missing
- **No licence stated, and no community yet.** 0 stars, 0 forks,
  6 commits — the least proven project in this list.
- **Recording is manual.** The builder must record the viewport
  with OBS and finish sound in an editor; v2's Blender path
  renders the finished frames directly.
- **Studio-only look.** It cannot do the lighting moods, depth of
  field, and render quality that a Blender render can; v2's red-sky
  climax, for example, is easier to light in Blender than in
  Studio.
- **No voice pipeline and no publish kit** on the page.

### Ideas we could adopt (in our own words)
1. **A machine-readable story file.** Add a simple story-data
   format to v2 (scene, shot, camera start/end, character, pose,
   face, prop) alongside the prose shot list, so a future tool can
   check shot lengths, camera distances, and face coverage
   automatically.
2. **A counted director pass.** Change `CHECKLIST.md` so the
   stills check is "two rounds minimum": look at every shot, fix,
   look again — not a single pass.
3. **Concrete camera minimums.** Add numbers to `FORMULA.md`:
   a minimum distance from a face, a field-of-view range, and the
   rule that two zoom-ins in a row must come from different
   positions.

---

## 4. nocodehack-roblox-engine — nocodehack

- Link: https://github.com/nocodehack/nocodehack-roblox-engine
- Licence: Apache-2.0. Use it, edit it, make money with it; if the
  engine itself is republished, keep its NOTICE file. Included
  sounds/effects are CC0.
- Note: the project's own guide says its GitHub account was
  suspended at the time of writing and under appeal, and the
  plugin-install lines from its video did not work then; the same
  engine was offered as a ZIP from its guide site instead. The
  repo page itself was reachable and crawled on 2026-12-09.

### What it does
"One line in, a Roblox Short out." The builder types one sentence
in Claude Code; Claude writes the story, the engine animates it in
Blender, checks it, and renders it with sound and captions. The
builder never touches a keyframe.

- **One story file** holds who is in it, where, and what each
  character does and says, beat by beat.
- **Checks before rendering.** Every scene is built and measured:
  feet on the floor, hands on the object they hold, faces in
  frame, nobody walking through a table. Each scene must pass its
  report, and Claude fixes whatever fails.
- **Blender animates it:** walks, sits, grabs, punches, Roblox
  emotes, expressions, camera cuts, and effects. Quality is the
  builder's choice: a flat draft preview (minutes), a real-lighting
  preview (~1 hour for 60 seconds on a laptop GPU), a post-ready
  mid render (~2 hours), or a cloud render on rented GPUs.
- **Cast:** classic blocky R6 bodies, built from a description —
  real Roblox hair and clothes (about 50 hair styles and about 110
  shirts and pants), any shirt, pants, and skin colour, and over
  130 classic Roblox faces tagged by emotion, switched
  automatically as the story moves. Acting includes talking mouths,
  gestures, reactions, Roblox's own emotes, and fights with hit
  effects.
- **Worlds:** bedrooms, classrooms, kitchens, shops, parks, and
  more, with lighting moods (warm, cool, dramatic, sunset, night,
  spooky).
- **Story formats built in:** skit, POV, time-stamped day,
  "In this world…", story + twist, versus, choice, anime fight
  parody, rich vs poor, ranking, what-if, and text story. Each
  format sets the length, captions, camera, and voice.
- **Sound and captions:** sound effects on every action, a music
  bed, voices or Roblox-style blips, burned-in captions, mastered
  to YouTube loudness. By default characters speak in Roblox-style
  blips with captions (free); real voices are optional via a
  recording or an ElevenLabs account, with the character cost
  shown first.
- **One-sentence revisions:** "make it again, but slower, and make
  the mom cry a little" — Claude edits the story and the engine
  rebuilds it.
- **Assets come from the builder's own Studio.** The repo ships
  only asset IDs; the builder's Roblox Studio downloads the real
  hair, animations, and sets on first run (about 20 minutes), then
  Studio can be closed until something new is needed. The engine
  also checks the machine first (Blender, FFmpeg, Python, graphics
  card) and checks for updates each session.

### What it does better than our v2
- **The lowest friction of any project here.** One sentence to a
  finished Short; v2 is a manual design package with no engine at
  all.
- **The most complete engine.** Checks, animation, emotes, fights,
  effects, sound, captions, and four quality tiers are all built
  in; v2 describes those steps but provides none of the code.
- **The biggest community in this list** (69 stars, 21 releases)
  and the most formats.
- **Revision by plain sentence** is a better loop than v2's
  "edit the script and start again."

### What it does worse / what is missing
- **No SensBlox formula.** Its "In this world…" format is one of
  many; the first-person rule-world shape with a planted clue and a
  twist at ~75% is not its spine.
- **Blips by default, not a narrator voice.** v2's voice-first,
  word-timed narration is a deliberate choice this project treats
  as optional and paid.
- **Depends on Studio for assets.** If Studio or the account is
  unavailable, the first run stalls; v2's Blender path (Starter
  Rigs + free models) has a different, smaller dependency.
- **Account risk.** Its own guide notes the GitHub account
  suspension; treat the project as a reference, not a dependency
  to build on.

### Ideas we could adopt (in our own words)
1. **One-sentence revisions as a named loop.** Add to `SKILL.md`:
   after a draft, the builder says the change in one plain
   sentence, the story file is edited, and the build re-runs —
   never a hand edit of the render.
2. **Four quality tiers.** Add to `blender/SETUP.md`: draft
   (flat, minutes), preview (real lighting, low resolution),
   post-ready, and a note that a cloud render is possible later.
   The Red Button first build should aim at preview, not
   post-ready.
3. **A "pass the report" gate.** Add to `CHECKLIST.md` a single
   named gate where every scene must pass its measurements (feet,
   hands, faces, no walking through objects) before rendering —
   the same idea as snx's bug check, with a pass/fail report.

---

## 5. rblx-animates-skill — Harishisonline

- Link: https://github.com/Harishisonline/rblx-animates-skill
- Licence: **unclear — check before reuse.** The README says code
  and docs are MIT and third-party assets keep their own licences;
  the repo metadata says "Other (NOASSERTION)". Do not treat it as
  MIT-licensed on the README alone.

### What it does
A Claude skill plus the full Blender production kit behind the
Instagram channel @rblxanimates: original, blocky Roblox-style 3D
story reels (9:16, 90–120 seconds) with an upbeat narrator, meme
sound effects, burned-in captions, and a like/share/follow end card.

Two formats: **Blox City** storyline episodes, and **"In this
town / In this world"** one-rule worlds — the closest match in this
list to v2's subject.

The workflow, with gates: research → script (builder approves) →
music question → voice (builder listens) → meme sound effects and
mix → animation with QA → look-dev stills (builder approves) →
final render → delivery. It never posts anything for the builder.

- **Kit:** a Blender kit in Python for Blender 5.3 — characters,
  faces, sets, props, cameras, QA, render and finish tools, and a
  sound pack. Two finished episodes ship as examples, with scripts,
  cue files, mix configs, shots, a QA report, and a look-dev strip.
- **Voice:** an ElevenLabs narrator voice (named "Alex" on the
  page) plus sound-effect generation; about 2,000 characters per
  episode. The channel's default music bed is a named copyrighted
  track, which is deliberately **not** in the repo; if the builder
  has no music, the kit composes an original bed in code.
- **Requirements are honest about cost:** macOS (Apple-silicon Mac
  mini tested; Linux works with a Blender path), Blender 5.3+,
  FFmpeg, Python 3.11+, an ElevenLabs paid plan, about 8 GB free
  per episode while rendering, and about 5 hours per episode,
  2.5 of them unattended rendering.
- **Content rules:** original characters and sets only (no real
  Roblox avatars, logos, UI, or game audio), meme sounds recreated
  as the project's own, no voice cloning from other people's
  videos, no posting without an explicit yes.

### What it does better than our v2
- **It is a real, shipped channel's kit.** v2 is a design; this
  project has two finished episodes with QA reports in the repo.
- **Approval gates are explicit and in order.** v2 has gates too,
  but this project's sequence — script approval, voice listen,
  look-dev stills approval — is the clearest gate list in this
  research.
- **It ships examples with their QA reports.** v2 has one test
  script; this project shows what a finished episode's files and
  QA look like.
- **Music is handled honestly.** It names the copyright problem
  and provides a composed fallback bed instead of shipping a
  track it cannot ship.

### What it does worse / what is missing
- **Paid voice is required, and the platform is narrow.** An
  ElevenLabs paid plan is a requirement, and the tested platform
  is a Mac; v2 aims to be free-first and cross-platform.
- **Licence is unclear** (see above) — the least safe project to
  borrow from without checking.
- **90–120 seconds is its format.** v2's first test is a
  60-second Short; the longer format needs more shots and more
  render time.
- **No director engine, no publish kit, no story-arc tool** —
  it is a kit plus a skill, not a pipeline with analysis.

### Ideas we could adopt (in our own words)
1. **Name the approval gates and put them in order.**
   Add to `SKILL.md` a short gate list — script approved, voice
   listened to, look-dev stills approved, final render — and make
   each one a named stop, as this project does.
2. **Ship a finished example with its QA report.** Once the Red
   Button Short is built, keep its script, cue notes, shots, and
   QA report in the repo as the example, the way this project
   ships two finished episodes.
3. **A composed fallback music bed.** Add to `blender/SETUP.md`:
   if there is no licensed music bed, use a simple original bed
   made in code (or silence + sound effects), and never ship a
   copyrighted track found online.

---

## 6. beta-version-blox-studio — ezpeezee / BetaVersionHQ

- Link: https://github.com/ezpeezee/beta-version-blox-studio
  (repo now lives under BetaVersionHQ; the task brief's
  `ezpeezee/` path still redirects to it)
- Licence: MIT.

### What it does
Turn an idea, or the builder's own script, into a vertical blocky
3D animated short with Claude Code and Blender. The pitch is
"no downloads, no rigs to buy": characters are built entirely in
code — walk, talk, point, cheer, panic — with 12 faces and
lip-sync; worlds are built from the script, with ten presets
(bedroom, classroom, store, park, and more) or any place Claude
writes from 50+ code-built props, with free CC0 textures and sunny,
storm, and night lighting.

- **Voice:** free Kokoro text-to-speech reads the script, or the
  builder brings a recording. Every caption and mouth movement
  lands on its word. Different characters can have different
  Kokoro voices. If a recording is brought instead, it is kept
  with a word-timing file, and shots stretch to fit the voice.
- **Shots:** Claude writes a shots file — the cast and one line
  per shot. A single runner command runs shots, voice, compile,
  and stills; the same command with render/post arguments does the
  full render and the MP4.
- **Look first:** one still per shot comes first, and a check
  makes sure no two characters overlap. Blender renders frames on
  several processes at once.
- **Camera and effects:** 16 camera framings, pushes and
  crash-ins, rain clouds over heads, lightning, smoke.
- **Ready to post:** a 9:16 video at 30 fps, with sound effects
  and a music bed made in code.
- **Test first:** a 10-second test project builds a street, two
  characters, and five shots, reads the lines aloud, renders about
  300 frames, and writes a 10-second 1080×1920, 30 fps MP4 in
  about 3–5 minutes on an NVIDIA GPU. Setup is a few minutes once
  the tools are installed.
- **Known limits, stated on the page:** things do not move (an
  object a story needs is built as a blocky model but stands
  still; anything that has to act is a blocky person for now);
  people only — no animals, creatures, or robots as actors yet;
  a small set of effects; no automatic overlap check for added
  objects (the builder checks the stills sheet); English voices
  only for the built-in voice; slow on CPU.

### What it does better than our v2
- **Free voice, built in.** v2's voice step assumes a paid
  ElevenLabs voice or a recording; this project's default is a
  free local voice, which removes the first paid dependency.
- **No rig download at all.** v2 depends on the Roblox Starter
  Rigs pack; this project builds characters in code, so setup is
  just Blender, Python, FFmpeg, and the kit.
- **A 10-second test render.** v2's "build one shot first" advice
  is the same instinct, but this project ships a ready-made test
  project with a known result.
- **Shots stretch to fit the voice.** v2 cuts shots to word
  timings; this project also lets a shot stretch when its line is
  longer than planned, which is more forgiving.

### What it does worse / what is missing
- **Objects cannot act, and there are no animals or creatures.**
  v2's Red Button climax is a sky turning red — an effect, not an
  actor — so this limit matters less for Red Button, but it would
  matter for a creature story like the SensBlox examples.
- **Code-built characters, not real Roblox rigs.** The look is
  "blocky like Roblox", not Roblox rigs; v2's Blender + Starter
  Rigs path is closer to the real thing.
- **English-only built-in voice**, and slow on CPU.
- **No SensBlox formula and no director/story-arc analysis.**

### Ideas we could adopt (in our own words)
1. **A free local voice as the default, with a paid voice as an
   upgrade.** Add to `blender/SETUP.md`: try a free local
   text-to-speech voice first (with per-character voice choices),
   and only use a paid voice if the free one does not sound right.
   Keep the word-timing file either way.
2. **A 10-second test project.** Add to `CHECKLIST.md` a named
   test: a street, two characters, five shots, voice, and a
   10-second MP4, run before the Red Button build, with a known
   expected result.
3. **Shots stretch to fit the line.** Add to `SKILL.md`: if a
   line runs longer than its shot, stretch the shot — do not speed
   up the voice to fit it.

---

## 7. Kreelux — "How Xenost Makes $85K–$252K/Month: Roblox Story Shorts with Claude + Blender"

- Link: https://kreelux.com/resources/roblox-story-shorts-claude-blender
- Licence: **none stated on the page.** The page describes its
  files as free to download. Do not copy its files, scripts, or
  prompts; use the ideas below in our own words.
- Note: this is a resource page and guide, not a GitHub repo.
  It is the Xenost version of the same workflow as the SensBlox
  tutorial v2 is based on
  (https://www.youtube.com/watch?v=Aghs7MBdv6M).

### What it does
A step-by-step rebuild of the Xenost format: Roblox story Shorts
made with Claude building everything inside Blender. The page's
claims: Xenost started posting 45-second Roblox story Shorts in
July 2026 and, four months later, had 1.6 million subscribers and
1.31 billion views in the last 28 days, at an estimated
$85K–$252K a month. Cost is put at about $26 a month (Claude Pro
plus an ElevenLabs starter plan); time is a weekend for the first
Short, then much faster.

- **The 7-beat formula.** Across the channel's 15 most-viewed
  Shorts (14M–42M views each, per the page), the shape is always
  the same seven beats: the title as the first line, a proof gag,
  an escalation ladder of 3–5 situations, a deadpan roast line,
  one huge set-piece, a twist where someone ordinary flips
  everything, and a one-line button. About 44 seconds, 217 words,
  a new shot every 1.2 seconds. The page's rule: copy the
  structure, never the story.
- **Your story.** Pick one power and give it a rule with a limit;
  pick 6 or 7 people everyone knows (a parent, a teacher, a bully,
  a coach); each one gets four beats (setup, the power, the payoff,
  a reaction); make each one bigger than the last, put one where
  the power fails, and end on a question.
- **The voice trick.** A narrator voice is read at normal speed,
  then sped up to 1.5× and raised in pitch by about 45%, turning
  about 72 seconds of speech into about 48 seconds with the fast,
  high narrator voice these channels use. Word timings are taken
  before animating, so every cut and every face change lands on a
  word.
- **Characters.** Every character is a copy of the Blocky rig,
  with the HD faces from the Starter Rigs pack. Clothes come from
  the Roblox catalogue by asset ID, copied from the item's link;
  official Roblox items work best. The page warns to check the
  contact sheet before saying yes, because an ID expected to be a
  shirt can turn out to be hair, and never to re-upload the rigs,
  faces, or catalogue files.
- **Worlds.** Seven locations in one Blender file. Sketchfab
  models (downloadable, CC Attribution or CC0 only, so they can be
  monetised) plus Poly Haven trees, grass, ground textures, and
  skies (CC0, no account needed). The Sketchfab token goes in a
  text file in the project folder, never pasted into a chat.
- **Animation rules.** Start with the first 10 seconds only and
  get them right, then do the rest. Three rules, said in plain
  words every time: whoever the voice talks about is on screen;
  every face is visible (no backs of heads, nothing in front of
  them); nothing passes through anything (feet on the floor,
  seated on the seat).
- **Camera.** Do not let the agent guess camera angles; make it
  test them (the page shows a camera-testing step).
- **Render settings (as listed on the page).** EEVEE engine, 24
  samples, ray tracing on, AgX colour with a medium-high-contrast
  look, 1440×2560 or 1080×1920 at 24 fps, PNG frames with
  overwrite off and placeholders on, texture limit 2048. Pink
  frames mean missing textures — fix the file paths before the
  full render. Close every game while rendering; keep the computer
  plugged in and sleep set to never.
- **Finish.** One-word captions (white, bold, all caps, 13–15%
  from the top, never over a face), a whoosh on every cut, a boing
  on every use of the power, and the voice at −14 LUFS.
- **Monetisation note.** YouTube Shorts ad revenue via the
  Partner Program (1,000 subscribers + 10 million Shorts views in
  the last 90 days), the Shorts Monetisation Module, and AdSense;
  the creator keeps 45% of their share of the Creator Pool. The
  page also notes a coming rule: from February 2027, 10 million
  Shorts views in the last 90 days, every month, to keep earning.
  Its advice: turn every hit into a Part 2, Part 3, up to Part 8.

### What it does better than our v2
- **A second, different formula to compare against.** v2 has the
  SensBlox shape (rule, town, different person, twist, flip);
  Xenost's shape is a 7-beat escalation ladder with a proof gag, a
  roast, and a set-piece. Having both lets v2 say which shape a
  story is using, instead of forcing every story into one shape.
- **The voice-speed trick, spelled out.** v2 says "do not speed
  up the voice"; this page says the fast, high voice *is* the
  sound of the format, and gives the exact speed and pitch change.
  That is a real disagreement v2 should resolve deliberately, not
  by accident.
- **Render settings are concrete.** v2 (before the 9 Dec 2026
  correction) listed Cycles / 30 fps / 128 samples as a starting
  point; the verified tutorial render is EEVEE / 24 fps, with
  the samples value unresolved (16 vs 64) — see `FORMULA.md` §4.
  This page lists a complete EEVEE setup, which is faster to render.
- **"First 10 seconds only" is a named rule**, and the three
  plain-word animation rules are easier to check than v2's longer
  list.

### What it does worse / what is missing
- **It is a guide, not a skill or a kit.** No skill file, no
  engine, no tests — v2 at least has a skill file and a checklist.
- **Income and view figures are the page's claims**, not verified
  here, and the Xenost numbers are far larger than the SensBlox
  numbers v2 studied — do not quote either as fact without
  re-checking.
- **No bug check, no director pass, no publish kit**, and no
  handling of a 60-second cliffhanger like Red Button (its format
  is ~44 seconds with a button ending, not a cliffhanger).
- **EEVEE vs Cycles is a trade-off, not a win.** EEVEE is faster;
  Cycles gives different lighting quality, which v2 would want
  for the red-sky climax — but the verified tutorial render
  is EEVEE, so v2 follows that.

### Ideas we could adopt (in our own words)
1. **Add the 7-beat shape to `FORMULA.md` as a second formula.**
   Keep the SensBlox shape as the default for "In this town"
   stories, and add the escalation-ladder shape (title as first
   line, proof gag, 3–5 escalating situations, roast, set-piece,
   twist, one-line button) as the alternative for power/rule
   stories. Note which shape Red Button uses and why.
2. **Resolve the voice-speed question deliberately.** Add a short
   note to `SKILL.md`: either keep the narrator at natural speed
   (v2's current rule) or adopt the fast/high voice deliberately
   with a stated speed and pitch change — and record which one was
   chosen for Red Button, with a reason. Do not drift between the
   two.
3. **A "first 10 seconds only" milestone in `CHECKLIST.md`.**
   Build and approve the first 10 seconds before animating the
   rest, and add the three plain-word rules (talked-about person
   on screen; every face visible; nothing passing through
   anything) as a check on every shot.

---

## Ideas to adopt in v2 (in priority order)

1. **A named bug-check pass that stops the build.** From snx and
   nocodehack: a short explicit list (limbs in walls, people in
   trees/cars, camera behind a fence, wrong clock, wrong face,
   feet off the floor, hands not touching what they hold) with a
   pass/fail report, run before any render. Add to `CHECKLIST.md`
   as Gate 5, and to `SKILL.md` as a step.
2. **A moving draft preview before the full render.** From
   roblox-style-video and nocodehack: a low-quality moving preview
   of the whole Short (flat or low-resolution), watched end to end
   before the post-ready render. Add to `SKILL.md` between the
   stills check and the render.
3. **Named approval gates, in order.** From rblx-animates:
   script approved → voice listened to → look-dev stills approved
   → final render. Put the list at the top of `SKILL.md` and make
   each gate a named stop in `CHECKLIST.md`.
4. **"First 10 seconds only" as the first build milestone.**
   From Kreelux and BetaVersion: build, voice, and approve the
   first 10 seconds (or a 10-second test project) before the rest
   of the Short. Add to `CHECKLIST.md`.
5. **A camera-move vocabulary and concrete minimums.** From snx
   and FadhilHumam: named moves (steady push-in, slow creep, fast
   push on a beat, quick whip), a minimum distance from a face, a
   field-of-view range, and "two zoom-ins in a row must come from
   different positions". Add to `FORMULA.md`.
6. **A machine-readable story file.** From FadhilHumam and
   nocodehack: a simple story-data format (scene, shot, camera
   start/end, character, pose, face, prop) next to the prose shot
   list in `scripts/`, so shot lengths and camera/face coverage can
   be checked automatically later.
7. **A tension-curve check.** From roblox-style-video: after the
   script, sketch tension over time, mark the twist, the strongest
   moment, and any stretch over ~20 seconds with nothing new, and
   fix the script before animating. Add to `CHECKLIST.md`.
8. **A counted director pass — two rounds minimum.** From
   FadhilHumam: look at every shot, fix, re-import/re-render the
   stills, look again. Change the stills check in `CHECKLIST.md`
   from one pass to two.
9. **Free local voice as the default, paid voice as an upgrade.**
   From BetaVersion: try a free local voice first (with a different
   voice per character), keep the word-timing file either way, and
   only pay for a voice if the free one does not sound right.
   Add to `blender/SETUP.md`.
10. **Shots stretch to fit the line; the voice is never sped up
    to fit a shot.** From BetaVersion, with the Kreelux
    disagreement noted: resolve the voice-speed question in
    `SKILL.md` (natural speed, or a deliberate fast/high voice
    with stated numbers — one or the other, recorded for Red
    Button), and stretch a shot when its line runs long.
11. **A second story shape in `FORMULA.md`.** From Kreelux: add
    the 7-beat escalation shape as an alternative to the SensBlox
    shape, and note which one Red Button uses.
12. **A publish kit.** From roblox-style-video: after the render,
    make a cover frame, posting copy (title options, description,
    hashtags), and a final file check (loudness, silence, frozen
    frames, readable face in the opening, captions not covering
    faces). Add as a final step in `SKILL.md`.
13. **Four quality tiers.** From nocodehack: draft (flat,
    minutes), preview (real lighting, low resolution),
    post-ready, and a note about cloud rendering later. Red
    Button's first build should aim at preview, not post-ready.
    Add to `blender/SETUP.md`.
14. **A setup check at the start.** From snx and nocodehack:
    before any story work, list what the machine has and what is
    still missing, with links. Add as Step 0 in `SKILL.md`.
15. **Keep a finished example with its QA report.** From
    rblx-animates: once Red Button is built, keep its script, cue
    notes, shots, and QA report in the repo as the worked example.

## What v2 should NOT adopt

- **AI-video final clips** (roblox-style-video's default finish):
  v2's whole point is real Blender renders; do not reintroduce
  generated clips as the final step.
- **Manual OBS recording of a Studio viewport**
  (FadhilHumam's finish): useful as a reference, but v2 renders
  frames directly from Blender.
- **Copyrighted music beds** (rblx-animates' channel default):
  use a licensed bed, a recording of your own, or a composed
  original bed — never a track found online.
- **Copying any of these projects' code, prompts, or
  transcripts.** The ideas above are paraphrases. If v2 ever
  borrows a mechanism (for example a bug-check list), write it
  in v2's own words and credit the source by link, as in the
  table above.

## Sources (checked 2026-12-09, page text only — no repos cloned, nothing installed)

- https://github.com/Stupi9/snx-style-skills
- https://github.com/yuzhang-zhong/roblox-style-video
- https://github.com/FadhilHumam/roblox-shorts-cutscene
- https://github.com/nocodehack/nocodehack-roblox-engine
- https://github.com/Harishisonline/rblx-animates-skill
- https://github.com/ezpeezee/beta-version-blox-studio
  (now under BetaVersionHQ)
- https://kreelux.com/resources/roblox-story-shorts-claude-blender
- https://www.youtube.com/watch?v=Aghs7MBdv6M
  (the SensBlox tutorial v2 is based on; see `README.md`)
