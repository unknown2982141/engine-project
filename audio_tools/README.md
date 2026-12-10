# audio_tools/ — narration + mixing tools

Small single-purpose modules, one per job (same split as the
Cocajola town-story-engine audio shape, rewritten here in our own
code — no files copied). All paths resolve relative to the repo root.
Run from anywhere: `python audio_tools/narrate.py ...`

| Module | Job |
| --- | --- |
| `tts.py` | **Voice picker.** Chooses the TTS provider: edge-tts (free, no account) → Kokoro (free, offline) → ElevenLabs (best). Never hard-codes a key. |
| `voice.py` | **Voice profiles.** The narrator (first-person young boy) per provider, including the SensBlox ElevenLabs 11v3 settings — plus per-character Edge TTS dialogue profiles (Mia, Mayor, Stranger, Grandma). |
| `make_voice.py` | **Synthesize.** Turns script text into `audio/narration.mp3` with the picked provider. |
| `narrate.py` | **Per-story driver.** Script → narration + estimated word timings. |
| `mix.py` | **Mix.** Narration + music + SFX cues → final mix MP3, measured and normalised to −14 LUFS. |

## The voice is the clock

Voice comes first; everything else is timed off it (playlikemen /
laSenu idea — see `../audio/README.md`, "The voice is the clock").
The order is fixed: voice → word timings (real Whisper alignment,
or the pacing-model estimates until then) → every cut, pop, face
change and SFX cue anchored to a numbered spoken word's start time.
One shot per 2–5-word phrase (about 1 s on average, none over 2 s
except the opener). `mix.py`'s default SFX cues are derived from the
timings file exactly this way — never time an event off a
round-number timestamp.

**Pace targets:** 3.5–3.8 words per second (210–225 wpm,
playlikemen) / 3.5–4.7 wps (laSenu measured baseline from viral
hits, small samples — tendencies, not laws). No pause over 0.8 s.
Our pacing model uses 205 wpm ≈ 3.4 wps, just below both ranges;
real narration at Speed 1.05 should land inside 3.5–3.8 wps.

**Loudness targets:** finished mix **−14 LUFS** integrated
(playlikemen; laSenu range −14 to −16 LUFS). `mix.py` measures and
normalises to −14 LUFS with ffmpeg `loudnorm` by default
(`--target-lufs` to change, `--no-loudnorm` to skip). If ffmpeg has
no loudnorm filter, the step warns and leaves the mix as-is — the
target is then unverified and no loudness number is claimed.
Music sits −20 dB under the voice in the mix (see below).

## Quick start

```sh
# 1. Pick a voice (reports which providers are usable)
python audio_tools/tts.py

# 2. Narrate the Red Button pilot (free edge-tts default)
python audio_tools/narrate.py \
  --script <path-to>/roblox-shorts-v3/scripts/red-button.md \
  --markdown --name red-button

# 3. Mix it (music bed + SFX cues from the timings)
python audio_tools/mix.py --name red-button
# -> audio/mix/red-button-mix.mp3
```

## Providers

| Provider | Cost | Needs | Quality |
| --- | --- | --- | --- |
| edge-tts (Microsoft voices) | free, no account | `pip install edge-tts`, internet | good — the default |
| Kokoro | free, offline | `pip install kokoro` | good |
| ElevenLabs 11v3 | free ~10 min/month | `ELEVENLABS_API_KEY` + a real voice id | best (SensBlox setting) |

Honest note: none of the three ships a real child voice. Each profile
in `voice.py` is the closest young-male voice on that provider. If you
find a better voice id, change it in `voice.py` — one place.

## Keys — never committed

No key is hard-coded anywhere in this repo. Keys live in `keys.env`
at the repo root (see `keys.example.env`, added by the renderer
workstream) or in the environment. The modules only read:

- `ELEVENLABS_API_KEY` — ElevenLabs key.
- `ELEVENLABS_VOICE_ID` — a real ElevenLabs voice id. The default in
  `voice.py` is the placeholder `11v3-young-boy`; ElevenLabs synthesis
  refuses to run until you set a real id, so nothing silently points
  at someone else's voice.

## SensBlox voice setting (ElevenLabs 11v3)

Model `eleven_v3`, Stability 0.5, Similarity 0.8, Style 0.3,
Speed 1.05. The edge-tts and Kokoro profiles match the speed
(+5% / 1.05) so the pacing model in `narrate.py` holds across
providers. See `voice.py`.

## Per-character dialogue voices

Narration is always the single narrator voice above. Quoted dialogue
gets a per-character profile from `voice.py` — Edge TTS, one male and
one female base voice each, distinguished by rate/pitch offsets
(bungrahman pattern, our own profiles):

| Character | Edge TTS voice | Rate | Pitch | Kokoro |
| --- | --- | --- | --- | --- |
| Mia (9, hero) | en-US-AnaNeural (child) | +10% | +4 Hz | af_bella |
| Mayor | en-US-GuyNeural | −5% | −2 Hz | am_michael |
| Stranger | en-US-EricNeural | −10% | −4 Hz | am_eric |
| Grandma (recurring; not in Red Button) | en-GB-SoniaNeural | −5% | −2 Hz | af_sarah |

```python
from voice import character_profile
mia = character_profile("Mia")  # -> CharacterProfile
print(mia.edge_voice, mia.rate, mia.pitch)  # edge-tts settings
print(mia.edge_settings)  # {"rate": ..., "pitch": ..., "volume": "+0%"}
```

Honest note: these are *profiles*, not distinct real voices. Edge
TTS voices really are different voices, but none is a real
9-year-old girl or a real whispering stranger. Never claim dialogue
was voiced by distinct actors. No per-character ElevenLabs voice id
is set — dialogue falls back to edge-tts rather than silently using
the narrator's voice for a character. `make_voice.py` / `narrate.py`
still synthesize narration only; wiring dialogue synthesis to these
profiles is still to do.

## Timings are estimates

`narrate.py` writes word timings from a pacing model (205 wpm,
word length + sentence/comma pauses), not from the audio. Replace
them with real Whisper word alignment before the final render — see
`audio/timings/README.md` for the exact command.

## Music and SFX in the mix

- Music: `audio/music.mp3` (your instrumental, if dropped in) —
  otherwise the generated placeholder `audio/music-bed.wav`, looped
  at −20 dB and ducked to −28 dB over the last 10 seconds.
  `mix.py` prefers `audio/music.mp3` when present. Music is
  mandatory in every video and must be CC0, synthesised, your own,
  or licensed — never commercial or ripped game audio. The generated
  bed is a synth placeholder, not a real track.
- SFX: `audio/sfx/*.wav`, placed at cue times. Default cues are
  derived from the timings file (footsteps on "One"/"Two"/"Three",
  bell on "strike", gasp on "gasps", drone on "red"). Override with
  a cues JSON file: `--cues audio/cues/red-button.json`, format
  `[{"sfx": "clock-bell.wav", "at": 74.5, "gain_db": -6}]`.
- Loudness: after the mix, `mix.py` measures the file with ffmpeg
  `loudnorm` and normalises it to −14 LUFS (single-pass, linear;
  the MP3 is re-encoded once, with a small quality cost).
  `--target-lufs -16` uses the bottom of the laSenu range;
  `--no-loudnorm` skips the step. If ffmpeg has no loudnorm filter,
  the step prints a warning and leaves the mix as-is — the target is
  then unverified and no loudness number is claimed. See `mix.py`
  (`measure_loudness`, `normalize_loudness`).
- No narration yet? `mix.py` falls back to the silent
  `audio/narration-placeholder.mp3` so the mix graph can be tested.
