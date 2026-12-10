# audio/VOICE_PLAN.md — Red Button voice plan (2026-12-10)

## The verdict up front

**No real child voice is achievable with the free path in this VM.**
Kokoro ships no child voice. edge-tts's child voice
(`en-US-AnaNeural`, Microsoft's child voice) is unreachable here —
verified again 2026-12-10: direct connection fails with
`SSL WRONG_VERSION_NUMBER`, via the egress proxy it fails with a
self-signed-certificate error. ElevenLabs has no key configured
(no `keys.env` exists) and was not used. Nothing in this repo is
ElevenLabs 11v3, and nothing here should ever be labelled as such.

**What was chosen instead:** Kokoro `af_bella`, speed 1.2,
pitch-shifted +4 semitones with ffmpeg rubberband
(duration-preserving). It is a pitch-shifted young-adult female
voice, NOT a real child voice — but it is the closest free
approximation to a young storyteller that actually runs here, and
it is a large step up from the previous adult-male narrator.

## Voices tried (first ~10 s of the narration, lines 1–3, 31 words)

Samples: `test-output/voice-samples/sample-*.wav`.
F0 measured with `tools/measure_f0.py` (autocorrelation tracker,
median over voiced frames). Reference points: adult male ~110–130 Hz,
adult female ~180–220 Hz, 9-year-old child ~250–280 Hz.
Intelligibility checked with faster-whisper tiny: all af_bella
variants recognised 31/31 words.

| Voice | Median F0 | Mean F0 | Pace at speed 1.05 | Verdict |
| --- | --- | --- | --- | --- |
| `am_adam` (old narrator) | 133.4 Hz | 152.8 Hz | 201 wpm | Adult male — furthest from a child. Replaced. |
| `af_sky` | 153.6 Hz | 164.5 Hz | 203 wpm | Lower female — not young enough. |
| `af_heart` | 194.4 Hz | 204.5 Hz | 193 wpm | Young female, warm — second choice. |
| `af_bella` | 206.7 Hz | 209.5 Hz | 184 wpm | Young female, bright — best base voice. |
| `bf_alice` (British) | 206.4 Hz | 224.7 Hz | 198 wpm | Same pitch as af_bella, wrong accent for the town. |
| `af_bella` +3 semitones | 245.1 Hz | 248.7 Hz | — | Lower edge of child range. |
| `af_bella` +4 semitones | 260.0 Hz | 263.7 Hz | — | **Chosen.** Dead centre of the 9-year-old range, still 31/31 words intelligible. |

Full narration (`audio/narration.mp3`, narrator sections + the low
Stranger passage): median F0 **256.3 Hz**, mean 258.3 Hz.

Why +4 and not +3: +4 lands at 260 Hz, the middle of the child
range; +3 lands at 245 Hz, its lower edge. Both stayed fully
intelligible after the rubberband shift, so the higher shift was
taken. A bigger shift (+5/+6) was not tried — formant shift grows
with the shift and the voice would tip from "young" into
"chipmunk". If the +4 voice sounds cartoonish on a real listen,
fall back to `af_bella` +3 semitones, then to unshifted `af_bella`.

## The narration that shipped

`audio/narration.mp3` — 74.456 s, 265 words, **213.5 wpm**
(3.56 wps, inside the 3.5–3.8 wps target), max volume −7.2 dB
(no clipping). Built by `tools/make_dialogue_narration.py`:

- Segment A — narration, lines 1–25 + "He whispers,": `af_bella`,
  speed 1.2, +4 semitones. 228 words, 63.42 s.
- Segment B — Stranger dialogue: `am_eric`, speed 0.9, −3 dB
  relative to the narrator, no pitch shift. 12 words, 63.67–66.80 s.
- Segment C — narration, lines 28–30: `af_bella`, speed 1.2,
  +4 semitones. 25 words, 67.10–74.46 s.
- Gaps: 0.25 s after "He whispers,", 0.30 s after the whisper.
- Join check: no clicks — max |amplitude| within ±10 ms of each
  boundary ≤ 0.17 (overall peak 0.46); boundaries sit in digital
  silence or on normal speech onsets.

Word-count guard: the build script counts segments with
`narrate.tokenize` and refuses to build unless A + B + C = 265,
the script's word count, with no word missing or repeated. (An
earlier build attempt failed this guard in the other direction —
it duplicated the whisper and dropped the "Everyone gasps" line —
because the script section breaks lines differently from the shot
tables. The split is now found from the text itself, not from
line numbers.)

The old narration is kept at `audio/narration-am_adam-20261210.mp3`
(`am_adam`, speed 1.05, 74.025 s, 214.8 wpm).

The narrator default is now wired into the code so future runs
reproduce it: `audio_tools/voice.py` (`af_bella`, speed 1.2,
`pitch_semitones: 4`), `audio_tools/make_voice.py` (applies the
rubberband shift when the profile sets it), `audio_tools/tts.py`
(default Kokoro voice `af_bella`). Verified with a smoke test:
`make_voice.py --provider kokoro` on one sentence gives
af_bella +4st, median F0 ~247 Hz.

## Dialogue vs narration — the full map

Only ONE passage of the script is direct quoted dialogue. The rest
of the apparent speech is reported/indirect speech and stays in
the narrator's voice — that is correct, not a gap.

| Script lines | Text | Treatment | Voice |
| --- | --- | --- | --- |
| 1–25 | Everything up to the stranger kneeling | Narration | af_bella +4st |
| 6 (part) | The baker hangs a sign: "Stay 3 steps back." | **Narration** — the sign's text, read aloud by the narrator. A sign is not spoken dialogue. | af_bella +4st |
| 8–9 | Grandpa Ned "says the button is 100 years old… nobody remembers what it does" | **Narration** — reported speech, not quoted. | af_bella +4st |
| 15 (part) | "She says good morning to it." | **Narration** — reported speech, not quoted. | af_bella +4st |
| 26 (frame) | "He whispers," | Narration (the frame) | af_bella +4st |
| 26–27 (quote) | "It must be pressed before the last bell." / "Not one second later." | **Dialogue — the Stranger, wired** | am_eric, speed 0.9, −3 dB |
| 28–30 | "Everyone gasps…" through "…someone pressed it first." | Narration | af_bella +4st |

Mia, the Mayor and the Baker have **no direct quoted lines** in this
script, so they get no dialogue voice here. If a later story gives
Mia a quoted line, note the collision: her dialogue profile in
`audio_tools/voice.py` is also `af_bella` (unshifted, ~207 Hz) —
same base voice as the narrator, distinguished only by the +4st
pitch gap. Pick her a distinct Kokoro voice (e.g. `af_heart`) before
wiring her dialogue, and test it the same way.

The Stranger's read is a **whisper-style read** (slower, quieter,
lower male voice), not a true whisper — Kokoro cannot whisper.
Do not label it a whisper recording.

## Mix and timings (rebuilt for the new voice)

- Mix: `audio/mix/red-button-mix.mp3`, 74.456 s,
  **−14.23 LUFS integrated, true peak −1.81 dBTP** (target −14 LUFS),
  verified by independent re-measurement with ffmpeg loudnorm
  (input_i −14.23, input_tp −1.81 — matches `mix.py`'s own report).
  SFX cues re-derived from the new timings: footsteps 57.14 / 58.18 /
  58.96 s (One/Two/Three steps), gasp 67.36 s, bell 68.9 s,
  red-sky drone 72.32 s. Music is still the generated 32 s synth bed
  (placeholder — see below).
- Timings: `audio/timings/red-button-words.json`, 265 words,
  0.0–74.24 s, faster-whisper base, **measured**. Two unstressed
  words ("In", "That") were dropped by Whisper on the pitch-shifted
  voice and repaired from a control run on the unshifted segment —
  see `audio/timings/README.md` and the provenance sidecar's
  `repair_note`. Word list matches the script exactly.

## Still placeholder (unchanged by this work)

- **Music:** the 32 s generated synth bed (`audio/music-bed.wav`) —
  not a real track. Replace with a licensed `audio/music.mp3`.
- **SFX:** synthesised placeholders (clock bell, footsteps, drone,
  whoosh, layered crowd gasp) — not recorded/CC0 sounds.
- **Voice quality bar:** ElevenLabs 11v3 (SensBlox setting) is still
  the upgrade. The Kokoro voice here is the free voice that runs,
  not that bar. A real child voice needs either an ElevenLabs key +
  voice id, or a reachable edge-tts child voice — neither exists here.
- **Dialogue wiring is Red Button only.** General multi-voice
  dialogue for other stories (a `narrate.py` that splits any script
  into per-character segments) is still to do.
- **No human listen yet.** F0, intelligibility (31/31 words) and
  join measurements are objective checks, not a listen. The +4st
  narrator should be listened to before the final render — if it
  sounds cartoonish, drop to +3 semitones.
