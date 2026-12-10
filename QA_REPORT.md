# QA Report — Roblox Shorts Engine (`roblox-shorts-engine/`)

**Date:** 2026-12-09 · **QA agent:** testing subagent (read-only except test outputs; no source files changed, no GitHub push)
**Scope:** end-to-end test of the built engine as found in `~/workspace/roblox-shorts-engine/`. No rebuild, no push.

## Verdict: NOT READY to push to engine-project

The engine runs end-to-end and produces real video, and the plumbing (CLI, gate, lint, captions, audio mix, publish kit, fonts) mostly works. But the flagship Red Button pilot **cannot be rendered as a real video today**, for three independent blocking reasons, and the demo that does render contains broken shots that the automated gates pass anyway:

1. **OOM kill — the renderer cannot finish a 77.6 s render.** Two full Red Button runs died at exactly frame 1624/1861 (~67 s in, standard profile 720×1280), killed by the kernel OOM killer. A 60 s / 1440-frame run completes; the ceiling is between 1440–1624 frames at standard profile, and would be lower at high profile (1080×1920). A ~2 min SensBlox-format video (~2880 frames) is impossible in one run. (§5, §10-B1)
2. **The Red Button plan renders an empty square.** `bounce/clips/red-button/plan.json` (30 sentences) carries casting only as `whoStandsWhere` strings; nothing in the codebase parses that field, and the plan has zero `characters`/`crowd` entries. The renderer only reads `sentence.characters` / `sentence.crowd`. Verified visually: sentence 3 ("everyone gathers around it") renders with no people at all. Mia, the stranger, the 200-person crowd and the mayor never appear. (§5, §10-B2)
3. **The Red Button plan fails the engine's own lint gate (27 errors).** Every sentence except the opener has 6–11 words; lint demands max 5 words per shot. `make_video.py check red-button` and therefore `final` cannot pass without re-splitting the plan into ~60 shots or changing the rule. (§5, §10-B3)

Secondary blockers: camera presets are defined against the button origin while characters stand ~2 units in front of it, so `close`/`low`/`signClose`/`fountainClose` shots break (brown screen, giant clipped sign, abstract grey column); the lint head-measurement silently skips heads it cannot project, so the demo's broken shots pass lint; the clock-tower prop has a floating roof and a buried (invisible) clock face. Details and file/line references below.

**What does work:** setup check READY; demo renders end-to-end in 1m53s to a playable 1080×1920/24fps MP4; test-story renders with faces that actually change (neutral → curious → surprised); Asset Gate refuses a bad story and the renderer refuses on a failed gate; narrate `--skip-synthesis` reproduces the Red Button timings exactly (265 words, 0 diffs); audio mix normalises to −14.16 LUFS vs −14 target; fonts + OFL licence present; no hidden TODO/stub found (placeholders are labelled honestly).

---

## 1. Setup check — PASS

Command: `python3 setup_check.py` → exit 0, **READY**

```
[ok  ] node >= 20: node 24.22.1
[ok  ] npm dependencies: three + @napi-rs/canvas installed
[ok  ] ffmpeg: ffmpeg version 8.1.2
[ok  ] python >= 3.10: python 3.12.3
[ok  ] fonts: 3 bundled font(s) in fonts/
[ok  ] blender (optional): blender not installed (optional — Node renderer does not need it)
```

## 2. Demo end-to-end — PASS with broken shots (see frame notes)

Command: `time python3 make_video.py demo` → **1m53s, exit 0**. Steps ran: gate, lint, render, preview, export, qa, publish.

- Output: `bounce/clips/demo/out.mp4` — **859,481 bytes, 1080×1920, 24 fps, 314 frames, 13.083 s**, H.264 High, yuv420p, libx264 (ffprobe verified, plays).
- Frames: 314 PNGs in `bounce/clips/demo/frames/` (+ `manifest.json`).
- Preview: `bounce/clips/demo/preview.mp4` 270×480, 181 KB; stills: 30 in `bounce/clips/demo/stills/`; publish kit: covers, contact sheet, first-1.5s strip, posting copy, delivery-check.
- QA report: `{"passed": true, "errors": [], "warnings": ["captions inside safe zone (band 1512-1636px of 1920px) — safe-zone check passed", "opening: head 4.0% of frame height at 1.5s (band 10-15%)"]}`.
- Plan: "In This Town, Everybody Can Turn Invisible Except Me", 10 sentences, 41 words, 13.079 s. (Docstring says "12s demo" — actual is 13.079 s. Trivial.)
- Render rate at high profile (1080×1920): 314 frames in 57.2 s ≈ **0.182 s/frame**.

### Frame inspection (demo) — 7 frames viewed

| Frame | Time / shot | What I see |
|---|---|---|
| 1 | 0.0 s, S1 wide | Works. Blocky Milo (blue shirt) centre, worried crowd behind, red button pole, bench, sun, blue sky. Big white caption "In" with black outline, lower third. **Defects:** sign at left edge is clipped — reads "…y 3 steps / …back."; clock-tower roof is a red pyramid floating with a clear sky gap above the tower; tower's beige top box is blank (no clock face). |
| 60 | 2.5 s, S1 wide | Same wide shot, caption "me." — works. Same sign/roof defects. |
| 90 | 3.75 s, S2 `signClose` | **BROKEN.** The frame is a giant close-up of the sign filling the whole frame; text is clipped on all sides ("y 3 ste… / …back.") and unreadable. The `signClose` camera is far too close to the board. Caption "to" is small and sits on the sign's wooden frame. |
| 110 | 4.6 s, S3 medium drift | Milo close-up, neutral face, readable. **Defect:** the red button pole is directly behind Milo's head, so the button sits on his head like a giant red mushroom/hat. |
| 130 | 5.4 s, S4 `close` | **BROKEN.** The entire frame is a flat brown blur with a sliver of yellow face at the bottom edge. The camera is inside/behind Milo's head (hair fills the frame). Caption "My" floats over brown. |
| 150 | 6.25 s, S4 `close` | **BROKEN.** Same brown screen (frame 130–~163, ~36 frames ≈ 1.5 s ≈ 11% of the video). |
| 200 | 8.3 s, S6 `low` push-in, night | **BROKEN framing.** Night sky with stars/moon; a giant yellow square face (Milo's head) fills the middle with no body visible — a disembodied floating head. Dark red triangle (the tower roof) floats above it. Black rectangles (legs?) are cut off at the bottom edge. The `low` preset promises "feet and ground contact clear" — no feet are visible. |
| 240 | 10.0 s, S8 wide slow-creep | Wide shot works, but caption is the single word "I" rendered as a thin white vertical bar with black outline — reads as a glitch/bar, not a letter. (Fixed 124 px Montserrat ExtraBold "I" is a plain stem; no scaling bug, but a legibility nit for 1-letter words.) |
| 314 | 13.1 s, S10 wide | Wide shot, caption "wave." — works. Same sign/roof defects. |

**Root cause (verified in code):** camera presets in `assets/sets.mjs` (`CAMERA_PRESETS`, lines 68–133) are defined against the button origin `[0, ~1.2, 0]`, but characters stand at z ≈ 2 (e.g. Milo at `[0, 0, 2]`). `setupShotCamera` (`engine/render.mjs:535–565`) re-aims at a `targetCharacter`'s head but **never moves the camera position** to keep a standoff distance from the subject. Consequences: `close` camera at `[0, 1.5, 2.2]` is ~0.2 units from Milo's head at z = 2 (brown screen); `low` at `[0, 0.35, 3.5]` is 1.5 units from him (giant head); `signClose` at 2.4 units from a 1.5 m board with a 50 mm lens fills the frame with clipped text. The medium shots work only because the distance happens to be ~2.5 units.

## 3. Test story (`examples/test-story.json`) — PASS with staging defects

Command: `npm test` (render + preview + export) → **36.2 s, exit 0**. 118 frames, 4.9 s, `test-output/final.mp4` 250,492 bytes, 1080×1920/24fps, ffprobe-verified. Render rate ≈ 0.168 s/frame at 1080×1920.

- Frames: 118 in `test-output/frames/` (+ manifest), preview 52 KB, 9 stills.
- Faces change correctly: S1 neutral (frame 1) → S2 curious, one eyebrow raised, small smile (frame 60) → S3 surprised, wide eyes, open round mouth (frame 100). `targetCharacter: milo` re-aims the camera; camera is on the facing side in all three shots; Milo's feet are on the ground in the wide shot (no floating characters).
- Captions on screen, big white with black outline, word-at-a-time ("In", "can", "except").
- **Defects (same as demo):** sign clipped at left edge in the wide shot; floating red tower roof; blank clock box; the red button sits directly on top of Milo's head like a hat in the medium shots (frame 60, 100); in frame 100 the caption "except" overlaps Milo's legs; in frame 100 Milo's raised waving arm angles out of frame and reads as a detached blue plank beside the torso.

## 4. Gate enforcement — PASS (with a gap)

- Failing story built at `test-output/gate-fail-story.json` (unknown character `zorblax`, unknown face `nonexistent-face`, unknown set `atlantis-underwater`).
- `node engine/gate.mjs --story … --clip test-output/gate-fail` → **exit 1, verdict `fail`, 3 blocking misses** (character, expression, set) + 2 advisory (no timings, no narration). `asset-gate.json` written correctly.
- `node engine/render.mjs --story … --out … --gate test-output/gate-fail` → **exit 1, refuses, 0 frames written**. PASS.
- Without `--gate`, the same story still fails (exit 1, 0 frames) because the unknown set throws — verified with the real exit code (an earlier `| tail` pipeline had masked it; pipe exit codes are not the renderer's).
- **Gap:** the gate never checks that a plan contains any characters at all. The Red Button plan (zero characters) gets 75 gate items and fails only on one SFX cue, "Flicker" (see §5). A character-less plan should be a gate failure, not a pass-with-advisory.

## 5. Red Button plan — valid JSON, but unrunnable as a real video

`bounce/clips/red-button/plan.json`: **valid JSON**, title "In This Town, Nobody Touches The Red BUTTON", **30 sentences, 265 words**, last sentence "but someone pressed it first." 76.158–77.561 s → **77.561 s** total. Shape E cliffhanger, Mia, red button, 200 people 3 steps back, stranger in grey coat, sky turns red — script as supplied, not rewritten. Timings note says 205 wpm estimate, ~77.6 s (not 60 s).

- `node engine/render.mjs --story … --check` → **"check: OK"** (does not catch any of the below).
- `node engine/lint.mjs --story …` → **27 errors, 115 warnings, exit 1**. Every sentence except the opener has 6–11 words; lint rule is max 5 words per shot (`engine/lint.mjs:64–68`, "one shot per 2-5-word phrase"). Also 30× "no characters in frame (empty shot)" warnings and "shots with 2+ people: 0%". So `make_video.py check red-button` and the `final` path (which runs check) cannot pass as the plan stands.
- `node engine/gate.mjs --story … --clip bounce/clips/red-button` → **exit 1, verdict `fail`, 1 blocking miss: effect "Flicker"** (a sound cue matching no SFX file or synth keyword; `engine/gate.mjs` SYNTH_CUES list). Advisory: no narration audio. Everything else passes — including the fact the plan has no cast.
- **Full render attempted twice — both OOM-killed (see §10-B1).** A 6 s sample (`--until 6`, 144 frames, 11.3 s) and a 60 s run (`--until 60`, 1440 frames, 110.6 s, exit 0) were completed instead.
- **First-6s sample, inspected:** frame 1 (S1, button+pole only) is correct by design; frame 100 (4.2 s, S3 "everyone gathers around it", `whoStandsWhere`: "crowd at [0, 0, 3.5] face curious") shows **only the pushed-in button pole — no crowd, no people at all**. Confirmed by code: no file in the repo parses `whoStandsWhere` (grep over `*.mjs`/`*.py` = 0 matches); `engine/render.mjs:180,401` reads only `sentence.characters` and `sentence.crowd`, and the plan has neither (0 of 30 sentences). All 13 face names used by the plan exist in `assets/faces.mjs` (calm, curious, determined, gasping, gentle, happy, hidden, holding-breath, neutral, scared, shocked, whispering, worried) — the faces are ready, the casting data never reaches the renderer.
- **Later sentences inspected in the partial full render** (`test-output/red-button-full/`, 1624 frames): frame 1300 (S21 wide night) — empty square, sign clipped; frame 1350 (S22 `fountainClose`, "The fountain stops") — **broken**: camera inside the fountain, frame is an abstract grey column over blue water, unreadable; frame 1450 (S24 `low`, "Mia walks forward") — empty pole/tower at night, no Mia, no feet; frame 1550 (S25 medium, "A stranger in a long grey coat kneels beside her") — empty button pole, no stranger, no Mia.
- **Red-sky mood verified separately** (smoke test, `test-output/red-sky-test.json`, 60 frames, 4.3 s): the `town-square-red-sky` set renders — red sky, red sun disc, Mia (coded `mia` def, red shirt) at `[0.7, 0, 1.3]` with a shocked face. Works when a plan actually supplies a `characters` array. Same defects visible: floating tower roof, clipped sign, Mia's outstretched arm reads as a detached red plank.
- **Render-rate estimate for a full high-profile run:** ~0.17–0.18 s/frame at 1080×1920 → 1862 frames ≈ **5.5–6 min** — if it didn't OOM first (it would; see B1). At standard profile (720×1280) the measured rate is ~0.077 s/frame → ~143 s for 1861 frames, but the run is killed at ~1624 frames (~125 s wall).

## 6. Audio tools — PASS

- `python3 -m py_compile audio_tools/narrate.py audio_tools/mix.py audio_tools/voice.py audio_tools/tts.py audio_tools/make_voice.py` → **OK**.
- `python3 audio_tools/narrate.py --script scripts/red-button.md --markdown --name red-button-qa --skip-synthesis --timings-out test-output/red-button-qa-timings.json` → exit 0, "30 lines, 265 words, ~77.6s at 205 wpm (ESTIMATED timings)". **Reproduced `audio/timings/red-button-words.json` exactly: 265 words, 0 word-level diffs, first word `In` 0.0–0.215, last word `first` 77.276–77.561.** PASS.
- `python3 audio_tools/mix.py --name red-button-qa --timings test-output/red-button-qa-timings.json --out test-output/red-button-qa-mix.mp3` → **exit 0, 27.3 s**. Mix is 77.561 s, 1,862,829 bytes; 6 SFX cues placed (footsteps ×3, clock-bell, gasp, red-sky drone); loudness **before −35.18 LUFS → after −14.16 LUFS, true peak −1.71 dBTP (target −14 LUFS)**. PASS.
- `make_video.py new qa-voice-test …` + `make_video.py voice qa-voice-test --target 3` → exit 0; director built a 1-shot plan; no TTS provider installed (edge-tts/kokoro absent, no ElevenLabs key), so it wrote a **labelled silent** `narration.mp3` (3.0 s) + timings. Honest fallback, clearly printed. (Test clip left at `bounce/clips/qa-voice-test/`.)
- `make_video.py list` works: demo 13.079 s/10 shots final; red-button 77.561 s/30 shots plan only; test-clip 2.634 s/1 shot final.

## 7. Fonts — PASS

- `fonts/Montserrat-ExtraBold.ttf` (183,604 bytes, valid TrueType) and `fonts/Fredoka-SemiBold.ttf` (48,768 bytes, valid TrueType) present, plus `NotoSans-ExtraBold.ttf` fallback.
- `fonts/LICENSE.txt` present: SIL Open Font License 1.1, with per-font attribution (Montserrat, Fredoka, Noto Sans), sources and upstream links. `fonts/README.md` documents the same. PASS.

## 8. Placeholders / TODOs / stubs — no hidden gaps found

Grep for `TODO|FIXME|XXX|placeholder|not implemented|stub` across `engine/ bounce/ audio_tools/ assets/ templates/ tools/ scripts/ skill/`:

| Hit | Honest or hidden gap? |
|---|---|
| `audio/sfx/gasp-breath-placeholder.wav`, `audio/narration-placeholder.mp3`, `audio/music-bed.wav` (8 s synth loop), `audio_tools/mix.py` fallback to placeholder narration/bed | **Honest, labelled.** File names, mix.py log lines ("generated placeholder bed", "writing silent narration.mp3 … as a placeholder — replace it with real voice") and `audio_tools/README.md` all say so. Real voice and real music do not exist yet — that is a content gap, not a hidden code gap. |
| `audio_tools/tts.py:54`, `audio_tools/voice.py:19,151` — ElevenLabs voice id `11v3-young-boy` | **Honest, labelled** "placeholder id: set a real [id]". No ElevenLabs key is configured (`keys.example.env` only). |
| `templates/in-this-town.json` — `{{PLACEHOLDER}}` beat fields | **Honest by design.** A blank template; the README says to replace every placeholder and to leave one in place rather than invent a missing line. |
| `engine/render.mjs:36` — "Nothing here is a placeholder: if a frame cannot be drawn, the run fails" | A claim about frames, not a stub. **The claim is true for drawing but false for casting:** a plan with no characters renders "successfully" as an empty square (see B2). |
| No `TODO`, `FIXME`, `XXX`, or `not implemented` anywhere in `engine/` or `bounce/` | — |

**Unlabelled gaps found by testing (not by grep):** the `whoStandsWhere` plan field is silently ignored (B2); `avatars/*.json` (33 files) are never read by the renderer (B5); lint silently drops unprojectable heads (B4); QA checks pixels, not composition (§10).

## 9. Docs alongside code — PARTIAL GAP

Present in the engine folder: root `SKILL.md`, `README.md`, `CHARACTERS.md`; `skill/SKILL.md`; `skill/references/formula.md`, `qa.md`, `shapes.md`, `shots.md`; `skill/templates/plan-template.json`; `engine/README.md` (documents the headless-GL fallback honestly); `research/OTHER_REPOS.md`.

**Missing from the engine folder:** the v3 docs `PLAN.md`, `FORMULA.md`, `STYLE.md`, `QUALITY.md`, `CHECKLIST.md`, `REFERENCE.md` — they exist only in `~/workspace/roblox-shorts-v3/` (verified present there). `skill/references/` covers formula/qa/shapes/shots but there is no STYLE, CHECKLIST, PLAN or REFERENCE doc in the engine folder. Per the task I did **not** copy them. Gap for the coordinator: a fresh clone of the engine repo would not contain the v3 formula/quality/checklist docs the code references.

Also: the engine folder is **not a git repository** (`git status` → "not a git repository"), so "push to engine-project" currently has no remote/branch to push to from here — the coordinator will need to wire that up.

## 10. Bugs found

### Blocking

**B1 — Renderer OOM-killed on any render longer than ~67 s (standard) — `engine/render.mjs:979–1013` (`renderStory`)**
Two full Red Button renders (standard profile, 720×1280, 1861 frames) died at **exactly frame 1624/1861** with no error in the log; the rerun's session result reports `failureKind: subprocess.oom_killed`, `oomKills: 1` (6 GB cgroup limit). A `--until 60` run (1440 frames, 110.6 s) completes, so the ceiling is **1440–1624 frames at standard profile**. Per-frame retained memory ≈ 6 GB / 1624 ≈ 3.7 MB — almost exactly one 720×1280 RGBA buffer per frame, i.e. roughly one leaked `@napi-rs/canvas` canvas per frame (each frame creates a new canvas at `renderFrame`, `engine/render.mjs:723–727`; nothing disposes it; the JS handle is small so GC doesn't feel the native pressure). At high profile (1080×1920, 8.3 MB/frame) the ceiling would be lower (~700 frames ≈ 30 s). Consequence: the 77.6 s pilot cannot finish in one run, and a ~2 min SensBlox-format video (~2880 frames) is impossible. Fix directions (not implemented by QA): render in per-sentence/per-chunk subprocesses and concatenate, or force periodic GC (`--expose-gc` + `global.gc()`), or dispose canvases explicitly. This must be re-tested with a full high-profile render.

**B2 — Red Button plan's casting is silently dropped — `bounce/clips/red-button/plan.json` vs `engine/render.mjs:180,401`**
The plan carries casting only as `whoStandsWhere` strings (e.g. "mia at [0.7, 0, 1.3] face shocked; crowd at [0, 0, 3.5] face shocked"). No code parses that field (0 matches repo-wide). The renderer reads only `sentence.characters` / `sentence.crowd`; the plan has neither in any of its 30 sentences. `render --check` says OK, the gate fails only on an SFX cue, and the render "succeeds" — producing an empty square with captions. Fix: either a `whoStandsWhere` parser in `normalisePlan`, or regenerate the plan with structured `characters`/`crowd` (the director, `engine/direct.mjs`, already emits that shape — the demo and test-clip plans have it).

**B3 — Red Button plan fails the engine's own lint gate — `engine/lint.mjs:64–68` vs `bounce/clips/red-button/plan.json`**
Lint errors on any non-opener sentence with > 5 words ("one shot per 2-5-word phrase"). The pilot plan uses one line per shot, 6–11 words each → **27 errors, exit 1**. `make_video.py check` and `final` cannot pass. The director splits scripts into ≤5-word shots, so the fix is to re-run the plan through the director's shot-splitting (or consciously relax the rule) — either way the plan as committed is not shippable through the gated pipeline.

**B4 — Close/medium/low/place cameras break when the subject is not at the origin — `assets/sets.mjs:68–133` (`CAMERA_PRESETS`), `engine/render.mjs:535–565` (`setupShotCamera`)**
Presets target the button origin, characters stand at z ≈ 2, and `targetCharacter` only changes the look-at point, never the camera position. Observed: `close` → brown screen (demo S4, ~36 frames); `signClose` → giant clipped unreadable sign (demo S2); `low` push-in → disembodied giant head, no feet (demo S6); `fountainClose` → abstract grey column (red-button S22). The wide/medium presets happen to work. Fix: compute camera position from the subject's actual position with a minimum standoff per preset, and/or clamp the camera outside character bounding volumes.

**B5 — Lint's head check silently skips the heads it should catch — `engine/render.mjs:920`, `engine/lint.mjs:127–153`**
`analyseShot` drops any head with a corner behind the camera (`if (proj.some((p) => !p)) continue;`) instead of flagging it, so the demo's brown-screen close-up (camera inside the head) produces no head measurement at all and lint passes with 0 errors. The `headHeightPct > 60` error can never fire for exactly the broken shots it was written for. Fix: treat an unprojectable subject head as an error ("camera inside/through the subject").

**B6 — Clock-tower prop: floating roof + invisible clock face — `assets/props.mjs:148` (`buildClockTower`)**
Roof cone centre y = 9.4, height 1.6 → base at 8.6; cream box top is at 7.5 → **1.1-unit sky gap** (visible in every wide shot). Clock-face cylinder at z = 0.32, but the cream box front face is at z = 1.3 → the face, rim, hands and pin are **buried inside the box** and never visible (the tower's top box is blank in every frame). Fix: lower the cone to sit on the box (centre ≈ 8.3) and move the face parts to z ≈ 1.32.

### Non-blocking / polish

**P1 — Sign is clipped in every wide shot — `assets/sets.mjs:45` (`SQUARE_PROPS`: sign at `[-1.8, 0, 1.8]`, rotationY 0.6).** The board sits half out of frame in the wide camera; its text reads "…y 3 steps / …back." instead of "Stay 3 steps back." Move the sign in-frame or widen the wide preset. (Also a story/set mismatch: the Red Button sign and button pole appear in the Milo "invisible" demo, because the shared `town-square-day` set always includes them.)
**P2 — Button pole directly behind the hero in medium/close shots.** Hero at z = 2 stands between the camera and the button at z = 0, so in every medium/close the red button sits on the hero's head like a hat (demo S3, test-story S2–S3). Offset the hero or the button in those shots.
**P3 — Gate never checks that a plan has any characters.** A 30-sentence plan with zero cast passes every character check by vacuity and fails only on an SFX word ("Flicker" — add it to the synth-cue list in `engine/gate.mjs` or ship a `flicker.wav`; it's a trivially fixable 1-item block). Add a "plan must contain ≥1 character" gate item.
**P4 — Rendered Milo ≠ designed Milo.** The renderer never reads `avatars/*.json` (only `gate.mjs:51` checks the files exist). Milo's on-screen look comes from a hardcoded fallback in `genericCharacterDef` (`engine/render.mjs:~288`, shirt `#3a6ea5` blue, height 1.25) while `avatars/milo.json` says shirt `#2a8a8a` teal, pants `#2e4a7a`. Only 6 characters exist in code (`assets/characters.mjs:376`: mia, mayor, stranger, baker, grandpaNed, ned); the other 27 avatar files are decorative to the renderer. Either load `avatars/*.json` in `resolveCharacterDef` or delete the drift.
**P5 — QA passes broken video.** `engine/qa.mjs` checks black/white/frozen/pop frames, caption safe-zone and loudness only. The demo passed QA with 0 errors despite a brown-screen shot, a clipped-sign shot and a floating-head shot. Composition checks (the ones lint was supposed to do) are not re-run on rendered pixels.
**P6 — Single-letter captions read as a bar.** Fixed 124 px Montserrat ExtraBold "I" (demo S8) renders as a thin white vertical bar. Consider a minimum-width treatment or two-word captions for "I".
**P7 — Demo docstring says "12s demo", actual plan is 13.079 s** (`make_video.py` docstring). Trivial.
**P8 — Red-sky smoke test:** Mia's outstretched arm in the shocked pose reads as a detached red plank beside the torso (arm pivot/attachment). Minor.

### Not bugs (verified, working as claimed)

- Headless-GL claim is true: `engine/render.mjs` uses `THREE.Vector3.project()` + 2D-canvas rasterisation (`render.mjs:643–646`, `engine/README.md:57–68`); no `WebGLRenderer` is used. The three.js scene/camera code is real.
- Captions are fixed-size (124 px), white with black outline, at 82% height — the size variation I first suspected does not exist; short words only *look* bigger.
- All 13 face names used by the Red Button plan exist in `assets/faces.mjs`; the red-sky set renders correctly; day/night/red-sky mood switching works; crowd arcs work in the demo (12 people, worried faces).
- No source files were modified by QA. New files created by QA are all under `test-output/` plus `bounce/clips/qa-voice-test/` (throwaway `new`/`voice` test clip) and `bounce/clips/red-button/asset-gate.json` (regenerated by running the gate — its expected output).

---

## Test-output files produced by this QA run

- [QA_REPORT.md](sandbox://workspace/roblox-shorts-engine/QA_REPORT.md) — this file.
- [test-output/final.mp4](sandbox://workspace/roblox-shorts-engine/test-output/final.mp4) — test-story render, 118 frames, 4.917 s, 1080×1920/24fps (plus [test-output/frames/](sandbox://workspace/roblox-shorts-engine/test-output/frames/) and [test-output/preview.mp4](sandbox://workspace/roblox-shorts-engine/test-output/preview.mp4)).
- [test-output/red-button-first6/](sandbox://workspace/roblox-shorts-engine/test-output/red-button-first6/) — Red Button first 6 s, 144 frames (proves the empty-square defect).
- [test-output/red-button-full/](sandbox://workspace/roblox-shorts-engine/test-output/red-button-full/) — partial full render, 1624 frames, OOM-killed at frame 1624/1861 (no manifest, no MP4).
- [test-output/red-button-full2/](sandbox://workspace/roblox-shorts-engine/test-output/red-button-full2/) — rerun, also OOM-killed at frame 1624/1861.
- [test-output/red-button-until60/](sandbox://workspace/roblox-shorts-engine/test-output/red-button-until60/) — 60 s run, 1440 frames, completed in 110.6 s (brackets the OOM ceiling at 1440–1624 frames, standard profile).
- [test-output/red-button-qa-mix.mp3](sandbox://workspace/roblox-shorts-engine/test-output/red-button-qa-mix.mp3) — 77.561 s mix, −14.16 LUFS.
- [test-output/red-button-qa-timings.json](sandbox://workspace/roblox-shorts-engine/test-output/red-button-qa-timings.json) — reproduced timings, 0 diffs vs shipped file.
- [test-output/red-sky-frames/](sandbox://workspace/roblox-shorts-engine/test-output/red-sky-frames/) — red-sky smoke test, 60 frames (Mia shocked, red sky).
- [test-output/gate-fail-story.json](sandbox://workspace/roblox-shorts-engine/test-output/gate-fail-story.json) + [test-output/gate-fail/asset-gate.json](sandbox://workspace/roblox-shorts-engine/test-output/gate-fail/asset-gate.json) — gate refusal test (exit 1, verdict fail).

## What must happen before push (checklist for the coordinator)

1. Fix the per-frame memory leak (B1) and prove it with a **full high-profile Red Button render** (1862 frames, 1080×1920) that completes — this is the acceptance bar, and it has not been met yet.
2. Give the Red Button plan real structured casting (B2) — parse `whoStandsWhere` or regenerate the plan via the director — and re-render; verify Mia, the stranger, the mayor and the 200-person crowd are visible.
3. Resolve the lint conflict (B3): re-split the 30 lines into ≤5-word shots or adjust the rule, so `make_video.py check red-button` passes.
4. Fix camera standoff for `close`/`low`/`signClose`/`fountainClose` (B4) and the lint head-skip hole (B5); re-render the demo and **watch every shot** — the demo currently ships broken shots that all gates pass.
5. Fix the clock tower (B6), the clipped sign and the button-on-head staging (P1–P2); add the "Flicker" SFX and a ≥1-character gate item (P3); resolve the Milo avatar drift (P4).
6. Copy the v3 docs (PLAN/FORMULA/STYLE/QUALITY/CHECKLIST/REFERENCE) into the engine repo (or reference them properly) and initialise the git remote for engine-project — the folder is not a git repo today.
