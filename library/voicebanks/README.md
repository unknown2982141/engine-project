# Library — voicebanks

No voice audio is stored in this folder. A voicebank entry is a
**profile**: provider + voice id + settings. Synthesis happens through
`audio_tools/` (`tts.py`, `voice.py`, `make_voice.py`, `narrate.py`).
Generate a sample with `library/voicebanks/sample_voicebank.py`.

Source of truth: `audio_tools/voice.py`, `audio_tools/tts.py`.

## The SensBlox reference (best quality, needs a key)

ElevenLabs **11v3**, verified from the SensBlox study (Kreelux tutorial
+ resources page, 2026-12-09):

| Setting | Value |
| --- | --- |
| Model | `eleven_v3` |
| Stability | 0.5 |
| Similarity boost | 0.8 |
| Style | 0.3 |
| Speed | 1.05 |
| Output | `mp3_44100_128` |

In code: `ELEVENLABS_11V3` in `audio_tools/voice.py`. The voice **id**
is a placeholder (`11v3-young-boy`) — it is **not** a real id. Set a
real voice id in `ELEVENLABS_VOICE_ID` (see `keys.example.env`) or
`--voice-id`. **No ElevenLabs key is stored anywhere in this repo.**
Without a key, ElevenLabs is unavailable — use Kokoro or edge-tts.

Earnings / view figures attached to SensBlox in the study
($14–17K/month) are creator claims, **not independently verified**.
Do not repeat them as fact.

## Free voicebank — what actually works here

| Provider | Cost / account | Status here (tested) | Narrator voice |
| --- | --- | --- | --- |
| **Kokoro** 0.9.4 | Free, offline | **Works.** torch 2.15.0+cpu. Used for the Red Button narration. | `af_bella` — young female, **speed 1.2, +4 semitones rubberband pitch shift** (current default, changed by the parallel fix pass during this build — see note below). 74.025 s for 265 words = 214.8 wpm. |
| **edge-tts** 7.4.2 | Free, Microsoft voices, no account | **Installed but unusable in this VM** — TLS `SSL: WRONG_VERSION_NUMBER` without proxy; with proxy the WebSocket handshake fails. Should work on a normal network. Do not treat the VM failure as a provider failure. | `en-US-ChristopherNeural` — young adult male, rate +5%, pitch +0Hz, volume +0%. |
| **ElevenLabs** | Paid after free ~10 min/month | Needs `ELEVENLABS_API_KEY` + a real voice id. Not configured. | Placeholder only. |

Kokoro voices tested / named in this engine:

| Voice | Use | Tested? |
| --- | --- | --- |
| `af_bella` | Narrator (current default). Young female, speed 1.2, +4 semitones. Median F0 207 Hz unshifted (vs 133 Hz for the old `am_adam`). | Yes — current `audio/narration.mp3`, via `tools/make_dialogue_narration.py`. Pitch-shifted young-adult female, **labelled as such — not a child**. |
| `am_adam` | Narrator (previous default, now backup). Young adult male. | Yes — earlier Red Button narration, 74.025 s, kept as `audio/narration-am_adam-20261210.mp3`. |
| `af_bella` | Mia (dialogue). Young female, bright. | Named in `audio_tools/voice.py`; sample script `tools/voice_test_samples.py` renders it + a +4 semitone pitch-shifted variant. |
| `am_michael` | Mayor (dialogue). | Named in voice.py. |
| `am_eric` | Stranger (dialogue). | Named in voice.py. |
| `af_sarah` | Grandma (dialogue). | Named in voice.py. |

Honest label, repeated from `audio_tools/voice.py`: **none of the
three providers ships a real child voice.** The profiles below are the
closest young-male / child-voice approximations on each provider.
Never claim dialogue was voiced by distinct child actors.

**Note on a change made while this library was being built:** a
parallel fix pass changed the Kokoro narrator default from `am_adam`
(speed 1.05) to `af_bella` (speed 1.2, +4 semitones) — the closest
free approximation to a young storyteller, chosen on measured F0
(207 Hz vs 133 Hz). The old narration is kept as
`audio/narration-am_adam-20261210.mp3`. If you re-run the voicebank
sample script, expect the Kokoro narrator sample to be `af_bella`,
not `am_adam`.

## Per-character voice profiles

Source: `CHARACTER_PROFILES` in `audio_tools/voice.py`. One male and
one female base voice each, distinguished by rate/pitch offsets.

| Character | edge-tts voice | Rate / pitch | Kokoro | ElevenLabs |
| --- | --- | --- | --- | --- |
| Narrator | `en-US-ChristopherNeural` | +5% / +0Hz | `am_adam` | Set a real id per story |
| Mia (9, hero) | `en-US-AnaNeural` — Microsoft child voice (female) | +10% / +4Hz | `af_bella` | None set — falls back to edge-tts, never silently to the narrator |
| Mayor | `en-US-GuyNeural` | −5% / −2Hz | `am_michael` | None set |
| Stranger | `en-US-EricNeural` | −10% / −4Hz | `am_eric` | None set |
| Grandma | `en-GB-SoniaNeural` | −5% / −2Hz | `af_sarah` | None set |

Narration is always the narrator profile — one voice, first person
(the standard formula). Dialogue synthesis wired to these profiles is
**still to do** (`make_voice.py` / `narrate.py` synthesise narration
only). Do not claim a dialogue line was voiced in a character's voice
until that wiring exists and a sample exists.

## How to generate a voicebank sample

```sh
python3 library/voicebanks/sample_voicebank.py --text "In this town, there is one big red button."
python3 library/voicebanks/sample_voicebank.py --list   # list profiles, no synthesis
```

It writes one short MP3 per profile into `library/voicebanks/samples/`
(ignored by the push manifest — samples are generated, not stored).
Default provider order is cheapest-first: edge-tts, Kokoro, ElevenLabs.

## Adding a voice

Add **one row** to `CHARACTER_PROFILES` or `_DEFAULTS` in
`audio_tools/voice.py` — never invent a voice inline at a call site.
Then add a row here and in `library/INDEX.json`, and generate a sample.
