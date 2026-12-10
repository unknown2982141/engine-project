# Library manifest

Generated 2026-12-10 from the files that actually exist. 119 items in
`library/INDEX.json`, across 14 categories. **No referenced item
points at a missing file** (verified by the generation script —
`referenced-missing: []`).

## Referenced (lives elsewhere in the engine, indexed here — not copied)

- **39 characters** — `avatars/*.json`, built by `assets/characters.mjs`
- **16 faces** — `assets/faces.mjs` (8 core + 8 extras)
- **9 props** — `assets/props.mjs`
- **3 sets / moods** — `assets/sets.mjs`
- **4 location kits** — `assets/kits.mjs`
- **10 effects** — `assets/living-world.mjs` + `assets/props.mjs`
- **3 quality presets** — `library/quality/README.md`, bar in `docs/QUALITY.md` §14
- **4 lighting presets** — SensBlox Blender reference + 3 engine moods
- **5 story shapes + 10-beat formula + Red Button worked example**
- **3 fonts** — `fonts/*.ttf` (SIL OFL 1.1, binary — in the engine
  folder, fetched on setup by `library/fetch_assets.py`, **not** copied
  into `library/`)

## Generated (synthesised by engine tools, labelled as such)

- **6 SFX** — `audio/sfx/*.wav`, Python/NumPy synth. `gasp-crowd.wav`
  improved (6.4 ms attack). `gasp-breath-placeholder.wav` superseded,
  kept for provenance.
- **Music bed** — `audio/music-bed.wav`, 32 s synth C–Am–F–G.
- **Narration** — `audio/narration.mp3`, now Kokoro `af_bella`
  (speed 1.2, +4 semitones), 74.025 s. Previous `am_adam` narration
  kept as `audio/narration-am_adam-20261210.mp3`. (A parallel fix
  pass changed the narrator default during this build; re-check
  before quoting voice details.)
- **Word timings** — `audio/timings/red-button-words.json`, measured
  with faster-whisper. **265 words at the end of this build** (first
  "In" 0.0–0.06 s, last "first" 74.04–74.24 s). At one point during
  the build it held 263 words — Whisper had dropped the unstressed
  "In". A parallel fix pass re-ran Whisper; always re-count after a
  re-run.

## Missing / still to supply (not hidden)

| Item | Status | What it needs |
| --- | --- | --- |
| ElevenLabs 11v3 voice | **No key, no real voice id** | User's `ELEVENLABS_API_KEY` + a real voice id in `keys.env`. Placeholder id only. |
| Real child voice | **None of the three providers ships one** | Closest approximations only (Kokoro `af_bella`, edge-tts `en-US-AnaNeural`). Never claim otherwise. |
| Recorded SFX / music | Synth only | Recorded or CC0 (Kenney, BigSoundBank) replacements before anything public. SensBlox music track unidentified. |
| Textures | Not bundled | ambientCG CC0, fetched on setup (`library/fetch_assets.py`). 3 pages verified 200 on 2026-12-10 (Ground037, PavingStones138, Wood066); wall-stone slug **not** verified (Bricks082 = 404) — add only after checking. |
| Dialogue synthesis wiring | Not wired | `make_voice.py` / `narrate.py` synthesise narration only; per-character profiles exist in `audio_tools/voice.py`. |
| ~2 min SensBlox-shape render | Not run | No full 410-word render yet. |
| Final voiced video | Open (parallel fix pass in progress) | Silent out.mp4 + voiced mix exist separately; stitch is the open step. |
| Blender models | None | Models are code-built specs, not `.blend` files. That is the design, not an oversight — see `library/models/`. |

## Licences (only what is verified)

| Material | Licence |
| --- | --- |
| Engine code / specs / docs | MIT (`LICENSE`) |
| Fonts (Montserrat, Fredoka, Noto Sans) | SIL Open Font License 1.1 (`fonts/LICENSE.txt`, word-identical OFL text verified) |
| Textures (ambientCG) | CC0 |
| SFX (Kenney / BigSoundBank, if used as replacements) | CC0 / free, do not resell raw sounds (per Cocajola research) |
| Roblox avatar items / catalog clothing | Belong to Roblox and their creators — not covered by this library |
| SensBlox study values / formula | Summary in the engine's own words; earnings $14–17K/month and view figures are creator claims, **not independently verified** |
| Render samples 16 vs 64 | **Unresolved** — do not pick one as fact |

## Verification (run at build time, 2026-12-10)

- `python3 setup_check.py` → **READY** (re-run at the end of this build — see below).
- `library/INDEX.json`: 119 items, 0 referenced items pointing at a
  missing file.
- `library/fetch_assets.py --check`: fonts present in `fonts/`;
  textures folder absent (flat colours used — not an error).
- Font download URLs verified 200 on 2026-12-10 (Montserrat +
  Fredoka variable fonts, google/fonts raw); ambientCG Ground037 /
  PavingStones138 / Wood066 verified 200; Bricks082 verified **404**
  and removed from the fetch list.
