# Library — the whole reusable package for making a video

One folder, everything a new Short needs, without copying binaries
around. The library does not duplicate the engine: it **indexes and
presets** what already exists in `~/workspace/roblox-shorts-engine/`,
and tells you exactly where each piece lives, what licence it is under,
and how to use it.

> Honest note: this library is a catalogue + presets + specs, not a
> second copy of the assets. Characters, props and sets are **code-built**
> (three.js box specs in `assets/*.mjs`), not `.blend` / `.fbx` files.
> Fonts, textures and recorded audio are **fetched on setup** by
> `library/fetch_assets.py` — they are binary files the repo's push tool
> cannot carry, and they are not copied into `library/`. Nothing here is
> claimed to be a real recorded track, a real child voice, or a Blender
> render when it is not. See `library/MANIFEST.md` for what is referenced,
> what is generated, and what is still missing.

## Use it in one command

From the engine root:

```sh
python3 setup_check.py            # must say READY
python3 library/fetch_assets.py --check    # verify fonts / textures present
python3 make_video.py demo        # 13 s demo, the smoke test
python3 make_video.py new my_video --text "In this town, ..."
python3 make_video.py final my_video      # after approvals (see below)
```

Then read `library/FORMULA_IN_THIS_TOWN.md` and follow the factory
workflow in it. That is the whole job.

## Folder map

| Folder | What is in it |
| --- | --- |
| `library/README.md` | This file. |
| `library/INDEX.json` | Machine-readable index of every reusable item. |
| `library/MANIFEST.md` | Human-readable manifest: referenced / generated / missing. |
| `library/FORMULA_IN_THIS_TOWN.md` | The full formula for making an "In This Town" video + factory workflow. |
| `library/fetch_assets.py` | Downloads / generates the binary assets that cannot live in the repo. |
| `library/assets/` | Character roster (39), faces, props catalogue, sets / location kits, materials. |
| `library/models/` | R6 blocky character spec, prop + set model specs (code-built). |
| `library/voicebanks/` | Voice catalogue: Kokoro, edge-tts, ElevenLabs 11v3, per-character profiles. |
| `library/sound-effects/` | SFX catalogue: every SFX, its trigger word, and how to add one. |
| `library/effects/` | Effects catalogue: red-sky, lamp flicker, fountain stop, camera breath, propStates. |
| `library/quality/` | Quality presets: draft / preview / final, render + caption + loudness settings. |
| `library/textures/` | Texture catalogue: ground, sky, wood, stone, cloth — sources + setup fetch. |
| `library/lighting/` | Lighting presets: verified SensBlox values + the engine's day / night / red-sky moods. |

## The three rules of this library

1. **Reuse, don't re-make.** Before building a new character, prop,
   voice or effect, check `library/INDEX.json`. If it is there, use it.
   If it is almost there, extend it in its home file (`assets/*.mjs`,
   `audio_tools/voice.py`, `assets/props.mjs`) — do not fork a copy
   into a story folder.
2. **A name must resolve.** Faces, sets, kits, voices and props are
   looked up by id and throw on an unknown id. Never invent a new face,
   set or voice name inside a story file — add it to the catalogue
   first, with a source and a licence.
3. **Label placeholders.** Synthesised SFX, synth music, Kokoro adult
   voices and estimated timings are placeholders. They are labelled as
   such in every catalogue below. Replace them with recorded / licensed
   material before anything public, and never present them as the real
   thing.

## Where the real work lives (outside `library/`)

| Need | Go to |
| --- | --- |
| Renderer, lint, gate, QA, captions | `engine/` (`render.mjs`, `lint.mjs`, `gate.mjs`, `qa.mjs`, `captions.mjs`) |
| Characters, faces, props, sets, materials | `assets/` |
| Avatar JSONs (39) | `avatars/`, `avatars_classic/` |
| Voice, narration, mixing | `audio_tools/` (`tts.py`, `voice.py`, `make_voice.py`, `narrate.py`, `mix.py`) |
| Audio files | `audio/` |
| Story templates + shapes | `templates/` (`in-this-town.json`, `shapes.json`) |
| Scripts | `scripts/` (`red-button.md`, `red-button.json` — user-supplied, do not rewrite) |
| Quality bars + checklist | `docs/QUALITY.md` (§14, Opus-5.5 bar), `docs/CHECKLIST.md` (Gate 14) |
| Formula (full study) | `docs/FORMULA.md`, `docs/STYLE.md` |
| Research / other repos | `research/` |

## Quick start for a new "In This Town" Short

1. Pick a shape from `templates/shapes.json` (S1–S5) — see
   `library/FORMULA_IN_THIS_TOWN.md` §5.
2. Write the script (one line per sentence, ~205 wpm pace — about
   410 words for ~2 min, about 200 words for ~60 s).
3. Map it to the 10 beats. If a beat has no line (e.g. no Wisdom line
   supplied), leave it blank and record why — do **not** invent the line.
4. Copy `templates/in-this-town.json` to `scripts/<slug>.json`, fill in
   the shots, pick a kit from `library/assets/` and a set mood.
5. `make_video.py new <slug>` → plan → `place1` approval → voice →
   Whisper timings → stills (3 per shot) → preview → final → publish.
   Full workflow: `library/FORMULA_IN_THIS_TOWN.md` §7.

## Verification

`library/INDEX.json` is generated from the files that actually exist —
see `library/fetch_assets.py --check` and the check at the end of
`library/MANIFEST.md`. If an index entry points at a file that is not
there, that is a bug in the library, not a missing asset. Report it
instead of working around it.
