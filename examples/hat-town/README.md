# Hat Town — template project

The template project: copy this folder, change the story, keep
the machinery. (The idea is paraphrased from the other-repos
research — a full worked example shipped as a template, not a
blank page.)

## What it is

A complete tiny Short (6 lines, 55 words, ~16 seconds at
205 wpm) in the Hat Town kit (`hat-street` in `assets/kits.mjs`):
the same market street, but the story is the hats — every
character wears one. It proves the pipeline end to end on
something small: script → plan → gate → render → archive.

## Files

| File | What it is |
| --- | --- |
| `script.txt` | The script, one line per shot. |
| `plan.json` | The per-sentence plan (story JSON): cast, shots, camera, face, captions, timings. |
| `README.md` | This file. |

## How to use it as a template

1. Copy the folder: `cp -r examples/hat-town scripts/<your-slug>/`
   (or to `examples/<your-slug>/` while it is a test).
2. Rewrite `script.txt` — keep one line per shot, short
   sentences, numbers as digits.
3. Edit `plan.json`: new `title`, `slug`, `seed` (pick one not
   in `templates/freshness.md`), new cast from `avatars/`, new
   shots from the script. Keep the format: 1080×1920, 24 fps.
4. Run the gate: `python3 tools/asset_gate.py <plan.json>`
   (or the story file, once it moves to `scripts/`).
   Fix every MISSING item before rendering.
5. Check freshness: `python3 tools/freshness.py check <plan.json>`.
6. Render (renderer), watch it, then archive:
   `python3 tools/freshness.py archive <plan.json>`.

## The story

"In this town, everybody wears a hat." The baker's hat is tall,
the teacher's is flat, Mia's red hat never stays on. One windy
morning every hat flies off; Mia catches hers and the mayor's
too. Now the town wears two hats, just in case. The last line
loops the first: everybody wears a hat — now two.

## Cast

Mia (red hat, red hoodie), the baker (tall white hat, apron),
the teacher (flat hat), the mayor (gloves, formal hat), and the
crowd. Every face used is in the wearer's locked face set; the
gate checks that.
