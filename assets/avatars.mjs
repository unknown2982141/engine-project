// avatars.mjs — Loader: avatar JSON files → character definitions.
//
// The cast lives twice, on purpose, and the two must agree:
//   - avatars/<id>.json — the small data file (name, colours,
//     hair, face, faceSet, bio, traits, home, voice). This is
//     what story writers and tools read.
//   - assets/characters.mjs — the builder definitions (height,
//     proportions, accessories). This is what the renderer builds.
// `avatarToCharacterDef()` converts the JSON form to the builder
// form, so a story can cast anyone in avatars/ without a second
// hand-written definition — but the heights and colours must
// match the named definitions for the shared cast (Mia, Mayor,
// Stranger, Baker, Grandpa Ned, Milo); tools/asset_gate.py
// checks that agreement as part of the gate.
//
// Node-only (reads files with node:fs). The renderer already
// imports characters.mjs directly; it can use this loader for
// cast members that have no named definition yet.
//
// Usage:
//   import { loadAvatar, avatarToCharacterDef, listAvatars }
//     from '../assets/avatars.mjs';
//   const def = avatarToCharacterDef(loadAvatar('milo'));
//   const spec = buildCharacter(def);

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Read and parse avatars/<id>.json. Throws if the file is missing. */
export function loadAvatar(id, root = ROOT) {
  const file = path.join(root, 'avatars', `${id}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Read and parse avatars_classic/<id>.json (smaller variant). */
export function loadAvatarClassic(id, root = ROOT) {
  const file = path.join(root, 'avatars_classic', `${id}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** All avatar ids (file names under avatars/, minus picks files). */
export function listAvatars(root = ROOT) {
  return fs.readdirSync(path.join(root, 'avatars'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5))
    .sort();
}

/**
 * Convert an avatar JSON object to a characters.mjs builder def:
 * { name, height, skin, shirt, pants, shoes, hair, accessory, face }.
 * `acc` in the JSON maps to the builder's `accessory`:
 * coat / gloves / apron / stick / hood / hat / hard-hat.
 * hard-hat is drawn as a hat-style box in the builder (same
 * silhouette, different colour note) — see characters.mjs.
 */
export function avatarToCharacterDef(avatar) {
  const accessory = avatar.acc
    ? { type: avatar.acc, color: avatar.acc === 'coat' ? '#4b5563' : undefined }
    : null;
  const def = {
    name: avatar.name,
    height: avatar.height,
    skin: avatar.skin,
    shirt: avatar.shirt,
    pants: avatar.pants,
    shoes: avatar.shoes,
    hair: avatar.hair,
    face: avatar.face,
  };
  if (accessory) def.accessory = accessory;
  return def;
}

/** Load an avatar JSON and convert it in one call. */
export function loadCharacterDef(id, root = ROOT) {
  return avatarToCharacterDef(loadAvatar(id, root));
}
