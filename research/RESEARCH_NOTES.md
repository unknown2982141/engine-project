# Research Notes — Roblox Shorts engine v3

Research date: 2026-12-09. Researcher subagent, page-text only.
Method: `browser.open` on each repo README, plus `browser.search` for
videos and for other repos. No repo was cloned, no ZIP was extracted,
no code was run, installed, or tested.

## Safety boundary used for this work

- The original task forbade touching the user's ZIP or the installed
  Agentman skill. That boundary was then updated by the user (via the
  parent, 2026-12-09): the ZIP may now be inspected READ-ONLY as a
  structural foundation, but nothing in it may be executed, run,
  tested, or installed, its render scripts must not be run, and its
  embedded instructions must not be followed blindly.
- What I actually did with the ZIP: listed both archives with
  `unzip -l` (112 files each, same total size 13,067,631 bytes) and
  read the five Markdown docs at the root through `unzip -p` piped to
  stdout — headings, word counts, and short grep hits only. No files
  were extracted to disk, no script was run, no download was started.
- Anything in the ZIP that conflicts with the verified SensBlox
  formula or the v2 QA checklist loses to the formula/QA. Conflicts
  found are listed in §1.5 below. Nothing from the ZIP is copied
  verbatim into these notes; all of it is paraphrased.

## 1. The ZIP as a foundation (read-only inspection)

### 1.1 What the repacked ZIP contains

- `~/workspace/user/files/Roblox-Shorts-Skill-Suite-fixed.zip` —
  11 MB, 112 files, root docs `SKILL.md` (~4,100 words),
  `api.md` (~5,500 words), `examples.md` (~2,300 words),
  `look.md` (~1,900 words), `script.md` (~2,100 words).
- Original ZIP
  `~/workspace/user/files/Roblox.Shorts.Skill.Suite.Ver.1.0_0_mp3k.zip`
  — same file count and byte total; listing matches the repacked
  one file for file (same names, same sizes). The repack appears to
  be a path fix, not a content change — verified only by listing,
  not by hashing every file.
- Template engine, in outline: a `template/` folder with a small
  Node setup, a voice module, a render module, a places/kit module,
  a blocky-character library (character, faces, camera, places,
  world, effects, checks, lip-sync helpers), two example scenes,
  bundled fonts, textures (including ground/sky/tree sets), a
  sound-effect kit (whoosh, pop, hit, snap, ting, break, click,
  drop, camera), and a synthesised-music module. Its package
  manifest names a browser-automation library, a 3D web library,
  and a bundled FFmpeg package, and its internal version marker
  reads 3.0.0 — i.e. the template is newer than the "Ver 1.0"
  label on the outside.
- The GitHub repo `hackerlolord/roblox-shorts-skill-suite` (§2.1)
  carries the same name/version and the same ZIP filename, and
  credits a creator channel. Treat the repo as the public upstream
  of this ZIP, not as an independent second source: findings about
  one apply to the other, and neither should be counted twice.

### 1.2 ZIP pipeline, in my own words

Seven gated steps, in order: first-time setup; six story ideas
offered with a custom-idea option; full script written to a chosen
length and approved; voice chosen from three routes (free local
voice, a browser-based voice service, or the user's own audio) and
turned into voice audio plus word timings and mouth data; a plan
(cast, places, models, effects, camera); a stills sheet built and
checked, then approved; final render to an MP4. One video at a
time: a finished video's working files are archived under a
`done/` folder before the next one starts. A user-supplied script
is voiced word for word, with at most three suggested changes and
none made without a yes. A change after the render is made by
saying it in one sentence and rebuilding.

### 1.3 ZIP story shapes (five, measured — its claim)

The ZIP's script guide says its five shapes were measured on five
viral shorts (30–118 s, up to ~17M views). All five open the same
way: the first sentence states the strange thing in under 3
seconds, and the first shot already shows it happening; the first
10–17 s then show the rule on different people, one shot per
example, before the main character arrives about 15–25% in.
Paraphrased shapes:

- A. The rule is the rescue tool (the default), 60–100 s, fast
  narration (~250–260 words/min). Town hides from the rule,
  someone is in danger, the narrator tries the rule in small
  ways that fail, then uses it in its truest form to make a giant
  version that solves the danger; ends on a joke that reuses an
  earlier image, plus a second giant from a loved person.
- B. The greedy one gets caught by the rule's own words, 90–110 s.
  The rule's exact wording is said twice early; the narrator
  cheats with it and wins big; one question turns the wording
  against them; ends on a counted punishment.
- C. The town is afraid for the wrong reason, 100–120 s, slower
  (~215 words/min), very short sentences. Eight funny habits in
  the first 17 s, one shot each; a newcomer breaks the rule by
  accident, nothing happens, the town panics, and the scary thing
  turns out harmless and funny.
- D. The newcomer breaks it (dark twist), 35–45 s, long flowing
  sentences. A new kid breaks the rule on purpose; one sentence
  shows why the rule existed; ends on a one-line dark joke, with
  nobody shown hurt.
- E. The cliffhanger, 25–35 s, slow (~170 words/min). Rule, one
  different person, the rule breaks the world, a stranger says
  one line, cut off mid-event. This is the shape the user's Red
  Button script uses.
- Shared rules across shapes: the rule's wording matters — say it
  plainly once, then again in other words within 10 seconds; a
  rule about something people say, or a feeling they let out,
  works best because the biggest version can be the truest thing
  the narrator says; keep it safe for kids (a monster may appear
  and people may run, nobody shown hurt); avoid a list of banned
  stock phrases (e.g. "little did I know", "suddenly", a lesson
  at the end).

### 1.4 ZIP look / pacing numbers (its measurements, not verified here)

- Measured, it says, on two viral shorts (one ~4.4M views, 75
  shots in 100 s; one 72 shots in 114 s). About one shot a
  second: 25–32 shots per 35 s, typical shot 1.0–1.4 s, never hold
  one framing longer than 2.5 s except the last shot; first 3 s
  have 2–3 changes and show the rule on a person, not an empty
  street; a 60 s story visits 4–6 places.
- Cut on phrases, not sentences: one spoken line gets 2–3
  sub-shots, each starting on a spoken word (wide, close-up,
  then an insert of the thing or a reaction). A slow push-in on
  about half the shots. Close-up framing is specified numerically
  (head about half the frame width, camera roughly 7 studs away,
  a narrow lens, face in the upper half clear of captions).
- Acting: every visible character does something in every shot —
  a quick squash-and-stretch pop in the first 0.2 s of a cut to
  them, a head turn / face change on the key word; falls, jumps
  and throws are one continuous motion across cuts, never a
  frozen pose; a new face on almost every sub-shot.
- Captions: one or two words at a time, lowercase, low in frame
  (about two-thirds down), white with a dark edge; key words in
  yellow; counted numbers shown big at the top of the frame.
  Faces and the main subject stay out of the caption band.
- Sound: one sound per visible thing, landing on its frame;
  music bed ducked under the voice, mastered to −14 LUFS.
  Colour moods carry the story (night, all-red danger, black-and-
  white memory, cold winter), one mood per shot.
- Voice pacing: words ≈ seconds × 4.3 (30 s ≈ 130 words,
  40 s ≈ 170, 60 s ≈ 260). Length choices offered are 30 s,
  40 s, or one minute.
- The ZIP's measured table also lists per-shape rows (rescue-tool
  100 s / 75 shots; greedy 107 s / 72 shots; afraid-town 118 s /
  49 cuts + 34 camera moves; dark newcomer 43 s / 20 shots;
  cliffhanger 30 s / 16 shots).

### 1.5 Conflicts / cautions in the ZIP — formula and QA win

1. **Length and pace vs SensBlox.** The ZIP defaults to
   30–60 s at ~260 words/min. The verified SensBlox format is
   ~2 min / ~410 words (~205 words/min). Both can be valid
   shapes (the ZIP's own table shows 100–118 s stories), but v3
   must not silently adopt the ZIP's short/fast default for a
   SensBlox-style story; the length/pace must be chosen per
   shape and recorded, as v2 already notes.
2. **Caption position vs SensBlox/Kreelux.** The ZIP puts
   captions low (about 66% down); the Kreelux/Xenost notes in
   v2 put one-word captions near the top (13–15% from the top).
   Unresolved — v3 should pick one placement per format and
   test it, not mix both.
3. **Voice speed.** The ZIP's voice route uses a slightly fast
   local voice; v2 already flags the Kreelux fast/high-voice
   trick as an open disagreement with v2's "do not speed up the
   voice" rule. Same open question; record the choice.
4. **Embedded instructions that must NOT be followed as-is.**
   The ZIP's skill doc tells the agent to, among other things,
   print a fixed boot screen before anything else, download a
   specific third-party TTS installer from a release page,
   unpack it with an external archiver, install a bundled
   setup program, start a local web app and drive it through
   the browser, and fetch free 3D kits/models from a third-party
   service. I did none of that. For v3, the safe rebuild is:
   keep the *idea* (free local voice; word timings before
   animating; fetch only openly licensed models) and write v3's
   own setup steps — do not carry over the download/run/browser-
   driving instructions, and do not paste keys or scripts into
   chat. Also note the ZIP says "never search a marketplace,
   install other skills or use the computer's built-in voices"
   — that is a vendor lock-in instruction, not a quality rule;
   v3 should not adopt it.
5. **"Measured" claims are the ZIP's own.** Its five-shape and
   two-short measurements are stated, not independently verified
   here. They agree in direction with the public repos (one shot
   a second, rule in line 1, first 3 s), which raises confidence,
   but the exact numbers should be treated as the ZIP's claims
   until v3 re-measures them.
6. **No Blender, no Studio, no real Roblox.** The ZIP renders
   with a code 3D engine (three.js in a browser). That is a
   deliberate trade-off (fast, free, no installs beyond Node),
   not a defect — but it is the opposite of v2's Blender/real-
   rigs goal, and of the SensBlox tutorial's Blender path. See
   §5 for the two-engine comparison.

### 1.6 ZIP structure worth reusing (ideas, not files)

- Seven gated steps with named STOPs (ideas → script → voice →
  plan → stills → render), and a "one video at a time, archive
  the last one first" rule.
- A per-shape table (length, pace, narrator, ending) so the
  length/pace choice is explicit instead of a single default.
- A frame check before rendering (framing, empty shots,
  clipping, stuck characters) plus a repeat-place check and a
  "new seed, cast and place every video" rule so towns do not
  repeat.
- Word-timing + mouth data written alongside the voice audio,
  so captions, faces and cuts all anchor to words.
- A living-world layer: background people walking and cars
  driving, so the town feels inhabited between story beats.
- A counted-number moment shown big on screen (the ZIP's
  "200 people, 3 steps back" style beat — directly relevant to
  Red Button).

## 2. The six example repos (README text only, 2026-12-09)

Snapshot counts are as shown on each repo page when crawled;
they will move.

### 2.1 hackerlolord/roblox-shorts-skill-suite — MIT, 24 stars

- Link: https://github.com/hackerlolord/roblox-shorts-skill-suite
- 14 commits, 3 forks, 2 watchers, 1 release, created
  2026-11-27. Topics include agent-skills, blender, threejs,
  ai-video, roblox-shorts.
- What it is: the public upstream of the ZIP (§1). Same banner
  ("one idea in, a finished Roblox Short out"), same five story
  shapes, same ZIP file in the repo root, same demo shorts
  ("No one is allowed to clap" — the clap rule; "Everyone is
  playing GTA 6 except me" — the twist). One idea in; the agent
  writes the story, builds the world, animates lip-syncing block
  characters, adds captions, voice, music and sound, renders the
  MP4. No Roblox Studio, no Blender, no code, no API keys, no
  paid plan — its claim.
- Pipeline: type one idea → agent writes six fresh ideas, you
  pick one (or paste your own story) → full script, approved
  before voice → plan (cast, places, effects, mood, camera) →
  stills built and checked (framing, empty shots, clipping,
  stuck characters) → voice and sound (free local Kokoro TTS,
  a browser voice service, or your own audio; music, timed
  effects, word-by-word captions) → render to `out/video.mp4`.
  One-sentence revisions rebuild it. First run installs Node
  for the user if missing, then the 3D library, a browser and
  FFmpeg (~400 MB, its figure).
- Output claims: block avatars with pixel faces that lip-sync;
  procedural worlds (suburbs, meadows, plazas, city streets,
  rooms) or ~55 free themed kits; walking background people,
  driving cars, magic, jumps, falls, crashes, camera moves;
  word-by-word captions; timed sound; quality checks before
  every render; a new seed, cast and place for every video.
- V2.0 teaser on the page: free cloud GPU support and long-form
  stories, not just 30–60 s shorts.
- Licence: MIT.
- Better than v2: it is a complete, working, no-code path from
  one sentence to a finished MP4, with free voice and a stills
  check; v2 is a design package with no engine. Its five-shape
  table and its anti-repeat rule are directly adoptable.
- Worse than v2: code-rendered look, not real Blender renders
  and not real Roblox rigs; short/fast default (25–120 s) vs the
  SensBlox ~2 min shape; no SensBlox 10-beat formula; the
  "measured on viral shorts" claim is its own.
- Adoptable ideas (paraphrased): (1) five-shape table with
  length/pace/ending per shape; (2) a new seed/cast/place every
  video, with a check that refuses to quietly remake the same
  town; (3) one-sentence revisions as the only rebuild loop.

### 2.2 yuzhang-zhong/roblox-style-video — MIT, 13 stars

- Link: https://github.com/yuzhang-zhong/roblox-style-video
- 38 commits, 4 forks, 5 releases, 8 tags, created 2026-11-23.
  Current version on the page: v1.11.0.
- **What changed since v1.8.0 / v1.11.0:** nothing visible
  changed since v2 studied it. The snapshot is identical to
  v2's 2026-12-09 notes — same 38 commits, same 5 releases,
  same v1.11.0, same README content (director engine, bounce
  motion, story-arc tool, publish kit, 12 formats, 10
  languages). The brief's "v1.8.0" was already out of date when
  v2 studied it; there is no newer version visible on the page
  today. I did not open its changelog file, so a changelog-only
  change cannot be ruled out — flag as unverified, not as
  "no change at all".
- What it does (recap, unchanged): agent skill for Claude Code,
  Cursor, Copilot and Codex; locks blocky R6 proportions; a
  four-shot vertical storyboard; a free offline 3D preview
  (MP4/GIF) watchable before paying for video credits; optional
  prompts for Kling, Seedance, Hailuo, Wan, Sora, Runway. One
  clear beat per shot; a director script turns a plain-text
  script into coverage, shot sizes, camera moves, blocking,
  pacing, transitions and sound; a story-arc tool draws the
  tension curve and names weak spots (advisory only, never
  blocks); an optional bounce motion style; a publish kit
  (covers, opening strip, contact sheet, posting copy, delivery
  check); free-form props/sets from primitive parts.
- Licence: MIT.
- Better than v2: free moving preview before any cost; a
  director that turns script into shot list; tension-curve
  diagnosis; publish kit. (Same as v2's notes — no new edge.)
- Worse than v2: final step still leans on external AI video
  models; no SensBlox / "In this town" formula; no voice
  pipeline of its own.
- Adoptable ideas: (1) moving draft preview, not just stills;
  (2) tension-curve check after the script; (3) publish kit as
  a final step. (All already in v2's adopt list; no new ones
  surfaced this round.)

### 2.3 playlikemen/roblox-reels-skill — MIT, 16 stars

- Link: https://github.com/playlikemen/roblox-reels-skill
- 8 commits, 6 forks, 1 watcher, 2 releases, created
  2026-11-26. Project page with demos.
- What it is: eight Claude skills for making story videos in
  code — Roblox-style "In this town" shorts, cartoon 3D shorts,
  2D cutout explainers, word-synced captions, Minecraft shorts.
  Picture rendered with three.js inside Remotion on the user's
  own machine. No Roblox Studio, no AI video generator needed
  for the main skill.
- Skills in the bundle: `roblox-reels` (start here: a 30–60 s
  narrated "In this town" reel, script, local AI voice,
  word-synced shot plan, toon 3D world, stickers, music and
  effects, captions, QA, a reels page; ships a full worked
  example, "Hat Town", 42 s, and the audio assets);
  `roblox-in-this-town` (know-how for Roblox story shorts made
  in Studio over MCP: what goes viral, story, camera, faces,
  pitfalls — this bundles laSenu's skill, §2.5);
  `cartoon-3d-short` (55–70 s cartoon shorts, 2D characters in
  a 3D world); `claude-animated-shorts` (the original bridge-
  short version, with measured look reports);
  `captions` (word-synced captions as a separate green-screen
  or alpha clip, kept clear of the Shorts UI);
  `minecraft-shorts` / `minecraft-story` (scripts and in-game
  takes; the story one is a 2:15 code-first "In this world"
  video built with sub-agents);
  `growkaz-cutout-tales` (2D cutout/puppet stories drawn in
  Python, no GPU, no Node).
- Pipeline (roblox-reels): script as one sentence per line →
  copy the Hat Town template → local voice (Kokoro) + word
  timings aligned to the script's own spelling (faster-whisper)
  → shot plan with one shot per phrase of 2–5 words (mean shot
  about 1 s, none over 2 s except the opener, as measured on
  viral reels) → sound mix (synthesised pops/dings/thumps on
  visible events, music bed ducked under the voice, mastered to
  −14 LUFS) → one build script runs voice, timings, mix, frame
  render, encode, captions and QA in order → outputs a
  captioned MP4 (1440×2560, 30 fps), a clean MP4, caption
  clips, and a QA report. QA checks for black, white, frozen
  and pop frames, and loudness.
- Voice target stated in its skill doc: 3.5–3.8 words per
  second (210–225 words/min) at a 1.35× speed setting — the
  voice is the clock, every cut/pop/face change anchored to a
  word. Requirements: Node 20+, FFmpeg, Python 3.10+; no GPU
  needed (software rendering).
- Licence: MIT; bundled skills keep their own licence files;
  credits laSenu, mromidev and fahniazz. Not affiliated with
  Roblox, Mojang or Microsoft.
- Better than v2: the most complete code-rendered "In this
  town" pipeline in this round — a worked example with source,
  a single build command for the whole chain, captions as a
  separate clip as well as burned in, and measured shot timing
  (one shot per 2–5-word phrase). The captions-as-separate-clip
  idea is new to v3.
- Worse than v2: three.js/Remotion look, not Blender; 30–60 s
  format, not the SensBlox ~2 min shape; no real Roblox rigs
  or Studio; the Minecraft/bridge skills' render needs a large
  asset folder that is not bundled.
- Adoptable ideas: (1) one build command that runs the whole
  chain in order and ends with a QA report; (2) captions
  delivered two ways — burned in, plus a separate green-screen/
  alpha clip, both checked against the Shorts safe zone;
  (3) shot plan as one shot per 2–5-word phrase, with a mean
  shot of about 1 s and a 2 s cap except the opener.

### 2.4 bungrahman/muse-video-skills — MIT, 18 stars

- Link: https://github.com/bungrahman/muse-video-skills
- 11 commits, 4 forks, 0 releases, created 2026-12-08 — the
  newest repo in this round (one day old at research time).
- What it is: a suite of production skills for Muse (the
  personal AI agent), for vertical short-form video end to end
  with code-driven pipelines: Three.js 3D scenes, Canvas 2D
  line art, Remotion motion graphics, presenter-replacement
  edits. Each skill is a self-contained playbook (a skill doc,
  some with a config file) that tells Muse how to run one video
  format: a coded intake checklist the creator answers with
  short codes, a scene table, locked characters and voices,
  camera grammar, layered quality checks, and a ready-to-post
  delivery package.
- Skills: `/roblox` (Roblox-style 3D vertical videos in
  Three.js: first-person POV narration + voiced dialog, locked
  blocky cast, 8 themes); `/stickman` (line-art stickman videos
  drawn in code, with a 2D camera system);
  `/motion` (motion-graphics explainers in Remotion, kinetic
  typography, a locked mascot presenter, five approval gates);
  `/onthel` (Indonesian small-town world, human-proportioned
  low-poly riders on detailed classic bicycles);
  `/hidup` ("Living World" overlay for any other skill:
  breathing/blinking characters, a world that moves on its own,
  living sound, prop-state continuity);
  `/gantipresenter` (replaces the on-camera presenter in an
  uploaded video with a 3D animated mascot streamer, Indonesian
  dub + burned-in subtitles);
  `/color-pencil` (coloured-pencil-on-paper videos drawn with
  code; newest skill, no example yet).
- Showcase (one real production per skill, in the repo under
  `examples/`): a 55 s village-horror opener in the Roblox
  skill (first-person POV narration, voiced dialog, locked
  voices, kinetic sticker captions, mandatory theme music);
  a 56.5 s Part 3 of the same series using the Roblox skill
  plus the living-world overlay; a 29 s stickman night-watch
  test; a 99 s motion-graphics explainer at 1080×1920 with all
  five approval gates; a 10 s village-ride test; a 58 s
  presenter-replacement edit. Roblox outputs shown are
  720×1280 at 30 fps.
- Shared quality system (the most interesting part, and the
  most transferable): (1) an Asset Gate — before any scene
  table or render, a per-video asset checklist lists every
  needed asset as present/missing, and every missing item is
  built and verified on a read-back still before rendering;
  (2) an "Isaac Check" — one locked character identity (never
  a guessing sheet), the reference image wins over
  contradicting text, every beat names its camera as angle ·
  lens · light ("cinematic" is not a camera spec);
  (3) a Send Check — materials, light, camera: no flat colours
  (every material gets noise/dirt/roughness variation), light
  must bounce (key + sky + coloured bounce fill), camera at
  eye level looking into the space;
  (4) the HIDUP living-world overlay — breath and blink cycles,
  reaction delay, ambient world motion, a breathing camera,
  three layers of living sound, props that remember their state.
  Standing rules: theme-matched background music is mandatory
  (CC0 or synthesised only); kinetic per-word sticker subtitles
  with no background panel; honest QC that separates technical
  checks from actually watching the result; a ready-to-post
  package (title, description, hashtags) with every finished
  video.
- Install/adaptation notes on the page: clone, copy skill
  folders into the user's Muse custom-skills directory, adapt
  paths, webhooks (delivery can optionally post to the user's
  own automation) and characters/voices to your own setup; the
  author is candid that they are not from a video-editing
  background and built the skills by learning as they went.
- Licence: MIT. Docs include a full usage guide in Indonesian.
- Better than v2: the shared quality system is the clearest
  layered QA in any repo studied — asset gate before scene
  work, a named camera spec (angle · lens · light), and a
  living-world overlay as a separate, reusable layer. It is
  also the only suite written for Muse specifically, and the
  only one with a multi-part series example (Parts 1 and 3 of
  one story).
- Worse than v2: very new and small (11 commits, 0 releases,
  one day old); Roblox output shown at 720×1280, not
  1080×1920; no SensBlox formula; Indonesian-language focus
  (village horror, local themes) means its story examples do
  not map directly onto "In this town"; no Blender path.
- Adoptable ideas: (1) an Asset Gate — a per-video checklist
  of every asset as present/missing, verified on a still
  before any render; (2) a camera spec written as angle ·
  lens · light on every beat, never a vague word like
  "cinematic"; (3) a living-world overlay as a separate layer
  (breath/blink, reaction delay, ambient motion, props that
  keep their state across beats).

### 2.5 laSenu/roblox-in-this-town — licence CONFLICT, 150 stars

- Link: https://github.com/laSenu/roblox-in-this-town
- 1 commit, 33 forks, 1 watcher, 0 releases, created
  2026-11-20. The most-starred repo in this round.
- **Licence: CONFLICT — do not reuse text/code until resolved.**
  The README says MIT (see LICENSE); the repo metadata says
  "Other (NOASSERTION)". Same trap as rblx-animates in v2.
  Treat as unclear; ideas may be paraphrased, nothing copied.
- What it is: a free Claude Code skill for vertical Roblox
  story shorts in the viral "In this town" style. Real Roblox
  characters act it out in real Roblox places. Claude drives
  Roblox Studio itself (via Studio's built-in MCP server):
  it builds the places, dresses the characters, plans every
  camera move to the spoken words, renders the video frame by
  frame, and adds voice and captions. No AI video generator:
  everything is real Roblox, made by code you own. It is a
  foundation, not a template — it gives no ready-made code,
  characters or maps; Claude writes your toolkit with you in
  the first session.
- Pipeline: first session (once, several hours): Claude checks
  setup and builds your own small toolkit in your project
  folder (Studio connection, place builders, characters, a
  face set, camera, render loop, voice, assembly, quality
  report); you choose a style from a menu and a channel hero
  from a few options. Every video after that: you bring the
  story; Claude shapes it into a script with the structure of
  the hits and changes nothing without your yes; voice is a
  free local text-to-speech voice or your own recording, and
  the spoken words become the clock of the whole video; Claude
  plans and renders the first place only (5–15 s) and shows it
  to you; after your yes, it does the rest and checks the
  finished video against measured numbers. In the author's
  runs, a 74 s video with 4 places took 30 minutes to the
  first approval and 76 minutes total (32 of them rendering).
  One fresh chat per video; long chats get slow and expensive.
- What you get, per the page: about 75 problems already solved
  (flickering bodies, blurry characters, camera inside a tree,
  captions out of sync, hidden scripts in free models, faces
  that render blocky, hair that silently disappears — each with
  a fix); measured numbers instead of guesses (first 1.5 s,
  how many places, how the camera moves, how long a shot
  lasts, how loud, how fast the narrator talks); a style menu
  instead of one look (tone, world, faces, camera, captions,
  voice, graphics, sound; unchosen items stay on tested
  defaults).
- Reference files inside: styles menu; viral patterns (what
  viral shorts do and weak ones do not — story, hook, places,
  camera, look, cast, faces, captions, sound); story structure
  and a hook check; directing (how to show each sentence so it
  is funny, exciting, mysterious, eerie or warm, without
  changing the story); camera and shots (shot size per
  sentence, when to move and when to cut, distances, 9:16
  framing); world and light (building places from Creator Store
  kits safely, filling them with life, light per mood, colour);
  characters and faces (dressing characters by code, hero and
  side characters, drawing your own face set); animation and
  effects (flicker-free effects, comic stickers); pipeline;
  troubleshooting (every bug hit so far); film craft research
  with sources.
- Practical warnings on the page: while frames render (15–35
  min per video), Roblox Studio must stay visible on screen —
  a covered window gives empty frames; the free voice and word
  timing download their models on first use (a few hundred MB);
  set one Studio property by hand once (avatar joint upgrade
  off) or code poses fail. Fair-play rules: use your own
  stories and characters; Creator Store models often contain
  scripts — the skill strips them before use; nothing is
  uploaded to Roblox without consent; only music/sounds you
  have rights to.
- Requirements: Claude Code, Roblox Studio with MCP, Python
  3.10+, FFmpeg; tested on Windows.
- Better than v2: the deepest "In this town" knowledge base in
  this round — 75 solved pitfalls, measured numbers, a style
  menu, and a real-Roblox (not lookalike) picture. The
  "first place only, then your yes" gate is the sharpest
  version of v2's "first 10 seconds" milestone.
- Worse than v2: knowledge only — no engine, no ready code,
  no characters or maps; first session costs several hours and
  heavy Claude usage; Windows-tested only; Studio must stay
  visible while rendering; licence unclear.
- Adoptable ideas: (1) "first place only" gate — render and
  approve the first place (5–15 s) before the rest, instead of
  a stills sheet alone; (2) a style menu with tested defaults
  (tone, world, faces, camera, captions, voice, sound) so a
  builder picks rather than invents; (3) a pitfalls file —
  every bug hit so far, with what you see, why, and what to do
  — kept as a living appendix to the checklist.

### 2.6 CocajolaOffical/town-story-engine — MIT, 103 stars

- Link: https://github.com/CocajolaOffical/town-story-engine
- 1 commit, 48 forks, 2 watchers, 0 releases, created
  2026-11-27. Second most-starred in this round.
- What it is: make "In this town" story videos — vertical
  Roblox-style Shorts where a weird rule runs a whole town.
  Blocky characters in real Roblox clothing, bouncy animation,
  a narrator, one-word captions, fast cuts. You describe the
  idea; Claude writes it, stages it, voices it and renders it
  on your own computer. Everything free except Claude (needs
  a Claude Pro plan or higher, or a Claude API key). A beginner
  tutorial walks through every click (~15 minutes setup).
- Pipeline, by hand (Claude normally runs these): a setup
  check that installs/checks everything → a test video →
  a new video from text → a per-sentence plan file (for each
  sentence: where it happens, who stands where, what they do
  on which word) → narration + word timings → a check step
  that lists every problem to fix → a quick preview → a full-
  quality render. Finished video at 1080×1920, ready for
  Shorts/TikTok/Reels.
- Engine: Blender renders it (the free 3D program); the plan
  file drives spring-physics ("bouncy") animation, camera shot
  choices, extras, footsteps and effects. 33 characters are
  bundled; mix and match them into new ones, or fetch any
  Roblox item with a free Roblox API key. Voices: free
  Microsoft voices via a free online TTS service (no account),
  free offline Kokoro, or ElevenLabs (best quality; free plan
  ~10 min/month, then paid). Music: a soft background bed is
  made for you, or drop in any instrumental you have rights to.
  A 60 s video takes roughly 5–30 minutes to render in full
  quality, depending on the computer; about 3 GB free space
  needed. Tested on Windows 11; Mac and Linux work too.
- Safety note on its own page, worth copying as a rule: the
  project never asks for your Roblox password or browser
  cookie, and if any tool asks for the Roblox security cookie,
  do not give it — that is how accounts get stolen. Keys go in
  a local env file that never leaves your computer.
- Licence: code and docs MIT; included third-party assets keep
  their own terms (Roblox avatar items belong to Roblox and
  their creators; sound effects from named free sources, do not
  resell the raw sounds; ground textures CC0; fonts under the
  SIL Open Font Licence). Not affiliated with Roblox.
- Better than v2: the closest thing in this round to v2's own
  goal — a real Blender engine (not code-rendered, not AI
  video) for "In this town" stories, with bundled characters,
  a per-sentence plan file, a named check step, and a beginner
  tutorial. Its 5–30 min render for 60 s is the most concrete
  render-time claim in this round.
- Worse than v2: needs a paid Claude plan; no SensBlox
  10-beat formula on the page (its shape is the generic
  rule-town shape); one commit, so no track record of fixes;
  bundled Roblox items carry Roblox's own terms, so they
  cannot be treated as freely reusable assets.
- Adoptable ideas: (1) a per-sentence plan file (place, who
  stands where, what they do on which word) as the single
  machine-readable source of truth, alongside the prose script;
  (2) a beginner tutorial that walks through every click with
  what you will see at each step, plus a test video as the
  first run; (3) a named check command/step that lists every
  problem and must come back clean before the preview — and
  the explicit rule never to hand over a Roblox password or
  security cookie.

## 3. GitHub search for "in this town" repositories — other relevant finds

Search was by web search engine (GitHub's own search page was
not opened — no live-browser access in this task), so this list
is "found by search", not "verified by GitHub search". The six
repos in §2 dominate the results; these are the additional
relevant ones that surfaced:

- **mromidev/claude-animated-shorts** — free Claude skill for
  viral animated story shorts (2D characters in a 3D world)
  with three.js + Remotion. Cited as bundled inside
  playlikemen (§2.3) and listed on a trending page at 273
  stars. Not opened directly in this task — flag as found,
  not verified in detail. Likely the upstream of the ZIP's
  audio module (the ZIP's audio folder carries a licence file
  naming claude-animated-shorts) — a lineage worth confirming
  in v3, not assumed.
- **Stupi9/snx-style-skills** — already studied in v2 (three
  Blender skills, measured on the 20 most-viewed "In this
  town" Shorts, MIT, 11 stars at v2 time). Re-surfaced in
  search; no new detail this round.
- **FadhilHumam / nocodehack / Harishisonline / ezpeezee
  projects** — already studied in v2; they re-surface under
  "roblox shorts skill" searches but are not "in this town"
  specific.
- No other standalone "in this town" engine repo surfaced with
  comparable stars/forks in the searches run. Smaller forks and
  copies of laSenu's and Cocajola's repos exist (33 and 48 forks
  respectively) but were not individually opened — they are
  forks, not distinct projects, and add no new ideas on their
  face.
- Registry listings (claudeers.com, mcpfield.com) list
  laSenu/roblox-in-this-town with a "community-verified: false /
  confirm the source before running anything" note — consistent
  with the licence caution in §2.5.

## 4. "In This Town" videos — most popular first

Sources are secondary (trend explainers, view-count roundups,
channel stats pages) unless noted. View counts are as stated by
those sources on the dates they give, not re-verified live.
Summaries are 2–3 lines each, paraphrased; no story is retold
in full. Where a video is known only from a repost/summary
(Facebook/Instagram), that is noted.

### 4.1 TikTok — the Huss wave (Nov 2026)

Source for counts: makeviral.ai roundup, counts read 2026-12-01;
myquicktrippers.com explainer (25 Nov 2026); shanethegamer.com;
husshussai.com guide (2 Dec 2026). All agree on the shape and
the breakout video; counts differ slightly by check date.

1. **"While they are out partying" — @larpniverse, TikTok,
   13 Nov 2026, 94M views by 1 Dec (89M in another count,
   36M in six days, ~70M by 24 Nov).** World/rule: a town
   where everybody goes out partying every night, except the
   narrator. Hook: the rule in line 1, then the narrator alone
   on a basketball court at night, training. Twist/ending: he
   scores 50 points on his own at the summer game ("while you
   were out partying"), the town starts grinding instead — and
   now he is the only one free on Friday night, so he throws a
   party whose only guest is the mayor's goldfish. 75 s; the
   first 15 s became the lip-sync template, so most viewers
   never hear the second half.
   Source: https://www.makeviral.ai/tools/in-this-town-ai-video-generator
   and https://husshussai.com/guides/huss-huss-huss-roblox-guide
2. **Sequel ("Everybody says HUSS HUSS HUSS") — @larpniverse,
   TikTok, 17 Nov 2026, 57.4M views by 1 Dec.** Same town and
   narrator; the town now copies his training chant. Ending
   turns the first line around again — the town husses, he
   watches. (Detail beyond the title/count is from the
   roundup's one-line note; full plot not verified.)
3. **"In this town everybody husses" — @synelite1, TikTok,
   20 Nov 2026, 24M views.** The town trains day and night, so
   the narrator hides in the empty party house and dances.
   Twist: the hidden, joyful version of the rule beats the
   grinding version.
4. **"Everyone is playing GTA 6 except me" — @synelite1,
   TikTok, 20 Nov 2026, 13.7M views.** Same "except me"
   frame, new skill (a game). The next town challenges them
   to a game, and the losers delete GTA 6. Twist: the excluded
   skill becomes the contest, and losing costs the thing
   everyone wanted.
5. **"Every time someone says your name, you get $1" —
   @neyroblox23, TikTok, 26 Nov 2026, 12.8M views.** Rule:
   a dollar per mention of your name — and the narrator's
   name is Huss, the town's chant word. Hook is the rule plus
   the name; the twist is built into the premise (every chant
   pays him).
6. **"Every ball sleeps except me" — @synelite1, TikTok,
   20 Nov 2026, 12.5M views.** The story told by the
   basketball itself. Same except-me frame, but the narrator
   is the object, not the kid — a point-of-view flip.
7. **"Showers cost millions" — @larpniverse, TikTok,
   11 Nov 2026, 11.4M views.** Showers cost a million dollars,
   so everybody in town stinks — until the narrator finds the
   free river behind the rich family's wall. Twist: the
   solution was always there, hidden by a wall.
8. **"Ahh almost almost" — @larpniverse, TikTok, 14 Nov 2026,
   10.4M views.** Title/count only in the roundup; plot not
   stated in the sources I read — listed for the count, not
   the story.
9. **"Your neck gets longer every time you say no" —
   @jexario, TikTok, 23 Nov 2026, 10.0M views.** Rule with a
   visible, escalating cost on the body; saying no — the
   ordinary act of refusing — grows the narrator. Twist is
   the body itself becoming the joke and the problem.
10. **"Every huss makes your head bigger" — @synelite1,
    TikTok, 20 Nov 2026, 10.0M views.** Each chant inflates
    the head, until the whole town floats away like balloons.
    Escalation is literal and visual: the rule's cost is
    drawn on the characters.
11. **"Three husses in your whole life" — @huss.hero,
    Instagram, 6.7M views (per roundup).** A scarce resource:
    only three husses ever, and the narrator saves his last
    two to stop a meteor. Twist: a joke sound becomes the
    world-saving tool — the ZIP's Shape A in miniature.
12. **"Losing a game means death" — @yjj53s, TikTok,
    5.3M views.** Once a year one kid must beat the creature
    at a game of his choice. High-stakes version of the
    format; the rule is a yearly contest, not a daily habit.
13. **Burger version — @thedrizzleshow, TikTok, Nov 2026.**
    Same loner/partying town, but the skill is wrapping
    burgers: 5am starts, 200 burgers before breakfast, fast
    enough to wrap one in a second, aiming for a job at
    "Bun Town". No view count stated in the sources I read —
    popular by discussion, not by a verified count. Note the
    lineage claim in one source: an earlier burger-training
    video by @ryu_da_sigma (Oct 2026) predates the Huss
    basketball video; the Roblox version renewed it.

### 4.2 YouTube Shorts — BloxyRiddles and the deadly-rule wave (Oct 2026)

Source: youtuber.wiki channel page for BloxyRiddles
(@bloxyriddles, 450K subs, 103M total views, 59 videos as of
5 Dec 2026). Counts are the channel's own top-10 table there.

14. **"HIDE AND SEEK IS DEADLY" — BloxyRiddles, 13 Oct 2026,
    14,669,016 views.** A childhood game with a lethal rule.
    (Title/count only in the source; plot not summarised there.)
15. **"GRAVITY FLIPS ONCE A YEAR" — BloxyRiddles, 12 Oct 2026,
    10,558,372 views.** A yearly world event as the rule; the
    hook is the event itself, not a person.
16. **"Blinking Is DEADLY" — BloxyRiddles, 11 Oct 2026,
    10,119,388 views.** An involuntary act (blinking) made
    lethal — the rule you cannot help breaking.
17. **"In This Town, Standing Up Is DEADLY" — BloxyRiddles,
    2 Oct 2026, 9,490,927 views.** An ordinary movement is
    lethal; the town must live sitting down. Same "ordinary
    act = deadly" engine as blinking.
18. **"In This Town, Everyone Wears A Paper Bag" —
    BloxyRiddles, 4 Oct 2026, 8,998,744 views; Part 2,
    8 Oct 2026, 5,765,320 views.** World/rule: everyone wears
    a paper bag over their head after a stone statue appeared
    in the town square. Hook: a morning street full of
    bag-headed figures turning at once. Twist/ending (from a
    Facebook repost summary, not the original): a tall, thin,
    yellow creature with no visible eyes or mouth appears at
    night, studies the narrator and vanishes; a woman says she
    built the town checking every face for a heart — the
    creature is looking for the narrator specifically. Part 2
    continues the same mystery. A separate, lighter telling
    by @GeloStories98 treats the same premise as a visual
    gag (a whole town in bags, played deadpan).
19. **"In This Town, Walking Alone Is DEADLY" — BloxyRiddles,
    30 Sep 2026, 8,017,934 views.** Company as survival: never
    be alone. (Title/count only; plot not summarised.)
20. **"In This World, Your ONE power Is IMPORTANT" —
    BloxyRiddles, 28 Sep 2026, 6,000,676 views.** One power
    per person, and its importance is the story — the power/
    rule variant of the format, closer to Xenost than to
    SensBlox.
21. **"In This Town, Pumpkins Are DEADLY" — BloxyRiddles,
    9 Oct 2026, 3,776,696 views.** A seasonal object made
    lethal. (Title/count only.)
22. **"In This Town, Laughing Is BANNED" — BloxyRiddles,
    10 Oct 2026, 2,485,898 views.** An expression/emotion
    banned — same family as the ZIP's laugh-balloon shape.

### 4.3 SensBlox — the quality bar (from v2's verified study, plus new corroboration)

23. **"The Ocean Pulls Back" — @SensBloxx, ~35M views (v2's
    verified figure; channel then 253K subs, 42 videos).**
    World/rule: once every 100 years the ocean pulls back for
    one day; the town walks the seabed collecting shells and
    treasure, and must be back on shore before sunset. Hook:
    the once-a-century event plus a boy, Sens, who collects
    shells (his grandfather's hobby, and his conch). Twist:
    he goes farther than anyone — three miles out, to a sunken
    pirate ship — the tide returns early as a massive wave,
    and he blows his grandfather's conch to warn the town.
    Ending: everyone climbs the ladders in time; the conch
    hangs in the town hall under a sign reading "NEXT LOW TIDE
    BLOW AT NOON"; in 100 years someone will blow it again —
    the loop. New corroboration this round: multiple Facebook/
    Instagram repost summaries (Nov 2026) retell the same
    beats (shells, pirate ship, conch, wave, ladders, sign),
    which strengthens the plot summary; view counts for the
    reposts are not the original's count. One analytics page
    (TubeAI, data as of 30 Nov 2026) gives 236K subs and 184M
    total views across 34 videos, median ~93K views — which
    conflicts with v2's 253K/42 videos; the difference is
    probably a different count date and video set, but flag it
    rather than pick one.
24. **"Climb The Well" / "How a Well Hides You From a Whole
    Army" — SensBlox, YouTube Shorts
    (https://www.youtube.com/shorts/wY7fqOC4qRw).** The
    cliffhanger exception in the SensBlox formula: soldiers
    search a farm while the narrator hides under the water in
    a well with one breath; he digs sideways, then up into a
    dry room; each problem gets one fix (air runs out, a lamp
    gives him away, rain floods him, a soldier climbs down,
    a grenade follows, the army drinks the well down). No
    warm button — it ends on the unresolved threat, which is
    why it is the exception. View count not stated in the
    sources I read.

### 4.4 Other tellings found in summaries (treat as second-hand)

25. **"In This Town, A game of tag is Deadly" — repost
    summary (Facebook, 1 Nov 2026).** Once a year a tall
    yellow creature plays tag: it marks one person, the mark
    passes by touching bare skin, and whoever still has it at
    midnight is taken. The narrator's dad was marked last year
    and disappeared; this year the mark passes to the
    narrator's sister, then to the narrator — and as the clock
    strikes midnight he twists around and shouts "You're it!",
    passing the mark to the creature itself. Twist: the rule's
    own mechanic is turned on its enforcer.
26. **"In This Town, Playing Roblox Is Deadly" — Cipher
    Shorts, repost summary (Facebook, 4 Nov 2026).** A boy
    loses a jumping game and breaks into cubes (the Roblox
    "OOF" made literal); the mayor collects every loser and
    adds their cube-body to a giant pixel avatar in the Town
    Hall basement; the narrator deliberately loses, presses
    respawn, and explodes into confetti-like blocks that rain
    over the town, and residents rebuild themselves mismatched.
    Twist: losing on purpose breaks the mayor's machine.
27. **"In this world, you can't do anything if this giant eye
    wakes up" — StoryBoost (@story_boostyt), 19 Nov 2026,
    321,983 views, 2:48.** A giant eye as the world's watcher;
    the longest and lowest-viewed of the StoryBoost sample —
    useful as a contrast case (see §4.5). Other StoryBoost
    titles in the same sample: a snow cloud follows every
    wrongdoer (5,370 views, 2:08); unplug every speaker at
    midnight (24,639 views); never cut your nails at night
    (13,009 views); every child's future already decided
    (26,041 views, 0:52).
28. **"In This Town… 5 Roblox Monster Stories, 5 Rules You
    Can't Break | Series 3" — YouTube
    (https://www.youtube.com/watch?v=BFT-rbnQwVk).** A
    compilation: clothes inside out before the woods; fields
    nobody may stand in at noon; everything taken from the
    forest goes back before dark; a seven-foot Easter Bunny
    who counts his eggs; one frosty night a year the whole
    town sleeps across the creek. Evidence that the format
    also works as an anthology — five rules in one video.

### 4.5 What repeats across the top ones, and what sets them apart

What repeats (top 10M+ and the SensBlox/BloxyRiddles hits):

- **Rule in line 1, shown in shot 1.** Every top video states
  the rule in the first sentence and shows it happening at
  once — never an empty street or a preamble.
- **"Everybody … except me" (or one different person).**
  The Huss wave is built on this exact frame; SensBlox and
  BloxyRiddles use the same engine with one different person
  (Sens goes farther; the narrator is the one who notices).
- **An ordinary act made strange or costly.** Partying,
  blinking, standing up, laughing, saying no, saying a name —
  the rule attaches to something the viewer does every day.
- **Escalation you can see.** Bigger heads, longer necks,
  a 50-point game, a giant avatar built from losers, a wave
  getting closer. The cost is drawn on the body or the town,
  not just narrated.
- **A twist that turns the rule around.** The town copies the
  narrator; the mark is passed to the creature; losing on
  purpose breaks the machine; the joke sound saves the world.
  The last line flips the first line.
- **A counted or named payoff.** 50 points, 200 burgers,
  $1 per name, three husses, "312 so far, only 4,000 to go"
  (ZIP Shape B). Numbers make the escalation concrete.
- **Short, fast, deadpan.** The Huss original is 75 s; the
  BloxyRiddles hits are Shorts-length; shots change about
  once a second; the narrator is calm while the world is
  absurd.

What makes the top ones different from the rest:

- **The top ones have a second half.** The Huss original's
  first 15 s is the meme, but the full 75 s has four acts
  (setup, calling out the town, the 50-point blowout, role
  reversal + goldfish). Copycats that only have the hook and
  no payoff stall — compare StoryBoost's giant-eye video
  (2:48 long, 322K views) with the Huss original (75 s,
  94M): length without a turn does not help.
- **The rule has sizes.** The best rules scale (small laugh →
  small balloon → giant balloon; one huss → a town floating
  away). Rules that cannot scale (a flat ban with no bigger
  version) produce one joke, not a story.
- **The twist is earned by the rule's own wording.** "You're
  it!" works because tag's rule is the mark; the $1 name works
  because the name is the chant; the conch works because the
  grandfather's hobby was the warning. Twists imported from
  outside the rule feel arbitrary.
- **The ending is a loop or a reversal, not a lesson.**
  SensBlox ends "in 100 years someone will blow it again";
  Huss ends with the town grinding and the narrator throwing
  a party. The weaker videos end on a scare or a moral.
- **Two distinct hit families, not one.** The Huss/BloxyRiddles
  family is short, deadly-rule, joke-twist (25–75 s). The
  SensBlox family is longer, warm, wonder-first (~2 min,
  10 beats, a wisdom figure, a warm button). V3 must support
  both — the ZIP's five shapes cover the first family well
  and the cliffhanger; the SensBlox shape is the second
  family and is not in the ZIP.
- **Series and sequels multiply.** Paper Bag got a Part 2
  (5.8M); the Huss sequel got 57M; BloxyRiddles runs the same
  "deadly" engine across many rules. A rule that can take a
  Part 2 is worth more than a one-off.

## 5. Two engines — the comparison that matters for v3

| Engine | Who uses it | Strength | Cost / limit |
| --- | --- | --- | --- |
| Blender / Studio real-3D | v2 (Blender + Starter Rigs); laSenu (Studio + MCP); Cocajola (Blender); Kreelux/Xenost + SensBlox tutorial (Blender) | Real Roblox look or real Roblox; best lighting, mood, and render quality; the SensBlox bar | Slowest; needs rigs/Studio; render time is real (minutes to hours); setup is the hard part |
| three.js / Remotion code-rendered | ZIP + hackerlolord repo; playlikemen; bungrahman; yuzhang-zhong (preview only) | Fast, free, no GPU, no Studio/Blender, one build command, works on any laptop; easy to mass-produce | Look is "blocky-like", not real Roblox; flat lighting; caps on acting (objects that must act, animals/creatures); quality ceiling below Blender |

V3's stated goal ("factory-style, mass-production, SensBlox
quality") sits across both: use the code-rendered engine for
speed/volume and the Blender/Studio engine for the quality bar.
Do not claim one engine does the other's job. A v3 design that
pretends the three.js path looks like a Blender render, or that
a Blender path is as fast as a code render, would be dishonest
and would fail the user's own "100% better" bar.

## 6. What is unverified / what I could not check

- View counts: all counts are as stated by secondary sources
  on their check dates (mostly 1 Dec 2026 for TikTok, 5 Dec
  2026 for BloxyRiddles). I did not open TikTok/YouTube live
  pages (no live-browser access in this task); counts will
  have moved. The Huss original is 94M (makeviral, 1 Dec) vs
  89M (husshussai) vs ~70M (24 Nov) — different dates, not a
  contradiction, but do not quote a single figure as current.
- SensBlox channel size: 253K subs / 42 videos (v2, verified
  2026-12-09) vs 236K / 34 videos (TubeAI, 30 Nov 2026).
  Unresolved; probably different count dates/sets.
- yuzhang-zhong changelog: I did not open CHANGELOG.md, so a
  changelog-only change since v1.11.0 cannot be ruled out.
  README snapshot is unchanged from v2's notes.
- laSenu licence: README says MIT, repo metadata says
  NOASSERTION. Unresolved — treat as unclear.
- mromidev/claude-animated-shorts: found by search and by
  bundling credits, not opened directly; its 273-star figure
  is from a trending page, not the repo page.
- Paper Bag, deadly tag, and playing-Roblox-is-deadly plots:
  known from Facebook repost summaries, not from the original
  Shorts. Treat plot details as second-hand.
- "Ahh almost almost" (@larpniverse, 10.4M) and several
  BloxyRiddles titles: count only, plot not stated in sources
  read.
- The ZIP's "measured on five viral shorts / two viral shorts"
  claims: stated in its docs, not independently verified.
- GitHub search: done via web search, not GitHub's own search
  page; a repo with few stars/forks could have been missed.
- No video in §4 was watched in full in this task (no live
  browser); summaries rest on the sources cited. The SensBlox
  formula itself was verified by watching in v2, not re-done
  here.

## 7. Top 5 adoptable ideas (for the parent / v3 builder)

1. **A per-sentence plan file as the single source of truth**
   (Cocajola + ZIP + playlikemen). For each sentence: place,
   who stands where, what they do on which word — plus camera
   (angle · lens · light, per bungrahman) and the shot's
   caption words. Everything downstream (stills, voice timings,
   render, QA) reads this file; nothing is re-invented per step.
2. **An Asset Gate before any scene work** (bungrahman).
   A per-video checklist listing every needed asset as
   present/missing; every missing item is built and verified
   on a read-back still before rendering. This is the
   cheapest way to stop wasted renders, and it generalises
   the ZIP's frame check and snx's bug check.
3. **"First place only" as the first approval gate**
   (laSenu + ZIP stills + v2's first-10-seconds rule). Render
   and approve the first place (5–15 s) — picture, voice,
   captions, camera — before the rest of the video is built.
   One moving approval beats a stills sheet alone.
4. **A five-shape table with length/pace/ending per shape,
   plus the SensBlox shape as a sixth** (ZIP + SensBlox).
   Stop defaulting to one length: 25–45 s cliffhanger/dark
   twist, 60–100 s rescue-tool, 90–120 s greedy/afraid-town,
   ~2 min SensBlox wonder story. Each shape states its pace,
   narrator, and ending type, so the length/pace choice is
   explicit and the Red Button cliffhanger is not forced into
   a 60 s rescue shape.
5. **A living-world overlay as a separate layer**
   (bungrahman HIDUP + ZIP living world + Cocajola bouncy
   animation). Breath/blink cycles, reaction delay, ambient
   motion, a breathing camera, props that keep their state
   across beats, background people and cars — added after the
   story beats work, so a dead town never ships because the
   story was "finished".

## Sources (checked 2026-12-09, page text / search results only)

- https://github.com/hackerlolord/roblox-shorts-skill-suite
- https://github.com/yuzhang-zhong/roblox-style-video
- https://github.com/playlikemen/roblox-reels-skill
- https://github.com/bungrahman/muse-video-skills
- https://github.com/laSenu/roblox-in-this-town
- https://github.com/CocajolaOffical/town-story-engine
- https://www.makeviral.ai/tools/in-this-town-ai-video-generator
- https://www.myquicktrippers.com/blog/in-this-town-roblox-storytime-trend-explained
- https://www.shanethegamer.com/news/huss-huss-huss-meme-meaning-origin/
- https://husshussai.com/guides/huss-huss-huss-roblox-guide
- https://youtuber.wiki/wiki/bloxyriddles
- https://tubeai.app/youtube/channels/sensbloxx
- https://www.youtube.com/shorts/wY7fqOC4qRw
- https://www.youtube.com/watch?v=BFT-rbnQwVk
- ZIP (read-only listing + doc headings/grep only, no execution):
  `~/workspace/user/files/Roblox-Shorts-Skill-Suite-fixed.zip`
  and `~/workspace/user/files/Roblox.Shorts.Skill.Suite.Ver.1.0_0_mp3k.zip`
- v2 reference (built on, not redone):
  `~/workspace/roblox-shorts-v2/REFERENCE_PROJECTS.md`
