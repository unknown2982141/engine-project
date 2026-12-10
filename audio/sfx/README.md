# audio/sfx/ — generated SFX placeholders

All files here are **synthesised with Python/NumPy** (sine tones and
filtered noise) — no downloads, no copyrighted sounds, no Kenney
files. Each one is a stand-in for a real sound. Replace them with
recorded SFX or CC0 library sounds (e.g. Kenney CC0, BigSoundBank —
free, do not resell) before anything public.

All files: mono, 48 kHz, 16-bit WAV, peak-normalised to −6 dBFS
(−9 dBFS for the drone).

| File | Duration | What it stands in for |
| --- | --- | --- |
| `clock-bell.wav` | 2.00 s | The clock tower striking 6 (lines 28–29). Inharmonic bell partials (660 Hz + 2.76×/5.40×/8.93×) with exponential decay + a strike click. |
| `whoosh.wav` | 0.80 s | A whoosh / transition sweep. White noise through a bandpass sweeping 300 → 3,500 Hz, swell-fall envelope. |
| `gasp-breath-placeholder.wav` | 0.70 s | **The crowd gasp (line 29) — weakest placeholder.** Shaped, lowpassed noise burst. It is *not* a real gasp; it only marks where the gasp goes. Replace first with a recorded gasp. |
| `footstep-thud.wav` | 0.35 s | One footstep — Mia's "One step / Two steps / Three steps" (line 24). 70 Hz thump + onset click. Trigger it three times, once per step. |
| `red-sky-drone.wav` | 3.00 s | The low tone under the red sky (line 30, "the whole sky turns red"). 55 / 82.5 / 110 Hz drone with a slow swell in/out. |

## How the mix uses them

`audio_tools/mix.py` places them from the timings file by default:
footsteps on "One", "Two", "Three"; bell on "strike"; gasp on
"gasps"; drone on "red". Override with a cues JSON file — see
`audio_tools/README.md`.
