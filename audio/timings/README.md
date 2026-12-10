# audio/timings/ — word timings (ESTIMATES)

## ⚠️ These are estimates, not measurements

Both files here were built from a pacing model, not from audio.
Captions cut on them will drift from a real voice. **Replace them
with Whisper word alignment on the real narration before the final
render.**

## How the estimates were built

- Pace: **205 words per minute** (SensBlox: ~410 words in ~2 min).
- Word duration: `0.16 + 0.022 × word length` seconds, so longer
  words get more time.
- Pauses: +0.18 s after sentence ends, +0.06 s after commas/colons.
- Everything is scaled so the total is exactly
  `word count / 205 × 60` seconds. First word starts at 0.0.
- Model lives in `audio_tools/narrate.py` (`estimate_timings`) —
  re-run it with `--skip-synthesis` to regenerate timings for any
  script without re-synthesizing audio.

## Files

| File | Words | Span | Story |
| --- | --- | --- | --- |
| `red-button-words.json` | 265 | 0.000 – 77.561 s | Red Button pilot (30 lines, exact script from `roblox-shorts-v3/scripts/red-button.md`; per-line counts verified: 9, 11, 11, 9, 9, 9, 11, 9, 8, 9, 10, 9, 8, 9, 10, 8, 6, 11, 10, 6, 8, 10, 7, 9, 10, 10, 4, 9, 11, 5). |
| `test-story-words.json` | 9 | 0.000 – 4.900 s | Milo hook test line: "In this town, everybody can turn invisible except me." Deliberately slow test pace (~110 wpm), not SensBlox pace. |

## Format

```json
[
  {"word": "In", "start": 0.0, "end": 0.262},
  {"word": "this", "start": 0.262, "end": 0.512}
]
```

One object per spoken word, in order, `start`/`end` in seconds.
Words are the spoken words: numbers as digits (`3`, `200`),
apostrophes kept (`o'clock`, `won't`), surrounding quotes and
punctuation stripped.

## Replacing with real Whisper timings

```sh
whisper audio/narration.mp3 --model base --word_timestamps True \
  --output_format json --output_dir audio/timings/
```

Then convert the Whisper segments into the same
`[{word, start, end}]` shape (same field names, same file names)
and re-run the caption step. Keep the estimated files until the
real ones land, so the pipeline stays testable.
