# Other Roblox Shorts repos — research notes

**Date researched:** 2026-12-09 (pages crawled 2026-12-09 ~12:22–12:23 UTC)
**Method:** Public GitHub README / SKILL.md / reference pages only, via `browser.open` and
`browser.search`. Paraphrased throughout — no code or prompts copied verbatim, nothing cloned,
no ZIP downloaded.
**Scope:** The five repos named in the task. CocajolaOffical/town-story-engine is *not* re-researched
here; it remains our primary filesystem shape (see "Our engine" below).

## Our engine, for comparison

- `~/workspace/roblox-shorts-engine/` — Node + three.js, code-rendered, so a text-only model can
  render with no Blender / Roblox Studio required. 1080×1920, 24 fps, SensBlox formula
  (10 beats, ~2 min / ~410 words, one camera per shot, cuts on Whisper timings, EEVEE-style
  framing, big white word captions with black outline).
- Filesystem shape mirrors Cocajola: per-story folders with a plan file, avatars as small JSONs,
  `audio_tools`, `rbx`, `blender`, `tools`, `.claude/skills`, `make_video.py` / `setup_check.py`
  equivalents in our Node form (`engine/`, `assets/*.mjs`, `audio/`, `templates/`, `examples/`).
- Current stack (from `package.json`): Node ≥ 20, `three` 0.170, `@napi-rs/canvas`, ffmpeg
  preview/export. Keep this core. Ideas below are judged against it.

**Star / size figures are snapshots from the crawl above, not live guarantees.** Where two
sources disagreed (e.g. star counts a day apart), the figure from the direct GitHub page open
is used.

---

## 1. hackerlolord/roblox-shorts-skill-suite

- Repo: https://github.com/hackerlolord/roblox-shorts-skill-suite
- Snapshot: 24 stars, 3 forks, 14 commits, created 2026-11-27. README ~13,091 bytes (per task).
  Root: `LICENSE`, `README.md`, `Roblox Shorts Skill Suite Ver 1.0.zip` (11,022,846 bytes —
  same size as the user's original ZIP), `assets/`, `docs/img/`, `skill/`.
- Licence: **MIT** ("use it, edit it, make money with it", per README).
- **Caution, recorded not adopted:** third-party skill indexes flag this repo with
  high-severity scanner signals and one blocks installation; the user's own ZIP from this
  lineage had already failed safety checks in earlier work. Treat it as a *structural*
  reference only. Do not import or run its code blindly, and do not re-extract the ZIP.

### How it makes a Short
- No Roblox Studio, no Blender, no code, no API keys, no paid plan — that is its headline promise.
- The picture is drawn in code by a bundled three.js engine. One sentence in → agent writes
  ideas → user picks one → full script approved → video plan → stills checked → voice/sound →
  MP4 out. A one-sentence change request rebuilds the video.
- First run installs Node (user-local, no admin), three.js, a browser and ffmpeg (~400 MB).

### File layout / skill structure
- The ZIP (and the `skill/` folder in the repo) holds a small doc set plus a working renderer:
  a main instruction file, then companion docs for story shapes, finished example scripts,
  pacing/shots/acting/captions/sound, and a characters/worlds/kits/effects/checks reference.
- The renderer template is split into one-click setup, a voice-import/timing module, a
  render module (stills, checks, final video), a free-kit/model fetcher, a blocky 3D engine
  library, example scenes, an audio folder (music, sound-effect planner, sound kit), fonts
  and ground/sky/tree textures, plus per-OS Node installers.
- Install path is deliberately ZIP-first: upload the ZIP whole into an agent and let the
  agent's skill installer handle it; do not unzip by hand.

### Voice / audio
- Three free routes: local Kokoro text-to-speech, Google AI Studio voice in the browser, or
  the user's own WAV/MP3. No key is pasted into chat.
- Music bed plus a planned, timed sound-effect layer (whooshes, hits, pops, reactions) and
  word-by-word captions.

### Character / asset approach
- Block avatars with pixel faces that lip-sync to the narration.
- Procedural worlds — suburbs, meadows, plazas, city streets, rooms — or a place built from
  a free 3D kit (the README mentions roughly 55 themed kits).
- Ambient life: walking background people, driving cars, magic, jumps, falls, crashes,
  camera moves.

### QA / preview
- Stills are built and checked *before* rendering: framing, empty shots, clipping, stuck
  characters, repeat places. An optional live browser preview with sound is offered.
- Every finished video is archived and the next one gets a new seed, cast and place; the
  skill refuses to quietly remake the same town.

### Story shapes (its own contribution)
- Five built-in shapes, described as measured on viral shorts of 25–120 s: a rule that
  becomes the rescue tool (60–100 s); a greedy character getting caught (90–110 s); a town
  afraid for the wrong reason (100–120 s); a newcomer breaking the rule (35–45 s); and a
  cliffhanger where the rule breaks the world (25–35 s). A user-supplied script is used
  word for word unless the user agrees to a change.

### Implementable ideas for us (in our own words)
1. **ZIP-packaged skill layout as a distribution model.** One instruction file + a few
   focused reference docs + a working template renderer, installable as a unit. We can
   mirror that *shape* for our own skill packaging without taking any of its code.
2. **Fresh seed / cast / place per video, enforced.** A small rule in the plan step — new
   seed, new cast assignment, new place variant each run, with finished outputs archived —
   stops accidental near-duplicates across a batch.
3. **Five-shape story menu as plan templates.** Short, named story shapes with a length
   band and a feel each, offered at intake, so a bare idea can be shaped before scripting.
   Our SensBlox 10-beat formula stays the spine; these shapes are intake shortcuts, not
   a replacement.

---

## 2. yuzhang-zhong/roblox-style-video

- Repo: https://github.com/yuzhang-zhong/roblox-style-video
- Snapshot: 14 stars, 4 forks, 38 commits, created 2026-11-23, current release v1.11.0.
  Root (per task, verified on the page): `.claude-plugin`, `.cursor-plugin`, `.github`,
  `CHANGELOG.md`, `CITATION.cff`, `LICENSE`, `README.md` (~24,686 bytes) + `README.zh-CN.md`,
  `agents/`, `assets/`, `docs/`, `examples/`, `llms-full.txt`, `llms.txt`, `package.json`,
  `plugin.json`, `references/`, `scripts/`, `skills/`, `templates/`, `tests/`.
- Licence: **MIT**.
- This is the most engineering-heavy of the five and the closest cousin to our engine.

### How it makes a Short
- Two modes. (a) **Short mode:** a 15-second short in four single-action beats — hook,
  action, twist, loop return — with a 4-shot storyboard. (b) **Director mode:** a plain-text
  script goes through a director script that chooses coverage, shot sizes, camera moves,
  blocking, pacing, transitions and sound, for 1–2 minute shorts. Example outputs cited:
  an 80-second, 33-shot subway short and a 45-second free-form cake short.
- The default path renders an **offline 3D animatic locally** (MP4/GIF) so framing, timing
  and chat bubbles can be checked *before* any paid generation. Optional prompt packs can
  then be sent to external video models (Kling, Seedance, Hailuo, Wan, Sora, Runway).
- The local renderer runs on Node 18+ with **zero npm dependencies** and needs no Studio
  install or video-model key; ffmpeg is only needed to package MP4/GIF. An optional
  Blender 4.2+ backend exists, but only for beveled meshes and per-shot keyframe stills —
  the animated cut always comes from the built-in renderer. A spec can also be exported
  as a runnable Roblox Studio script.

### File layout / skill structure
- One skill folder (`skills/roblox-style-video/`) with `SKILL.md`, `scripts/`, `references/`,
  `templates/` and `assets/` kept together; plugin manifests for Claude Code / Cursor /
  Copilot / Codex, plus `agents/`, `docs/` (including translations into 9 languages),
  `examples/`, `tests/` and CI skill validation.
- Named pipeline pieces, each a standalone Node script: a director (script → shot list),
  a preview renderer, a shot compiler (spec → model prompts), a drift checker, a story-arc
  analyser, a spring/bounce motion module, a scene-kit builder (props/sets/outfits from
  primitives), a clip assembler, a film-finish module, a publish-kit builder, and an
  avatar-spec builder.
- Twelve built-in classic story formats (obby runs, Brookhaven chases, hotel horror
  corridors, slapstick, etc.), each with a local animatic loop.

### Voice / audio
- **No named text-to-speech engine in the README.** Local previews come with synthesised
  sound so pacing, staging and proportions can be judged; the director also emits music
  and sound-effect cues. Voice itself is left to the external video-model path or to the
  user's own handling — do not assume Kokoro here. There is a pacing-and-audio reference
  doc in the repo. This is a gap relative to our engine, which already has an audio path.

### Character / asset approach
- Locked R6/R15 blocky proportions. The skill's stated problem is style drift: human
  fingers, Lego-style claws/studs, voxel-cube heads, rubbery limbs. It locks a set of
  visual invariants before writing motion, and ships six classic avatars and eight face
  decals, plus three-view character turnarounds.
- Acting is a first-class feature: the same subway scene is shown rendered twice, once
  plain and once with glances, a raised brow and a point, so the joke lands with sound off.
- Free-form building from primitives: props defined as stacked primitive parts, sets
  defined by sky/floor/wall, places as named positions, cast lines carrying outfit/face
  details, and hand-over beats for giving/dropping objects.

### QA / preview
- This is its strongest area. Checks include: a drift lint over prompts and rendered
  assets (geometry leaks, action overload, gaze/prop readability, thumbnail contrast,
  hook, establishing shots, jump cuts, shot variety, reading time, timing); a story-arc
  analyser that charts tension, the hero's fortune, turns and attention gaps as an SVG
  and as shot-list notes (advisory only — it never blocks a render or changes the spec);
  a publish-readiness gate (opening, pacing, places, shot mix, ending); and a publish kit
  (covers in 9:16 and 3:4 plus a clean one, the first 1.5 seconds as a strip, a contact
  sheet, posting copy per platform, and a delivery check of the finished file — format
  and colour tags, loudness, silence, black/frozen frames, a readable face in the opening,
  captions over faces).
- Quality profiles: draft (720p), standard, high, ultra (1080×1920, 24 fps, edge
  anti-aliasing from high up), each in a cinematic, clear or slightly-soft finish.
  Optional bounce motion: poses reached in a few frames with a small spring overshoot.

### Implementable ideas for us (in our own words)
1. **Director engine: script → shot list → render.** A plain-text script in, a structured
   episode/shot list out (coverage, shot size, camera, blocking, pacing, sound cues), then
   draft render, then delivery render. This maps directly onto our `templates/` +
   `engine/` split and is the single biggest fit.
2. **Drift lint + advisory story-arc check.** A pre-render lint that fails on geometry
   leaks and unreadable props/faces, plus a non-blocking tension/fortune chart that only
   advises where attention may drop. Both are cheap to add as a check script.
3. **Publish kit on every render.** Covers, first-1.5-second strip, contact sheet, posting
   copy and a delivery check (loudness, silence, black/frozen frames, opening face,
   captions over faces) written next to the finished MP4.

---

## 3. playlikemen/roblox-reels-skill

- Repo: https://github.com/playlikemen/roblox-reels-skill
- Snapshot: 17 stars, 6 forks, 8 commits, created 2026-11-26. Root: `.claude-plugin`,
  `LICENSE`, `README.md` (~10,093 bytes), `THIRD_PARTY_NOTICES.md`, `docs/`, `install.sh`,
  `skills/`.
- Licence: **MIT** (bundled skills keep their own licence files; see its third-party notices).
- This is the closest *architectural* match to our engine: three.js code render, no Studio,
  no AI video generator. It bundles MIT-licensed skills by laSenu, mromidev and fahniazz.

### How it makes a Short
- **three.js inside Remotion**, rendered on the user's own machine. No Roblox Studio and
  no AI video generator for the main skill. Node 20+, ffmpeg, Python 3.10+; no GPU needed
  (software GL). Eight skills in the repo; `roblox-reels` is the start-here one.
- Target: a 30–60 s narrated "In this town, …" reel, 110–150 words. A full worked example
  ("Hat Town", 42 s) ships as a template project: copy it, change the story, keep the
  machinery. Output in the example is 1440×2560 at 30 fps.
- One build script runs the whole chain in order: voice → word timing → sound mix →
  frame render → encode → captions → QA.

### File layout / skill structure
- `skills/roblox-reels/` holds the workflow doc, bundled audio assets, scripts
  (build chain, voice, word timing, mix, captions, contact sheets, QA), and templates
  (the full Hat Town example with a stills tool, plus a swipeable reels page with a
  seek-capable server). Sibling skills cover the Studio know-how, cartoon 3D shorts,
  captions as a standalone skill, Minecraft shorts/story, and 2D cutout tales.
- Install via Claude Code plugin marketplace, a copy script, or a per-skill ZIP for
  Claude apps.

### Voice / audio
- **The voice is the clock.** Local Kokoro text-to-speech, then faster-whisper word
  timings aligned to the script's own spelling. Target pace 3.5–3.8 words per second
  (210–225 wpm). Every cut, pop and face change is anchored to a specific spoken word.
- Sound: an event table of *synthesised* pops, dings and thumps on visible events, a
  music bed ducked under the voice, mastered to −14 LUFS, with a cue sheet as a deliverable.

### Character / asset approach
- Original blocky figures only — explicitly never Roblox logos, other creators' avatars,
  faces, scripts or videos. Drawn faces, toon shading with ink outlines, glide cameras.
- Look rules that read as hard-won: a character big and readable in the first second with
  the rule visible on them with sound off; one place, revisited, full of its own people;
  faces toward the camera (check every still for backs of heads); no static shot — every
  hold creeps in, glides eased, impacts get a short flip-kick; big expressions only at
  turning points, blinks and mouth movement only on quoted lines; comic stickers land on
  the word; a short chant/refrain returns at the climax and as the last beat.
- Vertical framing is called out numerically: at 9:16 the horizontal view is about half
  the vertical one, so a medium close-up needs a wider lens at a greater distance than
  intuition suggests, or the frame fills with forehead.

### QA / preview
- **Stills before rendering.** A stills tool renders chosen frames, a sheet script builds
  a contact sheet, the maker looks at the sheet, fixes everything in one pass, and only
  re-renders changed frames.
- QA script checks for black, white, frozen and pop frames, plus loudness. The QA report
  lists black frames (usually a camera inside a hat stack or wall, or an extra walking
  into the camera path). Render notes cover software-GL timeouts and falling back to a
  JPEG sequence encoded with system ffmpeg if the built-in encoder fails.
- Captions are a deliverable in three forms: burned in, plus a separate green-screen clip
  and an alpha clip. Two styles: one word at a time, or 2–3 words. White with black
  outline and hard shadow, key words in yellow, capitals centred at about 71.5% of frame
  height at about 3.2% of height, with a Shorts safe-zone check that must pass (narrower
  max width if it warns).

### Implementable ideas for us (in our own words)
1. **Word-anchored shot plan.** Every cut, pop and face change tied to a numbered spoken
   word, with one shot per 2–5-word phrase (about 1 s mean, none over 2 s except the
   opener). This is the concrete form of "cuts on Whisper timings" for our plan format.
2. **Stills sheet before full render + a small QA script.** Render a spread of stills,
   sheet them, fix in one pass; then an automated check for black/white/frozen/pop frames
   and loudness at the end of the build. Our preview step already renders frames — this
   turns it into a gate.
3. **Caption safe-zone check + separate caption clips.** A check that captions stay clear
   of Shorts UI, plus burned-in *and* standalone caption clips as outputs, so captions can
   be re-cut without re-rendering the picture.

---

## 4. bungrahman/muse-video-skills

- Repo: https://github.com/bungrahman/muse-video-skills
- Snapshot: 18 stars, 4 forks, 11 commits, created 2026-12-08, default branch `master`.
  Root: `LICENSE`, `README.md` (~8,644 bytes), `docs/`, `examples/`, `skills/`.
- Licence: **MIT**.
- The only repo here written **for Muse specifically** (not Claude Code). Seven skills,
  one per video format, sharing one quality system. Its guide is in Indonesian
  (`docs/PANDUAN.md`); the README is in English. Examples are real productions, mostly
  Indonesian village horror / slice-of-life, not "In this town" — the *process* is what
  transfers, not the content.

### How it makes a Short
- Code-driven pipelines per format: Three.js 3D scenes, Canvas 2D line art, Remotion
  motion graphics, and presenter-replacement edits. The Roblox skill (`/roblox`,
  `skills/roblox_video/`) is Three.js, code-rendered.
- Flow per skill: a coded intake checklist the user answers with short codes (or "gas"
  for all recommendations) → a scene table for longer videos → build → QC → a
  ready-to-post package. The motion-graphics skill alone adds five approval gates
  (story, character, storyboard, production, final QC), none skippable.
- Render pattern for the Roblox skill: a deterministic scene function of time, rendered
  through a headless browser with software GL, frames piped to ffmpeg. Reference speed
  quoted is roughly 0.65–0.8 s/frame at 720×1280 on their VM; repeated elements use
  instancing. Showcase Roblox examples are ~55 s at 720×1280, 30 fps.

### File layout / skill structure
- `skills/` holds seven self-contained folders, each a `SKILL.md` (some with a
  `skill.yaml`): roblox, stickman, motion graphics, onthel (low-poly bicycle village),
  hidup (living-world overlay), presenter replacement, colour-pencil. `docs/` holds the
  full usage guide; `examples/` holds one best production per skill.
- Install: copy the wanted skill folders into Muse's custom-skills directory
  (`~/workspace/custom-skills/`). Paths, webhooks and cast/voices inside are the original
  creator's and are explicitly marked as placeholders to adapt.
- The Roblox skill keeps standing assets as reusable modules: a locked lead-avatar
  builder, a camera-move library (12 named deterministic moves), and a cast roster file.

### Voice / audio
- Two voice standards, honestly documented. The default Muse speaking voice is used for
  narration/lead, with locked speeds per theme (slower for horror). For voiced dialogue,
  the approved free multi-voice source is Microsoft Edge TTS, with one male and one
  female base voice and per-character rate/pitch offsets so characters sound distinct.
  The skill is candid that a CLI quirk collapses picker voices to the one selected voice,
  so it states plainly in delivery that character voices are profiles, not distinct real
  voices. ElevenLabs was explicitly declined by the creator for now, with a switch
  trigger set at channel monetisation. The user's own recording is always an option.
- Music: theme-matched background music is **mandatory** in every video (CC0 or
  synthesised only, never commercial or ripped game audio), mixed roughly −18 to −25 dB
  under the voice, ducked or cut for 0.5–1.5 s before a climax/jumpscare so the sting lands.
- A sound beat map is listed per scene: pop on object pop-ins and dialogue bubbles,
  whoosh on transitions/fast camera moves, tick on build steps, ding on caption keywords
  and reveals, a success chime on non-horror payoffs (horror uses a sting and silence).

### Character / asset approach
- A locked cast roster: every named actor has one builder, one look, one signature
  accessory, and is recorded in a roster file; supporting actors are variants of the same
  box system. New actors are built once, saved, and reused exactly. Crowds are cheap
  duplicates with muted colours and idle loops only.
- A five-expression face set per actor (default smile, shock, fear, serious, sleepy),
  swapped as whole face textures at a beat's first frame — only eyes, brows and mouth
  change; identity features (glasses, headwear, facial hair) never change.
- First-person POV narration with voiced dialogue is the default format: the lead tells
  the story as "I", narration bridges into spoken dialogue, then narration resumes;
  dialogue lines stay short. A hook library (ban, oddity, question, number, payoff-first,
  climax-first) and an engagement library (specific comment question, keyword + number
  choice, choose-the-next-plot A/B, guess-the-continuation, save/share, follow) are
  built into the intake.

### QA / preview
- The shared quality system is the repo's main export, built from real production failures:
  1. **Asset Gate** — before the scene table is locked, a per-video checklist names every
     asset item by item (a named tree, not "trees") as present/missing; every missing item
     is built and verified on a read-back still *before* any frame renders. A missing
     asset found during/after rendering is logged as a gate failure, repaired, and only
     the affected shots are re-rendered.
  2. **Isaac Check** — anti-"looks AI" discipline: one locked character identity (never a
     multi-pose guessing sheet); the reference image wins over contradicting text; every
     beat names its camera as angle · lens · light ("cinematic" is not a camera spec).
  3. **Send Check** — materials, light, camera: no flat colours (every material gets
     noise/dirt/roughness variation); light must bounce (key + sky + a coloured bounce
     fill tinted by the nearby surface, faked with a tinted fill — never path-traced in
     this headless pipeline); camera at eye level looking *into* the space by default.
  4. **HIDUP overlay** — life between the big actions: breathing and blinking, reaction
     delays, ambient world motion, a breathing camera, three layers of living sound, and
     props that remember their state across beats. Its QC rule: watched with sound off,
     no 3 seconds may feel dead except a deliberate silence beat.
- Plus: a golden-ratio composition rule (subject on a phi grid line, moves ending on a
  phi-composed frame, verified with a grid overlay on stills); an object-focus rule (a
  named object or readable text gets a dedicated zoom beat ending with it large and
  legible, held ~1.5–2 s); a collision rule (movement paths route around solid props with
  visible clearance, proven in stills at the passing moments); and honest QC that
  separates technical checks from actually watching the result.

### Implementable ideas for us (in our own words)
1. **Asset Gate per video.** A per-story checklist file naming every character, expression,
   set piece, prop, voice profile, music bed and effect as present/missing, with every
   missing item built and still-verified before the scene plan locks. This is a small
   file plus a discipline, and it directly prevents our most common failure (rendering,
   then discovering a missing asset).
2. **Living-world overlay as a render layer.** Idle breathing/blinking, reaction delays,
   ambient motion, a subtly breathing camera and prop-state continuity across beats —
   implemented as a small set of always-on motion rules in the renderer, not per-scene
   hand animation. (Owner: renderer, with assets for the prop-state part.)
3. **Camera spec per beat + material rule.** Every beat in the plan names angle, lens
   (as a focal-length equivalent that sets field of view) and light (source, direction,
   hardness); every world material gets procedural noise/dirt/roughness variation and a
   coloured bounce fill, while character identity colours stay exact. (Owner: renderer.)

---

## 5. laSenu/roblox-in-this-town

- Repo: https://github.com/laSenu/roblox-in-this-town
- Snapshot: 150 stars, 34 forks, 1 commit, created 2026-11-20 — by far the most starred
  of the five. Root: `LICENSE`, `README.md` (~6,105 bytes), `SKILL.md` (~10,175 bytes),
  `references/`.
- Licence: **flag a discrepancy.** The README says MIT; GitHub's repo metadata lists the
  licence as Other / NOASSERTION. Treat the text as MIT only if the `LICENSE` file itself
  is confirmed; until then, take its *measured numbers and workflow ideas*, not its files.

### How it makes a Short
- **Claude drives Roblox Studio itself over MCP.** It builds the places, dresses the
  characters, plans every camera move to the spoken words, renders the video frame by
  frame in Studio, and adds voice and captions. No AI video generator is involved;
  everything on screen is real Roblox, made by code the user owns.
- Needs Claude Code, Roblox Studio with its built-in MCP server, Python 3.10+ and ffmpeg;
  tested on Windows. While frames render (15–35 minutes per video), Studio must stay
  visible on screen — a covered window gives empty frames.
- This is the **only** Studio-driven repo of the five, and therefore the one whose
  *rendering* method does not fit our engine. Its staging, measurement and QA ideas do.

### File layout / skill structure
- Knowledge, not a template: one `SKILL.md` (principles, what is fixed vs free, workflow,
  token/time budget) plus eleven reference docs — style menu, viral patterns, story,
  directing, camera/shots, world/light, characters/faces, animation/effects, pipeline,
  troubleshooting (~75 solved pitfalls), film craft.
- The skill gives no ready-made code, characters or maps. In a first session Claude builds
  the user's own small toolkit (Studio connection, place builders, characters, face set,
  camera, render loop, voice, assembly, quality report), then writes a one-page command
  sheet for it. One video = one fresh chat; plan place by place.

### Voice / audio
- A free local text-to-speech voice or the user's own recording. The spoken words become
  the clock of the whole video: script → voice → word times → every event anchored to a
  spoken word.
- Measured baseline from viral hits: narrator lively at 3.5–4.7 words per second, no pause
  over 0.8 s, median pitch roughly 170–213 Hz (a flat eerie narrator is a style choice,
  not an accident). Overall level about −14 to −16 LUFS, music or room sound 8–12 dB
  under the voice, effects on visible events.

### Character / asset approach
- Real Roblox R6 characters dressed by code. One recurring hero per channel with a single
  signature look (a cap, one-colour hoodie with one emblem), the same in every video;
  side roles read from one piece (chef hat, police cap, top hat). Faces are simple and
  readable (dot/oval eyes, strong brows, simple mouth); each character's default face is
  its personality, and big expressions are reserved for turning points.
- Places are built from good Creator Store kits, used safely (scripts stripped before use),
  with props that tell the story and text in the world (signs, calendars, clocks, phone
  screens). Every place has its own people doing what the place is for, plus walkers and
  cars outside. One mood light per place; one colour world per place.

### QA / preview
- **Look before you show.** Stills of every camera position, the first 3 seconds as a
  0.25-second strip, faces at full size. The camera inside a tree/wall/person and faces
  turned away are named as the most common failures.
- **One place first.** Build and render place 1 only (5–15 s), get the user's yes, then
  the rest. Measure composition (people in frame, close-up share, field of view) from
  the plan in seconds, before a long render finds the problem.
- **Measured viral baseline** (November 2026, 12 hits at 0.2–5.6 M likes vs 5 weak videos
  at 2–40 k likes — small samples, read as tendencies, not laws): a character big, sharp
  and readable by 1.5 s (11 of 12 hits, 0 of 5 weak); the rule visible on that character
  with sound off; open at medium distance (head 10–15% of frame height) or close and
  pull back within ~1 s; few places revisited from new angles (about half to five-sixths
  of cuts stay in the same place); shot length median 1.4–2.6 s, one visible change per
  sentence; mixed shot sizes; a player-camera look (wide lens, often above head height,
  place and people in frame; two or more people in a quarter to three-fifths of shots);
  captions in every hit, every word in sync, stressed word in yellow; length follows the
  story, median ~100 s. The author stresses the story decides — the same channel got
  140 k likes for one story and 5.5 k for the next with the same look.
- Time budget from the author's runs (toolkit built): a 74-second video with 4 places and
  46 shots took 30 minutes to the approved first place and 76 minutes total, 32 of them
  rendering.

### Implementable ideas for us (in our own words)
1. **Measured baseline as QA thresholds.** Turn the viral-pattern numbers into checks in
   our QA step: readable character by 1.5 s, rule visible with sound off, head-height
   band for the opening, share of cuts staying in the same place, shot-length band,
   people-in-frame share, captions in sync. Our renderer can measure most of these from
   the plan + frames without Studio.
2. **Place-first approval gate.** Render and approve place 1 (5–15 s) before the rest —
   the same "look before you show" idea as the stills sheet, applied to a moving clip.
   (Owner: renderer.)
3. **Stills discipline: every camera + first-3-seconds strip + faces at full size.**
   A concrete stills checklist for the pre-render gate, replacing vague "check the stills".

---

## Comparison table

| Repo | Engine type | Preview / QA | Voice | Assets | Licence | Best idea for us |
|---|---|---|---|---|---|---|
| hackerlolord/roblox-shorts-skill-suite | three.js code render (bundled template); no Studio/Blender | Stills checked pre-render (framing, empty, clipping, stuck, repeat place); optional live browser preview | Kokoro local, Google AI Studio, or own WAV/MP3 | Block avatars, pixel faces, lip-sync; procedural worlds / ~55 free kits; NPCs + cars | MIT | ZIP-packaged skill layout + fresh seed/cast/place per video |
| yuzhang-zhong/roblox-style-video | Node, zero-dep local 3D renderer (offline animatic); optional Blender stills + Studio export; prompts to AI video models optional | Offline MP4/GIF animatic; drift lint; story-arc SVG (advisory); publish kit + delivery check | Synthesised sound in previews; no TTS named in README; voice left to external path | Locked R6/R15 proportions; 6 classic avatars, 8 face decals; free-form props/sets from primitives | MIT | Director engine (script → shot list) + drift lint + publish kit |
| playlikemen/roblox-reels-skill | three.js inside Remotion; software GL, no GPU; no Studio/AI video | Stills sheet before render; QA script (black/white/frozen/pop, loudness); build-chain report | Kokoro local + faster-whisper word times; voice is the clock (3.5–3.8 wps); −14 LUFS | Original blocky figures, drawn faces, toon + ink outlines; Hat Town template | MIT | Word-anchored shot plan + stills-first gate + caption safe-zone check |
| bungrahman/muse-video-skills | Three.js code render via headless browser + ffmpeg (Roblox skill); also Canvas 2D / Remotion formats | Asset Gate checklist; Isaac + Send checks; HIDUP living-world QC; watch-with-sound-off rule | Muse default voice for narration; Edge TTS (male/female + rate/pitch per character) for dialogue; music mandatory, CC0/synth only | Locked roster + builders; 5-expression face sets; location kits reused across episodes | MIT | Asset Gate + HIDUP overlay + angle·lens·light per beat |
| laSenu/roblox-in-this-town | **Roblox Studio driven over MCP** — real Roblox, frame-by-frame in Studio | Stills per camera; first-3-s strip; composition measured pre-render; place-1 approval; quality report vs measured numbers | Free local TTS or own recording; voice is the clock (3.5–4.7 wps); −14 to −16 LUFS | Real R6 dressed by code; recurring hero; Creator Store kits (scripts stripped) | MIT per README, **Other/NOASSERTION per GitHub metadata — verify LICENSE file** | Measured viral baseline as QA thresholds + place-first approval |

---

## What fits our Node / three.js core — and what does not

**Fits directly (adopt):**
- yuzhang's director engine, offline preview, drift lint, publish kit.
- playlikemen's word-anchored timing, stills-first gate, QA script, caption safe-zone
  and separate caption clips.
- bungrahman's Asset Gate, HIDUP living-world rules, per-beat camera spec, material
  variation + coloured bounce fill.
- hackerlolord's skill-packaging shape and per-video freshness rule.
- laSenu's measured numbers — as thresholds and checklists, not as a rendering method.

**Does not fit our core (do not adopt as the renderer):**
- laSenu's Studio-over-MCP staging and Studio render loop. It needs Roblox Studio,
  a visible Studio window, and Windows-tested MCP plumbing. Note as an **optional
  Blender path only** in our engine (we already carry a `blender/` folder for that);
  never as the default for a text-only model.
- yuzhang's external AI-video prompt packs (Kling / Seedance / Sora / Runway). Useful
  as an optional export, not as our render path — our whole point is code rendering
  with no video-model credits.
- playlikemen's Remotion dependency. We already render three.js headlessly in Node;
  adopting Remotion wholesale would add a heavy framework for ideas we can take as
  workflow and QA rules instead.
- bungrahman's Muse-voice / Edge-TTS Indonesian character profiles as literally written.
  The *idea* (locked per-character rate/pitch profiles, honest labelling of TTS limits)
  fits; the specific voices and language do not transfer to our English narrator.
- hackerlolord's browser-based live preview and ~400 MB first-run install (Node +
  browser + ffmpeg). Our headless preview already covers the need more cheaply.

---

## Prioritised list — the 3–5 ideas to actually implement

### 1. Director engine + offline preview + drift lint (from yuzhang) — Owner: renderer
Highest value, best fit. A script in → a structured shot list out (coverage, shot size,
camera, blocking, pacing, sound cues) → draft render → delivery render, with a pre-render
lint for geometry leaks and unreadable props/faces and a non-blocking story-arc note
(tension, hero's fortune, attention gaps). Add quality profiles (draft → ultra) and a
publish kit (covers, first-1.5 s strip, contact sheet, posting copy, delivery check) on
every render. This is the backbone the other ideas hang off.

### 2. Voice-is-the-clock + stills-first gate + caption safe-zone (from playlikemen) — Owners: audio + renderer
Second highest, and mostly already half-built in our engine. Lock the pipeline to:
voice first (Kokoro-style local TTS + faster-whisper-style word timings — our existing
`audio_tools/tts.py` + `audio/timings/`), every cut/pop/face change anchored to a numbered
spoken word, one shot per 2–5-word phrase; then a stills sheet that must pass before the
full render; then an automated QA pass (black/white/frozen/pop frames, loudness at −14 LUFS)
and a caption safe-zone check with burned-in *and* standalone caption clips as outputs.
Audio owns the timing chain and the mix (ducked bed, synthesised event SFX, cue sheet);
renderer owns the stills sheet, the QA script and the caption outputs.

### 3. Asset Gate + living-world overlay (from bungrahman) — Owners: assets + renderer
Best defence against our most common failure mode. Before a scene plan locks, write a
per-story asset checklist naming every item (character + expression set, set piece, prop,
voice profile, music bed, effect) as present/missing; build and still-verify every missing
item first. Assets owns the checklist file and the builders; renderer owns the gate (refuse
to render until the gate passes) and the HIDUP layer — breathing/blinking, reaction delays,
ambient motion, breathing camera, prop-state continuity — as always-on motion rules.
Fold in the Send Check as a renderer rule: no flat world materials (procedural variation),
coloured bounce fill, eye-level default camera; and the Isaac Check as a plan rule: every
beat names angle · lens · light.

### 4. Measured viral baseline as QA thresholds + place-first approval (from laSenu) — Owner: renderer
Cheap, high-signal. Encode laSenu's measured numbers as checks in our QA step (readable
character by 1.5 s, rule visible with sound off, opening head-height band, share of cuts
staying in place, shot-length band, people-in-frame share, captions in sync, stressed word
highlighted) and add the place-first gate: render and approve place 1 (5–15 s) before the
rest of the story. Do **not** take the Studio staging that produced the numbers.

### 5. Skill-packaging shape + per-video freshness (from hackerlolord) — Owners: renderer (packaging) + assets (templates)
Lowest effort, packaging only. Ship our skill as one instruction file + focused reference
docs + a working template renderer, installable as a unit (mirroring the ZIP layout, not
its code). Add the freshness rule to the plan step: new seed, cast assignment and place
variant per video, finished outputs archived, no silent remakes. Also adopt its five-shape
story menu as intake shortcuts under our SensBlox 10-beat spine — assets owns the shape
templates. **Do not import hackerlolord code** given the scanner flags and the earlier
ZIP safety failure; structure only, paraphrased.

---

## Gaps / cautions

- **No repo here solves voice perfectly for us.** playlikemen (Kokoro + faster-whisper)
  and hackerlolord (Kokoro / Google AI Studio / own audio) have the clearest free voice
  paths; yuzhang leaves voice to the external path; bungrahman's honest TTS-limits note is
  worth copying as a practice (never claim distinct character voices when profiles were used).
- **Licence hygiene:** four repos are cleanly MIT. laSenu's is ambiguous (README says MIT,
  GitHub metadata says Other) — verify its `LICENSE` file before reusing anything beyond
  ideas/numbers. hackerlolord is MIT but scanner-flagged — ideas only, no code.
- **Originality guardrails, repeated across repos:** original blocky characters, never
  Roblox logos or other creators' avatars/faces/scripts/videos; music/SFX CC0 or
  synthesised only; never upload images to Roblox without consent. Keep these in our skill.
- **Numbers are small-sample tendencies.** laSenu's viral baseline (12 hits vs 5 weak) and
  hackerlolord's "five shapes measured on viral shorts" are directional, not laws; re-check
  against recent hits before a series, as laSenu itself advises.
- **What none of these repos gives us:** a Blender path we can copy directly (yuzhang's is
  stills-only, hackerlolord/playlikemen avoid Blender, laSenu avoids it entirely). Our
  `blender/` folder stays an optional path, not the default.

## Sources (public pages read 2026-12-09)

- https://github.com/hackerlolord/roblox-shorts-skill-suite
- https://github.com/yuzhang-zhong/roblox-style-video
- https://github.com/playlikemen/roblox-reels-skill
- https://github.com/playlikemen/roblox-reels-skill/blob/main/skills/roblox-reels/SKILL.md
- https://github.com/bungrahman/muse-video-skills
- https://github.com/bungrahman/muse-video-skills/blob/master/docs/PANDUAN.md
- https://github.com/bungrahman/muse-video-skills/blob/master/skills/roblox_video/SKILL.md
- https://github.com/laSenu/roblox-in-this-town
- https://github.com/laSenu/roblox-in-this-town/blob/main/SKILL.md
- https://github.com/laSenu/roblox-in-this-town/blob/main/references/viral_patterns.md
