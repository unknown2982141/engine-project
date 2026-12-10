# Story JSON schema — what the renderer expects

A story is one JSON file. The renderer (`engine/render.mjs`, Node +
three.js) reads it, builds the set, the characters and the props from
`assets/`, and renders one shot per line, cutting on the word timings.
This file is the contract between the story files in `scripts/` /
`examples/` and the renderer. If a field is missing, the renderer
uses the default in the "Default" column — never guess a value.

Video format is fixed for every story: **1080 × 1920, 24 fps**,
big white word-at-a-time captions with a black outline. A story
never changes the format.

## Top level

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `title` | string | yes | — | Short title, e.g. "In This Town, Nobody Touches The Red BUTTON". |
| `slug` | string | yes | — | File-safe id, e.g. `red-button`. Used for output folders. |
| `shape` | string | yes | — | Story shape A–F (see `templates/in-this-town.json`). E = supplied cliffhanger. |
| `version` | number | no | 1 | Bump when the script changes after a render. |
| `format` | object | no | 1080×1920, 24 fps | `{ width, height, fps }`. Do not change without a reason. |
| `timings` | object | yes | — | `{ wpm, note, source }`. `wpm` is the pace the timings were built at (~205 = SensBlox pace). `note` must say whether timings are estimates or from real narration. `source` names the timings file, e.g. `audio/timings/red-button-words.json`. Until real narration exists, timings are estimates. |
| `cast` | object | yes | — | Map of character id → cast entry (see Cast). Every character id used in a shot must be here. |
| `defaultSet` | string | no | first shot's `set` | Set id from `assets/sets.mjs` used when a shot has no `set`. |
| `shots` | array | yes | — | One shot per script line, in story order (see Shots). |
| `captions` | object | no | low, white + black outline | `{ placement: "low" \| "near-top", style: "word-at-a-time" }`. Pick one placement per Short; do not mix both. |
| `sound` | object | no | — | `{ music: "...", notes: "..." }`. Free-text guidance for the audio step; the renderer does not play it. |

## Cast

A cast entry names an avatar and, optionally, where that character
usually stands. Shots override position and face per shot.

```json
{ "mia": { "avatar": "mia", "face": "neutral", "position": [2.4, 0, 1.4] } }
```

| Field | Type | Required | Meaning |
|---|---|---|---|
| `avatar` | string | yes | Id of a file in `avatars/` (e.g. `mia`) and a definition in `assets/characters.mjs` (`CHARACTERS`). The two must agree on height, colours and hair. |
| `face` | string | no | Default face from `assets/faces.mjs` (`neutral`, `happy`, `sad`, `scared`, `angry`, `surprised`, `shocked`, `worried`, …). Shots override it. |
| `position` | `[x, y, z]` | no | Home position in the set, metres, ground y = 0. |
| `rotationY` | number | no | Facing angle in radians (0 = facing +Z, towards the camera's home side). |
| `count` | number | no | Only for the crowd: how many people this entry stands for (e.g. 200). The renderer repeats a small set of distinct crowd variants (see `assets/characters.mjs` `crowd()`). |

## Shots

One shot per script line. A shot starts on its first word and ends
on its last word. Never put two lines in one shot, and never split
a line across shots — except the Red Button line 24 ("Mia walks
forward. One step. Two steps. Three steps."), which the supplied
breakdown splits into three sub-shots; that split is recorded in
`scripts/red-button.md` and is the only exception.

```json
{
  "id": 1,
  "line": 1,
  "beat": 1,
  "text": "In this town, there is one big red button.",
  "words": [{ "word": "In", "start": 0.0, "end": 0.215 }],
  "start": 0.0,
  "end": 2.328,
  "duration": 2.328,
  "set": "town-square-day",
  "camera": { "preset": "wide" },
  "characters": [{ "id": "mia", "position": [2.4, 0, 1.4], "face": "neutral", "action": "sits on the bench" }],
  "face": "neutral",
  "action": "—",
  "actionWord": "button",
  "caption": "In this town, there is one big red button.",
  "captionHighlight": ["big", "red", "button"],
  "sound": "Town hum"
}
```

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `id` | number | yes | — | Shot number, 1-based, in story order. |
| `line` | number | yes | = `id` | Script line number this shot covers. |
| `beat` | number | no | — | SensBlox beat 1–10 this shot serves. |
| `text` | string | yes | — | The full script line, exactly as spoken. Numbers as digits (3, 6, 100, 200). |
| `words` | array | yes | — | One entry per word: `{ word, start, end }` in seconds. `start` of the first word is the shot's `start`. Word timings come from the narration timings file; until real narration exists they are estimates at the `timings.wpm` pace. |
| `start` / `end` / `duration` | number | yes | — | Seconds. `duration = end - start`. |
| `set` | string | yes | `defaultSet` | Set id from `assets/sets.mjs` (`town-square-day`, `town-square-night`, `town-square-red-sky`). The red-sky set is a lighting setup, not a filter. |
| `camera` | object | yes | — | `{ preset }` plus optional overrides (see Camera). One camera per shot. |
| `characters` | array | yes | `[]` | Who is on screen, where they stand, their face and what they do (see Characters in a shot). |
| `face` | string | no | first character's face | The face that carries the shot (usually the hero's). Faces change on the word — the renderer swaps the face at the `actionWord` timing, never with a tween. |
| `action` | string | no | `"—"` | What happens in the shot, in plain words. |
| `actionWord` | string | no | — | The word the action / face change happens on, e.g. `"waves"`, `"One"`. |
| `caption` | string | no | = `text` | Caption text for the shot (usually the whole line). |
| `captionHighlight` | array of strings | no | `[]` | The words to emphasise (the rule, the number, the twist). |
| `sound` | string | no | — | Sound for this shot: music, footsteps, hum, silence. |

### Camera

`{ "preset": "wide" }` names a preset from `assets/sets.mjs`
(`wide`, `wideHigh`, `medium`, `close`, `closeHands`, `low`,
`pushIn`, `slowCreep`, `fastPush`, `drift`, `towerClose`,
`fountainClose`, `signClose`). Optional overrides, used only
for that shot:

| Field | Type | Meaning |
|---|---|---|
| `position` | `[x, y, z]` | Where the camera sits (metres). |
| `target` | `[x, y, z]` | What it looks at. |
| `fov` | number | Field of view in degrees. |
| `move` | string | The only motion allowed: `static`, `push-in`, `slow-creep`, `fast-push`, `whip`, `drift`. |
| `moveEnd` | `[x, y, z]` | Where the camera ends up if `move` is not `static`. |

### Characters in a shot

| Field | Type | Required | Meaning |
|---|---|---|---|
| `id` | string | yes | Cast id from top-level `cast`. |
| `position` | `[x, y, z]` | no | Where they stand in this shot (overrides their home position). |
| `rotationY` | number | no | Facing angle in radians. |
| `face` | string | no | Face for this shot, from `assets/faces.mjs`. This is the face that changes on the word. |
| `action` | string | no | What they do, e.g. `"waves on \"waves\""`, `"walks forward"`. |
| `actionWord` | string | no | The word the action happens on. |

## Worked example

`examples/test-story.json` is the smallest valid story: 3 shots,
1 character (Milo), 1 set, 9 words, ~5 seconds. Copy it to start
a new story, then fill in the shots from `templates/in-this-town.json`.
`scripts/red-button.json` is the full example: 30 shots, 265 words.

## Rules the renderer enforces (and QA checks)

- Every shot's `words` must join back to its `text` (same words,
  same order, punctuation aside).
- Word timings must not overlap and must increase through the story.
- Every `set`, `camera.preset`, `avatar` and `face` must exist in
  `assets/sets.mjs`, `assets/characters.mjs` / `avatars/` and
  `assets/faces.mjs`. Unknown names are an error, not a fallback
  (faces fall back to `neutral` only inside `faceFor()` itself).
- The hero prop (the red button + pole) is the same spec in every
  shot — the story never redefines it.
- No two main characters share a strong colour; no character
  changes outfit, size or colour between shots.

## New in this revision (research ideas)

### `seed` (top level, number, required for new stories)

A fresh seed per video (`templates/freshness.md`). The seed
drives deterministic variation (crowd order, blink phases,
ambient motion). Same seed + same cast + same place is the
same video — `tools/freshness.py check` fails it as a silent
remake. Seeds already used: red-button 101, test-story 7,
demo 42, hat-town 77.

### `sentences` — the renderer's name for shots

The renderer (`engine/story-schema.json`) calls shots
`sentences` and accepts `shots` as a legacy alias. The two
names mean the same thing: one entry per spoken sentence.
This file writes `shots`; the renderer reads either.

### Face changes inside a shot (`faceChanges`)

A character entry may carry `faceChanges: [{ "at": 30.967,
"face": "happy" }]` — hard face cuts at absolute seconds, on
word boundaries, never tweened. Use it when a face changes
mid-shot (Mia's small smile on "Mia", her shock turning to
determination on "later"). Most shots need none: one face per
shot, changing on the shot cut, is the normal case.

### Character `action` (renderer enum)

The renderer recognises one small physical action per shot:
`idle`, `wave`, `walk`, `sit`, `reach`, `kneel`, `gasp`,
`count`. A character entry may also carry `walkTo` (where a
`walk` ends up). Free-text action descriptions live in the
shot's `action` / `actionWord` fields for the human reader;
the renderer's `action` is the enum.

### Crowd (sentence-level object)

The crowd is not a character entry. A shot carries
`crowd: { "count": 200, "face": "worried" }` — the story
number; the renderer draws at most 40 visible members from
12 deterministic variants. Crowd faces may also carry
`faceChanges`; they change with a half-beat spread (~0.03 s
per person), not all at once. A cast entry for `crowd` with
`count` is the older form and still works.

### Camera (string or object)

`camera` may be a preset name string (`"wide"`) or an object
`{ "preset": "close", "targetCharacter": "mia" }` — point the
camera at a character's head instead of a fixed target.
`move` / `moveEnd` / `position` / `target` / `fov` override
as before. Every preset also carries `lensMm` (focal-length
equivalent) and `angle` (see `assets/sets.mjs`), and every
beat in `templates/in-this-town.json` carries a `camera`
`{ angle, lensMm, light }` — angle · lens · light, never just
"cinematic".

### Locked proportions & face sets

- Proportions are locked (`assets/characters.mjs`:
  `R6_PROPORTIONS` v1, plus the `R15_PROPORTIONS` table for
  stories that need elbows/knees). Same silhouette either way.
- Every character has a locked face set (`assets/faces.mjs`
  `FACE_SETS`; also `faceSet` in `avatars/<id>.json`). A face
  outside the wearer's set fails the Asset Gate. The 8 core
  face decals are `neutral, happy, sad, scared, angry,
  surprised, shocked, worried`.

### Location kits

A story names a `kit` (optional, top level) from
`assets/kits.mjs` — `town-square`, `park`, `market-street`,
`hat-street`. A kit is a reusable place; a set is its lighting
mood. Reuse a kit unless the first line needs a place no kit
has; then build one new kit, in `assets/kits.mjs`.

### Living world (HIDUP, always on)

`assets/living-world.mjs` defines the always-on rules the
renderer implements: breathing (torso 1.00–1.02, 3 s period),
blinking (0.12 s every 2.5–4.5 s), reaction delays (0.03 s
per crowd member), ambient motion (trees, fountain, birds),
breathing camera (±0.02 m), prop-state continuity (fountain
stops and stays stopped, clock hands move forward only,
5:55 → 6:00). Stories do not opt in or out; the only
exceptions are deliberate silence beats (Red Button shots
22–23).

### Asset Gate

Before the plan locks, run
`python3 tools/asset_gate.py scripts/<slug>.json`. It writes
`<slug>.gate.json` (PASS/FAIL) and the renderer must refuse
to render a FAIL. The gate checks avatars, sets, camera
presets, faces against locked face sets, props, and that
words join back to text. Voice/music/effects are listed as
`unverified` until the audio step confirms them. Gate data
and rules: `assets/asset-gate.mjs`.
