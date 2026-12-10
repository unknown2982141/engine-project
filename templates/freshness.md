# Per-video freshness

Every finished video is archived, and the next one gets a new
seed, cast and place. The skill refuses to quietly remake the
same town.

## The rule

For every new video, change at least one of these three — and
record all three in the story JSON and in the archive:

1. **Seed** — a new `seed` number in the story JSON. The seed
   drives the deterministic variation: crowd order, blink
   phases, ambient motion. Same seed + same cast + same place
   is the same video.
2. **Cast assignment** — who plays which part. The town may
   return (Mia and Milo are recurring heroes), but the same
   cast in the same roles with the same place is a remake.
   Swap a supporting role, promote a background character, or
   bring in someone new from `avatars/`.
3. **Place variant** — a different kit (`assets/kits.mjs`) or a
   different lighting mood of the same kit (day → night →
   red-sky). A story set in the same square at the same time of
   day with the same people needs a new seed and a new story to
   justify it.

## How it is enforced

- `tools/freshness.py check <story.json>` — compares the story
  against `archive/*.json`. It **fails** on a silent remake:
  same seed AND same cast AND same place as a different slug.
  Same cast + place with a different seed is a warning.
- `tools/freshness.py archive <story.json>` — writes
  `archive/<slug>.json` after a video is finished. Archive
  first, then start the next video.
- The archive is the record: `slug`, `seed`, `cast`, `places`,
  `shape`, `words`, `shots`, `title`, `date`, `source`.

## What counts as "finished"

A video is finished when its MP4 is rendered and its gate file
says PASS. Archive it then — not before, so a failed render
never blocks the seed it never used.

## Seeds already used

| Slug | Seed | Cast | Place |
| --- | --- | --- | --- |
| `red-button` | 101 | mia, mayor, baker, grandpaNed, stranger, crowd | town-square-day / night / red-sky |
| `test-story` | 7 | milo | town-square-day |
| `demo` | 42 | milo, baker, teacher, crowd | town-square-day |
| `hat-town` | 77 | mia, baker, teacher, mayor, crowd | town-square-day (hat-street kit) |

Pick a seed that is not on this list. Any integer works; the
number itself does not matter, only that it is new.
