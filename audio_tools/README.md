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

# 2. Narrate the Red Button pilot (free edge-tts default;
#    in this VM use --provider kokoro — edge-tts is installed
#    but its WebSocket handshake is blocked by the egress proxy)
python audio_tools/narrate.py \
  --script scripts/red-button.md \
  --markdown --name red-button --provider kokoro

# 2b. Real word timings from the real narration (do this after
#     every re-narration; the pacing-model estimates drift)
python tools/whisper_timings.py --audio audio/narration.mp3 \
  --name red-button --model base \
  --script scripts/red-button.md --markdown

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

`make_voice.py` passes an egress proxy to edge-tts when one is
configured (`HTTPS_PROXY` / `https_proxy` env vars — aiohttp does
not read them on its own). Without that, synthesis on a
proxy-only network fails at the TLS handshake.

**Status in this VM (checked 2026-12-10):** edge-tts 7.4.2 is
installed system-wide (`pip install --break-system-packages
edge-tts`; plain `pip install --user` does not work here because
`PYTHONNOUSERSITE=1` is set, so user site-packages are invisible
to `python3`). Synthesis still fails in this VM: the egress proxy
lets the TLS tunnel through, but the WebSocket handshake to
Microsoft's speech endpoint fails deterministically
(`WSServerHandshakeError: 101, Invalid connection header`) — the
proxy does not pass the WebSocket upgrade through. So edge-tts
is installed but unusable *in this VM*; it should work on a
normal network. **Kokoro is the free voice that runs here:**
Kokoro 0.9.4 + torch 2.15.0+cpu installed and verified — the full
Red Button narration (`audio/narration.mp3`, 74.025 s) was
synthesised with it. No ElevenLabs key is configured (`keys.env`
absent).

Install commands that worked in this VM (2026-12-10; the gotchas
are VM-specific, so they are recorded here rather than left to
rediscovery):
```sh
# CPU-only torch first: the default torch wheel pulls ~2 GB of
# CUDA libs; the CPU wheel is ~190 MB. --ignore-installed is
# needed because pip cannot uninstall the Debian-packaged
# typing_extensions (no RECORD file).
TMPDIR=/home/hatch/.pip-tmp PIP_CACHE_DIR=/home/hatch/.pip-cache \
  pip3 install --break-system-packages \
  --ignore-installed typing_extensions \
  --index-url https://download.pytorch.org/whl/cpu torch
# Kokoro itself (needs ~1 GB; TMPDIR must have room — /tmp here
# is a 512 MB tmpfs and the first attempt died with "No space
# left on device" on the torch wheel).
TMPDIR=/home/hatch/.pip-tmp PIP_CACHE_DIR=/home/hatch/.pip-cache \
  pip3 install --break-system-packages \
  --ignore-installed typing_extensions --ignore-installed idna kokoro
# Kokoro 0.9.4 pulls numpy 2.5.5, which breaks the Debian scipy
# 1.11.4 (numpy.Inf removed) — upgrade scipy, and add soundfile,
# which Kokoro's synthesis path imports but its package does not
# declare:
TMPDIR=/home/hatch/.pip-tmp PIP_CACHE_DIR=/home/hatch/.pip-cache \
  pip3 install --break-system-packages \
  --ignore-installed typing_extensions --ignore-installed idna \
  "scipy>=1.14" soundfile
# Kokoro's first run downloads the model (~327 MB, hexgrad/
# Kokoro-82M) from HuggingFace, then its English G2P tries to
# `spacy download en_core_web_sm` — which shells out to pip and
# dies on PEP 668 in this VM. Install the model directly:
TMPDIR=/home/hatch/.pip-tmp PIP_CACHE_DIR=/home/hatch/.pip-cache \
  PIP_BREAK_SYSTEM_PACKAGES=1 python3 -m spacy download en_core_web_sm
# Whisper word timings (tools/whisper_timings.py):
TMPDIR=/home/hatch/.pip-tmp PIP_CACHE_DIR=/home/hatch/.pip-cache \
  pip3 install --break-system-packages \
  --ignore-installed typing_extensions --ignore-installed idna \
  faster-whisper "av==12.3.0"
# av 19.x removed the metadata_errors kwarg faster-whisper 1.2.1
# passes to av.open; av 12.3.0 accepts it.
```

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

## Timings: measured for Red Button, estimates elsewhere

`narrate.py` writes word timings from a pacing model (205 wpm,
word length + sentence/comma pauses), not from the audio. For Red
Button those estimates have been **replaced with real
faster-whisper word alignment** on the real narration
(`tools/whisper_timings.py`, 265 words, 0.0–73.3 s, provenance
`MEASURED`) — the estimates drifted up to 5.4 s from the real
times. Any other story's timings are still estimates until the
same step runs on its narration; re-run `whisper_timings.py`
after every re-narration. See `audio/timings/README.md`.

## Music and SFX in the mix

- Music: `audio/music.mp3` (your instrumental, if dropped in) —
  otherwise the generated placeholder `audio/music-bed.wav`
  (32 s, C–Am–F–G, loopable — regenerate/verify with
  `tools/make_music_bed.py`), looped at −20 dB and ducked to
  −28 dB over the last 10 seconds. `mix.py` prefers
  `audio/music.mp3` when present. Music is mandatory in every
  video and must be CC0, synthesised, your own, or licensed —
  never commercial or ripped game audio. The generated bed is a
  synth placeholder, not a real track.
- SFX: `audio/sfx/*.wav`, placed at cue times. Default cues are
  derived from the timings file (footsteps on "One"/"Two"/"Three",
  bell on "strike", gasp on "gasps" — now the layered
  `gasp-crowd.wav`, generated by `tools/make_gasp.py` — drone on
  "red"). Override with a cues JSON file:
  `--cues audio/cues/red-button.json`, format
  `[{"sfx": "clock-bell.wav", "at": 74.5, "gain_db": -6}]`.
- Loudness: after the mix, `mix.py` measures the file with ffmpeg
  `loudnorm` and normalises it to −14 LUFS. Real narration is
  peaky, so a plain single-pass linear loudnorm cannot always
  reach the target (Red Button: −16.69 LUFS) — `normalize_loudness`
  tries single-pass first, then limiter + two-pass dynamic
  loudnorm, gentlest first (Red Button landed at −14.24 LUFS,
  true peak −1.72 dBTP, with a −16 dB limiter), and says plainly
  when no candidate lands within 0.7 LUFS. `--target-lufs -16`
  uses the bottom of the laSenu range; `--no-loudnorm` skips the
  step. If ffmpeg has no loudnorm filter, the step prints a warning
  and leaves the mix as-is — the target is then unverified and no
  loudness number is claimed. See `mix.py` (`measure_loudness`,
  `normalize_loudness`).
- No narration yet? `mix.py` falls back to the silent
  `audio/narration-placeholder.mp3` so the mix graph can be tested.
