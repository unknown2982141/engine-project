# Library — effects

Effects are **propStates + camera + living-world rules**, not
post-production filters. The red sky is a lighting setup; the fountain
stopping is a prop state; the lamp flicker is a light factor. All of
them change **on the word**, via the timings file.

Source: `assets/props.mjs` (`PROP_STATES`, `lampFlickerFactor`),
`assets/living-world.mjs` (`propStateAt`, `cameraBreath`,
`breathing`, `blink`, `ambientMotion`), `assets/sets.mjs`
(`PROP_STATE_DEFAULTS`).

## propStates — the system

`propStateAt(setId, line)` returns the prop states for a script line.
19 of the Red Button's 63 shots carry a `propStates` entry
(sentences 45–63 in the regenerated plan). Defaults per set:

| Set | fountain | lights | sky | wind | birds |
| --- | --- | --- | --- | --- | --- |
| `town-square-day` | running | on | day | blowing | drifting |
| `town-square-night` | running | on | night | blowing | stopped |
| `town-square-red-sky` | stopped | on | red | stopped | stopped |

## Catalogue

| Effect | What happens | Trigger | Verified how |
| --- | --- | --- | --- |
| **Red sky** | Sky `#0d1526` → `#c81e1e`, ambient `#ff6a5a`, directional `#ff3a2a`, ground `#5a3a3a`. Whole set re-lit, not a filter. | Line 30, "the whole sky turns red" | Pixel-verified: night rgb(14,22,40) → red rgb(182,31,28), 398,520 px changed |
| **Fountain stops** | Water still, fountain prop state `running` → `stopped`. | Line ≥22 ("The fountain stops. The wind stops. Even the birds stop.") | Pixel-verified: running vs stopped 3,902 px changed; frame 1335 shows still water |
| **Lamp flicker** | Street lamps flicker one at a time, left/right alternating. | Line 21 ("The lights flicker, one street at a time.") | Frame 1265 left DARK / right LIT, frame 1280 reversed |
| **Wind / birds stop** | Birds stop drifting, wind stops. | Line ≥22 | Pixel-verified: wind/birds 1,058 px changed |
| **Button pressed** | Dome pressed state. | Final line, "someone pressed it first" | Pixel-verified: 1,030 px changed |
| **Clock strike** | Tower hands near 6; bell SFX on "strike" (see `library/sound-effects/`). Clock shows 5:55 → 5:59 → 6:00 across the climax lines. | Lines 28–29 | Plan `propStates` |
| **Silence beats** | Sound drops, crowd holds its breath. | Lines 22–23 (`SILENCE_BEATS` in `living-world.mjs`) | Plan + mix (no SFX placed there) |
| **Camera breath** | Camera moves ±0.10 m lateral / ±0.05 m vertical, 4 s period (`cameraBreath(t)`). Never a frozen frame. | Always on | Lag-12 frame diffs: min 0.26 → 0.75, median 1.65 → 3.36, 0/36 below 0.5 (was 4 frozen runs) |
| **Breathing / blinking** | Characters breathe and blink (`breathing(t)`, `blink(t)`), staggered ~0.15 s person by person. | Always on (HIDUP) | Frames 740 vs 747, 1676 vs 1686: faces change on the word |
| **Face change on the word** | Face spec swaps hard on the word boundary, never tweened. | Word timings | Verified on frames (neutral → happy, worried → determined) |

## How to add a new effect

1. Add the state to `PROP_STATES` in `assets/props.mjs` and the
   per-line rule to `propStateAt()` in `assets/living-world.mjs`.
2. Add a row to the table above.
3. Render a **paired** still (effect off vs on, same shot) and record
   the pixel difference — an effect with no paired verification is
   unproven, not done.
4. Add the trigger word to the plan's `propStates` and to the mix
   cues if it has a sound.
