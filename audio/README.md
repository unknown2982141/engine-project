# audio/ — how audio works

Everything in this folder is either a placeholder you replace or a
tool that makes the real thing. **No copyrighted audio is included.**
No music track, no recorded voice, no downloaded SFX.

## Files

| Path | What it is |
| --- | --- |
| `narration.mp3` *(you add)* | Real ElevenLabs narration. See below. |
| `narration-placeholder.mp3` | 77.561 s of silence, so `export.mjs` / `mix.py` have something to stitch before real narration exists. **Placeholder — replace it.** |
| `music.mp3` *(you add)* | Your instrumental music track. Drop it here; `mix.py` uses it automatically. See "Music" below. |
| `music-bed.wav` | Generated 8 s loopable pad (synthesised sine tones, clearly a placeholder — not a real track). Used only when `music.mp3` is absent. |
| `timings/` | Word timings JSON, `[{word, start, end}]` in seconds. **Estimates** until Whisper alignment exists — see `timings/README.md`. |
| `sfx/` | Generated SFX placeholders (WAV). See `sfx/README.md`. |
| `mix/` *(created by mix.py)* | Finished mixes, e.g. `red-button-mix.mp3`. |

## The voice is the clock

Voice comes first — everything else is timed off it (playlikemen /
laSenu idea, adopted here). The pipeline order is fixed:

1. **Voice** — narration is synthesised first (`narrate.py`).
2. **Word timings** — real Whisper word alignment on that narration
   (or the pacing-model estimates in `timings/` until then).
3. **Everything else anchors to a numbered spoken word** — every cut,
   pop, face change and SFX cue lands on a specific word's start
   time. `mix.py`'s default SFX cues are derived from the timings
   file exactly this way (footsteps on "One"/"Two"/"Three", bell on
   "strike", and so on). Never time a visual or sound event off a
   round-number timestamp; time it off the word it lands on.
4. **One shot per 2–5-word phrase** — about 1 s on average, none over
   2 s except the opener. That is the concrete form of "cuts on
   Whisper timings" for the shot plan (renderer side).

### Voice pace targets

- **3.5–3.8 words per second** (210–225 wpm) — playlikemen's target
  for a 30–60 s narrated reel.
- **3.5–4.7 words per second** — laSenu's measured baseline from
  viral hits (12 hits vs 5 weak videos, Nov 2026 — small samples,
  read as tendencies, not laws).
- Our pacing model in `narrate.py` uses **205 wpm ≈ 3.4 wps**, just
  below the bottom of both ranges — the estimates are therefore a
  touch slow; real ElevenLabs narration at Speed 1.05 should land
  inside 3.5–3.8 wps. No pause over 0.8 s (laSenu baseline).
- Check the pace after real narration exists: word count ÷ duration
  from `timings/<name>-words.json` (real Whisper timings) or from
  the narration file length. If the real pace is outside
  3.5–4.7 wps, re-record / adjust speed before cutting picture.

### Loudness targets

- **Finished mix: −14 LUFS integrated** (playlikemen; laSenu's
  measured range is **−14 to −16 LUFS**). `mix.py` measures and
  normalises to −14 LUFS with ffmpeg `loudnorm` by default
  (`--target-lufs` to change it, `--no-loudnorm` to skip — then the
  loudness is unverified, and nothing in this repo claims otherwise).
- Music bed sits **−20 dB under the voice** in the mix (ducked to
  −28 dB for the last 10 s); laSenu's measured range is 8–12 dB
  under the voice, so −20 dB is deliberately quieter — the voice
  must always win.

## Narration — drop in ElevenLabs audio

1. Generate the voice with the audio tools (see `../audio_tools/README.md`):
   `python ../audio_tools/narrate.py --script <script> --name red-button`
   — provider ladder: edge-tts (free, no account) → Kokoro (free,
   offline) → ElevenLabs (best).
2. Or generate it in the ElevenLabs dashboard and save it here as
   `narration.mp3` (MP3, any sample rate; 44.1 kHz / 128k is fine).
3. SensBlox voice setting: ElevenLabs **11v3, Stability 0.5,
   Similarity 0.8, Style 0.3, Speed 1.05**, first-person young-boy
   narration. Voice id is **not** hard-coded anywhere — set
   `ELEVENLABS_VOICE_ID` in `keys.env` (see `keys.example.env`).
4. The timings in `timings/` must then be replaced with real Whisper
   word alignment — see `timings/README.md`.

## Word timings JSON format

```json
[
  {"word": "In", "start": 0.0, "end": 0.262},
  {"word": "this", "start": 0.262, "end": 0.512}
]
```

- One object per spoken word, in order. `start`/`end` in seconds.
- First word starts at 0.0. Words are the spoken words: numbers as
  digits (`3`, `200`), apostrophes kept (`o'clock`, `won't`),
  surrounding quotes/punctuation stripped.
- Captions and cuts read this file. The current files are **estimates**
  (205 wpm pacing model) — see `timings/README.md`.

## Music

- **Music is mandatory in every video, and it must be CC0, synthesised,
  your own, or licensed** — never commercial audio, never ripped game
  audio (bungrahman rule, adopted here). The generated bed below is a
  CC0-equivalent synth placeholder: it is the only music this repo
  ships, and it is clearly labelled a placeholder, not a real track.
- **Your track (preferred):** drop any instrumental MP3 here as
  `music.mp3`. `mix.py` prefers it when present — it checks
  `audio/music.mp3` first and only falls back to the generated bed
  when the slot is empty — loops it under the voice at −20 dB,
  ducked to −28 dB for the last 10 seconds.
  Any replacement track must itself be CC0 / your own / licensed;
  dropping a file in does not make it legal — check its licence
  before anything public.
- **Placeholder:** `music-bed.wav` — an 8-second warm C-major pad
  (C3/E3/G3/C4/E4 sine tones, stereo, peak −9 dB), generated with
  Python/NumPy. Every voice frequency is a multiple of 1/8 Hz and
  the 0.125 Hz swell completes exactly one cycle per loop, so the
  8 s file loops seamlessly. It is a stand-in, not a real track:
  replace it with `music.mp3` for anything public.
- There is deliberately **no** `music.mp3` file in the repo yet — the
  generated bed is the placeholder, and `music.mp3` is the slot your
  real track fills. `mix.py` falls back to the bed when the slot is
  empty.

## SFX

Synthesised placeholders in `sfx/` — sine/noise generated with
Python/NumPy, no downloads, no copyrighted sounds. They stand in for
the real sounds (clock bell, footsteps, gasp, drone, whoosh) until
real recordings or CC0 sounds are added. Full list in `sfx/README.md`.
**Note on naming:** they are *generated* placeholders. They are not
Kenney sounds and are not labelled as such — if real Kenney CC0 SFX
are added later, the README must be updated to say so.

## Mixing

`python ../audio_tools/mix.py --name red-button` mixes narration +
music + SFX cues into `mix/red-button-mix.mp3`, then measures and
normalises the finished mix to **−14 LUFS** with ffmpeg `loudnorm`
(see "Loudness targets" above; `--no-loudnorm` skips the step, and
`--target-lufs -16` uses the bottom of the laSenu range instead).
See `../audio_tools/README.md` for cue format and defaults.

## Still needed (real assets)

- Real ElevenLabs narration (`narration.mp3`) + Whisper word timings
  — until then the voice-is-the-clock chain runs on estimates, and
  pace / loudness numbers are targets, not measurements of a real voice.
- A real music track (`music.mp3`) — instrumental, licensed for use.
- Real SFX (recorded, or CC0 libraries such as Kenney / BigSoundBank)
  to replace the synthesised placeholders, especially the gasp.
