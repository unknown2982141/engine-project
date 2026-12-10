// materials.mjs — Materials: no flat colours, toon + ink outlines.
//
// Idea (paraphrased from the other-repos research):
// bungrahman's Send Check — no flat colours, light must bounce
// (key + sky + a coloured bounce fill tinted by the nearby
// surface, faked with a tinted fill, never path-traced);
// playlikemen's toon shading with ink outlines and drawn faces.
//
// Rules:
//   1. No flat materials. Every world material gets roughness
//      variation (noise/dirt), so a wall is never one flat colour.
//      Character identity colours stay EXACT (Mia's yellow, the
//      button's red) — variation applies to world surfaces, not
//      to the people the audience must recognise.
//   2. Light bounces. Every set carries a coloured bounce fill
//      (see sets.mjs `bounce` per set) tinted by the nearby
//      surface. The renderer adds it as a fill light; this module
//      names the colour per set.
//   3. Toon + ink. Characters and hero props are toon-shaded in
//      3 steps with a dark ink outline, so they read as drawn
//      blocky figures, not flat plastic.
//   4. Camera at eye level looking INTO the space by default;
//      low/high angles are named per shot, never accidental.

// Toon shading + ink outline, shared by every character and
// hero prop. The renderer applies these; the numbers live here
// so the look is identical in every video.
export const TOON = {
  steps: 3, // 3-step toon shading (light / mid / shadow)
  outline: { width: 0.02, color: '#1a1a1a' }, // metres, ink outline
  shadowColor: '#00000022', // soft, never pure black
};

// World surfaces: roughness + variation. `variation` is the
// amount the colour is jittered per surface patch (0–1);
// `roughness` is the base roughness for the material.
// Identity colours (skin, Mia's yellow, button red) are NOT
// in this table — they stay exact.
export const SURFACES = {
  stone: { roughness: 0.9, variation: 0.12, note: 'square ground, fountain stone' },
  brick: { roughness: 0.85, variation: 0.15, note: 'clock tower, houses' },
  wood: { roughness: 0.8, variation: 0.10, note: 'bench, sign, doors' },
  plaster: { roughness: 0.95, variation: 0.08, note: 'house walls' },
  metal: { roughness: 0.45, variation: 0.05, note: 'pole, lamp posts' },
  water: { roughness: 0.15, variation: 0.05, note: 'fountain water' },
  leaves: { roughness: 0.9, variation: 0.20, note: 'trees' },
  cloth: { roughness: 0.95, variation: 0.06, note: 'clothes — small variation only, colours stay exact' },
};

/**
 * Material spec for a surface name. Unknown surfaces fall back
 * to plaster (never to a flat default) and the fallback is named.
 */
export function materialFor(surface) {
  const spec = SURFACES[surface];
  if (!spec) return { ...SURFACES.plaster, surface, fallback: true };
  return { ...spec, surface };
}

/** Coloured bounce fill for a set id (mirrors sets.mjs `bounce`). */
export const BOUNCE_FILL = {
  'town-square-day': { color: '#ffe9c8', intensity: 0.5, from: 'warm stone ground' },
  'town-square-night': { color: '#4a5a7a', intensity: 0.35, from: 'cold night sky + warm lamp pools' },
  'town-square-red-sky': { color: '#ff5a4a', intensity: 0.6, from: 'red sky' },
};

export function bounceFillFor(setId) {
  return BOUNCE_FILL[setId] || BOUNCE_FILL['town-square-day'];
}

/**
 * Deterministic per-patch colour jitter: multiply a base hex
 * colour by (1 - variation/2 + variation * seeded). The renderer
 * calls this per surface patch so no two stones are identical.
 * Pure function; seed it per patch.
 */
export function jitterColor(hex, variation, seed = 0) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  const f = 1 - variation / 2 + variation * (x - Math.floor(x));
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  const toHex = (v) => v.toString(16).padStart(2, '0');
  return `#${toHex(clamp(r))}${toHex(clamp(g))}${toHex(clamp(b))}`;
}
