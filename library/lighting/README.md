# Library — lighting

Two layers: (1) the **verified SensBlox Blender values** from the
study — the reference, for anyone rebuilding in Blender; (2) the
**engine's own lighting** in `assets/sets.mjs` — what actually runs
here, in the Node/three.js 2D rasteriser. They are not the same
numbers. Do not present the engine's numbers as SensBlox's, or
vice versa.

## 1. SensBlox reference values (Blender, verified from the study)

From the Kreelux tutorial + resources page, read in full 2026-12-09
(see `docs/STYLE.md:165` — same values):

| Light | Value |
| --- | --- |
| World Color | `#2B2F4A` |
| Sun — Energy | 2.5 |
| Sun — Color | `#FFE6B8` |
| Sun — Rotation | (30, 0, −45) |
| Hemisphere — Energy | 1.2 |
| Hemisphere — Color | `#E8F0FF` |
| Character Light — Energy | 2.0 |
| Character Light — Color | `#FFF0D0` |
| Character Light — Distance | 5 m |

Rules that go with them: **warm light, one light per character**.
One light per character — not one big light for the whole square.

## 2. Engine lighting (what actually runs here)

Source: `assets/sets.mjs` (`SETS`), `assets/materials.mjs`
(`BOUNCE_FILL`). The renderer is three.js scene graph +
`Vector3.project()` + 2D canvas rasterisation — headless GL does not
work in this VM, so these are the rasteriser's light specs, not
Blender lights.

### Day — `town-square-day`

- Ambient `#fff4e0`, intensity 0.7
- Directional (sun) `#fff2cc`, intensity 1.6, position [8, 14, 6]
- Bounce fill `#ffe9c8`, intensity 0.5, from warm stone ground
- Sky `#87ceeb`, no fog. Fountain running. Birds drifting.

### Night — `town-square-night`

- Ambient `#334466`, intensity 0.35
- Directional (moon) `#8aa8d8`, intensity 0.5, position [−6, 12, −4]
- 4 street-lamp point lights `#ffe9a8`, intensity 12, distance 9
  (at [±3.2, 2.9, −3] and [±3.2, 2.9, 5])
- Clock tower lit from below: point `#ffe9a8`, intensity 8, at
  [0, 6.5, −9], distance 8
- Bounce fill `#4a5a7a`, intensity 0.35, from cold night sky + warm
  lamp pools
- Sky `#0d1526`, fog 18–40. Fountain running. Birds stopped.

### Red sky — `town-square-red-sky`

- Ambient `#ff6a5a`, intensity 0.55
- Directional `#ff3a2a`, intensity 1.4, position [4, 12, 6]
- 2 lamp point lights `#ffe9a8`, intensity 6, distance 8
- Tower point `#ff2a1a`, intensity 10, at [0, 6.5, −9], distance 10
- Bounce fill `#ff5a4a`, intensity 0.6, from the red sky
- Sky `#c81e1e`, fog `#a01818` 15–38. Fountain **stopped**.

Bounce fill rule (all moods): **coloured by the nearby surface,
never flat white** (`bounceFillFor` in `assets/materials.mjs`).

## 3. How to add a lighting preset

1. Add a mood to `SETS` in `assets/sets.mjs` (sky, fog, lights,
   bounce, `fountainRunning`), or a variant to this file for Blender.
2. Render 3 stills (start / middle / end of one shot) in the new
   mood and check: face lit on the right word, hands not inside the
   body, no character floating, camera on the facing side.
3. Add a row to the tables above and to `library/INDEX.json`.
