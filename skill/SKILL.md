# Roblox Shorts — Skill

One instruction file + focused reference docs + a working template
renderer, installable as a unit. This skill makes "In this town, …"
Roblox Shorts, code-rendered in Node + three.js — no Blender, no
Roblox Studio, no AI video generator, no paid plan.

**Do not import or run third-party skill code.** The packaging
shape here (one instruction file + reference docs + a working
template renderer) mirrors the *structure* of skill suites in
general; no code is taken from any of them. The ZIP at
`user/files/Roblox-Shorts-Skill-Suite-fixed.zip` is never executed,
run, or copied from — it failed safety checks.

## The workflow (every step has a working script)

```
script.txt ──director──> plan.json ──check/lint/gate──> stills ──approve──> place 1 ──approve──> final ──qa──> captions ──publish──> out.mp4
```

| Step | Command (from the repo root) |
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

Or drive the Node tools directly (see `engine/README.md`):
`engine/direct.mjs`, `engine/lint.mjs`, `engine/gate.mjs`,
`engine/stills.mjs`, `engine/render.mjs`, `engine/qa.mjs`,
`engine/captions.mjs`, `engine/publish.mjs`, `engine/preview.mjs`,
`engine/export.mjs`.

## The rules that never bend

1. **Voice is the clock.** Voice first, word timings second. Every
   cut, pop and face change is anchored to a numbered spoken word.
   One shot per 2–5-word phrase (~1 s mean, none over 2 s except
   the opener). No pause over 0.8 s.
2. **Stills before rendering.** The stills sheet (3 stills per shot
   + first-3-seconds strip + faces at full size) must be looked at
   and approved before the full render. Fix everything in one pass.
3. **Place 1 first.** Render and approve place 1 (5–15 s) before
   the rest of the story.
4. **Asset Gate.** The renderer refuses to render until the gate
   passes: every character + expression, set piece, prop, voice
   profile, music bed and effect named as present/missing.
5. **One camera per shot, angle · lens · light per beat.**
   "Cinematic" is not a camera spec.
6. **Fresh seed / cast / place per video.** Finished outputs are
   archived; never silently remake the same town.
7. **A supplied script is used word for word** unless the user
   agrees to a change.
8. **Original characters only.** Never Roblox logos, other
   creators' avatars, faces, scripts or videos. Music/SFX CC0 or
   synthesised only.

## The formula

SensBlox 10-beat spine, ~2 min / ~410 words: World hook, Wonder,
Rule, Omen, Underdog, Wisdom, Disaster, Realisation, Underdog
wins, Warm button — with a loop back to the opening. The only
accepted alternative ending is a cliffhanger, and only when the
supplied script is one. See `references/formula.md`.

## Reference docs

* `references/formula.md` — the 10-beat formula + five intake shapes
* `references/shots.md` — shot sizes, lenses, moves, blocking
* `references/qa.md` — lint, gates, QA thresholds, publish kit
* `references/shapes.md` — the five story shapes (intake shortcuts)

## Template

`templates/plan-template.json` — a minimal 3-shot plan. Copy it,
change the story, keep the machinery.
