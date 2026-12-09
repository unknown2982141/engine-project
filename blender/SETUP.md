# Blender Setup — Roblox Shorts Suite v2

Instructions only. No code from any earlier skill, ZIP, or
tutorial is copied here. The builder writes their own setup
on the build machine, following these steps in order.

**Status:** design only. No Blender, package install, or render
was run in this task. Do not treat any setting below as tested
until it is run on the build machine and written into
`CHECKLIST.md` with the real result.

---

## 1. What you need

- A computer that can run Blender and Roblox Studio. A graphics
  card helps a lot for rendering. A slow computer can still
  build and preview — the final render can be moved to a cloud
  GPU, but say so before spending anything.
- Blender, free. Use a current 5.x release if that is what the
  build machine supports. Write the exact version you installed
  in the build log.
- Roblox Studio, free, with a Roblox account. Studio is where
  the characters, hair, and places come from.
- Python 3.10 or newer, and FFmpeg. FFmpeg is for the final
  export, not for rendering.
- A voice tool. Either a local free text-to-speech voice, or
  a cloud AI voice the person signs into themselves. Never
  paste a key into chat.
- Disk space. A single Short can need several gigabytes while
  rendering, because frames are kept until the video is
  assembled. Keep at least 8 GB free per Short.
- Project folders, for every Short: `01_research` /
  `02_script` / `03_audio` / `04_blender` / `05_output`.

## 2. Install, in order

1. Install Blender in its default folder. Note the exact path.
2. Install Python, and tick the option that adds Python to PATH
   if the installer offers it.
3. Install FFmpeg. On Windows the simplest route is the system
   package manager. On Mac or Linux, use the system package
   manager for that machine. Check it with `ffmpeg -version`
   and write the version in the build log.
4. Install the two Python packages the build needs for image
   work: the array package and the image package. Do not install
   anything else until the setup check passes.
5. Install Roblox Studio and sign in.

Do not install a render farm, a paid voice, or a paid model
library at this stage.

## 3. Connect Roblox Studio

Studio has a built-in MCP server. That is how the builder
talks to Studio from outside it.

1. Open Roblox Studio. Open any place — a Baseplate is fine.
2. Open the Studio Assistant, open its menu, choose Manage
   MCP Servers, and turn on "Enable Studio as MCP server".
3. In a terminal, add Studio as an MCP server for the builder,
   using the command the builder's own documentation gives
   for that machine. Do not copy a command from a video
   without checking it against the current Studio and builder
   versions.
4. Restart the builder, and check the connection with a tiny
   test: ask Studio for the place name, or for one part in the
   place. If that fails, fix the connection before building
   anything.

If the connection does not work, the build stops here. Do not
work around it by hand-building characters in Blender from
memory — the characters, hair, and animations come from Studio.

## 4. Starter Rigs — the characters

Roblox Starter Rigs are the blocky character rigs that come
with Roblox Studio. Use them, do not invent a new body shape.

1. In Studio, create a new rig for each main character.
   Mia, the mayor, the baker, Grandpa Ned, and the stranger
   each get their own rig. The crowd reuses a small set of
   rigs with different tops, hair, and colours.
2. Use the Blocky Rig, with its 300+ faces. Give each rig
   a face set of at least 12 expressions for the Short:
   neutral, happy, worried, scared, shocked, sad, angry,
   determined, calm, whispering, laughing, and eyes shut.
   One face per line, set before the line starts, and
   changed on the word, not after it.
3. Dress each rig from the Roblox catalog, for every look in
   the story. Check the contact sheet before saying yes —
   an ID expected to be a shirt can turn out to be hair.
   Mia has one outfit for the whole Red Button Short. The
   stranger has one long grey coat. The crowd has varied
   outfits, but no two main characters share a colour.
4. Check hair on every rig. Hair that silently disappears
   in a render is a known trap. Render a test still of
   every character, front and side, before animating.
5. Export each rig to Blender in the format the build
   machine uses — normally glTF. Keep the export in the
   project folder, with the character name on the file.

## 5. Sets — the world

Sets come from Roblox Studio places, exported to Blender,
or from free 3D models for the world. Use one or the other
per place, and write down which one you used.

1. Build the place in Studio first: the town square, the
   pole, the bench, the fountain, the clock tower, the
   baker's shop. Export it as glTF and import it into
   Blender.
2. Dress the set for the story. A square needs stalls,
   streets, and background people. A beach needs wet sand,
   seaweed, and a boat. An empty set looks unfinished.
3. Every prop a line names must be a real model in the set:
   the button, the pole, the bench, the sign, the clock,
   the fountain. If a prop is missing, the line cannot be
   animated.
4. Build the world from free Polyhaven / Sketchfab models
   only. Use free 3D models only from sources you have
   checked. Do not use a free model that contains a hidden
   script, a hidden part, or a part that does not belong
   in the set. Open every imported model and look at it
   before rendering.
5. Sketchfab token: put it in a file named `.sketchfab_token`
   in the project folder. Never paste it into chat, and never
   commit it to the repo.
5. Render a test still from every camera in the shot list.
   If a camera is inside a tree, a wall, or a character,
   move the camera, not the story.

## 6. Lighting

Lighting is what makes a render look expensive or cheap.

- Use a warm light, with one light per character, so faces
  are lit even when the set is dark. A soft fill light stops
  faces going black on one side.
- Use a warm light for day, a cold light for night, and a
  red light for the red-sky ending. The Red Button Short
  needs all three moods in one set — build them as three
  lighting setups, not as a filter added later.
- Check faces in the test stills. If a face is in shadow
  when the line is emotional, move the light or the camera.
- Do not use a flat, even light with no shadows. That is
  one of the things that makes a render look cheap.

**Lighting values — VERIFIED from the tutorial workflow,
9 Dec 2026 (test them on stills and write the working
values in the build log):** World #2B2F4A, Sun 2.5
#FFE6B8 at (30, 0, -45), Hemisphere 1.2 #E8F0FF,
Character Light 2.0 #FFF0D0 at 5m.

## 7. Animation

See `SKILL.md` Step 7 and `FORMULA.md` Section 6 for the
rules. In Blender terms:

- Animate shot by shot, in story order. One camera per shot.
- **CORRECTION: animate the first 40 SECONDS first, not
  40 frames.** Build, voice, and approve the first 40
  seconds — first 10 seconds as the first milestone —
  before animating the rest. If the first 40 seconds do
  not read, do not animate the rest.
- **Three animation rules (verified):** never a keyframe on
  the cut frame; camera on the side the character faces;
  riding objects share the keyframe type of what they ride.
- A new shot about every 1.5 seconds. A shot starts on its
  word, from the word-timing file.
- Every shot moves — named moves only: steady push-in,
  slow creep, fast push on a beat, quick whip.
- Feet touch the ground. Arms do not hang dead. Heads turn
  before bodies turn. Eyes look at what the character is
  talking about.
- Check every cut for a ghost frame: a smear of the old shot
  in the first frame of the new one.

## 8. Voice and word timings

1. Record the voice from the approved script, word for word.
   Tutorial workflow starting point: ElevenLabs 11 v3,
   Stability 0.5, Similarity 0.8, Style 0.3, Speed 1.05.
   Test on the first 10 seconds and listen before voicing
   the rest.
2. Cut every pause longer than 0.25 seconds. Never speed up
   the voice.
3. Get the start time of every word. Save it as the
   word-timing file. This one file drives shots, lip-sync,
   and captions.
4. The first word starts at 0.0 seconds. Danger, or the rule,
   is on screen by 2 seconds.
5. Check that the voice file, the timing file, and the
   lip-sync file all exist before animating.

A free local speech-to-text tool can produce word timings
from a recorded voice. A cloud voice tool can produce them
directly. Either is fine, as long as the timings are checked
against the voice by listening to the first 10 seconds.

## 9. Preview and QA

1. Make a contact sheet: one frame from every shot, on one
   page. Show it to the person. Do not render until they
   approve the look.
2. Make a moving draft preview of the whole Short: 25%
   resolution, 2 samples, MP4. Take 3 stills per shot
   (start, middle, end). Show the preview to the person.
   Fix the list before rendering.
3. Run the QA round shot by shot, re-rendering only the
   broken shots. QA checks: face on the right word, lit,
   hands not inside the body, not floating, camera on the
   facing side, no key on the cut frame, riding keyframe
   type correct.
4. Run `CHECKLIST.md` on the preview. A failed critical
   item stops the render.

## 10. Render

- Render with EEVEE, 24 fps, 1080 × 1920 (vertical),
  100%, to PNG frames. (Earlier drafts said Cycles / 30 fps
  / 128 samples — that was wrong for this workflow.)
- **SAMPLES CONFLICT — UNRESOLVED, do not pick one as fact:**
  the spoken tutorial and its annotated list say 16 samples,
  while a screenshot in the tutorial shows 64 (Viewport 16).
  Record the value used in the build log, test it on stills,
  and do not claim either number is the tutorial's final
  setting until a test render resolves it.
- Render frame by frame, to image files, not straight to
  video. If a render stops halfway, you can resume from
  the last frame.
- Use a cloud GPU only if the local machine is too slow.
  Say so before spending anything, and write the cost
  in the build log.
- After rendering, check every cut again for ghost frames
  before assembling the video.

## 11. Sound, captions, and export with FFmpeg

1. Add music and sound effects. Mix them under the voice,
   never over it. One clear sound per beat.
2. Add burned-in captions from the word-timing file.
   Captions must match the voice, word for word, on time.
   Big white word-at-a-time captions with a black outline,
   plus smaller full-line captions.
3. Assemble the rendered frames and the mixed audio with
   FFmpeg into one MP4 file, 1080 × 1920, 24 fps. Keep the
   audio track. Do not export without sound.
4. Watch the finished file all the way through, frame by
   frame at the cuts, before calling it done. Run
   `CHECKLIST.md` on the finished file.

## 12. What to do when something goes wrong

- **Character flickers or goes blurry:** stop, render a
  still of that character alone, and check the rig, the
  face, and the lighting. Do not re-render the whole Short.
- **Camera is inside something:** move the camera. Do not
  move the set to fit a bad camera.
- **Hair disappears:** check the rig export and the face
  set. Re-export that character only.
- **Captions are out of sync:** the word-timing file is
  wrong, or the captions used a different file. Fix the
  timing file, then rebuild the captions.
- **Ghost frame on a cut:** the previous shot is bleeding
  into the next one. Check the first frame of the new shot
  and the last frame of the old shot, and fix the cut.
- **Render is too slow:** render a preview at a lower
  sample count, fix the animation, and only then render
  the final at full quality. Do not lower the final quality
  to save time without writing it down and getting a yes.

## 13. Build log — write this down every time

For every build, write:

- Blender version, Studio version, Python version, FFmpeg
  version.
- Sample count, resolution, fps, lighting setups used.
- Voice tool used, voice file duration, word-timing file
  name.
- Contact sheet approved: yes / no, by whom, when.
- Preview approved: yes / no, changes requested.
- Render time, machine used, cloud GPU used: yes / no, cost.
- `CHECKLIST.md` result: pass / fail, with the failed items
  listed.

If it is not written down, it did not happen.
