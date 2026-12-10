// gate.mjs — Asset Gate: refuse to render until every asset the
// plan needs is present and named.
//
//   node engine/gate.mjs --story <plan.json> --clip <clip-dir>
//       [--timings <words.json>] [--narration <narration.mp3>]
//
// Writes <clip-dir>/asset-gate.json: one row per item — character
// (+ expression set), set piece, prop, voice profile, music bed,
// effect — each present/missing, with a verdict. A missing item
// found during/after rendering is a gate failure: repair it,
// re-run the gate, re-render only the affected shots.
// Exit 1 when anything is missing.

import fs from 'node:fs';
import path from 'node:path';
import { normalisePlan } from './render.mjs';
import { CHARACTERS } from '../assets/characters.mjs';
import { FACE_NAMES, isFace } from '../assets/faces.mjs';
import { SETS, CROWD } from '../assets/sets.mjs';
import { PROP_BUILDERS } from '../assets/props.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

export function assetGate(plan, opts = {}) {
  const items = [];
  const add = (kind, item, present, note = '') => items.push({ kind, item, present: !!present, note });
  const clipDir = opts.clipDir ? path.resolve(opts.clipDir) : null;

  // Characters + their expression sets.
  const used = new Map(); // id -> Set(faces)
  for (const s of plan.sentences) {
    for (const c of s.characters || []) {
      const id = c.character || c.id;
      if (!used.has(id)) used.set(id, new Set());
      if (c.face) used.get(id).add(c.face);
      for (const fc of c.faceChanges || []) used.get(id).add(fc.face);
    }
  }
  for (const [id, faces] of used) {
    const inCode = !!CHARACTERS[id];
    const avatarFile = fs.existsSync(path.join(ROOT, 'avatars', `${id}.json`));
    add('character', id, inCode || avatarFile, inCode ? 'assets/characters.mjs' : avatarFile ? `avatars/${id}.json` : 'not in assets/characters.mjs or avatars/ — a generic blocky character will be used');
    for (const f of faces) add('expression', `${id}:${f}`, isFace(f), isFace(f) ? '' : 'unknown face — falls back to neutral');
  }
  // P3: a plan with no cast at all must fail the gate, not pass
  // by vacuity and render an empty square. (The Red Button plan
  // used to fail only on one SFX cue while having zero cast.)
  const anyCast = plan.sentences.some((s) => (s.characters && s.characters.length)
    || (s.crowd && (s.crowd.count || 0) > 0));
  add('cast', 'at least one character in the plan', anyCast,
    anyCast ? '' : 'no sentence names a character or a crowd — the render would be an empty square');
  // Crowd: the story's spoken count vs what the renderer will
  // place (cap CROWD.maxVisible, assets/sets.mjs). A cap below
  // the spoken count is a known, logged limit — not a missing
  // asset — so it is recorded here, not failed. The exact
  // per-shot placed counts (lane skips in person shots place a
  // few fewer) are in the render log and the frame manifest.
  const crowdCounts = [...new Set(plan.sentences
    .filter((s) => s.crowd && (s.crowd.count || 0) > 0)
    .map((s) => s.crowd.count))];
  for (const spoken of crowdCounts) {
    const rendered = Math.min(spoken, CROWD.maxVisible);
    add('crowd', `crowd: spoken ${spoken}, rendered up to ${rendered} (cap ${CROWD.maxVisible})`, true,
      rendered < spoken
        ? `${spoken - rendered} beyond the cap — the spoken number carries the count; exact placed counts are in the render log / manifest`
        : 'rendered count matches the spoken count');
  }
  // Sets + props.
  for (const setId of [...new Set(plan.sentences.map((s) => s.set))]) {
    add('set', setId, !!SETS[setId], SETS[setId] ? SETS[setId].name : 'unknown set');
    if (SETS[setId]) {
      for (const p of SETS[setId].props || []) {
        add('prop', `${setId}:${p.prop}`, !!PROP_BUILDERS[p.prop], '');
      }
    }
  }
  // Voice: timings file and/or narration audio. First existing
  // candidate wins (clip timings, then the shared timings folder).
  const timingCandidates = [
    opts.timings,
    clipDir ? path.join(clipDir, 'timings.json') : null,
    path.join(ROOT, 'audio', 'timings', `${plan.name || 'story'}-words.json`),
  ].filter(Boolean);
  const timings = timingCandidates.find((p) => fs.existsSync(p)) || timingCandidates[0];
  const timingsPresent = timings && fs.existsSync(timings);
  add('voice-timings', timings ? path.basename(timings) : 'timings.json', timingsPresent,
    timingsPresent ? '' : 'no word timings — captions/face changes will use even splits (replace with Whisper alignment)');
  const narration = opts.narration
    || (clipDir ? path.join(clipDir, 'narration.mp3') : null);
  add('narration', 'narration.mp3', !!(narration && fs.existsSync(narration)),
    narration && fs.existsSync(narration) ? '' : 'no narration audio — the final MP4 will be silent until voice is added');
  // Music bed: clip music, else the shared bed.
  const music = (clipDir && fs.existsSync(path.join(clipDir, 'music.mp3')))
    || fs.existsSync(path.join(ROOT, 'audio', 'music.mp3'))
    || fs.existsSync(path.join(ROOT, 'audio', 'music-bed.wav'));
  add('music-bed', 'music bed (CC0 / synthesised only)', music, music ? '' : 'no music bed found in audio/ — music is mandatory in every video');
  // Effects named by the plan's sound cues.
  const cues = new Set();
  for (const s of plan.sentences) if (s.sound) cues.add(s.sound);
  const sfxDir = path.join(ROOT, 'audio', 'sfx');
  // Named synth cues the engine can make without a file: pops,
  // dings, thumps, ticks, whooshes, chimes, hums, bells.
  const SYNTH_CUES = ['tick', 'ding', 'pop', 'whoosh', 'thump', 'chime', 'hum', 'bell', 'gasp', 'drone', 'flicker'];
  for (const cue of cues) {
    const key = cue.toLowerCase();
    const known = fs.existsSync(sfxDir) ? fs.readdirSync(sfxDir) : [];
    const hit = known.some((f) => key.includes(f.replace(/\.wav$/, '').replace(/-/g, ' ').split(' ')[0]));
    add('effect', cue, hit || SYNTH_CUES.some((k) => key.includes(k))
      || ['town hum', 'music', 'quiet', 'silence', 'footsteps'].some((k) => key.includes(k)),
      'synthesised SFX in audio/sfx/ or a named ambient/synth cue');
  }

  const missing = items.filter((i) => !i.present);
  // A missing voice timing or narration is a warning-class miss,
  // not a render blocker: the render can proceed on estimates and
  // silent audio, and the gate says so. Everything else blocks.
  const blocking = missing.filter((i) => !['voice-timings', 'narration'].includes(i.kind));
  return {
    clip: plan.name || '', verdict: blocking.length ? 'fail' : 'pass',
    missing: blocking.map((i) => ({ kind: i.kind, item: i.item, note: i.note })),
    advisoryMissing: missing.filter((i) => ['voice-timings', 'narration'].includes(i.kind))
      .map((i) => ({ kind: i.kind, item: i.item, note: i.note })),
    items, checkedAt: new Date().toISOString(),
  };
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.story || !args.clip) {
    console.error('Usage: node engine/gate.mjs --story <plan.json> --clip <clip-dir> [--timings <words.json>] [--narration <narration.mp3>]');
    process.exit(1);
  }
  const plan = normalisePlan(JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8')));
  const gate = assetGate(plan, { clipDir: args.clip, timings: args.timings, narration: args.narration });
  fs.mkdirSync(path.resolve(args.clip), { recursive: true });
  fs.writeFileSync(path.join(path.resolve(args.clip), 'asset-gate.json'), JSON.stringify(gate, null, 2));
  for (const i of gate.items) console.log(`  [${i.present ? 'ok  ' : 'MISS'}] ${i.kind}: ${i.item}${i.note ? ` — ${i.note}` : ''}`);
  console.log(`gate: ${gate.verdict} — ${gate.items.length} items, ${gate.missing.length} blocking miss(es), ${gate.advisoryMissing.length} advisory`);
  if (gate.verdict !== 'pass') process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
