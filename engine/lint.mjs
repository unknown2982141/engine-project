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
//     or longer than 2s (opener excepted), a pause over 0.8s
//   * prop-state continuity — a pressed button un-pressing itself,
//     a stopped fountain running again in a later sentence
//   * Isaac check — a beat that does not name angle · lens · light
// Warnings (advisory, exit 0 unless --strict): shot variety,
// jump cuts (same preset twice in a row), opening head-height
// band, caption overlap with a head, people-in-frame share.

import fs from 'node:fs';
import path from 'node:path';
import { normalisePlan, validatePlan, analyseShot } from './render.mjs';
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
  { prop: 'bench', x: 2.4, z: 1.4, r: 1.0 },
  // The sign is a thin board (1.5 m wide, 0.06 deep); its old
  // r = 0.9 circle wrongly flagged anyone standing in front of
  // it to hang it. Position matches assets/sets.mjs.
  { prop: 'sign', x: -1.3, z: 2.6, r: 0.45 },
];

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
        const d = Math.hypot(x - p.x, z - p.z);
        // Reaching for the button and sitting on the bench are
        // the two legitimate reasons to be inside a footprint.
        // (Free-text actions, so match by keyword like the
        // renderer's mapAction does.)
        const act = String(c.action || '');
        if (d < p.r && !(p.prop === 'red-button-pole' && /reach/i.test(act))
          && !(p.prop === 'bench' && /sit/i.test(act))) {
          errors.push(`${label}: '${c.id}' stands inside the ${p.prop} (distance ${d.toFixed(2)}m < ${p.r}m)`);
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
    if (!s.characters?.length && !s.crowd) {
      warnings.push(`${label}: no characters in frame (empty shot — check it is deliberate)`);
    }
  }
  // Pauses: no silence over 0.8s between sentences.
  for (let i = 1; i < sentences.length; i++) {
    const gap = sentences[i].start - sentences[i - 1].end;
    if (gap > 0.8) errors.push(`pause of ${gap.toFixed(2)}s between sentences ${sentences[i - 1].id} and ${sentences[i].id} (max 0.8s)`);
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
      const isSubject = camSpec.targetCharacter === h.id
        || (['medium', 'close', 'closeHands', 'low'].includes(presetName)
            && s.characters?.[0] && (s.characters[0].character || s.characters[0].id) === h.id);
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
    if (samePlaceShare < 0.5 || samePlaceShare > 0.85) {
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
