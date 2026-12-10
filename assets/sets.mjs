// sets.mjs — Sets (places + lighting moods).
//
// One place, three lighting moods — exactly what the Red Button
// script needs: the town square by day, by night, and under a
// red sky. A set is NOT a filter added after the render: each
// mood is a different lighting setup (sky colour, sun/moon,
// lamp lights, fog) over the same prop placements, so the
// square is the same place in every shot.
//
// A set spec:
//   {
//     id, name, mood: 'day' | 'night' | 'red-sky',
//     ground: { size: [x, z], color, },
//     sky: { color, fog: { color, near, far } | null },
//     lights: [{ type: 'directional'|'ambient'|'point',
//                color, intensity, position, target }],
//     props: [{ prop, position: [x, y, z], rotationY, opts }],
//     cameraPresets: { wide, medium, close, low, high, pushIn, ... }
//   }
//
// Prop placements are shared across moods: the button is at
// (0, 0, 0) in all three, the bench beside it, the clock tower
// at the north edge, the fountain east, houses around the rim.
// Only the lighting (and the fountain's running state) changes.
//
// Camera presets: position is where the camera sits, target is
// what it looks at, fov in degrees. `move` is the only motion
// allowed in a shot: 'static' | 'push-in' | 'slow-creep' |
// 'fast-push' | 'whip' | 'drift'. One camera per shot —
// the story JSON picks one preset per shot and may override
// position / target / move for that shot only.
//
// Usage:
//   import { getSet, SETS } from '../assets/sets.mjs';
//   const set = getSet('town-square-night');

import { PROP_COLORS } from './props.mjs';

// Shared prop layout — the square itself. Positions in metres,
// origin at the button pole, +Z towards the camera's home side
// (south), -Z towards the clock tower (north).
export const SQUARE_PROPS = [
  { prop: 'red-button-pole', position: [0, 0, 0], rotationY: 0 },
  // The bench faces the square (rotationY 0): with the old -0.5
  // the rotated backrest/seat ran diagonally across the seated
  // character's depth, and the painter's algorithm drew its
  // near end over Mia's torso in every bench shot.
  { prop: 'bench', position: [2.4, 0, 1.4], rotationY: 0 },
  // P1: the sign sat at [-1.8, 0, 1.8], half out of the wide
  // frame — its text read "…y 3 steps / …back.". Moved in-frame
  // (wide camera also pulled back to z = 10, fov 52); the baker
  // stands in front of it at [-1.3, 0, 3.3] in the plans.
  { prop: 'sign', position: [-1.3, 0, 2.6], rotationY: 0.6 },
  { prop: 'clock-tower', position: [0, 0, -11], rotationY: 0 },
  { prop: 'fountain', position: [6.5, 0, -4], rotationY: 0 },
  { prop: 'house', position: [-9, 0, -6], rotationY: 0.9, opts: { wallColor: PROP_COLORS.houseCream, roofColor: PROP_COLORS.roofRed } },
  { prop: 'house', position: [9, 0, -6], rotationY: -0.9, opts: { wallColor: PROP_COLORS.houseYellow, roofColor: PROP_COLORS.roofBlue } },
  { prop: 'house', position: [-10, 0, 4], rotationY: 1.5, opts: { wallColor: PROP_COLORS.housePink, roofColor: PROP_COLORS.roofGreen } },
  { prop: 'house', position: [10, 0, 4], rotationY: -1.5, opts: { wallColor: PROP_COLORS.houseCream, roofColor: PROP_COLORS.roofRed } },
  { prop: 'house', position: [0, 0, 12], rotationY: Math.PI, opts: { wallColor: PROP_COLORS.houseYellow, roofColor: PROP_COLORS.roofBlue } },
  { prop: 'tree', position: [-6, 0, -8], rotationY: 0, opts: { height: 3.4 } },
  { prop: 'tree', position: [7.5, 0, 7], rotationY: 0, opts: { height: 3.0 } },
  { prop: 'tree', position: [-7.5, 0, 7.5], rotationY: 0, opts: { height: 2.8 } },
];

// Street lamps exist in all moods (as geometry) but only light
// up at night / red-sky — see each set's lights list.
export const SQUARE_LAMPS = [
  { prop: 'street-lamp', position: [-4, 0, -3], rotationY: 0 },
  { prop: 'street-lamp', position: [4, 0, -3], rotationY: 0 },
  { prop: 'street-lamp', position: [-4, 0, 5], rotationY: 0 },
  { prop: 'street-lamp', position: [4, 0, 5], rotationY: 0 },
];

// Camera presets shared by all three moods. `target` defaults
// to the button; shots override it (e.g. close on Mia's face).
export const CAMERA_PRESETS = {
  wide: {
    label: 'Wide, low, button centred, square behind it',
    position: [0, 1.2, 10], target: [0, 1.2, 0], fov: 52, lensMm: 24, angle: 'low, eye-level', move: 'static',
  },
  wideHigh: {
    label: 'Wide from above — shadows and the crowd line',
    position: [0, 7, 8], target: [0, 0, -1], fov: 50, lensMm: 24, angle: 'high, looking down', move: 'static',
  },
  medium: {
    label: 'Medium — one person, waist up, square behind',
    position: [0, 1.4, 4.5], target: [0, 1.2, 0], fov: 45, lensMm: 35, angle: 'eye-level', move: 'static',
  },
  close: {
    label: 'Close — face fills the frame, button behind',
    position: [0, 1.5, 2.2], target: [0, 1.4, 0], fov: 40, lensMm: 50, angle: 'eye-level', move: 'static',
  },
  closeHands: {
    label: 'Close on hands — gloves, reaching hand, button',
    position: [0.6, 1.4, 1.8], target: [0, 1.5, 0], fov: 40, lensMm: 50, angle: 'low, eye-level', move: 'static',
  },
  low: {
    label: 'Low — feet and ground contact clear',
    position: [0, 0.35, 3.5], target: [0, 0.4, 0], fov: 45, lensMm: 35, angle: 'low, ground level', move: 'static',
  },
  pushIn: {
    label: 'Push in on the pole and button',
    position: [0, 1.4, 6], target: [0, 1.5, 0], fov: 45, lensMm: 35, angle: 'eye-level',
    move: 'push-in', moveEnd: [0, 1.4, 3.5],
  },
  slowCreep: {
    label: 'Slow creep — dread building, barely moving',
    position: [0, 1.5, 6], target: [0, 1.3, 0], fov: 45, lensMm: 35, angle: 'eye-level',
    move: 'slow-creep', moveEnd: [0, 1.5, 5],
  },
  fastPush: {
    label: 'Fast push on a beat word',
    position: [0, 1.5, 5], target: [0, 1.4, 0], fov: 45, lensMm: 50, angle: 'eye-level',
    move: 'fast-push', moveEnd: [0, 1.5, 2.5],
  },
  drift: {
    label: 'Slow drift along the line of people',
    position: [-5, 1.6, 5], target: [0, 1.3, 0], fov: 50, lensMm: 28, angle: 'eye-level',
    move: 'drift', moveEnd: [5, 1.6, 5],
  },
  towerClose: {
    label: 'Close on the clock tower, hands near 6',
    position: [0, 6.5, -4], target: [0, 6.5, -11], fov: 40, lensMm: 50, angle: 'low, looking up', move: 'static',
  },
  fountainClose: {
    label: 'Close on the fountain, water still',
    // 24 mm, not 50 mm: the basin is 3.4 m wide and a 50 mm lens
    // in 9:16 covers 0.27 m per metre of distance — at 4.5 m the
    // frame held only the central column (abstract grey pillar).
    // 24 mm at 7 m covers 3.7 m: the whole fountain reads.
    position: [6.5, 1.2, -0.5], target: [6.5, 1.0, -4], fov: 40, lensMm: 24, angle: 'low, eye-level', move: 'static',
  },
  signClose: {
    label: 'Close on the sign, then the baker',
    position: [-1.3, 1.5, 6.2], target: [-1.3, 1.5, 2.6], fov: 40, lensMm: 50, angle: 'eye-level', move: 'static',
  },
};

export const SETS = {
  'town-square-day': {
    id: 'town-square-day',
    name: 'Town square — day',
    mood: 'day',
    ground: { size: [28, 28], color: '#a8a49a', note: 'pale stone square' },
    sky: { color: '#87ceeb', fog: null },
    lights: [
      { type: 'ambient', color: '#fff4e0', intensity: 0.7 },
      { type: 'directional', color: '#fff2cc', intensity: 1.6, position: [8, 14, 6], target: [0, 0, 0] },
    ],
    bounce: { color: '#ffe9c8', intensity: 0.5, from: 'warm stone ground', note: 'Coloured bounce fill tinted by the nearby surface — never a flat white fill.' },
    props: [...SQUARE_PROPS, ...SQUARE_LAMPS],
    fountainRunning: true,
    cameraPresets: CAMERA_PRESETS,
    notes: 'Sunny, clear, bright. Warm lighting. Used for Red Button lines 1–17.',
  },

  'town-square-night': {
    id: 'town-square-night',
    name: 'Town square — night',
    mood: 'night',
    ground: { size: [28, 28], color: '#4a4a52', note: 'same stone, darker and colder' },
    sky: { color: '#0d1526', fog: { color: '#0d1526', near: 18, far: 40 } },
    lights: [
      { type: 'ambient', color: '#334466', intensity: 0.35 },
      { type: 'directional', color: '#8aa8d8', intensity: 0.5, position: [-6, 12, -4], target: [0, 0, 0] },
      // Street lamps on — warm pools of light in the dark square.
      { type: 'point', color: '#ffe9a8', intensity: 12, position: [-4, 2.9, -3], distance: 9 },
      { type: 'point', color: '#ffe9a8', intensity: 12, position: [4, 2.9, -3], distance: 9 },
      { type: 'point', color: '#ffe9a8', intensity: 12, position: [-4, 2.9, 5], distance: 9 },
      { type: 'point', color: '#ffe9a8', intensity: 12, position: [4, 2.9, 5], distance: 9 },
      // Clock tower lit from below.
      { type: 'point', color: '#ffe9a8', intensity: 8, position: [0, 6.5, -9], distance: 8 },
    ],
    bounce: { color: '#4a5a7a', intensity: 0.35, from: 'cold night sky + warm lamp pools', note: 'Coloured bounce fill tinted by the nearby surface — never a flat white fill.' },
    props: [...SQUARE_PROPS, ...SQUARE_LAMPS],
    fountainRunning: true,
    cameraPresets: CAMERA_PRESETS,
    notes: 'Same set, darker and colder. Street lights on, clock tower lit. Used for Red Button lines 18–29.',
  },

  'town-square-red-sky': {
    id: 'town-square-red-sky',
    name: 'Town square — red sky',
    mood: 'red-sky',
    ground: { size: [28, 28], color: '#5a3a3a', note: 'same stone, lit red from above' },
    sky: { color: '#c81e1e', fog: { color: '#a01818', near: 15, far: 38 } },
    lights: [
      { type: 'ambient', color: '#ff6a5a', intensity: 0.55 },
      { type: 'directional', color: '#ff3a2a', intensity: 1.4, position: [4, 12, 6], target: [0, 0, 0] },
      { type: 'point', color: '#ffe9a8', intensity: 6, position: [-4, 2.9, -3], distance: 8 },
      { type: 'point', color: '#ffe9a8', intensity: 6, position: [4, 2.9, -3], distance: 8 },
      { type: 'point', color: '#ff2a1a', intensity: 10, position: [0, 6.5, -9], distance: 10 },
    ],
    bounce: { color: '#ff5a4a', intensity: 0.6, from: 'red sky', note: 'Coloured bounce fill tinted by the nearby surface — never a flat white fill.' },
    props: [...SQUARE_PROPS, ...SQUARE_LAMPS],
    fountainRunning: false, // the fountain stops
    cameraPresets: CAMERA_PRESETS,
    notes: 'The whole sky turns red — a lighting setup, not a filter added after the render. Used for Red Button line 30 only; hold the last shot.',
  },
};

/** Get a set spec by id. Unknown ids throw — a wrong set is a render bug, not a fallback. */
export function getSet(id) {
  const set = SETS[id];
  if (!set) throw new Error(`Unknown set: ${id}. Known sets: ${Object.keys(SETS).join(', ')}`);
  return set;
}

/** List all set ids. */
export function listSets() {
  return Object.keys(SETS);
}

/** Get one camera preset from a set (or the shared table). */
export function getCameraPreset(setId, presetName) {
  const set = getSet(setId);
  const preset = set.cameraPresets[presetName];
  if (!preset) throw new Error(`Unknown camera preset: ${presetName} in set ${setId}`);
  return { ...preset };
}
