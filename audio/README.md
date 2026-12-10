# audio/ — how audio works

Everything in this folder is either a placeholder you replace or a
tool that makes the real thing. **No copyrighted audio is included.**
No music track, no recorded voice, no downloaded SFX.

## Files

| Path | What it is |
| --- | --- |
| `narration.mp3` | **Real Kokoro narration** (2026-12-10, re-voiced same day): the full Red Button script, voice `af_bella` speed 1.2 + 4 semitones rubberband pitch shift (median F0 256 Hz — closest free approximation to a young storyteller; NOT a real child voice, NOT ElevenLabs), 74.456 s, 1,192,749 bytes. Measured pace 3.56 wps / 213.5 wpm — inside the 3.5–3.8 wps target. The Stranger's whisper (line 28) is wired in a distinct voice: Kokoro `am_eric`, speed 0.9, −3 dB. Generated with `python3 tools/make_dialogue_narration.py`. Free, offline, no key. The old `am_adam` narration is kept at `narration-am_adam-20261210.mp3`. See `VOICE_PLAN.md`. |
| `narration-placeholder.mp3` | 77.561 s of silence, so `export.mjs` / `mix.py` have something to stitch before real narration exists. **Placeholder — superseded by `narration.mp3` for Red Button.** |
| `music.mp3` *(you add)* | Your instrumental music track. Drop it here; `mix.py` uses it automatically. See "Music" below. |
| `music-bed.wav` | Generated 32 s loopable pad (C–Am–F–G sine tones, clearly a placeholder — not a real track). Used only when `music.mp3` is absent. Regenerate/verify with `tools/make_music_bed.py` (`--check` verifies the loop: wrap 2nd-difference 2.0× median, PASS). |
| `timings/` | Word timings JSON, `[{word, start, end}]` in seconds. **Red Button timings are now MEASURED** (faster-whisper base on the re-voiced narration, 265 words, 0.0–74.24 s — see `timings/README.md`; 2 Whisper-dropped words repaired from the unshifted-segment control run, documented in the provenance sidecar). |
| `sfx/` | Generated SFX placeholders (WAV), except the gasp which is now a layered synthesised crowd gasp (`gasp-crowd.wav`). See `sfx/README.md`. |
| `mix/` *(created by mix.py)* | Finished mixes, e.g. `red-button-mix.mp3` — the real mix: Kokoro narration + 32 s bed + SFX on measured cues, **−14.23 LUFS integrated, true peak −1.81 dBTP** (verified 2026-12-10 by independent re-measurement with ffmpeg loudnorm, after the re-voicing). |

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
  touch slow; real Kokoro narration at Speed 1.05 measured
  **3.58 wps / 214.8 wpm** (265 words in 74.025 s, 2026-12-10),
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

## Narration — Kokoro now, ElevenLabs as the upgrade

1. Red Button narration exists: `narration.mp3`, Kokoro `af_bella`
   at speed 1.2 + 4 semitones pitch shift, with the Stranger's
   whisper in `am_eric`, generated with
   `python3 tools/make_dialogue_narration.py`
   (provider ladder: edge-tts (free, no account) → Kokoro (free,
   offline) → ElevenLabs (best); in this VM edge-tts is installed
   but its WebSocket handshake is blocked by the egress proxy —
   verified again 2026-12-10, direct and via proxy both fail on TLS —
   so Kokoro is the free voice that runs here — see
   `../audio_tools/README.md` for the install notes and exact
   commands). Full voice story, including the F0 measurements and
   the dialogue-vs-narration split: `VOICE_PLAN.md`.
2. Or generate it in the ElevenLabs dashboard and save it here as
   `narration.mp3` (MP3, any sample rate; 44.1 kHz / 128k is fine)
   — this is still the quality upgrade over Kokoro.
3. SensBlox voice setting: ElevenLabs **11v3, Stability 0.5,
   Similarity 0.8, Style 0.3, Speed 1.05**, first-person young-boy
   narration. Voice id is **not** hard-coded anywhere — set
   `ELEVENLABS_VOICE_ID` in `keys.env` (see `keys.example.env`).
4. The timings in `timings/` are real Whisper word alignment for
   Red Button now — see `timings/README.md`. Re-run
   `tools/whisper_timings.py` after any re-narration.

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
- Captions and cuts read this file. Red Button's file is **measured**
  (faster-whisper base, 265 words, 0.0–73.3 s); `test-story` is still
  an estimate — see `timings/README.md` and each file's
  `.provenance.json` sidecar.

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
- **Where to get a real track (checked 2026-12-10):**
  - **Pixabay Music** (pixabay.com → Music): free under the
    Pixabay Content License, commercial use, no attribution
    required. Caveat, verified from Pixabay's own FAQ via
    secondary write-ups: some tracks are registered with
    YouTube Content ID, so a legal use can still draw an
    automated claim — prefer tracks without the shield icon,
    and keep the download link / licence certificate for the
    track you use. Do not distribute the track standalone.
  - **Kenney Music Jingles** (https://kenney.nl/assets/music-jingles):
    85 short CC0 musical stingers — useful for stingers, not
    background beds.
  - Drop-in: download an MP3, save it as `audio/music.mp3`,
    re-run `python3 audio_tools/mix.py --name red-button` and
    check the printed loudness lands at −14 LUFS. `mix.py`
    loops whatever you drop in, so prefer a track at least
    ~60 s long; a short loop will repeat audibly under a
    77 s narration. Record the track name, source URL and
    licence in `audio/music.LICENSE.txt` next to the file.
- **Placeholder:** `music-bed.wav` — a 32-second warm C-major pad
  (C–Am–F–G, 8 s per chord, sine tones, stereo, peak −9 dB),
  generated with Python/NumPy by `tools/make_music_bed.py`. Every
  tone frequency is a multiple of 1/32 Hz and the chord envelopes
  are overlap-added on a 32 s-periodic grid, so the 32 s file loops
  seamlessly: verified 2026-12-10, wrap 2nd-difference 2.0× the
  median in-file 2nd-difference (a click would be orders of
  magnitude larger; the old 8 s bed measured 0.5× on the same
  metric). It is a stand-in, not a real track: replace it with
  `music.mp3` for anything public.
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

Real replacements (checked 2026-12-10, all CC0 unless noted):
- **Kenney** (https://kenney.nl/assets/): `RPG Audio`
  (https://kenney.nl/assets/rpg-audio, 50 sounds, includes
  footsteps/foley) and `Impact Sounds`
  (https://kenney.nl/assets/impact-sounds, 130 sounds), both CC0,
  no attribution required. Download the pack, convert the chosen
  OGG to WAV with
  `ffmpeg -i <file>.ogg -ar 48000 -ac 1 audio/sfx/<name>.wav`,
  and update `sfx/README.md` to say which file is a real Kenney
  sound. `mix.py` plays whatever `audio/sfx/*.wav` the cues name,
  so a renamed replacement needs the cue updated too.
- **Pixabay sound effects** (pixabay.com → Sound Effects): same
  Pixabay Content License as its music (free, commercial, no
  attribution); same Content ID caveat as music.
- **Freesound** (freesound.org): per-file licences — filter for
  CC0 only when replacing the gasp, and record the sound's page
  URL and licence in `sfx/README.md`. A recorded crowd gasp is
  the single most valuable replacement here.

## Mixing

`python ../audio_tools/mix.py --name red-button` mixes narration +
music + SFX cues into `mix/red-button-mix.mp3`, then measures and
normalises the finished mix to **−14 LUFS** with ffmpeg `loudnorm`
(see "Loudness targets" above; `--no-loudnorm` skips the step, and
`--target-lufs -16` uses the bottom of the laSenu range instead).
Real narration is peaky, so the normaliser tries single-pass linear
loudnorm first and then limiter + two-pass dynamic loudnorm,
gentlest first — the Red Button mix landed at **−14.24 LUFS,
true peak −1.72 dBTP** with a −16 dB limiter (see `mix.py`
`normalize_loudness`). See `../audio_tools/README.md` for cue
format and defaults.

## Still needed (real assets)

- A real music track (`music.mp3`) — instrumental, licensed for use.
  The 32 s generated bed is a placeholder, not a track.
- Real SFX (recorded, or CC0 libraries such as Kenney / BigSoundBank)
  to replace the synthesised placeholders, especially a recorded
  crowd gasp (the current `gasp-crowd.wav` is layered synthesis).
- Optional upgrade: ElevenLabs 11v3 narration to replace the Kokoro
  voice (needs `ELEVENLABS_API_KEY` + a real voice id; the Kokoro
  voice is the free voice that runs here, ElevenLabs is the
  SensBlox-quality bar). Any re-narration must be followed by
  re-running `tools/whisper_timings.py` so the timings stay measured.
