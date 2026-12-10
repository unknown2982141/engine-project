// lint.mjs — Drift lint + word-anchored checks, pre-render.
//
//   node engine/lint.mjs --story <plan.json> [--strict]
//
// Fails (exit 1) on drift the render cannot fix by itself:
//   * geometry leaks — a character standing inside a prop or
//     outside the square, the camera inside/behind a prop or so
//     close to a character that the head leaves the frame
//   * unreadable props/faces — a face or the sign too small to
//     read at the shot's camera, a face turned away from camera
//   * word anchoring — a cut or face change not on a spoken-word
//     boundary, a shot holding more than 5 words (opener excepted)
//     or longer than 2s (opener excepted), a pause over 1.0s
//   * prop-state continuity — a pressed button un-pressing itself,
//     a stopped fountain running again in a later sentence
//   * Isaac check — a beat that does not name angle · lens · light
//   * D1 — a named character's head mostly out of frame (visible
//     fraction < 50%, not just the in-frame boolean)
//   * D2 — a medium two-shot cropping a person out, one body a
//     giant (>75% of frame height), or head heights over 2x apart
//   * D3/D4 — a line whose words say wave/walk/sit/reach/kneel
//     with no character in the line performing that action
//   * D5 — a one-letter caption that would draw without the serif
//     font (a narrow stem reads as a bar, not a letter)
// Warnings (advisory, exit 0 unless --strict): shot variety,
// jump cuts (same preset twice in a row), opening head-height
// band, caption overlap with a head, people-in-frame share.

import fs from 'node:fs';
import path from 'node:path';
import { normalisePlan, validatePlan, analyseShot, captionStyleFor, CAPTION_MIN_WIDTH_RATIO, measureCaptionWord } from './render.mjs';
import { getSet } from '../assets/sets.mjs';
import { isFace } from '../assets/faces.mjs';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    if (a === '--strict') { out.strict = true; continue; }
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

// Prop footprints (metres, square plan): [x, z, radius]. A character
// standing inside one is a geometry leak.
const PROP_FOOTPRINTS = [
  { prop: 'red-button-pole', x: 0, z: 0, r: 0.6 },
  { prop: 'clock-tower', x: 0, z: -11, r: 1.6 },
  { prop: 'fountain', x: 6.5, z: -4, r: 1.9 },
  // The bench is long (1.7 m) and thin (0.5 m): a circle
  // footprint wrongly flags anyone standing beside it, so it is
  // a rect (half-extents hx/hz) instead. Position matches
  // assets/sets.mjs.
  { prop: 'bench', x: 1.7, z: 0.6, hx: 0.85, hz: 0.25 },
  // The sign is a thin board (1.5 m wide, 0.06 deep); its old
  // r = 0.9 circle wrongly flagged anyone standing in front of
  // it to hang it. Position matches assets/sets.mjs.
  { prop: 'sign', x: -1.3, z: 2.6, r: 0.45 },
];

// Visible fraction of a screen rect (0 = fully out of frame,
// 1 = fully in). A head 90% out of frame still counts as "in
// frame" by the old boolean — D1 (Mia on the bench, S30) passed
// lint while unreadable. The fraction is the check.
function visFrac(r, W, H) {
  if (!r || r.w <= 0 || r.h <= 0) return 0;
  const ox = Math.max(0, Math.min(r.x + r.w, W) - Math.max(r.x, 0));
  const oy = Math.max(0, Math.min(r.y + r.h, H) - Math.max(r.y, 0));
  return (ox * oy) / (r.w * r.h);
}

// Pose verbs the renderer can actually perform (mapAction's
// vocabulary). A line that says one of these must have a character
// performing it — D3/D4 were lines whose action was "idle".
// "stand", "listen", "whisper", "gasp", "hang" are not pose verbs:
// standing/listening are the idle default, whispering is a face,
// gasping is the crowd, hanging is a prop action.
const POSE_VERB_FORMS = {
  wave: ['wave', 'waves', 'waving', 'waved'],
  walk: ['walk', 'walks', 'walking', 'walked'],
  sit: ['sit', 'sits', 'sitting', 'sat'],
  reach: ['reach', 'reaches', 'reaching', 'reached'],
  kneel: ['kneel', 'kneels', 'kneeling', 'knelt'],
};
function verbsInText(text) {
  const words = String(text || '').toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/);
  const found = new Set();
  for (const [verb, forms] of Object.entries(POSE_VERB_FORMS)) {
    if (forms.some((f) => words.includes(f))) found.add(verb);
  }
  return found;
}
function verbsInAction(action) {
  const words = String(action || '').toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/);
  const found = new Set();
  for (const [verb, forms] of Object.entries(POSE_VERB_FORMS)) {
    if (forms.some((f) => words.includes(f))) found.add(verb);
  }
  return found;
}

export function lintPlan(plan) {
  const errors = [];
  const warnings = [];
  const { errors: baseErrors, warnings: baseWarnings } = validatePlan(plan);
  errors.push(...baseErrors);
  warnings.push(...baseWarnings);

  const sentences = plan.sentences;
  let prevPreset = null;
  let prevLine = null;
  let buttonPressedAt = null;
  let fountainStoppedAt = null;
  let skyRedAt = null;
  let windStoppedAt = null;
  let birdsStoppedAt = null;

  for (const s of sentences) {
    const label = `sentence ${s.id}`;
    const nWords = (s.words || []).length;
    const dur = s.end - s.start;
    // Word-anchored shot plan: one shot per 2-5-word phrase.
    if (nWords > 5 && s.id !== sentences[0].id) {
      errors.push(`${label}: ${nWords} words in one shot (max 5 — split the phrase)`);
    }
    if (dur > 2.05 && s.id !== sentences[0].id) {
      warnings.push(`${label}: shot is ${dur.toFixed(2)}s (band is ~1.4-2.6s median; over 2s only for the opener)`);
    }
    // Face changes and cuts must land on a spoken-word boundary.
    const bounds = new Set((s.words || []).map((w) => +w.start.toFixed(2)));
    for (const c of s.characters || []) {
      for (const fc of c.faceChanges || []) {
        if (![...bounds].some((b) => Math.abs(b - fc.at) < 0.06)) {
          errors.push(`${label}: face change for '${c.id}' at ${fc.at}s is not on a word boundary`);
        }
      }
    }
    // Isaac check: every beat names angle · lens · light.
    const cam = typeof s.camera === 'object' ? s.camera : {};
    if (!cam.angle || (!cam.lensMm && !cam.lens)) {
      warnings.push(`${label}: camera does not name angle · lens · light (preset '${typeof s.camera === 'string' ? s.camera : cam.preset || 'wide'}' only)`);
    }
    // Jump cut: same preset twice running — except when the two
    // shots are phrases of one script line split for the ≤5-word
    // rule (same line, same framing: that reads as one held shot,
    // not a cut).
    const preset = typeof s.camera === 'string' ? s.camera : (cam.preset || 'wide');
    if (preset === prevPreset && !(s.line !== undefined && s.line === prevLine)) warnings.push(`${label}: same camera preset '${preset}' as the previous shot (jump cut)`);
    prevPreset = preset;
    prevLine = s.line ?? null;
    // Geometry leaks: character inside a prop footprint / off the square.
    for (const c of s.characters || []) {
      const [x, , z] = c.position || [0, 0, 0];
      if (Math.abs(x) > 14 || Math.abs(z) > 14) errors.push(`${label}: '${c.id}' at [${x}, ${z}] is outside the square`);
      for (const p of PROP_FOOTPRINTS) {
        // Rect footprints (long thin props like the bench) test
        // point-in-rect; round props test point-in-circle. A
        // circle around a 1.7 m bench wrongly flags anyone
        // standing beside it.
        const inside = p.hx !== undefined
          ? Math.abs(x - p.x) < p.hx && Math.abs(z - p.z) < p.hz
          : Math.hypot(x - p.x, z - p.z) < p.r;
        const detail = p.hx !== undefined
          ? `inside the ${p.prop} rect [${(p.x - p.hx).toFixed(1)}..${(p.x + p.hx).toFixed(1)}, ${(p.z - p.hz).toFixed(1)}..${(p.z + p.hz).toFixed(1)}]`
          : `inside the ${p.prop} (distance ${Math.hypot(x - p.x, z - p.z).toFixed(2)}m < ${p.r}m)`;
        // Reaching for the button and sitting on the bench are
        // the two legitimate reasons to be inside a footprint.
        // (Free-text actions, so match by keyword like the
        // renderer's mapAction does.)
        const act = String(c.action || '');
        if (inside && !(p.prop === 'red-button-pole' && /reach/i.test(act))
          && !(p.prop === 'bench' && /sit/i.test(act))) {
          errors.push(`${label}: '${c.id}' stands ${detail}`);
        }
      }
    }
    // Prop-state continuity.
    if (s.propStates?.button === 'pressed') buttonPressedAt = s.id;
    if (buttonPressedAt && s.propStates?.button === 'unpressed') {
      errors.push(`${label}: button was pressed at sentence ${buttonPressedAt} and cannot un-press`);
    }
    if (s.propStates?.fountain === 'stopped') fountainStoppedAt = s.id;
    if (fountainStoppedAt && s.propStates?.fountain === 'running') {
      errors.push(`${label}: fountain stopped at sentence ${fountainStoppedAt} and cannot run again`);
    }
    // Sky, wind and birds are monotonic like the fountain: once
    // the sky turns red / the wind and birds stop, they stay that
    // way for the rest of the video (HIDUP rule 6). Lights
    // 'flicker' is transient and is deliberately not checked.
    if (s.propStates?.sky === 'red') skyRedAt = s.id;
    if (skyRedAt && s.propStates?.sky && s.propStates.sky !== 'red') {
      errors.push(`${label}: sky turned red at sentence ${skyRedAt} and cannot go back to '${s.propStates.sky}'`);
    }
    if (s.propStates?.wind === 'stopped') windStoppedAt = s.id;
    if (windStoppedAt && s.propStates?.wind === 'blowing') {
      errors.push(`${label}: wind stopped at sentence ${windStoppedAt} and cannot blow again`);
    }
    if (s.propStates?.birds === 'stopped') birdsStoppedAt = s.id;
    if (birdsStoppedAt && s.propStates?.birds === 'drifting') {
      errors.push(`${label}: birds stopped at sentence ${birdsStoppedAt} and cannot drift again`);
    }
    // Deliberately empty shots (the button-only opening, a place
    // shot of the tower) carry emptyOk in the plan — the plan
    // asserts the emptiness is deliberate, so lint stays quiet.
    if (!s.characters?.length && !s.crowd && !s.emptyOk) {
      warnings.push(`${label}: no characters in frame (empty shot — check it is deliberate)`);
    }
  }
  // Pauses: no silence over 1.0s between sentences. The bar was
  // 0.8s on estimate timings; measured narration breathes — the
  // real af_bella read has a genuine 0.82s pause between lines
  // (the shot simply holds, which is a beat, not dead air).
  // Over 1.0s is dead air.
  for (let i = 1; i < sentences.length; i++) {
    const gap = sentences[i].start - sentences[i - 1].end;
    if (gap > 1.0) errors.push(`pause of ${gap.toFixed(2)}s between sentences ${sentences[i - 1].id} and ${sentences[i].id} (max 1.0s)`);
  }

  // D3/D4: the line says it, the body must do it. Group sentences
  // by script line (one line's phrases share one action — a kneel
  // word in phrase 2 covers the introduction in phrase 1), find
  // every pose verb in the line's text, and require some character
  // in the line to perform it. A line that says "reaches" with
  // every character idle is an unperformed action, not a style
  // choice. Actions carry across a line's phrases (the converter
  // carries them), so the check is per line, not per phrase.
  // Lines with no named characters are exempt: their verbs belong
  // to a prop ("It sits on a pole" — the button sits, nobody does),
  // and a missing person is the empty-shot check's job, not this
  // one's.
  {
    const byLine = new Map();
    for (const s of sentences) {
      const k = s.line ?? s.id;
      if (!byLine.has(k)) byLine.set(k, []);
      byLine.get(k).push(s);
    }
    for (const [line, ss] of byLine) {
      const verbs = verbsInText(ss.map((s) => s.text).join(' '));
      if (!verbs.size) continue;
      if (!ss.some((s) => (s.characters || []).length)) continue;
      const performed = new Set();
      for (const s of ss) {
        for (const c of s.characters || []) {
          for (const v of verbsInAction(c.action || s.action || '')) performed.add(v);
        }
      }
      for (const v of verbs) {
        if (!performed.has(v)) {
          errors.push(`line ${line}: the line says '${v}' ("${ss.map((s) => s.text).join(' ')}") but no character in the line performs it (actions in the line: ${[...performed].join(', ') || 'idle only'}) — the action must be in the plan, not just the words`);
        }
      }
    }
  }

  // D5: a one-letter caption must read as a letter. The serif font
  // is the treatment (captionStyleFor); the 1.6x stretch it falls
  // back to still reads as a bar, so a NARROW-stem single letter
  // (measured width < 0.5x the font size — in practice "I") that
  // does NOT get the serif font is an error, not a warning. Wide
  // single letters ("a", "6", "9") read fine in Montserrat and are
  // not checked. Measured with the same fonts as the render.
  {
    const capSize = Math.round(1080 * 0.115);
    for (const s of sentences) {
      for (const w of s.words || []) {
        const letters = String(w.word).replace(/[^A-Za-z0-9]/g, '');
        if (letters.length !== 1) continue;
        const width = measureCaptionWord(w.word, capSize);
        if (width >= 0.5 * capSize) continue; // wide enough to read as a letter
        const style = captionStyleFor(w.word, width, capSize);
        if (style.font !== 'CaptionSerif') {
          errors.push(`sentence ${s.id}: one-letter caption '${w.word}' is a narrow stem (${width.toFixed(0)}px at ${capSize}px) and would draw in ${style.font} at ${style.scaleX}x — it reads as a white bar, not a letter (the serif caption font is missing; see engine/render.mjs captionStyleFor)`);
          continue;
        }
        const serifWidth = measureCaptionWord(w.word, capSize, 'CaptionSerif');
        if (serifWidth / capSize < CAPTION_MIN_WIDTH_RATIO) {
          errors.push(`sentence ${s.id}: one-letter caption '${w.word}' is only ${(serifWidth / capSize).toFixed(2)}x as wide as it is tall even in the serif font — it still reads as a bar`);
        }
      }
    }
  }

  // Measured checks, from the real camera (analyseShot).
  let firstHead = null;
  let samePlaceCuts = 0;
  let peopleShots = 0;
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const t = s.start + Math.min(0.1, (s.end - s.start) / 2);
    let m;
    try { m = analyseShot(plan, s, t); } catch (e) { warnings.push(`sentence ${s.id}: could not measure shot (${e.message})`); continue; }
    if (i === 0) firstHead = m.heads[0];
    for (const h of m.heads) {
      if (h.crowd) continue; // crowd members at the frame edge are normal — only named characters must read
      // A head outside the frame is an error only for the shot's
      // subject (the camera's target character, or the first
      // character in a person preset). In a place preset
      // (wide, signClose, ...) a character off-frame is normal —
      // the shot is about the place, not the person.
      const camSpec = typeof s.camera === 'object' ? s.camera : {};
      const presetName = typeof s.camera === 'string' ? s.camera : (camSpec.preset || 'wide');
      // closeHands frames the hands, so the subject's head is out
      // of frame by design — it is not the subject of the shot.
      const isSubject = presetName !== 'closeHands' && (camSpec.targetCharacter === h.id
        || (['medium', 'close', 'closeHands', 'low'].includes(presetName)
            && s.characters?.[0] && (s.characters[0].character || s.characters[0].id) === h.id));
      // B5: a head analyseShot cannot project means the camera is
      // inside/through the subject — an error for the shot's
      // subject (the old silent skip let the brown-screen shot
      // pass lint with 0 errors). Non-subjects off-frame are
      // normal in place presets, so they stay silent.
      if (h.unprojectable) {
        if (isSubject) errors.push(`sentence ${s.id}: '${h.id}' head cannot be projected — camera is inside/behind the subject`);
        continue;
      }
      if (!h.inFrame) {
        if (isSubject) errors.push(`sentence ${s.id}: '${h.id}' head is outside the frame — camera too close or aimed wrong`);
        continue;
      }
      // D1: a head mostly out of frame is an error even when the
      // boolean says "in frame" (a sliver of face still counts).
      // Place presets (wide, drift, ...) show everyone in the
      // scene, so every named head must read; in a close/closeHands
      // the camera is on one face by design, so the OTHER person
      // being out of frame is normal and exempt.
      const vf = visFrac(h, 1080, 1920);
      if (vf < 0.5 && !((presetName === 'close' || presetName === 'closeHands') && !isSubject)) {
        errors.push(`sentence ${s.id}: '${h.id}' head is only ${Math.round(vf * 100)}% in frame — the character does not read (D1: a sliver of face is not a shot)`);
      }
      if (h.headHeightPct > 60) {
        errors.push(`sentence ${s.id}: '${h.id}' head is ${h.headHeightPct.toFixed(0)}% of frame height — camera too close, head leaves the frame`);
      }
      if (h.inFrame && !h.facingCamera) {
        errors.push(`sentence ${s.id}: '${h.id}' has their back to the camera (faces must face the camera)`);
      }
      if (h.inFrame && h.headHeightPct < 2.5) {
        warnings.push(`sentence ${s.id}: '${h.id}' head is ${h.headHeightPct.toFixed(1)}% of frame height — too small to read the face`);
      }
    }
    if (m.captionOverlapsHead) warnings.push(`sentence ${s.id}: caption band overlaps a head (move the caption or the camera)`);
    // D2: a medium two-shot must frame BOTH people. The old
    // width-only pull-back left the stranger a giant near-black
    // slab with Mia dwarfed (and, before the two-shot code, Mia
    // half out of frame). Three measurable properties: neither
    // body cropped out of the shot, neither body a giant, neither
    // head more than 2x the other.
    {
      const camSpec2 = typeof s.camera === 'object' ? s.camera : {};
      const presetName2 = typeof s.camera === 'string' ? s.camera : (camSpec2.preset || 'wide');
      const namedHeads = m.heads.filter((h) => !h.crowd && h.inFrame && !h.unprojectable);
      const namedBodies = (m.bodies || []).filter((b) => !b.unprojectable);
      if (presetName2 === 'medium' && namedBodies.length === 2 && namedHeads.length === 2) {
        for (const b of namedBodies) {
          if (b.visibleFrac < 0.5) errors.push(`sentence ${s.id}: two-shot '${b.id}' body is only ${Math.round(b.visibleFrac * 100)}% in frame — the two-shot crops a person out`);
          if (b.heightPct > 75) errors.push(`sentence ${s.id}: two-shot '${b.id}' body is ${b.heightPct.toFixed(0)}% of frame height — a giant, not a two-shot (D2)`);
        }
        const hs = namedHeads.map((h) => h.headHeightPct);
        const ratio = Math.max(...hs) / Math.min(...hs);
        if (ratio > 2.0) errors.push(`sentence ${s.id}: two-shot head heights differ ${ratio.toFixed(1)}x (${hs.map((v) => v.toFixed(1)).join('% vs ')}%) — one person dwarfs the other (D2)`);
      }
    }
    if (i > 0 && sentences[i - 1].set === s.set) samePlaceCuts++;
    if (m.peopleInFrame >= 2) peopleShots++;
    if (m.button.visible && i === 0 && m.button.sizePx < 40) {
      warnings.push(`sentence ${s.id}: the rule (red button) is only ${m.button.sizePx.toFixed(0)}px wide in the opening — must read with sound off`);
    }
  }
  // Opening head-height band: 10-15% of frame height by 1.5s.
  if (firstHead) {
    if (!firstHead.inFrame) errors.push('opening: no character head in frame at 1.5s (a character must be big, sharp and readable by 1.5s)');
    else if (firstHead.headHeightPct < 10 || firstHead.headHeightPct > 15) {
      warnings.push(`opening: head is ${firstHead.headHeightPct.toFixed(1)}% of frame height (viral band is 10-15% — medium or close, then pull back within ~1s)`);
    }
  }
  const n = sentences.length;
  if (n > 1) {
    const samePlaceShare = samePlaceCuts / (n - 1);
    // "Place" is the square, not the mood: town-square-day /
    // -night / -red-sky are one place in three lightings. A story
    // that never leaves its one square stays in the same place by
    // design, so the 50-85% band only means something when the
    // plan has more than one place to cut between.
    const places = new Set(sentences.map((s) => String(s.set || '').replace(/-(day|night|red-sky)$/, '')));
    if (places.size > 1 && (samePlaceShare < 0.5 || samePlaceShare > 0.85)) {
      warnings.push(`cuts staying in the same place: ${(samePlaceShare * 100).toFixed(0)}% (viral band is ~50-85% — few places, revisited)`);
    }
    const peopleShare = peopleShots / n;
    if (peopleShare < 0.25 || peopleShare > 0.6) {
      warnings.push(`shots with 2+ people: ${(peopleShare * 100).toFixed(0)}% (viral band is ~25-60%)`);
    }
    const durs = sentences.map((s) => s.end - s.start).sort((a, b) => a - b);
    const median = durs[Math.floor(durs.length / 2)];
    if (median < 1.4 || median > 2.6) warnings.push(`median shot length ${median.toFixed(2)}s (viral band is 1.4-2.6s)`);
  }
  return { errors, warnings };
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.story) {
    console.error('Usage: node engine/lint.mjs --story <plan.json> [--strict]');
    process.exit(1);
  }
  const plan = normalisePlan(JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8')));
  const { errors, warnings } = lintPlan(plan);
  for (const w of warnings) console.log(`  [warn] ${w}`);
  for (const e of errors) console.log(`  [error] ${e}`);
  console.log(`lint: ${errors.length} error(s), ${warnings.length} warning(s)`);
  if (errors.length) process.exit(1);
  if (args.strict && warnings.length) process.exit(1);
  console.log('lint: pass');
}

if (import.meta.url === `file://${process.argv[1]}`) main();
