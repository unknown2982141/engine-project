// characters.mjs — Blocky R6 characters, built from code only.
//
// No external models, no textures, no files from any ZIP.
// Every character is boxes: head, torso, 2 arms, 2 legs
// (the classic Roblox R6 layout), plus code-built hair and
// accessories. The renderer (engine/render.mjs, Node + three.js)
// imports this module and turns each part spec into a Box mesh.
//
// Coordinates: metres, Y up, ground at y = 0. The character
// faces +Z. All sizes scale from `height` so Mia (a 9-year-old)
// is visibly smaller than the adults without a second code path.
//
// Part spec shape (what buildCharacter returns):
//   { name, shape: 'box', size: [x, y, z], position: [x, y, z],
//     color: '#rrggbb', rotation: [x, y, z] (optional, radians) }
// `position` is the centre of the part, in character-local space
// (feet at y = 0, centre of the body at x = 0, z = 0).
//
// Usage in the renderer:
//   import { buildCharacter, MIA, MAYOR, STRANGER,
//            buildCharacterGroup } from '../assets/characters.mjs';
//   const spec = buildCharacter(MIA);
//   const group = buildCharacterGroup(THREE, spec); // THREE passed in
//   group.position.set(x, 0, z); group.rotation.y = angle;
//   // To change a face mid-shot, swap the face texture on the
//   // head's front face — see assets/faces.mjs faceFor().

export const PALETTE = {
  // Skin tones (keep them distinct per character where it helps
  // the audience tell people apart at 1080x1920).
  skinLight: '#f5cd30', // classic blocky yellow — Mia
  skinTan: '#e8b06a',
  skinPeach: '#f2c184',
  skinBrown: '#a06a3b',
  // Clothes
  red: '#d21f2b',       // the button's red — do NOT use for clothes
  miaYellow: '#f7c948', // Mia's strong colour (warm yellow, not red)
  miaRedHoodie: '#c0392b',
  mayorNavy: '#1f3864',
  mayorGrey: '#5a5a5a',
  strangerGrey: '#6b7280',
  strangerCoat: '#6b7280', // mid stone grey — the script's "long grey coat". Was #4b5563 (dark stone grey): at night it shaded to near-black and the stranger read as a black monolith filling the two-shot (S53, 2026-12-10). #6b7280 is the hood grey and the BrickColor mapping's "stranger's coat" (rbx/brickcolors.json); it separates from the #38383f night ground in both directions.
  bakerWhite: '#f5f0e6',
  bakerCream: '#efe3c8',
  nedBrown: '#7a5230',
  nedGreyHair: '#c8c8c8',
  hairBrown: '#5b3a1e',
  hairBlack: '#1c1c1c',
  hairBlonde: '#e8c85a',
  hairGrey: '#b8b8b8',
  trousersBlue: '#2e4a7a',
  trousersDark: '#2b2b2b',
  shoesBlack: '#1a1a1a',
  shoesBrown: '#5a3a1e',
  white: '#ffffff',
  gloveWhite: '#f0f0f0',
};


// ---------------------------------------------------------------------------
// Locked proportions — the style lock. R6 is the default (6 parts:
// head, torso, 2 arms, 2 legs). R15 is the 15-part variant, kept
// here so a story that needs elbows/knees can use it without
// inventing new numbers; the renderer builds R6 unless a story
// asks for R15 by name. Both are fractions of total height.
// PROPORTIONS_VERSION 1 — bump the version (and re-verify the
// cast still) if these numbers ever change; never edit in place.
// ---------------------------------------------------------------------------

export const PROPORTIONS_VERSION = 1;

export const R6_PROPORTIONS = {
  leg: 0.36, torso: 0.34, head: 0.22,
  headWidth: 1.05, // × head height
  torsoWidth: 0.36, torsoDepth: 0.20,
  limbWidth: 0.13, limbDepth: 0.13,
};

// R15 splits each arm into upper/lower + hand and each leg into
// upper/lower + foot, and adds a waist. Same overall silhouette
// as R6 — same head, same torso, same total height — so an R15
// character still reads as the same person next to an R6 one.
export const R15_PROPORTIONS = {
  ...R6_PROPORTIONS,
  upperArm: 0.17, lowerArm: 0.15, hand: 0.06,
  upperLeg: 0.18, lowerLeg: 0.16, foot: 0.06,
  waist: 0.04,
};

/** Scale a proportions table to a character height (metres). */
export function scaleProportions(table, height) {
  return {
    legH: height * table.leg,
    torsoH: height * table.torso,
    headH: height * table.head,
    headW: height * table.head * table.headWidth,
    torsoW: height * table.torsoWidth,
    torsoD: height * table.torsoDepth,
    limbW: height * table.limbWidth,
    limbD: height * table.limbDepth,
  };
}

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

/**
 * Build one R6 blocky character from a definition object.
 *
 * @param {object} def
 *   name        string — e.g. 'Mia'
 *   height      number — total height in metres (adult ~1.8, Mia ~1.2)
 *   skin        hex colour for head / hands
 *   shirt       hex colour for torso + arms (or { torso, arms })
 *   pants       hex colour for legs
 *   shoes       hex colour for feet (drawn as a thin box at the
 *               bottom of each leg; omit for bare / same-as-pants)
 *   hair        { style: 'short'|'long'|'bun'|'bald'|'hood'|'hat',
 *               color } — code-built boxes on/around the head
 *   accessory   optional extras, see ACCESSORIES below:
 *               { type: 'coat', color, length } — long coat over torso+legs
 *               { type: 'gloves', color } — white gloves on both hands
 *               { type: 'apron', color } — apron box on the torso front
 *               { type: 'hat', color, style } — baker / mayor hat
 *               { type: 'stick', color } — walking stick in right hand
 *               { type: 'hood', color } — hood up around the head
 *               Pass an array for more than one accessory.
 *   face        string — face name for faces.mjs, default 'neutral'
 * @returns {object} character spec: { name, height, face, parts: [...] }
 *   Each part is a box spec (see header). `parts` is in draw order:
 *   legs, torso, arms, head, hair, accessories.
 */
export function buildCharacter(def = {}) {
  const {
    name = 'Character',
    height = 1.8,
    skin = PALETTE.skinLight,
    shirt = PALETTE.mayorNavy,
    pants = PALETTE.trousersDark,
    shoes = PALETTE.shoesBlack,
    hair = { style: 'short', color: PALETTE.hairBrown },
    accessory = null,
    face = 'neutral',
  } = def;

  const shirtColor = typeof shirt === 'string' ? shirt : shirt.torso;
  const armColor = typeof shirt === 'string' ? shirt : (shirt.arms || shirt.torso);

  // Locked R6 proportions — see R6_PROPORTIONS below. These numbers
  // are FROZEN (version 1). If a character looks wrong, fix the
  // height, the colours or the hair — never these fractions, or
  // the cast drifts shot to shot (the style-drift problem:
  // human fingers, voxel-cube heads, rubbery limbs).
  const { legH, torsoH, headH, headW, torsoW, torsoD, limbW, limbD } =
    scaleProportions(R6_PROPORTIONS, height);

  const legY = legH / 2;
  const torsoY = legH + torsoH / 2;
  const headY = legH + torsoH + headH / 2;
  const armY = legH + torsoH - (torsoH * 0.32); // arms hang from shoulders
  const armH = height * 0.34;

  const parts = [];

  const box = (partName, size, position, color, extra = {}) => ({
    name: partName,
    shape: 'box',
    size,
    position,
    color,
    ...extra,
  });

  // Legs (left = character's left, -X when facing +Z).
  parts.push(box('leftLeg', [limbW, legH, limbD], [-limbW * 0.62, legY, 0], pants));
  parts.push(box('rightLeg', [limbW, legH, limbD], [limbW * 0.62, legY, 0], pants));

  // Shoes: thin darker boxes at the bottom front of each leg.
  if (shoes) {
    const shoeH = legH * 0.12;
    parts.push(box('leftShoe', [limbW * 1.05, shoeH, limbD * 1.35],
      [-limbW * 0.62, shoeH / 2, limbD * 0.12], shoes));
    parts.push(box('rightShoe', [limbW * 1.05, shoeH, limbD * 1.35],
      [limbW * 0.62, shoeH / 2, limbD * 0.12], shoes));
  }

  // Torso.
  parts.push(box('torso', [torsoW, torsoH, torsoD], [0, torsoY, 0], shirtColor));

  // Arms.
  parts.push(box('leftArm', [limbW, armH, limbD], [-(torsoW / 2 + limbW / 2 + 0.01), armY, 0], armColor));
  parts.push(box('rightArm', [limbW, armH, limbD], [(torsoW / 2 + limbW / 2 + 0.01), armY, 0], armColor));

  // Head. The face is drawn on the +Z face — see faces.mjs.
  // `faceAnchor` tells the renderer where the face plane sits.
  parts.push(box('head', [headW, headH, headW * 0.92], [0, headY, 0], skin));

  // Hair — code-built boxes, style by style.
  const hairColor = hair?.color || PALETTE.hairBrown;
  const hairStyle = hair?.style || 'short';
  const hairTopY = headY + headH / 2;
  if (hairStyle === 'short') {
    // Cap on top of the head + a fringe strip at the front.
    parts.push(box('hairTop', [headW * 1.04, headH * 0.32, headW * 0.96],
      [0, hairTopY - headH * 0.10, 0], hairColor));
    parts.push(box('hairFringe', [headW * 1.04, headH * 0.22, headH * 0.18],
      [0, hairTopY - headH * 0.28, headW * 0.42], hairColor));
  } else if (hairStyle === 'long') {
    // Cap + a back panel down past the shoulders (Mia's look).
    parts.push(box('hairTop', [headW * 1.04, headH * 0.32, headW * 0.96],
      [0, hairTopY - headH * 0.10, 0], hairColor));
    parts.push(box('hairBack', [headW * 0.98, torsoH * 0.75, headH * 0.22],
      [0, headY - headH * 0.55, -(headW * 0.48)], hairColor));
    parts.push(box('hairFringe', [headW * 1.04, headH * 0.20, headH * 0.18],
      [0, hairTopY - headH * 0.28, headW * 0.42], hairColor));
  } else if (hairStyle === 'bun') {
    parts.push(box('hairTop', [headW * 1.04, headH * 0.30, headW * 0.96],
      [0, hairTopY - headH * 0.10, 0], hairColor));
    parts.push(box('hairBun', [headW * 0.45, headH * 0.45, headH * 0.45],
      [0, hairTopY + headH * 0.18, -(headW * 0.30)], hairColor));
  } else if (hairStyle === 'hood') {
    // Hood up: a frame around the face, face still visible.
    parts.push(box('hoodTop', [headW * 1.18, headH * 0.28, headW * 1.10],
      [0, hairTopY - headH * 0.08, -0.01], hairColor));
    parts.push(box('hoodLeft', [headW * 0.18, headH * 0.85, headW * 1.05],
      [-headW * 0.52, headY, -0.01], hairColor));
    parts.push(box('hoodRight', [headW * 0.18, headH * 0.85, headW * 1.05],
      [headW * 0.52, headY, -0.01], hairColor));
  } else if (hairStyle === 'hat') {
    // Flat cap / baker's hat: a low wide box + a small brim.
    parts.push(box('hatTop', [headW * 1.10, headH * 0.30, headW * 1.05],
      [0, hairTopY - headH * 0.08, 0], hairColor));
    parts.push(box('hatBrim', [headW * 1.25, headH * 0.10, headW * 0.35],
      [0, hairTopY - headH * 0.24, headW * 0.45], hairColor));
  }
  // 'bald' adds nothing.

  // Accessories — one or many.
  const accessories = accessory ? (Array.isArray(accessory) ? accessory : [accessory]) : [];
  for (const acc of accessories) {
    if (!acc || !acc.type) continue;
    if (acc.type === 'coat') {
      // Long coat: covers torso and most of the legs, open at the
      // front bottom. Built as a torso-width box + a skirt box.
      const coatColor = acc.color || PALETTE.strangerCoat;
      const coatLen = acc.length || 0.72; // fraction of height
      const coatH = height * coatLen;
      const coatY = legH + torsoH - coatH / 2 + height * 0.02;
      parts.push(box('coat', [torsoW * 1.12, coatH, torsoD * 1.25],
        [0, coatY, 0], coatColor));
      // Coat collar standing up around the neck.
      parts.push(box('coatCollar', [torsoW * 0.9, headH * 0.28, torsoD * 1.1],
        [0, legH + torsoH + headH * 0.10, 0], coatColor));
    } else if (acc.type === 'gloves') {
      const gloveColor = acc.color || PALETTE.gloveWhite;
      const gloveH = armH * 0.18;
      const handY = armY - armH / 2 + gloveH / 2;
      parts.push(box('leftGlove', [limbW * 1.05, gloveH, limbD * 1.05],
        [-(torsoW / 2 + limbW / 2 + 0.01), handY, 0], gloveColor));
      parts.push(box('rightGlove', [limbW * 1.05, gloveH, limbD * 1.05],
        [(torsoW / 2 + limbW / 2 + 0.01), handY, 0], gloveColor));
    } else if (acc.type === 'apron') {
      parts.push(box('apron', [torsoW * 0.82, torsoH * 0.92, 0.03],
        [0, torsoY - torsoH * 0.02, torsoD / 2 + 0.015], acc.color || PALETTE.bakerWhite));
    } else if (acc.type === 'stick') {
      // Walking stick in the right hand: a tall thin box beside
      // the right arm, down to the ground.
      const stickH = height * 0.92;
      parts.push(box('walkingStick', [0.035, stickH, 0.035],
        [(torsoW / 2 + limbW + 0.06), stickH / 2, 0.05], acc.color || PALETTE.nedBrown));
      parts.push(box('stickHandle', [0.10, 0.035, 0.035],
        [(torsoW / 2 + limbW + 0.03), stickH - 0.02, 0.05], acc.color || PALETTE.nedBrown));
    }
    // 'hood' as an accessory is the same as hair style 'hood'
    // (kept here for definitions that put it in accessory).
    else if (acc.type === 'hood') {
      parts.push(box('hoodTop', [headW * 1.18, headH * 0.28, headW * 1.10],
        [0, hairTopY - headH * 0.08, -0.01], acc.color || hairColor));
    }
  }

  return {
    name,
    height,
    face,
    // Where the face sits on the head, in character-local space.
    // Renderer: put the face texture / face meshes on the plane
    // z = faceAnchor.z, centred at (0, faceAnchor.y, z).
    faceAnchor: { y: headY, z: (headW * 0.92) / 2 + 0.002, width: headW, height: headH },
    // Shoulder / hand heights, handy for wave / reach poses.
    anchors: {
      headTop: legH + torsoH + headH,
      shoulderY: legH + torsoH,
      handY: armY - armH / 2,
      hipY: legH,
    },
    parts,
  };
}

// ---------------------------------------------------------------------------
// Named characters (the Red Button cast)
// ---------------------------------------------------------------------------

export const MIA = {
  name: 'Mia',
  height: 1.2, // 9 years old — clearly smaller than the adults
  skin: PALETTE.skinLight,
  shirt: PALETTE.miaRedHoodie, // red hoodie (her top)
  pants: PALETTE.trousersBlue,
  shoes: PALETTE.shoesBrown,
  hair: { style: 'long', color: PALETTE.hairBrown },
  face: 'neutral',
  strongColour: PALETTE.miaYellow, // her accent colour, not the button's red
  notes: 'The only kid who is not scared. Small against the square.',
};

export const MAYOR = {
  name: 'Mayor',
  height: 1.85,
  skin: PALETTE.skinPeach,
  shirt: { torso: PALETTE.mayorNavy, arms: PALETTE.mayorNavy },
  pants: PALETTE.trousersDark,
  shoes: PALETTE.shoesBlack,
  hair: { style: 'short', color: PALETTE.hairGrey },
  accessory: { type: 'gloves', color: PALETTE.gloveWhite },
  face: 'worried',
  strongColour: PALETTE.mayorNavy,
  notes: 'Wears gloves just to walk past the button.',
};

export const STRANGER = {
  name: 'Stranger',
  height: 1.9, // tallest in the square — reads as a threat, then a warning
  skin: PALETTE.skinTan,
  shirt: PALETTE.strangerCoat,
  pants: PALETTE.trousersDark,
  shoes: PALETTE.shoesBlack,
  hair: { style: 'hood', color: PALETTE.strangerGrey },
  accessory: { type: 'coat', color: PALETTE.strangerCoat, length: 0.72 },
  face: 'hidden', // face mostly in shadow until the whisper — see faces.mjs
  strongColour: PALETTE.strangerGrey,
  notes: 'Long grey coat, hood up, face in shadow. Kneels beside Mia.',
};

export const BAKER = {
  name: 'Baker',
  height: 1.75,
  skin: PALETTE.skinTan,
  shirt: PALETTE.bakerCream,
  pants: PALETTE.trousersDark,
  shoes: PALETTE.shoesBrown,
  hair: { style: 'hat', color: PALETTE.bakerWhite },
  accessory: { type: 'apron', color: PALETTE.bakerWhite },
  face: 'worried',
  strongColour: PALETTE.bakerWhite,
  notes: 'Hangs the sign: "Stay 3 steps back."',
};

export const GRANDPA_NED = {
  name: 'Grandpa Ned',
  height: 1.7,
  skin: PALETTE.skinPeach,
  shirt: PALETTE.nedBrown,
  pants: PALETTE.trousersDark,
  shoes: PALETTE.shoesBrown,
  hair: { style: 'short', color: PALETTE.nedGreyHair },
  accessory: { type: 'stick', color: PALETTE.nedBrown },
  face: 'calm',
  strongColour: PALETTE.nedBrown,
  notes: 'Says the button is 100 years old. Nobody remembers what it does.',
};

// Every named character, by id, for story JSON `cast` lookups.
export const CHARACTERS = {
  mia: MIA,
  mayor: MAYOR,
  stranger: STRANGER,
  baker: BAKER,
  grandpaNed: GRANDPA_NED,
  ned: GRANDPA_NED,
};

/** Build a named character spec by id: buildNamed('mia'). */
export function buildNamed(id) {
  const def = CHARACTERS[id];
  if (!def) throw new Error(`Unknown character id: ${id}`);
  return buildCharacter(def);
}

// ---------------------------------------------------------------------------
// Crowd — 200 people as a repeatable group, not 200 one-offs
// ---------------------------------------------------------------------------

const CROWD_SHIRTS = [
  '#3a6ea5', '#5a8a5a', '#8a6a3a', '#7a5a8a', '#a55a5a',
  '#4a7a7a', '#8a8a4a', '#6a5a4a', '#5a5a7a', '#7a7a7a',
];
const CROWD_HAIRS = [
  PALETTE.hairBrown, PALETTE.hairBlack, PALETTE.hairBlonde,
  PALETTE.hairGrey, '#7a3a1e', '#3a3a3a',
];
const CROWD_SKINS = [
  PALETTE.skinLight, PALETTE.skinTan, PALETTE.skinPeach, PALETTE.skinBrown,
];

// Deterministic pseudo-random from a seed, so the same crowd
// renders the same way every run (no flicker between shots).
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * One crowd member. `seed` picks shirt / hair / skin / height.
 * Height varies 1.55–1.9 (adults only — Mia is the only child),
 * snapped to 5 cm steps: with continuous heights no two members
 * share a part size, so the shared-geometry cache in
 * buildCharacterGroup would never hit. 8 height steps keep the
 * crowd visibly varied while letting 200 members share ~64 box
 * geometries instead of building ~2,600.
 */
export function crowdMember(seed = 1) {
  const rnd = seededRandom(seed * 7919 + 13);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const height = Math.round((1.55 + rnd() * 0.35) / 0.05) * 0.05;
  return buildCharacter({
    name: `Crowd ${seed}`,
    height,
    skin: pick(CROWD_SKINS),
    shirt: pick(CROWD_SHIRTS),
    pants: rnd() > 0.5 ? PALETTE.trousersDark : PALETTE.trousersBlue,
    shoes: PALETTE.shoesBlack,
    hair: { style: rnd() > 0.7 ? 'bun' : 'short', color: pick(CROWD_HAIRS) },
    face: 'worried',
  });
}

/**
 * A crowd of `count` members. For the Red Button climax the
 * story asks for 200 people — render them as instanced / cloned
 * groups from a small set of distinct members (e.g. 12 variants
 * repeated) rather than 200 unique builds; crowd() returns the
 * distinct variants, and the renderer repeats them along the line.
 * @param {number} count — how many distinct variants to build
 */
export function crowd(count = 12) {
  const members = [];
  for (let i = 1; i <= count; i++) members.push(crowdMember(i));
  return members;
}

// ---------------------------------------------------------------------------
// Crowd layout — where N people stand so N of them read on camera.
// ---------------------------------------------------------------------------
//
// The old layout put 10 people per row, 1.2 m apart, on an arc of
// radius 3.2 + row * 1.2. At the old --crowd-max of 40 that was
// 4 rows; a 200-person crowd would have needed 20 rows out to
// radius 26 m — off the square, behind the clock tower, and
// mostly out of frame. The wide camera only ever showed ~30
// heads (measured with engine/render.mjs analyseShot, 2026-12-10).
//
// The new layout packs shoulder-to-shoulder: each row holds as
// many people as its arc length allows at ~0.62 m spacing, rows
// 0.85 m apart, so the count grows with the radius. 200 people
// fit in 10 rows (radius 3.2–10.85 m, back row z ≈ −4.8 m, still
// on the square and in front of the clock tower at z = −11).
// Row counts (arc length / 0.62): 9, 11, 14, 16, 19, 21, 24, 26,
// 29, 31 — cumulative 200 at row 9. Small crowds degrade
// gracefully: 12 people fill row 0 (9) + the first 3 of row 1.
// Deterministic: same count → same positions every run.
export const CROWD_ARC = {
  angleHalf: 0.9,     // arc half-angle (radians) around the button
  radius0: 3.2,       // front-row radius (m)
  rowSpacing: 0.85,   // radius step per row (m)
  personSpacing: 0.62, // shoulder-to-shoulder along the arc (m)
  depthSquash: 0.55,  // z is compressed so the arc reads as a line, not a ring
  zOffset: 1.2,       // arc centre z
};

/** Positions for a crowd of `count` people: [{ position, rotationY }]. */
export function layoutCrowd(count = 12) {
  const spots = [];
  let row = 0;
  while (spots.length < count) {
    const radius = CROWD_ARC.radius0 + row * CROWD_ARC.rowSpacing;
    const arcLen = 2 * CROWD_ARC.angleHalf * radius;
    const perRow = Math.max(1, Math.floor(arcLen / CROWD_ARC.personSpacing));
    for (let col = 0; col < perRow && spots.length < count; col++) {
      const angle = perRow === 1 ? 0
        : -CROWD_ARC.angleHalf + (col / (perRow - 1)) * 2 * CROWD_ARC.angleHalf;
      const x = Math.sin(angle) * radius;
      const z = -Math.cos(angle) * radius * CROWD_ARC.depthSquash + CROWD_ARC.zOffset;
      // Keep-out lane behind the button: nobody stands directly
      // behind the dome (|x| < 0.9, z in [-1.5, 0.5]), or their head
      // occludes the dome in the south wides (final-render f1770).
      // Skipped spots are made up in later rows; total count is kept.
      if (Math.abs(x) < 0.9 && z > -1.5 && z < 0.5) continue;
      spots.push({ position: [x, 0, z], rotationY: Math.atan2(-x, 2 - z) });
    }
    row++;
    if (row > 60) break; // safety: never loop forever on a huge count
  }
  return spots;
}

// ---------------------------------------------------------------------------
// three.js bridge (renderer passes its THREE in — this file has no
// hard dependency on three, so it stays importable for tests)
// ---------------------------------------------------------------------------
//
// Instancing (shared geometry + materials): a 200-person crowd is
// 200 groups × ~13 box meshes. Building a fresh BoxGeometry and
// MeshStandardMaterial per part per person is ~2,600 geometries
// and ~2,600 materials per scene — the old code did exactly that,
// which is why the crowd was capped at 40. R6 parts repeat the
// same few sizes and colours, so geometries are cached by size
// and materials by colour and shared across every character in
// the process. The rasteriser only reads geometry.parameters, so
// sharing is safe even though disposeScene() disposes them (a
// dispose here only drops GL buffers that are never uploaded).
// Per-character cost after sharing: mesh objects only.
const GEOMETRY_CACHE = new Map();
const MATERIAL_CACHE = new Map();
function sharedBoxGeometry(THREE, w, h, d) {
  const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}`;
  let g = GEOMETRY_CACHE.get(key);
  if (!g) { g = new THREE.BoxGeometry(w, h, d); GEOMETRY_CACHE.set(key, g); }
  return g;
}
function sharedMaterial(THREE, color) {
  let m = MATERIAL_CACHE.get(color);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: 0.7 }); MATERIAL_CACHE.set(color, m); }
  return m;
}

/**
 * Turn a character spec into a THREE.Group of Box meshes.
 * @param {object} THREE — the three.js module from the renderer
 * @param {object} spec — a buildCharacter() result
 * @param {object} [opts] — { faceTexture } — a THREE.CanvasTexture
 *   from faces.mjs; applied to the head's front (+Z) face only.
 * @returns {THREE.Group}
 */
export function buildCharacterGroup(THREE, spec, opts = {}) {
  if (!THREE) throw new Error('buildCharacterGroup needs THREE passed in');
  const group = new THREE.Group();
  group.name = spec.name;
  for (const part of spec.parts) {
    const [w, h, d] = part.size;
    const geometry = sharedBoxGeometry(THREE, w, h, d);
    let material;
    if (part.name === 'head' && opts.faceTexture) {
      // Face on +Z only; plain skin on the other five faces.
      const skin = sharedMaterial(THREE, part.color);
      const face = new THREE.MeshStandardMaterial({ map: opts.faceTexture, roughness: 0.7 });
      // BoxGeometry material order: +x, -x, +y, -y, +z, -z.
      material = [skin, skin, skin, skin, face, skin];
    } else {
      material = sharedMaterial(THREE, part.color);
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(part.position[0], part.position[1], part.position[2]);
    if (part.rotation) mesh.rotation.set(...part.rotation);
    mesh.name = part.name;
    mesh.castShadow = true;
    group.add(mesh);
  }
  group.userData.characterSpec = spec;
  return group;
}
