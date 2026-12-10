# Story pipeline — script in, Short out

One sentence in → a finished Short out. Every step has a working
script behind it; this file is a manual *with* the tool, not
instructions without tools.

## The chain

```
script.txt ──director──> plan.json ──check/lint/gate──> stills ──approve──> place 1 ──approve──> final render ──qa──> captions ──publish──> out.mp4 + publish kit
   voice first: narration + word timings (audio_tools/narrate.py)
   the voice is the clock: every cut, pop and face change is
   anchored to a numbered spoken word.
```

## Commands (all from the repo root)

| Step | Command |
| --- | --- |
| Set up | `python setup_check.py --fix` |
| Demo | `python make_video.py demo` |
| New video | `python make_video.py new my_video --text "In this town, ..."` |
| Voice | `python make_video.py voice my_video --target 30` |
| Check | `python make_video.py check my_video` |
| Place 1 | `python make_video.py place1 my_video` → `approve-place1 my_video` |
| Preview | `python make_video.py preview my_video` (stills sheet first) |
| Approve stills | `python make_video.py approve my_video` |
| Final | `python make_video.py final my_video [--profile high]` |
| Publish kit | `python make_video.py publish my_video` |
| QA | `python make_video.py qa my_video` |

## Gates (none skippable for `final`)

1. **check** — `render --check` + drift lint + Asset Gate must pass.
   The renderer refuses to render with `--gate` until the gate passes.
2. **place 1** — the first place (5–15 s) is rendered and watched
   before the rest. If place 1 is wrong, nothing else is built.
3. **stills-first** — the stills sheet (3 stills per shot + the
   first-3-seconds strip) must be looked at and approved. Fix
   everything in one pass; re-render changed frames only
   (`engine/stills.mjs --only 1,3`).
4. **QA** — black/white/frozen/pop frames, loudness (−14 LUFS),
   caption safe-zone, and the measured viral-baseline thresholds
   (readable character by 1.5 s, rule visible sound-off, opening
   head 10–15%, cuts staying in place 50–85%, median shot
   1.4–2.6 s, 2+ people in 25–60% of shots, captions in sync).
5. **publish** — covers (9:16, 3:4, clean), first-1.5-s strip,
   contact sheet, posting copy, delivery check.

## The director (script → shot list)

`engine/direct.mjs` splits a script into one shot per 2–5-word
phrase (the opener may be longer), then assigns coverage, shot
size, camera (angle · lens · light per beat), blocking, pacing and
sound cues from the SensBlox 10-beat spine. Five intake shapes
(A rule-becomes-rescue, B greedy-gets-caught, C town-afraid-wrong,
D newcomer-breaks-rule, E cliffhanger) are shortcuts at intake,
not a replacement for the formula. A supplied script is used word
for word unless the user agrees to a change.

The story-arc note (tension vs hero fortune, SVG chart) is
advisory only — it never blocks a render or changes the plan.

## Quality profiles

| Profile | Size | Use |
| --- | --- | --- |
| draft | 540×960 | fast offline animatic — framing, timing, readability |
| standard | 720×1280 | standard preview |
| high | 1080×1920 | delivery resolution |
| ultra | 1080×1920, 1.5× raster | delivery + edge anti-aliasing |

## Freshness — one video, one seed/cast/place

Every plan records seed, hero and place. A new video changes at
least one of them; `make_video.py new` refuses a silent remake
with the same three. Finished outputs are archived under
`bounce/clips/archive/` before a re-render overwrites them.

## HIDUP — the living-world overlay (always on)

The renderer never leaves a shot dead: breathing (idle bob) and
blinking (0.12 s every ~3.7 s, per character, never in unison),
reaction delays (non-heroes change face 0.2 s after the hero;
crowd faces spread person by person), ambient motion (crowd sway,
trees in the wind), a breathing camera (tiny sinusoidal drift),
and prop-state continuity (a pressed button stays pressed, a
stopped fountain stays stopped). Watched with sound off, no
3 seconds may feel dead except a deliberate silence beat.

## Voice

Provider ladder: edge-tts (free, no account) → Kokoro (free,
offline) → ElevenLabs (best). Keys live in `keys.env`, never in
chat, never committed. Character voices are rate/pitch *profiles*
on one voice unless a real multi-voice recording exists — the
delivery says so honestly, it never claims distinct voices that
were not recorded.
