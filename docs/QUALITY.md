# Quality — Roblox Shorts Engine v3

**Status:** working quality guide, 2026-12-09. The pass/fail
tables live in `CHECKLIST.md`; this file explains what quality
means, how it is checked, and what stops the line. The formula
is in `FORMULA.md`; the look is in `STYLE.md`; the steps are in
`SKILL.md`.

**The quality bar:** the SensBlox formula as verified by the
2026-12-09 browser study. Nothing in v3 may weaken it. Where
anything in the ZIP or an example repo disagrees with the
formula or this file, the formula and this file win.

---

## 1. What "good" means here

A finished Short is good when all four of these are true:

1. **The story works.** The rule is visible in line 1 and shot 1,
   the town lives with it, one person is different, the twist
   lands at about 75%, and the last line flips the first — or
   cuts off on a cliffhanger the script supplied.
2. **The same world holds together.** The same character, the
   same button, the same square in every shot. No face, outfit,
   size, or colour changes between shots. The hero prop is the
   same model everywhere.
3. **The voice drives everything.** Cuts land on word timings,
   faces change on the word, captions match the voice word for
   word and on time, and the voice was never sped up to fit.
4. **It was watched.** A real render was watched frame by frame,
   including every cut. No Short is finished on the strength of
   a checklist alone — the checklist records the watching, it
   does not replace it.

A Short is finished only when its full QA checklist passes.
v3 is "better" only when the Red Button pilot passes every
critical item and a real render is watched frame by frame.
Until then, say what is done, what failed, and what is next.
Do not claim "100% better" before the pilot passes.

---

## 2. The gates — what is checked, and who can say yes

| Gate | Stage | What is shown | Who approves | If declined |
| --- | --- | --- | --- | --- |
| G0 | 0–1 | Measurement table, series bible | Human | Rework the table / bible; no ideas until it passes |
| G1 | 2 | 6 ideas, top 3 marked, plus custom row | Human | New ideas; never invent a custom idea for them |
| G2 | 3 | Full script, shape, length, word count | Human | Rewrite; voice work stays locked until it passes |
| G3 | 4 | Voice route choice, then finished voice + timings | Human | Regenerate with another voice; never argue |
| AG | 5b | Asset Gate: every asset present / missing, missing ones verified on a still | Human (builder runs it) | Build the missing assets; no scene work until it passes |
| G4 | 6 | Contact sheet + 3 stills per shot | Human | Fix sets, faces, lighting, cameras; re-shoot stills |
| FP | 6b | First place only, 5–15 s, with voice and captions | Human | Fix the opening; do not build the rest around it |
| G5 | 7 | Moving draft preview, whole Short | Human | Fix the change list; re-preview the changed shots |
| G6 | 8–10 | Finished MP4 (Stage 9 first showing), title, metadata, publish plan (Stage 10) | Human | Fix and re-check; do not publish |

Manual checks run inside every stage (file-exists checks,
word counts, timing checks, frame-sequence checks, caption
checks). A manual check can stop the line, but it can never
approve a gate: only a human approves G0–G6, AG, and FP. A gate
is never skipped because the last Short passed it.

**The stop-the-line rule:** when a stage stops, work on later
stages for that Short stops too. Do not animate around a failed
look, do not render around a failed preview, do not publish
around a failed checklist. Fix at the failed stage, re-check
there, then continue.

---

## 3. Manual checks — the builder checks by hand; no helper script ships with v3

| Check | Stage | How (manual) | Fail means |
| --- | --- | --- | --- |
| Word count, beat order, line lengths, numbers as digits | 3 | Read `script.md` and count by hand | Stop; recount, fix the script, re-approve |
| Voice file exists; timing file covers every word; first word at 0.0 s; no pause over 0.25 s | 4 | Read `audio/timing.json` and check every word by hand | Stop; re-derive timings from the actual voice file |
| Every line has a place; every named prop listed; colours unique; seed differs from last Short | 5 | Read `plan.md` and check by hand | Stop; fix the plan |
| Asset Gate complete; every missing asset verified on a still | 5b | Asset checklist | Stop; no scene work |
| Contact sheet complete; 3 stills per shot; every camera has a test still | 6 | Look at the stills and count by hand | Stop; re-shoot stills |
| Preview exists and covers the whole Short; every cut checked for a ghost frame; QA notes exist per shot | 7 | Watch the preview and check by hand | Stop; fix the cut, re-preview |
| Frame sequence complete, no gaps, count matches duration at 24 fps | 8 | List the frames and count by hand | Stop; resume the render from the last good frame |
| Captions match the voice word for word and on time; export has audio, right size, right frame rate | 9 | Compare captions to the voice and check the export by hand | Stop; fix the timing file, rebuild captions — do not hand-edit caption times |
| File and folder naming follows the layout in `SKILL.md`; build log fields filled in | Every | Check names against the layout by hand | Stop; rename and re-log |

A manual check that fails stops the line at that stage. It
never approves a gate, and it never overrides a human no.

---

## 4. The Asset Gate — before any scene work

From bungrahman (see `REFERENCE.md`): a per-episode checklist
of every asset as present or missing, verified on a read-back
still before rendering. This generalises the ZIP's frame check
and the bug check, and it is the cheapest way to stop wasted
renders.

The gate lists, per episode:

- Sets: each place in the plan, present or missing.
- Characters: each rig, present or missing, with face set
  (12+ expressions) and outfit per look.
- Hero props: each named prop, present or missing, with the
  hero prop confirmed as one model.
- Lighting moods: each mood in the plan, present or missing.
- Sound items: each sound per beat, present or missing.
- Caption style: confirmed, with the placement choice recorded.

Every missing item is built and verified on a read-back still
before rendering. The gate passes only when every item is
present or verified. No scene work starts until it passes.

---

## 5. The first-place gate — the first approval that moves

From laSenu (see `REFERENCE.md`): render and approve the first
place only (5–15 seconds) — picture, voice, captions, camera —
before the rest of the video is built. One moving approval beats
a stills sheet alone.

The first place must include the rule on screen in the first 2
seconds, the first word of voice at 0.0 seconds, and the main
character introduced. If it does not read, fix it here. Do not
build the rest around a broken opening. The first 10 seconds
are the first milestone inside this gate; the first 40 seconds
are the next milestone before the rest is animated.

---

## 6. The bug-check pass — before any render

Run on the contact sheet and the 3 stills per shot. A failed
item stops the build. Fix it, then re-check — do not just note
it. The full list is in `CHECKLIST.md` Gate 7; the short form
is:

- No limbs inside walls. No people inside trees or cars.
- No camera behind a fence, inside a tree, inside a wall, or
  inside a character.
- Clock shows the right time. Face matches the line.
- Feet on the floor. Hands touch what they hold.
- No character flickers, blurs, or loses hair in any still.
- Faces readable in close-ups, places readable in wides.
- Lighting mood right for each section.
- No keyframe on any cut frame. Camera on the side each
  character faces. Riding objects share the keyframe type of
  what they ride.

---

## 7. The director pass — two rounds minimum

From the example projects (see `REFERENCE.md`): look at every
shot, fix what reads wrong (blocked faces, back of head, props
facing away, dead arms, floating feet), and look again. Two
rounds minimum — not a single pass. The second round re-checks
the fixed shots only, plus any shot the fix touched.

---

## 8. Tension-curve check — after the script, before animating

After the script is written, sketch tension over time: mark the
twist, the strongest moment, and any stretch longer than about
20 seconds with nothing new. A stretch with nothing new is a
script fault — fix the script before animating, not the animation
after. The strongest moment must not come too early, and the
ending must not run on past the flip or the cut-off.

---

## 9. Preview, render, and finish checks

- **Preview:** a moving draft of the whole Short (25%
  resolution, 2 samples, MP4), watched end to end. Every cut
  checked for a ghost frame. Changes fixed, not just noted.
  QA notes exist per shot.
- **Render:** EEVEE, 24 fps, 1080 × 1920 vertical, 100%, to PNG
  frames, frame by frame. Frame count matches the expected
  count for the duration at 24 fps; no frames missing; every
  cut re-checked for ghost frames. No flicker, blur, missing
  hair, or missing face. Lighting moods correct. Sample count,
  machine, render time, and any cloud GPU cost written in the
  build log — and any spend approved in advance.
- **Finish:** music and effects mixed under the voice, never
  over it; one clear sound per beat; silence where the story
  stops. Captions from the word-timing file, word for word, on
  time; numbers as digits. Export is FFmpeg, MP4, 1080 × 1920,
  24 fps, with audio; file is not silent. Finished file watched
  all the way through, frame by frame at the cuts.
- **Publish kit:** cover frame, title options, description,
  hashtags, and a final file check (loudness, silence, frozen
  frames, readable face in the opening, captions not covering
  faces).

---

## 10. Risks, failure modes, and recovery

Every stage keeps its inputs and outputs (script, timings,
stills, preview, frames, logs), so a failure is fixed where it
happened. Never rebuild the whole Short for a one-stage fault.
Re-render only the broken shots; a full re-render needs a reason
written in the build log.

| Failure | Symptom | Likely cause | Fix (at that stage only) | Retest |
| --- | --- | --- | --- | --- |
| Script does not fit the length | Word count vs length mismatch | Pace assumed, not counted | Count again; pick expand / keep / trim with a human yes; never speed up the voice | Re-run the script check; re-approve |
| Voice sounds wrong | Human dislikes it; words unclear | Wrong voice or settings | Regenerate with another voice; test first 10 s first | Listen to first 10 s, then all |
| Timings wrong | Captions drift; cuts land late | Timing file from a different take | Re-derive timings from the actual voice file; rebuild captions from the new file | Check timings, then captions |
| Button / hero prop does not read | First shot is unclear | Prop too small, wrong colour, bad camera | Enlarge or recolour the prop, move the camera — do not move the story | New test still from that camera |
| Character flickers / goes blurry | Stills or render shimmer | Rig, face, or lighting fault | Render a still of that character alone; check rig, face, light | Still passes, then re-render that shot only |
| Hair disappears | Character bald in render | Rig export fault | Re-export that character only; check the face set | Front + side stills pass |
| Camera inside something | Still shows a wall / tree / fence | Bad camera position | Move the camera, not the set | New test still from that camera |
| Feet float / arms dead | Character looks frozen or floating | Missing walk / idle cycle | Add the cycle; check ground contact in the stills | 3 stills per shot pass |
| Ghost frame on a cut | Smear of the old shot in the new shot's first frame | Keyframe on the cut frame, or a cut error | Check first frame of the new shot and last of the old; fix the cut; remove the key on the cut frame | Re-check that cut, frame by frame |
| Crowd looks copy-pasted | All 200 react on the same frame | No spread applied | Apply a half-beat spread to the crowd reaction | Preview the crowd beat again |
| Lighting mood wrong | Day looks like night, red sky looks pink | Wrong mood setup | Fix the lighting setup for that section (not a post filter) | Stills for that section pass |
| Render too slow | Render will not finish in time | Machine too slow, settings too high | Render a low-sample preview, fix animation, then render final at full quality; cloud GPU only with a yes and a cost note | Log the time and cost |
| Render stops halfway | Frames missing in the middle | Crash, disk full, power | Free disk, resume from the last good frame — never restart from zero without a written reason | Frame-sequence check passes |
| Captions out of sync | Words on screen lag or lead the voice | Wrong timing file used for captions | Fix the timing file, rebuild captions from it | Caption check passes |
| Music over voice | Voice hard to hear | Mix too loud | Lower music and effects under the voice; one clear sound per beat | Listen to the mix |
| Shared asset breaks mid-batch | Two episodes fail the same check | Shared set / character / setting fault | Stop the batch; fix the shared asset once; re-check every episode using it | All affected episodes re-pass |
| Human unavailable | A gate waits | No approval yet | The line waits. Do not proceed on an assumed yes | Gate passes when the human returns |
| Build machine changes | Versions differ from the log | New Blender / tool version | Write the new versions in the build log; re-run the test still before continuing | Test still passes |

**Recovery principles:**

1. Fix at the failed stage, re-check there, then continue.
2. Re-render only the broken shots.
3. Write every failure in the episode's fail log (date, gate,
   what failed, what was done, retest result) so the next
   episode does not repeat it.
4. If it is not written down, it did not happen. The build
   log is the memory of the factory.

---

## 11. Batch quality — keeping ten Shorts from drifting

- The pilot's render settings are frozen for the batch. A
  settings change mid-batch needs a reason, a test still, and
  a note in the batch log — and a re-render of any episode
  already rendered with the old settings is a human decision.
- A new seed and a new theme per episode, and never the same
  kind of place as the last episode.
- The same character never changes face, outfit, size, or
  colour between episodes.
- Every episode keeps its own folder, its own timing file, and
  its own checklist. Shared files are never edited to fix one
  episode; a shared fix is made in the shared library and
  re-checked in every episode that uses it.
- **The batch stops if two episodes in a row fail the same gate
  for the same reason.** That is a factory fault, not two
  episode faults: stop, fix the shared cause, re-check, then
  continue.
- After the batch, review the batch log as a whole and write
  the lessons into the bible and the checklist before the next
  batch starts. A factory that does not learn between batches
  is just ten single Shorts.

---

## 12. Pitfalls file — a living appendix

Keep a pitfalls file per series (or per episode, in the fail
log): every bug hit so far, with what you see, why, and what
to do. Start it with the known traps from the research:

- Bodies flickering; characters going blurry; camera inside a
  tree; captions out of sync; hidden scripts in free models;
  faces that render blocky; hair that silently disappears.
- An ID expected to be a shirt turning out to be hair.
- A covered window giving empty frames while rendering (Studio
  must stay visible while frames render).
- Pink frames meaning missing textures — fix the file paths
  before the full render.
- A Studio property that must be set by hand once, or code
  poses fail.
- Long chats getting slow and expensive — one fresh chat per
  video where the tool supports it.

Add to it every time a new bug is found, with the fix that
worked. The pitfalls file is part of the checklist, not a
separate document nobody reads.

---

## 13. What v3 must NOT do

- No AI-video-generator final footage. The final Short is real
  3D renders in Blender, frame by frame. A code render may be
  used for a low-cost preview only — never as the final Short,
  and never presented as a Blender render.
- No publishing without a human yes.
- No key, password, Roblox password, or browser security cookie
  in chat. If any tool asks for a Roblox security cookie, do
  not give it.
- No render gated on subscribing to, following, or promoting any
  channel.
- No silent download or install of outside software.
- No copyrighted music bed. Use a licensed bed, a recording of
  your own, or a composed original bed.
- No copying another channel's hero, outfit, or exact story.
- No claiming a Short is finished, or v3 is "100% better",
  before the checklist passes in full and a real render is
  watched frame by frame.

---

## 14. Opus-5.5 quality bar — measurable, evidence-backed

"Opus 5.5" here means factual accuracy and agentic coding
quality: **no invented numbers, every QA claim backed by a
real render or test run.** A number that was not measured in
this run does not go in a report, a doc, or a claim — it goes
in as UNVERIFIED with its source named, or not at all. Every
number in a QA report must cite the file and the command that
produced it, with the date. Numbers copied from an earlier
report are not evidence; re-measure them.

### 14.1 The bars (all measurable, all must pass)

| # | Bar | How it is measured | Pass threshold |
| --- | --- | --- | --- |
| B-1 | Clean-checkout setup | `python3 setup_check.py` on a fresh checkout | Exit 0, `READY`; node ≥ 20, ffmpeg present, python ≥ 3.10, 3 bundled fonts |
| B-2 | Demo end to end | `time python3 make_video.py demo` | Wall < 2 min, exit 0, 314 frames, 1080×1920/24fps MP4, QA 0 errors |
| B-3 | Pilot full render | `node --expose-gc engine/render.mjs --story bounce/clips/red-button/plan.json --out <dir> --profile high` | All 1861 frames complete, no OOM kill, max RSS < 1 GB (6 GB cgroup) |
| B-4 | Stitch + export | `engine/export.mjs` on the rendered frames | MP4 1080×1920/24fps, duration = 77.56 s ± 0.1 s, plays, not silent when narration exists |
| B-5 | Lint | `node engine/lint.mjs --story <plan>` | 0 errors. Warnings are counted, listed, and each is either fixed or logged with a reason — a warning count is never quoted without its list |
| B-6 | Asset Gate | `node engine/gate.mjs --story <plan> --clip <clip-dir>` | Verdict `pass`, 0 blocking misses. Advisory items listed by name |
| B-7 | Frame QA | `node engine/qa.mjs --frames <dir> --story <plan>` | 0 errors. Every frozen-run warning is named with its frame range and justified (deliberate still beat or real defect) |
| B-8 | Captions never cover a face | Lint `caption band overlaps a head` warnings on the shipped plan + visual check of inspected frames | 0 such warnings; no inspected frame shows a caption over a face |
| B-9 | No floating characters | Visual check of inspected frames | Feet/shoes visibly on the ground in every frame where feet should show; no character hovering |
| B-10 | No unprojectable heads | Lint: `head cannot be projected` errors | 0. A camera inside/through a subject is an error, never a silent skip |
| B-11 | Crowd count is honest | Render log line `crowd N in story, rendering M visible` + plan `crowd.count` | Rendered count equals the spoken count, OR the cap is logged in the run output and the QA report states the cap (e.g. "200 spoken, 40 visible, cap `--crowd-max 40`") |
| B-12 | Prop states actually change on the word | Plan carries `propStates` for every line that names a prop-state change (e.g. "the fountain stops"); lint enforces a stopped prop never runs again | Any line naming a state change has a matching `propStates` entry, and the rendered frames show the change |
| B-13 | No placeholder presented as finished | Audio inventory: narration, music bed, SFX | A Short whose MP4 uses placeholder/silent narration or a synth bed is labelled placeholder in every report and is not called "finished"; real voice and real music are separate, named gaps until they exist |
| B-14 | Frame inspection | QA watches rendered frames, not just gate output | ≥ 10 frames watched across demo + pilot, including crowd, Mia on the bench, the stranger, and the red-sky finale; every defect listed with a frame number |
| B-15 | No "perfect" / "100% better" | The claim itself | Forbidden unless B-1–B-14 all pass AND the full final render has been watched frame by frame at the cuts |

### 14.2 Numbers that are UNVERIFIED — never state them as fact

- **Render samples 16 vs 64.** The tutorial says 16 (spoken /
  annotated list) and a screenshot shows 64 (Viewport 16).
  Unresolved. Record both, cite the conflict, do not pick one.
- **SensBlox earnings $14–17K/month.** Unverified. Never
  quoted as the channel's earnings; at most "claimed in the
  tutorial, unverified".
- **Any timing, count, or size not measured in the current run.**
  If it was measured before and not re-measured, cite the
  original run (file + command + date) and say so — do not
  present it as this run's result.

### 14.3 What a QA report must contain

1. The verdict (READY / NOT READY) with the blocking items
   named — never a verdict without evidence.
2. For every command run: the exact command, wall time, exit
   code, and the real numbers it produced (frames, errors,
   warnings, sizes, durations, max RSS).
3. The frame-inspection table: frame number, time/shot, what
   was seen, defects found.
4. A list of what still fails and what is still placeholder.
5. Anything the fixer claimed that the fresh run did NOT
   reproduce, named as a discrepancy — a fix is verified by
   re-running, not by reading the fix report.
