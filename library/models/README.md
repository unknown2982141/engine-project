# Library — models

**There are no `.blend`, `.fbx` or `.obj` files in this engine.**
Every model is a code-built spec: a list of boxes (with position, size,
colour, and a face spec) assembled by a builder function. That is a
deliberate choice — it is what lets a model without 3D skills make a
Short: it edits numbers in a JSON / spec, and the renderer draws it.

If you want real Blender models later, build them from these specs
(they are the measurements), do not replace the specs silently — the
code renderer is the thing that actually runs here.

## R6 blocky character spec

Source: `assets/characters.mjs` — `R6_PROPORTIONS` (v1, locked),
`buildCharacter(def)`, `scaleProportions(table, height)`.

Locked proportions (fractions of total height):

| Part | Fraction |
| --- | --- |
| Leg | 0.36 |
| Torso | 0.34 |
| Head | 0.22 |
| Head width | 1.05 × head height |
| Torso width / depth | 0.36 / 0.20 |
| Limb width / depth | 0.13 / 0.13 |

Heights: adult ~1.8 m, Mia 1.2 m. A character spec is:

```json
{
  "name": "Mia", "height": 1.2,
  "skin": "#f5cd30", "shirt": "#c0392b", "pants": "#2e4a7a",
  "shoes": "#5a3a1e",
  "hair": { "style": "long", "color": "#5b3a1e" },
  "accessory": [{ "type": "gloves", "color": "white" }],
  "face": "neutral"
}
```

Hair styles: `short` | `long` | `bun` | `bald` | `hood` | `hat`.
Accessories: `coat` (length), `gloves`, `apron`, `hat`, `stick`,
`hood` — pass an array for more than one. Draw order (do not change):
legs, torso, arms, head, hair, accessories. Shoulder-pivot arms
(arms rotate at the shoulder, not the torso centre) — a reach is
`rotation.z = -1.9, rotation.x = -0.2` toward the button; flipping the
sign sends the arm the wrong way (verified by flipping it and back).

R15 variant (`R15_PROPORTIONS`): same silhouette and total height,
arms/legs split into upper/lower + hand/foot, plus a waist (upperArm
0.17, lowerArm 0.15, hand 0.06, upperLeg 0.18, lowerLeg 0.16, foot
0.06, waist 0.04). Use R6 by default; R15 only if a shot needs an
elbow/knee bend.

Full spec (machine-readable): `library/models/R6_SPEC.json`.

## Prop models

Source: `assets/props.mjs`. Each prop is a builder returning a parts
list, same box-spec format as characters.

| Model | Builder | Key measurements |
| --- | --- | --- |
| Red button + pole | `buildRedButtonPole()` | Pole at square centre [0,0,0]; dome on top; pressed state is a separate spec, not a scale hack. |
| Bench | `buildBench()` | At [1.7, 0, 0.6] (moved for the D1 framing fix). |
| Clock tower | `buildClockTower()` | At [0, 0, -11]; face proud of the roof (was buried); hands near 6 at the climax; lit from below at night. |
| Fountain | `buildFountain()` | Basin 3.4 m wide at [6.5, 0, -4]; running vs stopped is a propState. |
| House | `buildHouse({wallColor, roofColor})` | 5 in the town-square kit; wall/roof colours per house. |
| Tree | `buildTree({height})` | 2.8–3.4 m. |
| Sign | `buildSign(text)` | "Stay 3 steps back." — text drawn in code. |
| Street lamp | `buildStreetLamp()` | 4 in the square; flicker is an effect, not a model change. |
| Bird | `buildBird()` | Drifting / stopped is a propState. |

## Set models

Source: `assets/sets.mjs`. A set is a spec, not a file:

```json
{
  "id": "town-square-night",
  "ground": { "size": [28, 28], "color": "#38383f" },
  "sky": { "color": "#0d1526", "fog": { "color": "#0d1526", "near": 18, "far": 40 } },
  "lights": [ { "type": "ambient", "color": "#334466", "intensity": 0.35 } ],
  "props": ["red-button-pole", "bench", "sign", "clock-tower", "fountain"],
  "fountainRunning": true
}
```

Ground is 28 × 28 m in all three moods; only the colours, fog and
lights change. That is why a character never floats or sinks when the
mood changes mid-story.

## How to add a new model

1. Add a builder in `assets/props.mjs` (prop) or a def in
   `assets/characters.mjs` (character) — in code, with measurements.
2. Register it in `PROP_BUILDERS` / `CHARACTERS` so it resolves by name.
3. Add it to the relevant kit in `assets/kits.mjs` with a position.
4. Add a row to this file and to `library/INDEX.json`.
5. Render one still of it alone and one still in the set, and check the
   stills before calling it done (Asset Gate: `assets/asset-gate.mjs`,
   `tools/asset_gate.py`).

Do not add a model as a binary file and expect the renderer to read
it — the renderer reads specs. A `.blend` file in this repo is
documentation, not a model, until a builder exists for it.
