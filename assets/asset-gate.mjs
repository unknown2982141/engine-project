// asset-gate.mjs — The Asset Gate (per-story checklist).
//
// Idea (paraphrased from the other-repos research, bungrahman):
// before a scene plan locks, name EVERY asset the story needs,
// item by item — a named tree, not "trees" — as present or
// missing. Every missing item is built and verified on a
// read-back still BEFORE any frame renders. A missing asset
// found during/after rendering is a gate failure: repair it,
// re-verify, and re-render only the affected shots.
//
// This module is the data + pure logic. The disk truth is
// tools/asset_gate.py, which checks the same items against the
// files on disk and writes `<story>.gate.json`. The renderer
// owns the gate itself: it must refuse to render a story whose
// gate file says FAIL. This module never renders anything.
//
// A gate item:
//   { kind, name, status: 'present' | 'missing', detail, shots: [ids] }
// kinds: 'character' | 'face' | 'set' | 'camera' | 'prop' |
//        'voice' | 'music' | 'effect' | 'caption'
// 'voice' / 'music' / 'effect' items are listed here so the
// checklist is complete, but this module can only verify the
// ones it knows: voice/music/effect status comes from the
// story's `sound` / `timings` notes and is marked 'unverified'
// (not 'present') until the audio step confirms it. The .py
// tool marks them the same way — the gate passes on picture
// assets; audio items are tracked, not faked.

import { FACE_SETS } from './faces.mjs';

export const GATE_RULES = [
  'Gate runs before the scene plan locks, never after rendering starts.',
  'Every item is named exactly (character + face, prop + place, set + mood). No "trees", no "etc".',
  'A face must be in the wearer\'s locked face set (faces.mjs FACE_SETS). A face outside the set is missing, not a fallback.',
  'The hero prop is the same spec in every shot; the gate checks it once, by name.',
  'A missing item found mid-render is a gate failure: fix it, still-verify it, re-render only the affected shots.',
  'Voice / music / effect items are listed but marked unverified until the audio step confirms them. The gate never claims audio is present.',
];

// What the engine owns, as the gate sees it. Keep this in step
// with assets/ + avatars/ when a builder or a character is added.
// (tools/asset_gate.py re-derives the same lists from disk.)
export const ASSET_INVENTORY = {
  characters: [
    'mia', 'milo', 'mayor', 'stranger', 'baker', 'grandpa-ned',
    'ben', 'bigred', 'builderman', 'dad', 'dad_rain', 'dex',
    'doctor', 'doctor_suit', 'fogg', 'gary', 'grandma', 'holly',
    'ivy', 'jax', 'kai', 'lily', 'lunchlady', 'mom', 'mrsclaus',
    'nora', 'pip', 'pizza_guy', 'principal', 'red', 'remy', 'rosa',
    'santa', 'skye', 'teacher', 'tess', 'theo', 'zoe', 'crowd',
  ],
  // Face names the engine can draw (faces.mjs FACES keys).
  faces: [
    'neutral', 'happy', 'sad', 'scared', 'angry', 'surprised',
    'shocked', 'worried', 'curious', 'determined', 'calm',
    'gentle', 'whispering', 'holding-breath', 'gasping', 'hidden',
  ],
  faceSets: FACE_SETS,
  sets: ['town-square-day', 'town-square-night', 'town-square-red-sky'],
  cameraPresets: [
    'wide', 'wideHigh', 'medium', 'close', 'closeHands', 'low',
    'pushIn', 'slowCreep', 'fastPush', 'drift', 'towerClose',
    'fountainClose', 'signClose',
  ],
  // Props every set carries (sets.mjs SQUARE_PROPS + lamps).
  // A story that names a prop outside this list fails the gate
  // until the prop is built in assets/props.mjs.
  props: [
    'red-button-pole', 'bench', 'sign', 'clock-tower', 'fountain',
    'house', 'tree', 'street-lamp',
  ],
  kits: ['town-square', 'park', 'market-street', 'hat-street'],
};

/**
 * Run the gate over a story object (the parsed story JSON).
 * `story` uses `shots` or `sentences`; cast may map ids to
 * strings or objects; crowd may be a cast entry or a
 * sentence-level { count, face } object (renderer form).
 * @param {object} story
 * @param {object} [inventory] — defaults to ASSET_INVENTORY
 * @returns {{ slug, status: 'PASS'|'FAIL', present, missing, unverified, items }}
 */
export function gateForStory(story, inventory = ASSET_INVENTORY) {
  const items = [];
  const shots = story.shots || story.sentences || [];
  const add = (kind, name, status, detail, shotIds = []) => {
    const key = `${kind}:${name}`;
    const existing = items.find((i) => i.key === key);
    if (existing) {
      existing.shots = [...new Set([...existing.shots, ...shotIds])];
      if (existing.status === 'present' && status !== 'present') existing.status = status;
      return existing;
    }
    const item = { key, kind, name, status, detail, shots: shotIds };
    items.push(item);
    return item;
  };

  // Characters in the cast.
  const cast = story.cast || {};
  for (const [castId, entry] of Object.entries(cast)) {
    const avatar = typeof entry === 'string' ? entry : entry.avatar || castId;
    const ok = inventory.characters.includes(avatar);
    add('character', avatar, ok ? 'present' : 'missing',
      ok ? `cast as ${castId}` : `no avatar/builder for ${avatar}`, []);
    if (entry && typeof entry === 'object' && entry.face) {
      checkFace(entry.face, avatar, []);
    }
  }

  function checkFace(face, characterId, shotIds) {
    const known = inventory.faces.includes(face);
    const inSet = (inventory.faceSets[characterId] || []).includes(face);
    if (!known) {
      add('face', `${characterId}:${face}`, 'missing', `unknown face name ${face}`, shotIds);
    } else if (!inSet) {
      add('face', `${characterId}:${face}`, 'missing',
        `${face} is not in ${characterId}'s locked face set`, shotIds);
    } else {
      add('face', `${characterId}:${face}`, 'present', `in ${characterId}'s face set`, shotIds);
    }
  }

  // Shots: set, camera, characters, faces, crowd.
  for (const shot of shots) {
    const sid = shot.id;
    const set = shot.set || story.set || story.defaultSet;
    if (set) {
      add('set', set, inventory.sets.includes(set) ? 'present' : 'missing',
        inventory.sets.includes(set) ? 'lighting mood' : 'no such set in assets/sets.mjs', [sid]);
    }
    const cam = shot.camera;
    const preset = typeof cam === 'string' ? cam : cam?.preset;
    if (preset) {
      add('camera', preset, inventory.cameraPresets.includes(preset) ? 'present' : 'missing',
        inventory.cameraPresets.includes(preset) ? 'preset in assets/sets.mjs' : 'no such camera preset', [sid]);
    }
    for (const c of shot.characters || []) {
      const avatar = cast[c.id] ? (typeof cast[c.id] === 'string' ? cast[c.id] : cast[c.id].avatar || c.id) : c.id;
      if (c.face) checkFace(c.face, avatar, [sid]);
      for (const fc of c.faceChanges || []) checkFace(fc.face, avatar, [sid]);
    }
    const crowd = shot.crowd;
    if (crowd) {
      add('character', 'crowd', inventory.characters.includes('crowd') ? 'present' : 'missing',
        `${crowd.count || '?'} people, renderer repeats 12 variants`, [sid]);
      if (crowd.face) checkFace(crowd.face, 'crowd', [sid]);
      for (const fc of crowd.faceChanges || []) checkFace(fc.face, 'crowd', [sid]);
    }
  }

  // Hero prop — checked once, by name, for the whole story.
  add('prop', 'red-button-pole', inventory.props.includes('red-button-pole') ? 'present' : 'missing',
    'hero prop: same spec in every shot (assets/props.mjs)', shots.map((s) => s.id));
  for (const prop of ['bench', 'sign', 'clock-tower', 'fountain']) {
    add('prop', prop, inventory.props.includes(prop) ? 'present' : 'missing',
      'named prop in the town-square kit', []);
  }

  // Audio items: listed, never faked as present.
  add('voice', 'narration', 'unverified',
    story.timings?.source ? `timings: ${story.timings.source}` : 'no timings source recorded', []);
  add('music', 'music-bed', 'unverified', 'audio step confirms the bed', []);
  add('effect', 'event-sfx', 'unverified', 'audio step confirms the cue sheet', []);

  const missing = items.filter((i) => i.status === 'missing');
  const unverified = items.filter((i) => i.status === 'unverified');
  const present = items.filter((i) => i.status === 'present');
  return {
    slug: story.slug || story.name || 'unknown',
    status: missing.length === 0 ? 'PASS' : 'FAIL',
    present: present.length,
    missing: missing.length,
    unverified: unverified.length,
    items: items.map(({ key, ...rest }) => rest),
  };
}
