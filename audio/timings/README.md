# audio/timings/ — word timings

## Red Button: MEASURED (2026-12-10) · test-story: still ESTIMATED

`red-button-words.json` is now real faster-whisper word alignment
on the re-voiced Kokoro narration (`audio/narration.mp3`, af_bella
+4 semitones, Stranger's whisper in am_eric): 265 words,
0.000–74.240 s, word list identical to the script. Its provenance
sidecar says `method: "MEASURED with 2-word repair (see repair_note)"`.
The estimates it replaced ran 0.000–77.561 s and drifted from the real
times by up to 5.4 s (mean 2.7 s) — captions cut on the estimates would
have been seconds off by the end of the Short. The previous measured
file (am_adam narration, 0.000–73.300 s) was replaced 2026-12-10 when
the narration was re-voiced; the old narration audio is kept at
`audio/narration-am_adam-20261210.mp3`.

Two-word repair, read before trusting the first and 109th words:
on the pitch-shifted voice, unprompted faster-whisper base dropped
the unstressed words "In" (first word) and "That" (before "never").
Both words are in the audio — Kokoro synthesised them from the
script. A control run on the unshifted segment A recovered both
("That" [23.42, 23.60] immediately before "never"; "In"
co-articulated with "this" inside the measured first span
[0.0, 0.14]), and the file was repaired from those measurements:
"That" placed [never_start − 0.18, never_start], "In" [0.0, 0.06]
with "this" re-started at 0.06. All other 263 words are directly
measured. An `initial_prompt` run was tried and rejected (it skipped
the first ~9 s of audio, 224 words); a faster-whisper `small` run
was abandoned (model download stalled at 2.2 MB through the proxy).
Full detail lives in the provenance sidecar's `repair_note`.

`test-story-words.json` is still a pacing-model estimate (see
below) with its own `ESTIMATED` provenance sidecar.

Each timings file has a provenance sidecar next to it
(`<name>.provenance.json`). The sidecar carries the label because
the timings JSON itself must stay a bare `[{word, start, end}]`
list — `engine/direct.mjs` and `audio_tools/mix.py` parse it as a
list, so no label field can go inside it.

## How to regenerate the measured timings

After any re-narration, re-run:

```sh
python3 tools/whisper_timings.py --audio audio/narration.mp3 \
    --name red-button --model base \
    --script scripts/red-button.md --markdown
```

`--script` rewrites each measured word's spelling to the script's
spelling (digits where the script writes digits: 6, 3, 9, 200, 100;
words where the script writes words: One/Two/Three) while keeping
its measured time — Whisper normalises numbers to words ("six")
and "grey" to "gray", and the repo's caption rule is the script's
spelling. It only rewrites when the measured list aligns 1:1 with
the script after normalisation (it also merges Whisper's split
"o" + "'clock" back into "o'clock"); otherwise it keeps Whisper's
spellings and warns. Requires faster-whisper (see
`audio_tools/README.md` for the install commands, including the
`av==12.3.0` pin).

## How the estimates were built (test-story, and the old Red Button file)

- Pace: **205 words per minute** (SensBlox: ~410 words in ~2 min).
- Word duration: `0.16 + 0.022 × word length` seconds, so longer
  words get more time.
- Pauses: +0.18 s after sentence ends, +0.06 s after commas/colons.
- Everything is scaled so the total is exactly
  `word count / 205 × 60` seconds. First word starts at 0.0.
- Model lives in `audio_tools/narrate.py` (`estimate_timings`) —
  re-run it with `--skip-synthesis` to regenerate timings for any
  script without re-synthesizing audio. `narrate.py` also writes a
  `.provenance.json` sidecar (`method: "ESTIMATED"`) next to any
  timings file it writes.

## Files

| File | Words | Span | Story |
| --- | --- | --- | --- |
| `red-button-words.json` | 265 | 0.000 – 74.240 s | Red Button pilot — **MEASURED** (faster-whisper base on the re-voiced `audio/narration.mp3`, 2026-12-10; 30 lines, per-line counts 9, 11, 11, 9, 9, 9, 11, 9, 8, 9, 10, 9, 8, 9, 10, 8, 6, 11, 10, 6, 8, 10, 7, 9, 10, 10, 4, 9, 11, 5). 2-word repair documented above. |
| `test-story-words.json` | 9 | 0.000 – 4.900 s | Milo hook test line: "In this town, everybody can turn invisible except me." Deliberately slow test pace (~110 wpm), not SensBlox pace. **ESTIMATED.** |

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
