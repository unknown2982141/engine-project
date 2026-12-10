# The formula — how to make an "In This Town" video

In the engine's own words, from the verified SensBlox study
(2026-12-09: Kreelux tutorial "How to Make Viral 3D Roblox Shorts
Using Claude", 8:01, + resources page, + 5 SensBlox Shorts watched in
full) and from what this engine actually does. Copy the structure,
never the story.

## 1. What an "In This Town" video is

A vertical Roblox Short (1080×1920, 9:16) that opens on a town with
**one strange rule everybody lives by**, follows the one person who
is different, and ends with the rule breaking — or with a warm
button that sends the viewer back to the start. Blocky characters in
real Roblox clothing, bouncy animation, one-word captions, fast cuts.

The sentence that starts almost every one: **"In this town, …"**
Then the rule, visible at once, in the first 2 seconds.

## 2. The 10-beat formula (in order — do not reorder)

Verified from the five Shorts studied. The beats, in order:

| # | Beat | What it does | Red Button example |
| --- | --- | --- | --- |
| 1 | **World hook** | The rule, visible at once, in the first 2 seconds. Line 1 names a rule you can see. | "In this town, there is one big red button." |
| 2 | **Wonder** | 3–4 short beats of the town living with the rule. | The pole in the square, the yearly gathering, nobody presses it, nobody leans on it. |
| 3 | **Rule** | The rule made plain — a sign in the world, or the rule said out loud. Numbers as digits. | "Stay 3 steps back." / "Nobody presses it." |
| 4 | **Omen** | Something small goes wrong first; a warning sign. | Grandpa Ned: the button is 100 years old, nobody remembers what it does. |
| 5 | **Underdog** | One person is different from everyone else. Name, age, flaw or fear. | Mia, 9, the only kid who isn't scared. She sits on the bench, waves at it, says good morning to it. |
| 6 | **Wisdom** | A piece of advice, planted early, that sounds small. The ending must use it. | — |
| 7 | **Disaster** | The rule is broken, or about to be. The world stops: sound drops, the clock hums, lights flicker, fountain stops, wind stops, birds stop. | The square fills up, 200 people hold their breath, Mia walks forward. |
| 8 | **Realisation** | The underdog (or the town) understands what the rule was for. | "It must be pressed before the last bell. Not one second later." |
| 9 | **Underdog wins** | The underdog does the thing only they can do. | Mia reaches out her hand. |
| 10 | **Warm button** | A warm closing line that sends the viewer back to the start — the loop. | — (Red Button replaces this with a cliffhanger; see §3) |

**Plus a loop back to the opening line.** The last line should make
the first line hit again.

### Supplied-script exceptions (Red Button — do not "fix" these)

The Red Button script was supplied by the user as written, and the
formula bends around it instead of rewriting it:

- **No Wisdom line was supplied.** Beat 6 is blank. Leave it blank
  and record it — do **not** invent a wisdom line.
- **Third-person, not first-person.** The standard formula is
  first-person young-boy narration. Red Button is third-person
  ("Then there is Mia."). Recorded as an exception, not rewritten.
- **265 words / 77.5 s, not 410 words / ~2 min.** That is ~205 wpm
  at the rendered pace — the pace is right, the length is the
  supplied script's. Do not expand or trim it without being asked.
- **Shape E cliffhanger, not a warm button.** See §3.

If a beat does not apply to a supplied script, keep the placeholder
and write why in the script's beat map. Never invent the missing line.

## 3. The cliffhanger exception — Shape E

Verified exception: **Climb The Well** ends on a cliffhanger instead
of a warm button. Beats 9–10 are replaced by the cut-off: the rule
breaks, the sky turns red, someone pressed it first — and the answer
is the next Short. **Do not explain who.**

Red Button is Shape E: its last line is "…but someone pressed it
first." That is the whole point of the shape. A cliffhanger is not a
missing ending; it is the ending.

## 4. Format (verified)

| Item | Value |
| --- | --- |
| Length | ~2 min for the standard shape (~410 words); ~60 s for a supplied 265-word script at ~205 wpm |
| Words | ~410 words, ~205 wpm. A 60-second Short has about 30 lines; a 2-minute Short has about 80. |
| Narration | First-person young-boy narrator (standard). ElevenLabs 11v3: Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05. |
| Word timings | Free Whisper **before** animating; every cut lands on a word. Measured timings beat estimates by seconds by the end (Red Button drift: mean −2.67 s, max 5.44 s). |
| Cameras | **One camera per shot.** Camera on the side the character faces. Never a keyframe on the cut frame. Riding objects share the keyframe type of what they ride. |
| Animation | **Animate the first 40 seconds only, not 40 frames** — then QA, then continue. Three rules above, plus: hands not inside the body, not floating, character lit, face on the right word. |
| Characters | Blocky Rig, 300+ faces (Blender reference); dress from the Roblox catalog with a contact-sheet check. Here: code-built R6, 16 face specs, 39 avatars. |
| World | Free Polyhaven / Sketchfab only (Blender reference). Here: code-built sets + ambientCG CC0 textures on setup. |
| Lighting | Warm light, one light per character. Values: see `library/lighting/`. |
| Captions | Big white word-at-a-time with black outline (120 px, y=h−320), plus smaller full-line captions. |
| Music | Light music underneath. **The SensBlox music track was not identified** — do not claim to know it. |
| Title | 3–6 words + one emoji. |
| Preview / QA | 25% resolution, 2-sample MP4 preview; **3 stills per shot** (start / middle / end); QA round shot-by-shot; **re-render only broken shots**. |
| Final render | EEVEE, 1080×1920, 100%, 24 fps, PNG frames, then FFmpeg to MP4. Render samples unresolved (16 spoken vs 64 in a screenshot — do not pick one). This engine: Node + three.js rasteriser, same frame spec. |

## 5. The 5 story shapes (intake shortcuts)

Source: `templates/shapes.json`. These are shortcuts **to** a script,
not a replacement for the 10 beats — the beats stay the spine.

| Shape | Name | Feel | Words / length | Beats |
| --- | --- | --- | --- | --- |
| S1 | The rule becomes the rescue | Hopeful, clever | ~200–340 words / 60–100 s | Full arc; Wisdom is the rescue tool |
| S2 | The greedy one gets caught | Funny, satisfying | ~300–380 words / 90–110 s | Underdog tempts, Omen ignored, Disaster, Realisation, Warm button with the greedy one caught, not hurt |
| S3 | The town is afraid for the wrong reason | Warm, surprising | ~340–410 words / 100–120 s | Omen (the fear is wrong); Realisation at 75%: the scary thing was kind all along |
| S4 | A newcomer breaks the rule | Quick, bright | ~120–155 words / 35–45 s | Short arc; newcomer breaks the rule on day one |
| S5 | The rule breaks the world | Tense, must-watch-next | ~85–120 words / 25–35 s | **Shape E cliffhanger** — beats 9–10 replaced by the cut-off. Red Button is this shape (supplied script: 265 words / 77.5 s — longer than the band, kept as supplied). |

A bare idea comes in, one shape is picked, the script is written to
the beats, and the length band is a guide at ~205 wpm — **do not
speed up the voice to fit a band.**

## 6. Worked example — Red Button (as supplied, not rewritten)

User-supplied script, 265 words, 30 lines, Shape E cliffhanger.
Full text: `scripts/red-button.md` (+ `scripts/red-button.json` plan,
63 shots). Beat map (from the plan):

- Beats 1–2 (lines 1–4): the button, the pole, the yearly gathering.
- Beat 3 (lines 5–7): the rule made plain — gloves, the sign, kids
  count the steps before they read.
- Beat 4 (lines 8–11): the Omen — 100 years old, nobody remembers
  what it does, and that never stopped anyone being afraid.
- Beat 5 (lines 12–17): the Underdog — Mia, 9, not scared, waves at
  it, says good morning, the town thinks she is strange, she thinks
  it looks lonely.
- Beat 6: **no Wisdom line supplied — blank, recorded.**
- Beat 7 (lines 18–24): the Disaster — the square fills, 200 people
  3 steps back, clock hums, lights flicker, fountain stops, wind
  stops, birds stop, all 200 hold their breath, Mia walks forward.
- Beat 8 (lines 25–27): the Realisation — the stranger kneels,
  "It must be pressed before the last bell. Not one second later."
- Beat 9 (line 29): the Underdog wins — Mia reaches out her hand.
- Beat 10: **replaced by the cliffhanger** — the sky turns red,
  "…but someone pressed it first."

Rendered: 1,861 frames, 77.541 s, 1080×1920, 24 fps, QA 0 errors /
2 warnings; crowd 200; prop states pixel-verified. Voiced mix exists
separately (74.025 s) — the final voiced stitch is the step that was
still open when this library was built.

## 7. Factory workflow — script in, Short out

One script in, a finished Short out. Batch 10 at a time. A gate at
each stage; a failed gate stops the line, it does not get waved
through.

| Step | Command / file | Gate |
| --- | --- | --- |
| 0. Setup | `python3 setup_check.py` | Must say READY. `library/fetch_assets.py --check` for fonts/textures. |
| 1. Script | Write it, one line per sentence. Map it to the 10 beats. | Beat map complete; missing beats recorded, not invented. |
| 2. Plan | Copy `templates/in-this-town.json` → `scripts/<slug>.json`; one shot per line, in story order. `tools/convert_red_button.py` shows how 30 lines become 63 shots. | `make_video.py check <slug>` — lint 0 errors. |
| 3. Place 1 | `make_video.py place1 <slug>` — first shot placed in the set. | **Human approval** (`place1-approved.json`). Do not fake it. |
| 4. Voice | `python3 audio_tools/make_voice.py --script scripts/<slug>.txt --out audio/narration.mp3` | Narration exists, pace ~205 wpm, first 10 s verified to contain voice. |
| 5. Timings | `tools/whisper_timings.py` (faster-whisper, base, CPU int8) → `audio/timings/<slug>-words.json` | **Measured**, not estimates. **Count the words** — Red Button's file held 263 timed words at one point (Whisper dropped the unstressed "In"); after a re-run it holds 265. |
| 6. Stills | `make_video.py preview <slug>` — 3 stills per shot (start / middle / end). | **Human approval** (`stills/approved.json`). Face on the right word, character lit, hands not inside the body, not floating, camera on the facing side, no key on the cut frame. |
| 7. Preview | Full preview render, 25% / 2-sample. | QA 0 errors. Fix the broken shots only. |
| 8. Final | `make_video.py final <slug>` — 1080×1920, 24 fps, PNG frames → FFmpeg MP4; captions on measured timings; mix at −14 LUFS. | Gate PASS, 0 blocking. Watch the frames. |
| 9. Publish | `make_video.py publish <slug>` | Title 3–6 words + one emoji. Delivery PASS. |

`make_video.py` commands (full list): `demo / new / voice / check /
place1 / approve-place1 / preview / approve / final / publish / qa /
list`. See `make_video.py --help` and `README.md`.

## 8. What not to do

- Do not reorder the beats to fit a line count.
- Do not invent a Wisdom line, a narrator flaw, or an ending a
  supplied script does not have.
- Do not speed up the voice to fit a length band.
- Do not use a keyframe on the cut frame; do not put the camera on
  the wrong side of the character; do not let a riding object use a
  different keyframe type from what it rides.
- Do not present synthesised SFX, synth music, a Kokoro adult voice
  or estimated timings as the real thing.
- Do not claim "perfect" / Opus-level until a voiced render passes
  all blocking gates and its frames have been watched.
- Do not copy the ZIP's code, a tutorial's assets, or another repo's
  code/prompts/transcripts verbatim. The ZIP was inspected read-only
  as a structural foundation only.
