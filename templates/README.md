# Templates

How to start a new Short from a blank page, and what every field
in a story JSON means.

## Files here

| File | What it is |
|---|---|
| `in-this-town.json` | The 10-beat story template. Copy it to `scripts/<slug>.json` and replace every `{{PLACEHOLDER}}`. Each beat now carries a `camera` (angle · lens · light) and a `living` (HIDUP) note. |
| `story-schema.md` | The full story JSON schema — every field the renderer expects, with types, defaults and rules. Read this before writing a story JSON by hand. Includes the new revision: `seed`, `sentences` alias, `faceChanges`, renderer action enum, sentence-level `crowd`, kits, HIDUP, Asset Gate. |
| `shapes.json` | Five-shape intake menu (S1–S5) — shortcuts from a bare idea to a script. The 10 beats stay the spine. |
| `freshness.md` | Per-video freshness rule: new seed, cast and place per video; seeds already used; how `tools/freshness.py` enforces it. |
| `README.md` | This file. |

## Starting a new story (5 steps)

1. **Write the script first** (`scripts/<slug>.md`). Copy
   `scripts/template.md`, fill in every bracket, and get the script
   approved before any voice work. One line per shot, short
   sentences, numbers as digits, kid-safe.
2. **Copy the template**: `cp templates/in-this-town.json scripts/<slug>.json`.
3. **Fill the header**: `title`, `slug`, `shape` (A–F), `timings`
   (205 wpm SensBlox pace unless the shape says otherwise).
4. **Fill the beats**: replace each `{{PLACEHOLDER}}` in `beats`
   from the script's beat map. If a beat has no line (e.g. no
   Wisdom line was supplied), leave the placeholder and record
   why in the script — do not invent the missing line.
5. **Add one shot per line**, in story order, following
   `story-schema.md`. Replace the example `words` array with the
   real timings from `audio/timings/<slug>-words.json` before the
   final render. Timings are estimates until real narration exists.

## The template fields, in plain language

### Header

- **`title`** — the Short's title, e.g. "In This Town, Nobody
  Touches The Red BUTTON". 3–6 words plus the rule, naming the
  wonder.
- **`slug`** — file-safe id, e.g. `red-button`. Output folders
  and timings files use it.
- **`shape`** — A–F. A = full 10-beat warm-button arc (~2 min /
  ~410 words). E = supplied cliffhanger (beats 9–10 replaced by
  the cut-off; the answer is the next Short). The other shapes
  are shorter cuts of the same arc — see the v3 formula.
- **`version`** — bump it when the script changes after a render.
- **`format`** — always 1080 × 1920, 24 fps. Do not change it.
- **`timings`** — `{ wpm, note, source }`. `wpm` ~205 is SensBlox
  pace. `note` must say estimates vs real narration. `source`
  names the timings file.
- **`cast`** — map of character id → `{ avatar, face, position }`.
  `avatar` is a file in `avatars/` and a definition in
  `assets/characters.mjs`; the two must agree. Every character
  id used in a shot must be listed here. The crowd is one entry
  with `count` (e.g. 200) — the renderer repeats a small set of
  distinct crowd variants.
- **`defaultSet`** — the set used when a shot has no `set`
  (usually `town-square-day`).
- **`captions`** — `{ placement, style }`. Placement is `low` or
  `near-top`: pick one per Short, never mix both. Style is
  always `word-at-a-time`: big white words, black outline.
- **`sound`** — free-text guidance for the audio step (music,
  footsteps, silence). The renderer does not play it.

### Beats (the `beats` array)

One entry per SensBlox beat, 1–10, in order. Each has:

- **`beat`** — number 1–10.
- **`name`** — World hook, Wonder, Rule, Omen, Underdog, Wisdom,
  Disaster, Realisation, Underdog wins, Warm button.
- **`lines`** — which script lines serve this beat, e.g. `"1-2"`.
- **`placeholder`** — the `{{...}}` text to replace with the
  actual beat content from the script.
- **`notes`** — what the beat must do. Read the notes before
  writing the beat; the commonest mistake is writing a Wisdom
  line that the ending never uses, or a Warm button that is a
  lesson instead of a flip or a loop.

### Shots (the `shots` array)

One shot per script line — see `story-schema.md` for the full
field table. The short version:

- **`text`** — the line exactly as spoken. **`words`** — one
  `{ word, start, end }` per word, from the timings file.
- **`set`** — `town-square-day`, `town-square-night` or
  `town-square-red-sky` (from `assets/sets.mjs`).
- **`camera.preset`** — `wide`, `medium`, `close`, `low`,
  `pushIn`, `drift`, `towerClose`, … (from `assets/sets.mjs`).
  One camera per shot; `move` is the only motion allowed.
- **`characters`** — who is on screen, where they stand, their
  face, and what they do — plus **`actionWord`**, the word the
  action / face change happens on. Faces change on the word,
  never with a tween.
- **`captionHighlight`** — the words to emphasise (the rule,
  the number, the twist).

## Examples

- **Smallest valid story:** `examples/test-story.json` — 3 shots,
  1 character, 1 set, 9 words. Copy it to start a story if the
  full template feels too big.
- **Full example:** `scripts/red-button.json` — 30 shots, 265 words,
  the supplied Red Button script as a story JSON.
- **Demo:** `examples/demo/plan.json` + `examples/demo/script.txt` —
  the Milo demo, per-sentence plan format.

## What not to do

- Do not rewrite a supplied script to fit the template. Record
  supplied exceptions (e.g. third-person narration, no Wisdom
  line, cliffhanger ending) in the script's beat map.
- Do not invent a Wisdom line, a warm button, or an answer to a
  cliffhanger. Leave the placeholder and record the gap.
- Do not change the hero prop, a character's outfit, or the
  format between shots.
- Do not speed up the voice to fit a length. If the word count
  does not match the length at 205 wpm, record the decision
  (expand / keep the longer runtime / trim) and get a yes first.
