# Reference — projects and videos studied for v3

Research date: 2026-12-09. All notes below are paraphrases from
the public repo / resource pages listed, plus a read-only
inspection of the user's ZIP (archive listing and root-doc
headings only — nothing extracted, nothing run). No code, prompts,
or transcripts from any of these projects were copied into this
file or into v3.

Our v3, for comparison: a factory-style, mass-production engine
being built in `~/workspace/roblox-shorts-v3/`, using the ZIP as a
structural starting point, the SensBlox formula as the quality
bar, and the public example repos as the comparison set. V2 (in
`~/workspace/roblox-shorts-v2/`) is a design-only package —
`README.md`, `SKILL.md`, `FORMULA.md`, `scripts/red-button.md`,
`blender/SETUP.md`, `CHECKLIST.md` — following the SensBlox
formula: visible rule in line 1, town living with it, one
different person, twist at ~75%, last-line flip; built in Blender
with Roblox Starter Rigs, voice first with word timings, one
camera per shot, a contact sheet of stills approved before any
render. It has no engine code, no Blender kit, no voice tool,
and no render has been run from it yet. V3 keeps that formula
and adds the factory v2 lacks — without copying any project's
files.

## The two engines — read this first

Every project in this file uses one of two engines. V3's goal
(factory speed *and* SensBlox quality) sits across both, so do
not pretend one does the other's job.

| Engine | Who uses it | Strength | Cost / limit |
| --- | --- | --- | --- |
| **Blender / Studio real-3D** | v2 (Blender + Starter Rigs); laSenu (Studio + MCP); Cocajola (Blender); SensBlox tutorial (Blender) | Real Roblox look, or real Roblox itself; best lighting, mood, and render quality; the SensBlox bar | Slowest; needs rigs or Studio; render time is real (minutes to hours); setup is the hard part |
| **three.js / Remotion code-rendered** | ZIP + hackerlolord; playlikemen; bungrahman; yuzhang-zhong (preview only) | Fast, free, no GPU, no Studio/Blender, one build command, works on any laptop; easy to mass-produce | Look is "blocky-like", not real Roblox; flat lighting; caps on acting (things that must act, animals/creatures); quality ceiling below Blender |

A v3 design that claims the code-rendered path looks like a
Blender render, or that a Blender path is as fast as a code
render, would fail the user's own "100% better" bar.

## Summary table

| Project | What it is, in one line | Best idea for v3 | Licence (as stated on the page) | Size / age on 2026-12-09 |
| --- | --- | --- | --- | --- |
| [ZIP foundation](#0-the-zip-foundation--read-only) | The user's own Ver 1.0 suite: five story shapes, gated flow, three.js renderer, free voice | Five-shape table + gated STOPs + frame check | MIT (repo); see licence note in §0 | 112 files, 11 MB; template version marker 3.0.0 |
| [hackerlolord/roblox-shorts-skill-suite](#1-hackerlolordroblox-shorts-skill-suite) | Public upstream of the ZIP: one idea in, finished 9:16 Short out | New seed/cast/place every video | MIT | 24 stars, 3 forks, 14 commits, created 2026-11-27 |
| [yuzhang-zhong/roblox-style-video](#2-yuzhang-zhongroblox-style-video) | Agent skill for R6 blocky Shorts: storyboard, offline 3D preview, director engine, publish kit | Free offline preview before spending anything | MIT | 13 stars, 4 forks, 38 commits, 5 releases, v1.11.0, created 2026-11-23 — no visible change since v2 studied it |
| [playlikemen/roblox-reels-skill](#3-playlikemenroblox-reels-skill) | Eight Claude skills for story videos in code: "In this town" reels, cartoon 3D, captions, Minecraft | One build command + captions as a separate clip | MIT (bundled skills keep their own licences) | 16 stars, 6 forks, 8 commits, 2 releases, created 2026-11-26 |
| [bungrahman/muse-video-skills](#4-bungrahmanmuse-video-skills) | Suite for Muse: vertical Shorts end to end in code, seven skills, one shared quality system | Asset Gate + camera as angle · lens · light + living-world overlay | MIT | 18 stars, 4 forks, 11 commits, 0 releases, created 2026-12-08 |
| [laSenu/roblox-in-this-town](#5-lasenuroblox-in-this-town) | Claude skill for viral "In this town" Shorts in real Roblox Studio, driven by Claude over MCP | "First place only" gate + ~75 solved pitfalls | **Unclear — README says MIT, repo metadata says NOASSERTION; check before reuse** | 150 stars, 33 forks, 1 commit, created 2026-11-20 |
| [CocajolaOffical/town-story-engine](#6-cocajolaofficaltown-story-engine) | "In this town" Shorts in Blender: free voices, 33 bundled characters, beginner setup | Per-sentence plan file + named check step | MIT for code/docs; third-party assets keep their own terms | 103 stars, 48 forks, 1 commit, created 2026-11-27 |
| [v2 projects](#7-projects-studied-in-v2-kept-here-for-completeness) | snx, FadhilHumam, nocodehack, rblx-animates, ezpeezee, Kreelux/Xenost | Bug-check pass, director pass, publish kit, second story shape | See §7 | Studied 2026-12-09 in v2 |

Counts are snapshots from the pages as crawled on 2026-12-09 and
will move. Income and view figures in these projects are the
projects' own claims, not verified here.

---

## 0. The ZIP foundation — read-only

- Source: `~/workspace/user/files/Roblox-Shorts-Skill-Suite-fixed.zip`
  (112 files, 11 MB; root docs `SKILL.md`, `api.md`, `examples.md`,
  `look.md`, `script.md`) and the original
  `Roblox.Shorts.Skill.Suite.Ver.1.0_0_mp3k.zip` (same file count
  and byte total on listing). Inspected read-only only: archive
  listing plus doc headings/word counts — nothing extracted, no
  script run, no download started. The public repo in §1 is the
  same suite under the same name/version, so the two are one
  source, not two.
- Licence note: the repo states MIT. The ZIP itself carries no
  separate licence file at root in the listing; treat the repo's
  MIT as the licence statement and keep third-party assets
  (fonts, textures, sound kit, free 3D kits) under their own
  terms.

### What it does
A complete, no-code path from one sentence to a finished 9:16
Short, rendered in code by a three.js engine — no Roblox Studio,
no Blender, no API keys, no paid plan (its claim). Seven gated
steps: setup; six story ideas (plus a custom-idea option); a
full script written to a chosen length (30 s, 40 s, or one
minute) and approved; voice from three routes (free local voice,
a browser voice service, or the user's own audio) with word
timings and mouth data; a plan (cast, places, models, effects,
camera); a stills sheet built, checked, and approved; final
render to MP4. A user-supplied script is voiced word for word.
One video at a time — a finished video's working files are
archived before the next one starts — and a change after the
render is made by saying it in one sentence and rebuilding.

Its story core is a five-shape table, said to be measured on
five viral shorts (30–118 s): the rule as rescue tool (60–100 s,
fast narration); the greedy one caught by the rule's own words
(90–110 s); the town afraid for the wrong reason (100–120 s);
the newcomer breaks it, dark twist (35–45 s); the cliffhanger
(25–35 s, slow narration). All five open the same way: the first
sentence states the strange thing in under 3 seconds, the first
shot shows it happening, and the first 10–17 s show the rule on
different people before the main character arrives. Its look
rules, said to be measured on two viral shorts: about one shot a
second, cut on phrases not sentences, never hold one framing
longer than 2.5 s except the last shot, 4–6 places in a 60 s
story, one or two lowercase caption words at a time low in the
frame with key words in yellow, one sound per visible thing,
music mastered to −14 LUFS, one colour mood per shot.

### What it does better than v2
- **It is a working engine, not a design.** v2 describes the
  steps; the ZIP runs them — setup, voice, plan, stills check,
  render — in one gated flow.
- **The five-shape table.** v2 has one formula (SensBlox) plus
  a second shape noted from Kreelux; the ZIP makes length, pace,
  narrator, and ending explicit per shape, so the length choice
  is a decision, not a default.
- **A frame check and an anti-repeat rule.** Framing, empty
  shots, clipping, and stuck characters are caught before the
  render, and every video gets a new seed, cast, and place —
  v2 has a checklist, not a check that runs.
- **A living-world layer.** Background people walking and cars
  driving, so the town feels inhabited between story beats.

### What it does worse / what is missing
- **Code-rendered look, not Blender.** The picture is drawn by
  a web 3D engine; v2's whole point is real Blender renders
  with real rigs. The ZIP cannot be the quality bar — only the
  structural starting point.
- **Short/fast default.** 30–60 s at ~260 words/min vs the
  SensBlox ~2 min / ~410 words. Its own table shows longer
  shapes, but the offered lengths push short.
- **No SensBlox 10-beat formula.** Its five shapes cover the
  short deadly-rule family and the cliffhanger well; the
  longer wonder-first SensBlox shape is not in it.
- **Embedded instructions that v3 must not carry over.** Its
  skill doc tells the agent to print a fixed boot screen, to
  download and run a specific third-party TTS installer, to
  drive a browser voice service, and to fetch kits/models from
  a third-party service — and to never use other skills or
  built-in voices. V3 keeps the *ideas* (free local voice;
  word timings before animating; openly licensed models only)
  and writes its own setup steps; it does not copy the
  download/run/browser-driving instructions or the lock-in rule.
- **"Measured" claims are its own**, not independently verified
  here — though they agree in direction with the public repos
  (rule in line 1, one shot a second, first 3 s), which raises
  confidence without proving the exact numbers.
- **Subscription gate (from PLAN.md §12):** rendering blocked
  until the human subscribes to a named YouTube channel,
  confirmed in the browser. **Not in v3, ever.** Nothing in v3
  is gated on subscribing to, following, or promoting any
  channel.

### Conflicts with the SensBlox formula / v2 QA (formula wins)
- Length/pace: ZIP short/fast default vs SensBlox ~2 min.
  Resolve per shape and record the choice; do not silently
  adopt the ZIP default for a SensBlox-style story.
- Caption position: ZIP low in frame vs Kreelux near the top.
  Unresolved — pick one per format and test it, do not mix both.
- Voice speed: ZIP uses a slightly fast local voice; v2's
  "do not speed up the voice" rule vs the Kreelux fast/high
  trick is still open. Record the choice for each video.
- Frame rate: ZIP example story file uses 30 fps; v3 uses
  24 fps (verified tutorial render).
- Shot cadence: ZIP about one shot a second with 2–3 sub-shots
  per line; v3 uses one shot per line, about every 1.5 s in
  the SensBlox shape, one camera per shot.
- Renderer: ZIP code 3D engine; v3 uses real 3D in Blender
  (EEVEE) with rigs from Studio.
- Workspace: ZIP one video at a time in a single folder; v3
  uses one folder per episode with a shared library once.

### Ideas we adopted (in our own words)
1. **Five-shape table, plus SensBlox as a sixth shape.**
   Each shape states length, pace, narrator, and ending type.
2. **Named STOP gates in order** — ideas, script, voice, plan,
   stills, render — with a stills approval before any render.
3. **A frame check that runs** (framing, empty shots, clipping,
   stuck characters, repeat places) with a pass/fail result,
   not just a checklist line.
4. **One video at a time, archive the last one first**, and a
   new seed/cast/place every video.
5. **Counted numbers shown big on screen** for the moment they
   are said (directly relevant to Red Button's "200 people,
   3 steps back").

---

## 1. hackerlolord/roblox-shorts-skill-suite

- Link: https://github.com/hackerlolord/roblox-shorts-skill-suite
- Licence: MIT.

### What it does
The public upstream of the ZIP (§0): same name/version, same
ZIP file in the repo root, same five story shapes, same demo
shorts (a clap-rule short and a "everyone is playing GTA 6
except me" twist short). One idea in; the agent writes the
story, builds the world, animates lip-syncing block characters,
adds captions, voice, music and sound, then renders the MP4.
No Roblox Studio, no Blender, no code, no API keys, no paid
plan (its claim). First run installs Node for the user if
missing, then the 3D library, a browser, and FFmpeg (~400 MB,
its figure). A V2.0 teaser on the page promises free cloud GPU
support and long-form stories.

### What it does better than our v2
- **Complete, no-code, one-sentence-in path.** v2 is a design
  package with no engine; this is a finished MP4 from one
  sentence, with free voice and a stills check.
- **Five-shape table and anti-repeat rule** (see §0) — both
  directly adoptable.
- **One-sentence revisions** as the only rebuild loop.

### What it does worse / what is missing
- Code-rendered look, not real Blender renders and not real
  Roblox rigs; short/fast default vs the SensBlox ~2 min shape;
  no SensBlox 10-beat formula; "measured on viral shorts" is
  its own claim.
- Do not count it as a second source alongside the ZIP — it is
  the same suite.

### Ideas we adopted (in our own words)
1. **Five-shape table with length/pace/ending per shape.**
2. **A new seed, cast, and place every video**, with a check
   that refuses to quietly remake the same town.
3. **One-sentence revisions as the only rebuild loop.**

---

## 2. yuzhang-zhong/roblox-style-video

- Link: https://github.com/yuzhang-zhong/roblox-style-video
- Licence: MIT. Version on the page at research time: v1.11.0
  (the brief for this task said v1.8.0 — the project had already
  moved on when v2 studied it).

### What changed since v1.8.0 / v1.11.0
Nothing visible changed since v2 studied it. The snapshot is
identical to v2's 2026-12-09 notes — same 38 commits, same
5 releases, same v1.11.0, same README content (director engine,
bounce motion, story-arc tool, publish kit, 12 formats, 10
languages). Its changelog file was not opened in this task, so
a changelog-only change cannot be ruled out — treat "no change"
as unverified rather than proven.

### What it does
An agent skill for Claude Code, Cursor, GitHub Copilot, and Codex
that turns a short story idea into a 9:16 Roblox-style animated
Short. It locks blocky R6 proportions, builds a four-shot vertical
storyboard, renders an offline 3D preview (MP4/GIF) locally that
can be watched before paying for video credits, and optionally
writes prompts for external video models (Kling, Seedance,
Hailuo, Wan, Sora, Runway). One clear beat per shot; a director
script turns a plain-text script into coverage, shot sizes,
camera moves, blocking, pacing, transitions, and sound; a
story-arc tool draws the tension curve and names weak spots
(advisory only, never blocks); an optional bounce motion style;
a publish kit (covers, opening strip, contact sheet, posting
copy, delivery check); free-form props and sets from primitive
parts. The local renderer runs on Node.js 18+ with no npm
dependencies and needs no Roblox Studio install or video-model
key.

### What it does better than our v2
- **Free offline preview before any cost.** v2's contact sheet
  is the same instinct, but this project renders a watchable
  moving preview locally.
- **A director that turns a script into a shot list.**
- **Story-arc diagnosis** and **a publish kit** (see v2's
  reference file for the full comparison — unchanged).

### What it does worse / what is missing
- **It is not a real-Blender-first workflow.** The finished look
  still leans on external AI video models for the final clips.
- **No SensBlox / "In this town" story formula; no voice
  pipeline of its own.**

### Ideas we adopted (in our own words)
1. **A moving draft preview, not just stills.**
2. **A tension-curve check** after the script is written.
3. **A publish kit** (cover frame, posting copy, final file
   check). All three were already in v2's adopt list; no new
   ones surfaced this round.

---

## 3. playlikemen/roblox-reels-skill

- Link: https://github.com/playlikemen/roblox-reels-skill
- Licence: MIT; bundled skills keep their own licence files.

### What it does
Eight Claude skills for making story videos in code: Roblox-style
"In this town" shorts, cartoon 3D shorts, 2D cutout explainers,
word-synced captions, and Minecraft shorts. The picture is
rendered with three.js inside Remotion on the user's own machine.
No Roblox Studio and no AI video generator are needed for the
main skill. The main skill (`roblox-reels`) makes a 30–60 s
narrated "In this town" reel with original blocky characters —
script, local AI voice, word-synced shot plan, toon 3D world,
stickers, music and sound, captions, QA, and a reels page — and
ships a full worked example ("Hat Town", 42 s) with its audio
assets. A second skill in the bundle is the know-how for Roblox
story shorts made in Studio over MCP (bundled from laSenu, §5);
others cover cartoon 3D, captions, Minecraft, and 2D cutout
stories. Requirements: Node 20+, FFmpeg, Python 3.10+;
no GPU needed (software rendering).

Its pipeline, in outline: script as one sentence per line →
copy the worked-example template → local voice plus word
timings aligned to the script's own spelling → shot plan with
one shot per phrase of 2–5 words (mean shot about 1 s, none over
2 s except the opener, as measured on viral reels) → sound mix
(synthesised pops and thumps on visible events, music bed ducked
under the voice, mastered to −14 LUFS) → one build command runs
voice, timings, mix, frame render, encode, captions, and QA in
order → a captioned MP4 (1440×2560, 30 fps), a clean MP4,
caption clips, and a QA report (black, white, frozen, and pop
frames; loudness). Voice target: 3.5–3.8 words per second at a
1.35× speed setting; the voice is the clock, and every cut, pop,
and face change is anchored to a word.

### What it does better than our v2
- **The most complete code-rendered "In this town" pipeline
  in this round** — a worked example with source, a single
  build command for the whole chain, and a QA report at the end.
- **Captions as a separate clip as well as burned in** (a
  green-screen/alpha clip, checked against the Shorts safe
  zone) — new to v3.
- **Measured shot timing** (one shot per 2–5-word phrase)
  that agrees with the ZIP's "about one shot a second" without
  copying it.

### What it does worse / what is missing
- three.js/Remotion look, not Blender; 30–60 s format, not the
  SensBlox ~2 min shape; no real Roblox rigs or Studio; the
  Minecraft/bridge skills' render needs a large asset folder
  that is not bundled.

### Ideas we adopted (in our own words)
1. **One build command that runs the whole chain in order
   and ends with a QA report** (voice → timings → mix →
   render → captions → QA), instead of separate manual steps.
2. **Captions delivered two ways** — burned in, plus a separate
   green-screen/alpha clip — both checked against the Shorts
   safe zone.
3. **Shot plan as one shot per 2–5-word phrase**, mean shot
   about 1 s, 2 s cap except the opener.

---

## 4. bungrahman/muse-video-skills

- Link: https://github.com/bungrahman/muse-video-skills
- Licence: MIT.

### What it does
A suite of production skills for Muse (the personal AI agent),
for vertical short-form video end to end with code-driven
pipelines: Three.js 3D scenes, Canvas 2D line art, Remotion
motion graphics, and presenter-replacement edits. Each skill is
a self-contained playbook that tells Muse how to run one video
format: a coded intake checklist the creator answers with short
codes, a scene table, locked characters and voices, camera
grammar, layered quality checks, and a ready-to-post delivery
package. Seven skills: Roblox-style 3D (first-person POV
narration + voiced dialog, locked blocky cast, 8 themes);
stickman line art (2D camera system); motion graphics (kinetic
typography, locked mascot presenter, five approval gates);
an Indonesian small-town world (low-poly riders on detailed
classic bicycles); a "Living World" overlay for any other skill
(breathing/blinking characters, a world that moves on its own,
living sound, prop-state continuity); presenter replacement
(swap the on-camera presenter for a 3D mascot streamer);
coloured-pencil animation (newest, no example yet). One real
production per skill ships in the repo, including a 55 s
village-horror opener and a 56.5 s Part 3 of the same series
using the Roblox skill plus the living-world overlay.

Its shared quality system is the most transferable part:
(1) an Asset Gate — before any scene table or render, a
per-video checklist lists every needed asset as present/missing,
and every missing item is built and verified on a read-back
still before rendering; (2) a character-identity check — one
locked character identity, the reference image wins over
contradicting text, every beat names its camera as angle ·
lens · light ("cinematic" is not a camera spec); (3) a
materials/light/camera check — no flat colours (every material
gets noise/dirt/roughness variation), light must bounce (key +
sky + coloured bounce fill), camera at eye level looking into
the space; (4) the living-world overlay — breath and blink
cycles, reaction delay, ambient world motion, a breathing
camera, three layers of living sound, props that remember their
state. Standing rules: theme-matched music is mandatory (CC0
or synthesised only); kinetic per-word sticker subtitles with no
background panel; honest QC that separates technical checks from
actually watching the result; a ready-to-post package with every
finished video.

### What it does better than our v2
- **The clearest layered QA in any repo studied** — asset gate
  before scene work, a named camera spec, and a living-world
  overlay as a separate, reusable layer.
- **The only suite written for Muse specifically**, and the
  only one with a multi-part series example (Parts 1 and 3 of
  one story).
- **Adaptation is honest**: paths, webhooks, and characters/
  voices are placeholders the builder must point at their own
  setup; the author says plainly they are not from a video
  background and built by learning.

### What it does worse / what is missing
- Very new and small (11 commits, 0 releases, one day old at
  research time); Roblox outputs shown at 720×1280, not
  1080×1920; no SensBlox formula; Indonesian-language focus
  means its story examples do not map directly onto "In this
  town"; no Blender path.

### Ideas we adopted (in our own words)
1. **An Asset Gate** — a per-video checklist of every asset as
   present/missing, verified on a still before any render.
2. **A camera spec written as angle · lens · light on every
   beat**, never a vague word like "cinematic".
3. **A living-world overlay as a separate layer** (breath/blink,
   reaction delay, ambient motion, props that keep their state
   across beats).

---

## 5. laSenu/roblox-in-this-town

- Link: https://github.com/laSenu/roblox-in-this-town
- Licence: **UNCLEAR — check before reuse. The README says MIT
  (see LICENSE); the repo metadata says "Other (NOASSERTION)".
  Do not treat it as MIT-licensed on the README alone. Ideas
  below are paraphrases only; nothing is copied.**

### What it does
A free Claude Code skill for vertical Roblox story shorts in the
viral "In this town" style. Real Roblox characters act it out in
real Roblox places. Claude drives Roblox Studio itself (via
Studio's built-in MCP server): it builds the places, dresses the
characters, plans every camera move to the spoken words, renders
the video frame by frame, and adds voice and captions. No AI
video generator — everything is real Roblox, made by code you
own. It is a foundation, not a template: it gives no ready-made
code, characters, or maps; Claude writes your toolkit with you
in the first session. First session (once, several hours): Claude
checks setup and builds a small toolkit in your project folder
(Studio connection, place builders, characters, a face set,
camera, render loop, voice, assembly, quality report); you choose
a style from a menu and a channel hero from a few options. Every
video after that: you bring the story; Claude shapes it into a
script with the structure of the hits and changes nothing without
your yes; voice is a free local voice or your own recording, and
the spoken words become the clock of the whole video; Claude
plans and renders the first place only (5–15 s) and shows it to
you; after your yes, it does the rest and checks the finished
video against measured numbers. In the author's runs, a 74 s
video with 4 places took 30 minutes to the first approval and
76 minutes total (32 of them rendering). One fresh chat per video.

What it gives you, per the page: about 75 problems already solved
(flickering bodies, blurry characters, camera inside a tree,
captions out of sync, hidden scripts in free models, faces that
render blocky, hair that silently disappears — each with a fix);
measured numbers instead of guesses (first 1.5 s, how many
places, how the camera moves, how long a shot lasts, how loud,
how fast the narrator talks); a style menu instead of one look
(tone, world, faces, camera, captions, voice, graphics, sound;
unchosen items stay on tested defaults). Practical warnings:
while frames render (15–35 min per video), Studio must stay
visible on screen — a covered window gives empty frames; set one
Studio property by hand once or code poses fail; Creator Store
models often contain scripts, and the skill strips them before
use; nothing is uploaded to Roblox without consent.

### What it does better than our v2
- **The deepest "In this town" knowledge base in this round**
  — 75 solved pitfalls, measured numbers, a style menu — and a
  real-Roblox picture, not a lookalike.
- **"First place only, then your yes"** is the sharpest version
  of v2's "first 10 seconds" milestone.
- **Most-starred repo in this round** (150 stars, 33 forks).

### What it does worse / what is missing
- Knowledge only — no engine, no ready code, no characters or
  maps; first session costs several hours and heavy Claude usage;
  Windows-tested only; Studio must stay visible while rendering;
  licence unclear (see above).

### Ideas we adopted (in our own words)
1. **"First place only" gate** — render and approve the first
   place (5–15 s) before the rest, instead of a stills sheet
   alone.
2. **A style menu with tested defaults** (tone, world, faces,
   camera, captions, voice, sound) so a builder picks rather
   than invents.
3. **A pitfalls file** — every bug hit so far, with what you
   see, why, and what to do — kept as a living appendix to the
   checklist.

---

## 6. CocajolaOffical/town-story-engine

- Link: https://github.com/CocajolaOffical/town-story-engine
- Licence: MIT for code/docs; included third-party assets keep
  their own terms (Roblox avatar items belong to Roblox and
  their creators; sound effects from named free sources, do not
  resell the raw sounds; ground textures CC0; fonts under the
  SIL Open Font Licence). Not affiliated with Roblox.

### What it does
Make "In this town" story videos — vertical Roblox-style Shorts
where a weird rule runs a whole town. Blocky characters in real
Roblox clothing, bouncy animation, a narrator, one-word captions,
fast cuts. You describe the idea; Claude writes it, stages it,
voices it, and renders it on your own computer. Everything free
except Claude (needs a Claude Pro plan or higher, or a Claude
API key). A beginner tutorial walks through every click (~15
minutes setup, its figure). Pipeline, by hand (Claude normally
runs these): a setup check that installs/checks everything → a
test video → a new video from text → a per-sentence plan file
(for each sentence: where it happens, who stands where, what
they do on which word) → narration + word timings → a check
step that lists every problem to fix → a quick preview → a
full-quality render. Finished video at 1080×1920. Blender
renders it; the plan file drives spring-physics ("bouncy")
animation, camera shot choices, extras, footsteps, and effects.
33 characters are bundled; mix and match them into new ones, or
fetch any Roblox item with a free Roblox API key. Voices: free
Microsoft voices via a free online TTS service (no account),
free offline Kokoro, or ElevenLabs (best quality; free plan
~10 min/month, then paid). Music: a soft background bed is made
for you, or drop in any instrumental you have rights to. A 60 s
video takes roughly 5–30 minutes to render in full quality,
depending on the computer; about 3 GB free space needed. Tested
on Windows 11; Mac and Linux work too.

Its page carries a safety rule worth copying: the project never
asks for your Roblox password or browser cookie, and if any tool
asks for the Roblox security cookie, do not give it — that is how
accounts get stolen. Keys go in a local env file that never
leaves your computer.

### What it does better than our v2
- **The closest thing in this round to v2's own goal** — a real
  Blender engine (not code-rendered, not AI video) for "In this
  town" stories, with bundled characters, a per-sentence plan
  file, a named check step, and a beginner tutorial.
- **The most concrete render-time claim in this round**
  (5–30 min for 60 s).
- **Second most-starred in this round** (103 stars, 48 forks).

### What it does worse / what is missing
- Needs a paid Claude plan; no SensBlox 10-beat formula on the
  page (its shape is the generic rule-town shape); one commit,
  so no track record of fixes; bundled Roblox items carry
  Roblox's own terms, so they cannot be treated as freely
  reusable assets.

### Ideas we adopted (in our own words)
1. **A per-sentence plan file** (place, who stands where, what
   they do on which word) as the single machine-readable source
   of truth, alongside the prose script.
2. **A beginner tutorial that walks through every click** with
   what you will see at each step, plus a test video as the
   first run.
3. **A named check step that lists every problem and must come
   back clean before the preview** — and the explicit rule never
   to hand over a Roblox password or security cookie.

---

## 7. Projects studied in v2 — kept here for completeness

Studied 2026-12-09 in v2; full notes in
`~/workspace/roblox-shorts-v2/REFERENCE_PROJECTS.md`. Summarised
here so v3's reference file is complete without re-doing v2.

- **Stupi9/snx-style-skills** — MIT. Three small Claude skills
  (whole Short, camera moves, 3D bug check), measured from the
  20 most-viewed "In this town" Shorts. 11 stars, 4 forks,
  10 commits, created 2026-12-04. Best idea: a separate,
  automatic bug-check skill. Adopted in v3 as the bug-check pass.
- **yuzhang-zhong/roblox-style-video** — see §2 above (studied
  in both v2 and v3).
- **FadhilHumam/roblox-shorts-cutscene** — no licence stated on
  the repo page; do not reuse its code or text until a licence
  is confirmed. Studio plugin that plays a story as a live
  cutscene in Edit mode; the story is one timed data file.
  0 stars, 0 forks, 6 commits, created 2026-12-02. Best ideas:
  a machine-readable story file; a counted director pass of two
  rounds minimum; concrete camera minimums.
- **nocodehack/nocodehack-roblox-engine** — Apache-2.0. One line
  in, finished Short out: story file, checks, Blender animation,
  sound, captions. 69 stars, 9 forks, 49 commits, 21 releases,
  created 2026-11-13. Note: its own guide says its GitHub
  account was suspended at the time of writing and under appeal.
  Best ideas: one-sentence revisions; four quality tiers;
  a "pass the report" gate before rendering.
- **Harishisonline/rblx-animates-skill** — licence unclear:
  README says code/docs MIT, repo metadata says "Other
  (NOASSERTION)" — same trap as laSenu; check before reuse.
  Claude skill + Blender kit behind the @rblxanimates channel.
  21 stars, 7 forks, 10 commits, created 2026-11-16. Best
  ideas: named approval gates in order; ship a finished example
  with its QA report; a composed fallback music bed instead of
  a copyrighted track.
- **ezpeezee/beta-version-blox-studio** (now under
  BetaVersionHQ) — MIT. Idea/script → 9:16 blocky 3D short,
  code-built characters and places, free Kokoro voice.
  47 stars, 3 forks, 11 commits, created 2026-11-12. Best
  ideas: free local voice as the default; a 10-second test
  project; shots stretch to fit the line, the voice is never
  sped up.
- **Kreelux — Xenost page**
  (https://kreelux.com/resources/roblox-story-shorts-claude-blender)
  — no licence stated on the page; files described as free to
  download. A guide rebuilding the Xenost format in Blender
  with Claude. Best ideas: a second story shape (7-beat
  escalation ladder: title as first line, proof gag, 3–5
  escalating situations, roast, set-piece, twist, one-line
  button); the voice-speed question spelled out deliberately;
  "first 10 seconds only" as a named rule. Its income and view
  figures are the page's claims, not verified here.

---

## 8. Other "in this town" repos found by search

Search was by web search engine (GitHub's own search page was
not opened — no live-browser access in that task), so this list
is "found by search", not "verified by GitHub search".

- **mromidev/claude-animated-shorts** — free Claude skill for
  viral animated story shorts (2D characters in a 3D world)
  with three.js + Remotion; cited as bundled inside
  playlikemen (§3) and listed on a trending page at 273 stars.
  **Not opened directly — found, not verified in detail.**
  Possibly the upstream of the ZIP's audio module (the ZIP's
  audio folder carries a licence file naming it) — a lineage
  worth confirming in v3, not assumed. Treat as **unconfirmed
  upstream lead**.
- **Stupi9/snx-style-skills** — already studied in v2; see §7.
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
  with the licence caution in §5.

---

## 9. Popular videos studied — the evidence base

Full notes in `research/RESEARCH_NOTES.md` §4 (28 videos).
The short version, with the counts as cited there:

- **TikTok Huss wave (Nov 2026):** "While they are out
  partying" — @larpniverse, 13 Nov 2026, ~94M views by 1 Dec;
  its sequel ~57.4M; "In this town everybody husses" —
  @synelite1, 24M; "Everyone is playing GTA 6 except me" —
  @synelite1, 13.7M; "Every time someone says your name, you
  get $1" — @neyroblox23, 12.8M; "Every ball sleeps except me"
  — @synelite1, 12.5M; "Showers cost millions" — @larpniverse,
  11.4M; "Your neck gets longer every time you say no" —
  @jexario, 10.0M; "Every huss makes your head bigger" —
  @synelite1, 10.0M; "Three husses in your whole life" —
  @huss.hero (Instagram), 6.7M.
- **YouTube Shorts, BloxyRiddles (Oct 2026):** "HIDE AND SEEK
  IS DEADLY", 14,669,016; "GRAVITY FLIPS ONCE A YEAR",
  10,558,372; "Blinking Is DEADLY", 10,119,388; "Standing Up
  Is DEADLY", 9,490,927; "Everyone Wears A Paper Bag",
  8,998,744 (Part 2: 5,765,320); "Walking Alone Is DEADLY",
  8,017,934; "Your ONE power Is IMPORTANT", 6,000,676.
- **SensBlox:** "The Ocean Pulls Back", ~35M (watched 9 Dec
  2026); "Climb The Well", ~512K — the cliffhanger exception.
- Counts are secondary-source snapshots on their check dates;
  they will have moved. Plot details for Paper Bag, the
  deadly-tag story, and the playing-Roblox-is-deadly story
  come from repost summaries, not the originals — second-hand.

What repeats across the top ones (see `FORMULA.md` §3): rule in
line 1 shown in shot 1; "everybody … except me"; an ordinary
act made strange or costly; escalation you can see; a twist
that turns the rule around; a counted or named payoff; a second
half, not just a hook; a rule with sizes; an ending that loops
or reverses, not a lesson; series and sequels that multiply.

---

## 10. Ideas adopted in v3 — priority order

1. **A per-sentence plan file as the single source of truth.**
   From Cocajola, the ZIP, and playlikemen: for each sentence —
   place, who stands where, what they do on which word — plus
   camera (angle · lens · light, from bungrahman) and the shot's
   caption words. Everything downstream (stills, voice timings,
   render, QA) reads this file.
2. **An Asset Gate before any scene work.** From bungrahman:
   a per-video checklist of every asset as present/missing,
   verified on a read-back still before rendering.
3. **"First place only" as the first approval gate.** From
   laSenu, the ZIP stills step, and v2's first-10-seconds rule:
   render and approve the first place (5–15 s) — picture, voice,
   captions, camera — before the rest of the video is built.
4. **A six-shape table: the ZIP's five shapes plus SensBlox.**
   From the ZIP and SensBlox: 25–45 s cliffhanger/dark twist,
   60–100 s rescue-tool, 90–120 s greedy/afraid-town, ~2 min
   SensBlox wonder story. Each shape states length, pace,
   narrator, and ending type.
5. **A living-world overlay as a separate layer.** From
   bungrahman, the ZIP, and Cocajola: breath/blink cycles,
   reaction delay, ambient motion, a breathing camera, props
   that keep their state across beats, background people and
   cars — added after the story beats work.
6. **One build command that runs the whole chain in order and
   ends with a QA report.** From playlikemen: voice → timings
   → mix → render → captions → QA, one command, one report.
7. **Captions delivered two ways.** From playlikemen: burned
   in, plus a separate green-screen/alpha clip, both checked
   against the Shorts safe zone.
8. **A style menu with tested defaults.** From laSenu: tone,
   world, faces, camera, captions, voice, sound — pick, do not
   invent; unchosen items stay on tested defaults.
9. **A counted director pass — two rounds minimum.** From
   v2/FadhilHumam, reinforced by laSenu's first-place gate:
   look at every shot, fix, look again.
10. **A moving draft preview before the full render.** From
    yuzhang-zhong and Cocajola's quick preview: a low-quality
    moving preview of the whole Short, watched end to end
    before the post-ready render.
11. **A tension-curve check.** From yuzhang-zhong: after the
    script, sketch tension over time, mark the twist, the
    strongest moment, and any stretch over ~20 seconds with
    nothing new, and fix the script before animating.
12. **A publish kit.** From yuzhang-zhong and bungrahman: after
    the render, a cover frame, posting copy (title options,
    description, hashtags), and a final file check.
13. **A beginner tutorial + test video as the first run.** From
    Cocajola: walk through every click with what you will see
    at each step; the first run is a test video, not the real
    story.
14. **A pitfalls file as a living appendix.** From laSenu: every
    bug hit so far, with what you see, why, and what to do.
15. **Shot plan as one shot per 2–5-word phrase.** From
    playlikemen and the ZIP: mean shot about 1 s, 2 s cap except
    the opener; a line longer than its shot stretches the shot,
    the voice is never sped up to fit it (subject to the open
    voice-speed question).

## What v3 did NOT adopt

- **AI-video final clips** (yuzhang-zhong's default finish):
  v3's quality bar is real renders (Blender/Studio) or honest
  code renders; do not reintroduce generated clips as the final
  step.
- **Manual OBS recording of a Studio viewport** (v2's
  FadhilHumam note): useful as a reference, but v3 renders
  frames directly.
- **Copyrighted music beds** (rblx-animates' channel default in
  v2): use a licensed bed, a recording of your own, or a
  composed original bed — never a track found online.
- **The ZIP's download/run/browser-driving instructions**:
  keep the ideas (free local voice; word timings first;
  openly licensed models only), write v3's own setup steps,
  and never ask the user for a Roblox password or security
  cookie (Cocajola's rule).
- **The ZIP's subscription gate:** rendering blocked until the
  human subscribes to a named channel. Not in v3, ever.
- **Vendor lock-in rules** ("never use other skills or built-in
  voices", ZIP): a quality rule is not a lock-in instruction.
- **Copying any of these projects' code, prompts, or
  transcripts.** The ideas above are paraphrases. If v3 ever
  borrows a mechanism (for example a bug-check list), write it
  in v3's own words and credit the source by link, as in the
  table above. The ZIP is a structural starting point, not a
  source to copy from.

## Sources (checked 2026-12-09, page text only — no repos cloned, nothing installed, nothing run)

- https://github.com/hackerlolord/roblox-shorts-skill-suite
- https://github.com/yuzhang-zhong/roblox-style-video
- https://github.com/playlikemen/roblox-reels-skill
- https://github.com/bungrahman/muse-video-skills
- https://github.com/laSenu/roblox-in-this-town
- https://github.com/CocajolaOffical/town-story-engine
- https://github.com/Stupi9/snx-style-skills
- https://github.com/FadhilHumam/roblox-shorts-cutscene
- https://github.com/nocodehack/nocodehack-roblox-engine
- https://github.com/Harishisonline/rblx-animates-skill
- https://github.com/ezpeezee/beta-version-blox-studio
- https://kreelux.com/resources/roblox-story-shorts-claude-blender
- https://www.youtube.com/watch?v=Aghs7MBdv6M
- ZIP (read-only listing + root-doc headings only):
  `~/workspace/user/files/Roblox-Shorts-Skill-Suite-fixed.zip`
  and `~/workspace/user/files/Roblox.Shorts.Skill.Suite.Ver.1.0_0_mp3k.zip`
- v2 reference (built on, not redone):
  `~/workspace/roblox-shorts-v2/REFERENCE_PROJECTS.md`
- Video research and counts: see
  `research/RESEARCH_NOTES.md` in this folder (§4, with sources per video)
