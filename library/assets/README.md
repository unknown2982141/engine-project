# Library — assets catalogue

All assets are **code-built specs**, not image / model files. A character
is a `buildCharacter()` spec in `assets/characters.mjs`; a prop is a
`build*()` spec in `assets/props.mjs`; a set is a spec in
`assets/sets.mjs`. Nothing in this folder is a binary copy. Use the
specs; do not re-draw them per story.

Source of truth: `assets/*.mjs`, `avatars/*.json`. This file is an index.

## Character roster — 39 avatars

`avatars/*.json`, built by `assets/characters.mjs` (`buildCharacter`,
`buildNamed`). Each JSON: id, name, age, role, height, skin, shirt,
pants, shoes, hair, face, bio, faceSet, voice hint.

| id | Name | Role / note |
| --- | --- | --- |
| `mia` | Mia | Hero, 9, 1.2 m, red shirt, long hair. The only kid not scared. Face set: neutral, curious, happy, determined, scared, gentle, calm, shocked, surprised. |
| `milo` | Milo | Hero of the first (superseded) story, 10. Kept in the roster. |
| `mayor` | Mayor | Worried authority. Gloves to walk past the button. |
| `baker` | Baker | Apron, baker's hat. Hangs the "Stay 3 steps back." sign. |
| `grandpa-ned` | Grandpa Ned | Elder, walking stick. Says the button is 100 years old. |
| `stranger` | Stranger | Tall, long grey coat (#4b5563), hood, face in shadow (`hidden`). Whispers. |
| `grandma` | Grandma | Town elder. Warm, slow read. |
| `crowd` | Crowd | Template — the renderer varies shirt/hair per member. Crowd renders to 200 (`CROWD.maxVisible: 200`, 10 rows 9+11+14+16+19+21+24+26+29+31). |
| `ben`, `bigred`, `builderman`, `dad`, `dad_rain`, `dex`, `doctor`, `doctor_suit`, `fogg`, `gary`, `holly`, `ivy`, `jax`, `kai`, `lily`, `lunchlady`, `mom`, `mrsclaus`, `nora`, `pip`, `pizza_guy`, `principal`, `red`, `remy`, `rosa`, `santa`, `skye`, `teacher`, `tess`, `theo`, `zoe` | — | Full town cast. See `avatars/<id>.json` for each one's colours, height, hair and face set. `avatars_classic/` holds the same cast in the classic smaller JSON form, plus `picks.json`. |

Skin: classic Roblox yellow `#f5cd30` on the main cast (see
`avatars/mia.json`). Heights: adults ~1.8 m, Mia 1.2 m. Proportions are
locked — see `library/models/`.

Licence: these are the engine's own character specs (MIT, engine
licence). **Roblox avatar items / catalog clothing belong to Roblox and
their creators** — the engine's characters are original colour/hair
specs, not copied catalog items. If you dress a character from the real
Roblox catalog, that item's licence/terms apply, and it is not covered
by this library.

## Faces — 16 specs, 8 core

`assets/faces.mjs` (`faceFor`, `drawFace`, `faceTexture`). A face is a
small spec (eyes, brows, mouth, cheeks, shadow 0–1), drawn on the head's
front face — not a picture file. Faces change **hard on the word**,
never tweened, ~0.15 s staggered person by person.

Core 8 (the required set): `neutral`, `happy`, `sad`, `scared`,
`angry`, `surprised`, `shocked`, `worried`.

Extras: `curious`, `determined`, `calm`, `gentle`, `whispering`
(shadow 0.55), `holding-breath`, `gasping`, `hidden` (shadow 0.85 —
the Stranger before the whisper).

Aliases resolve to one of the 16 — add a new alias in `faces.mjs`,
never invent a face name in a story file. Unknown names fall back to
`neutral` (and that fallback should be caught by lint, not relied on).

## Props catalogue

`assets/props.mjs` (`PROP_BUILDERS`, `buildProp`). All code-built.

| Prop | Builder | Notes |
| --- | --- | --- |
| Red button + pole | `buildRedButtonPole()` | The rule, centre of the square at [0,0,0]. Dome + pole. Pressed state changes 1,030 px (pixel-verified). |
| Bench | `buildBench()` | Mia's bench, at [1.7, 0, 0.6] after the D1 fix. |
| Clock tower | `buildClockTower()` | At [0, 0, -11]. Face proud of the roof; hands near 6 at the climax. Lit from below at night. |
| Fountain | `buildFountain()` | At [6.5, 0, -4]. Running in day/night, **stopped** in red-sky (propState). |
| House | `buildHouse(opts)` | `wallColor` / `roofColor` options. 5 in the town-square kit. |
| Tree | `buildTree(opts)` | `height` option, 2.8–3.4 m. |
| Sign | `buildSign(text)` | Default "Stay 3 steps back." Text is drawn, not a texture. |
| Street lamp | `buildStreetLamp()` | 4 in the square kit; flickers on line 21 (see `library/effects/`). |
| Bird | `buildBird()` | Drifting in day, stopped from line 22. |

Prop states: `PROP_STATES` in `assets/props.mjs`, resolved per line by
`propStateAt()` in `assets/living-world.mjs` — see
`library/effects/`.

## Sets — 3 moods, 1 place

`assets/sets.mjs` (`SETS`, `getSet`). One place, three lighting moods.
Unknown set ids throw — a wrong set is a render bug, not a fallback.

| Set id | Mood | Sky | Used for |
| --- | --- | --- | --- |
| `town-square-day` | day | `#87ceeb`, no fog; ground pale stone `#a8a49a` | Red Button lines 1–17 |
| `town-square-night` | night | `#0d1526`, fog 18–40; ground `#38383f` | Red Button lines 18–29 |
| `town-square-red-sky` | red-sky | `#c81e1e`, fog `#a01818` 15–38; ground `#5a3a3a` | Red Button line 30 only |

Camera presets (shared by all moods, `CAMERA_PRESETS`): `wide`,
`wideHigh`, `medium`, `close`, `closeHands`, `low`, `pushIn`,
`slowCreep`, `fastPush`, `drift`, `towerClose`, `fountainClose`,
`signClose`. One camera per shot. Lenses: wide 24 mm, medium 35 mm,
close 50 mm, fountainClose 24 mm at 7 m (a 50 mm lens held only the
fountain column).

## Location kits — 4

`assets/kits.mjs` (`KITS`, `getKit`).

| Kit | Sets | Best for |
| --- | --- | --- |
| `town-square` | day / night / red-sky | The button stories. Button, bench, sign, tower, fountain, 5 houses, 3 trees, 4 lamps. |
| `park` | day / night | Calm wonder / wisdom / warm-button beats. Fountain, benches, trees, no button in frame. |
| `market-street` | day / night | Gathering / crossing beats. Houses, lamps, trees, sign. |
| `hat-street` | day | Hat Town template (`examples/hat-town/`). Same street, every character wears a hat. |

## Materials — toon + ink outline

`assets/materials.mjs` (`TOON`, `SURFACES`, `materialFor`,
`BOUNCE_FILL`, `bounceFillFor`). Toon shading with an ink outline;
bounce fill is **coloured by the nearby surface, never flat white**
(warm stone `#ffe9c8` by day, cold sky + warm lamp pools at night,
red sky `#ff5a4a` in red-sky). `jitterColor(hex, variation, seed)`
varies crowd shirts/hair so 200 people do not look cloned.
