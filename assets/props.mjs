// props.mjs — Props as code-built meshes / data.
//
// Every prop is boxes, cylinders, spheres and cones only —
// no external models, no image textures. Each builder returns
// a prop spec:
//   { name, parts: [{ shape, size | radius | radiusTop/radiusBottom,
//                      height, position, color, rotation }],
//     anchor: { ... } }  // named points the story needs, e.g. the
//                        // top of the button, the seat of the bench
//
// Part shapes the renderer must support:
//   'box'      — size: [x, y, z]
//   'cylinder' — radiusTop, radiusBottom, height
//   'sphere'   — radius (optionally scale: [x, y, z] to squash it)
//   'cone'     — radius, height
// `position` is the part centre, in prop-local space, ground y = 0,
// prop faces +Z. `rotation` is [rx, ry, rz] in radians.
//
// The hero prop rule: the red button + pole is ONE prop, built
// once, and the same spec is used in every shot — same size,
// same red, same place. Never rebuild it per shot with new numbers.
//
// Usage in the renderer:
//   import { buildRedButtonPole, buildBench, buildPropGroup }
//     from '../assets/props.mjs';
//   const spec = buildRedButtonPole();
//   const group = buildPropGroup(THREE, spec);
//   group.position.set(0, 0, 0);

export const PROP_COLORS = {
  buttonRed: '#d21f2b',   // THE red — use for the button only
  buttonDarkRed: '#8f1420',
  poleGrey: '#8a8f98',
  poleDark: '#5a5f68',
  benchWood: '#8a5a2e',
  benchWoodDark: '#6e4520',
  benchIron: '#3a3a3a',
  towerBrick: '#b06a4a',
  towerBrickDark: '#96543a',
  towerCream: '#f0e6d2',
  clockWhite: '#f8f4e8',
  clockBlack: '#1a1a1a',
  roofRed: '#a83a2e',
  roofBlue: '#3a5a8a',
  roofGreen: '#4a7a4a',
  houseCream: '#f2e6c8',
  houseYellow: '#f2d98a',
  housePink: '#e8b8a8',
  fountainStone: '#b8b8b0',
  fountainWater: '#5aa8d8',
  treeTrunk: '#6e4520',
  treeGreen: '#3a7a3a',
  treeGreenDark: '#2a5a2a',
  signWood: '#c8a86a',
  signWhite: '#f8f4e8',
  signBlack: '#1a1a1a',
  lampPost: '#2a2a2a',
  lampGlow: '#ffe9a8',
  groundStone: '#9a9a92',
};

function part(shape, position, color, dims, extra = {}) {
  return { shape, position, color, ...dims, ...extra };
}

// ---------------------------------------------------------------------------
// Hero prop — the red button on a pole
// ---------------------------------------------------------------------------

/**
 * The big red button on a pole in the middle of the square.
 * Fixed size, fixed red, fixed place: pole base at (0, 0, 0),
 * button on top. Total height 1.6 m — tall enough that Mia
 * (1.2 m) has to reach up, short enough that an adult could
 * press it without stretching.
 * Anchors: buttonTop (the pressable surface), buttonCentre.
 */
export function buildRedButtonPole() {
  return {
    name: 'red-button-pole',
    anchor: {
      buttonTop: [0, 1.62, 0],
      buttonCentre: [0, 1.52, 0],
      poleBase: [0, 0, 0],
    },
    parts: [
      // Concrete base.
      part('box', [0, 0.10, 0], PROP_COLORS.groundStone, { size: [0.9, 0.20, 0.9] }),
      // The pole.
      part('cylinder', [0, 0.85, 0], PROP_COLORS.poleGrey,
        { radiusTop: 0.09, radiusBottom: 0.11, height: 1.30 }),
      // Collar where the button housing meets the pole.
      part('cylinder', [0, 1.42, 0], PROP_COLORS.poleDark,
        { radiusTop: 0.16, radiusBottom: 0.16, height: 0.08 }),
      // Button housing — a short wide cylinder, dark, so the
      // red dome reads against it.
      part('cylinder', [0, 1.50, 0], PROP_COLORS.buttonDarkRed,
        { radiusTop: 0.30, radiusBottom: 0.32, height: 0.12 }),
      // The button itself: a squashed red sphere (a dome).
      // This is the thing the camera must find in 2 seconds.
      part('sphere', [0, 1.58, 0], PROP_COLORS.buttonRed,
        { radius: 0.28, scale: [1, 0.55, 1] }),
      // Small highlight dome so the red reads as shiny, not flat.
      part('sphere', [-0.08, 1.70, 0.10], '#ff6a6a',
        { radius: 0.09, scale: [1, 0.4, 1] }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Bench — where Mia sits every afternoon
// ---------------------------------------------------------------------------

export function buildBench() {
  return {
    name: 'bench',
    anchor: { seat: [0, 0.45, 0], seatCentre: [0, 0.45, 0] },
    parts: [
      part('box', [-0.7, 0.22, 0], PROP_COLORS.benchIron, { size: [0.08, 0.45, 0.45] }),
      part('box', [0.7, 0.22, 0], PROP_COLORS.benchIron, { size: [0.08, 0.45, 0.45] }),
      part('box', [0, 0.45, 0], PROP_COLORS.benchWood, { size: [1.7, 0.08, 0.5] }),
      part('box', [0, 0.48, 0], PROP_COLORS.benchWoodDark, { size: [1.7, 0.02, 0.5] }),
      // Backrest: two slats, tilted back slightly.
      part('box', [0, 0.72, -0.26], PROP_COLORS.benchWood, { size: [1.7, 0.10, 0.05], rotation: [-0.15, 0, 0] }),
      part('box', [0, 0.92, -0.29], PROP_COLORS.benchWood, { size: [1.7, 0.10, 0.05], rotation: [-0.15, 0, 0] }),
      part('box', [-0.7, 0.85, -0.24], PROP_COLORS.benchIron, { size: [0.06, 0.55, 0.06], rotation: [-0.15, 0, 0] }),
      part('box', [0.7, 0.85, -0.24], PROP_COLORS.benchIron, { size: [0.06, 0.55, 0.06], rotation: [-0.15, 0, 0] }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Clock tower — hands near 6 at the climax
// ---------------------------------------------------------------------------

/**
 * @param {object} [opts] — { hour, minute } clock-hand time.
 *   Default 5:55 (hands near 6, before the striking).
 *   The renderer may rotate the hands per shot; the tower
 *   itself never moves.
 */
export function buildClockTower(opts = {}) {
  const { hour = 5, minute = 55 } = opts;
  // Hand angles: 12 o'clock = 0, clockwise positive, radians.
  const minuteAngle = (minute / 60) * Math.PI * 2;
  const hourAngle = (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
  return {
    name: 'clock-tower',
    anchor: { clockFace: [0, 6.5, 1.36], top: [0, 9.1, 0] },
    parts: [
      part('box', [0, 2.0, 0], PROP_COLORS.towerBrick, { size: [2.4, 4.0, 2.4] }),
      part('box', [0, 5.0, 0], PROP_COLORS.towerBrickDark, { size: [2.2, 2.0, 2.2] }),
      part('box', [0, 6.5, 0], PROP_COLORS.towerCream, { size: [2.6, 2.0, 2.6] }),
      // Clock face: white disc on the front (+Z). The cream box
      // front is at z = 1.3, so the face must sit proud of it
      // (z ≈ 1.32) — the old z = 0.32 buried it inside the box
      // and the tower's top box read as blank (QA B6).
      part('cylinder', [0, 6.5, 1.32], PROP_COLORS.clockWhite,
        { radiusTop: 0.85, radiusBottom: 0.85, height: 0.08, rotation: [Math.PI / 2, 0, 0] }),
      // Rim.
      part('cylinder', [0, 6.5, 1.30], PROP_COLORS.clockBlack,
        { radiusTop: 0.92, radiusBottom: 0.92, height: 0.04, rotation: [Math.PI / 2, 0, 0] }),
      // Hour hand (short, thick) and minute hand (long, thin).
      // A hand is a thin box rotated about the face centre — but
      // the box must extend OUT from the centre only, not both
      // ways: a centred box pokes 0.25 m above the centre too,
      // so 5:55 read as two hands near the top. Each hand's centre
      // sits half its length out along its direction
      // (sin(angle), cos(angle)) from 12 o'clock, less a 0.05 m
      // overlap at the pin.
      part('box', [Math.sin(hourAngle) * 0.20, 6.5 + Math.cos(hourAngle) * 0.20, 1.38], PROP_COLORS.clockBlack,
        { size: [0.09, 0.5, 0.03], rotation: [0, 0, -hourAngle] }),
      part('box', [Math.sin(minuteAngle) * 0.34, 6.5 + Math.cos(minuteAngle) * 0.34, 1.39], PROP_COLORS.clockBlack,
        { size: [0.06, 0.78, 0.03], rotation: [0, 0, -minuteAngle] }),
      // Centre pin.
      part('sphere', [0, 6.5, 1.42], PROP_COLORS.clockBlack, { radius: 0.06 }),
      // Roof: a pyramid (cone with 4 segments). The cream box
      // top is at y = 7.5, so the cone (height 1.6) sits centred
      // at 8.3 — the old centre 9.4 floated 1.1 m above the tower.
      part('cone', [0, 8.3, 0], PROP_COLORS.roofRed,
        { radius: 1.9, height: 1.6, radialSegments: 4, rotation: [0, Math.PI / 4, 0] }),
      // Small lit windows.
      part('box', [-0.6, 5.0, 1.12], PROP_COLORS.lampGlow, { size: [0.4, 0.7, 0.04] }),
      part('box', [0.6, 5.0, 1.12], PROP_COLORS.lampGlow, { size: [0.4, 0.7, 0.04] }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Fountain — water still at the climax (the fountain stops)
// ---------------------------------------------------------------------------

export function buildFountain(opts = {}) {
  const { running = true } = opts;
  const parts = [
    part('cylinder', [0, 0.35, 0], PROP_COLORS.fountainStone,
      { radiusTop: 1.6, radiusBottom: 1.7, height: 0.7 }),
    part('cylinder', [0, 0.62, 0], PROP_COLORS.fountainWater,
      { radiusTop: 1.45, radiusBottom: 1.45, height: 0.10 }),
    part('cylinder', [0, 0.9, 0], PROP_COLORS.fountainStone,
      { radiusTop: 0.18, radiusBottom: 0.22, height: 1.1 }),
    part('cylinder', [0, 1.55, 0], PROP_COLORS.fountainStone,
      { radiusTop: 0.55, radiusBottom: 0.45, height: 0.18 }),
  ];
  if (running) {
    // A thin water column above the top bowl.
    parts.push(part('cylinder', [0, 1.95, 0], PROP_COLORS.fountainWater,
      { radiusTop: 0.05, radiusBottom: 0.10, height: 0.7 }));
    parts.push(part('sphere', [0, 2.30, 0], PROP_COLORS.fountainWater,
      { radius: 0.12, scale: [1, 0.6, 1] }));
  }
  // When running=false the water is still: no column, flat surface.
  return {
    name: 'fountain',
    anchor: { water: [0, 0.62, 0], top: [0, 1.55, 0] },
    running,
    parts,
  };
}

// ---------------------------------------------------------------------------
// Houses — the square's edge. One builder, colour/height variants.
// ---------------------------------------------------------------------------

export function buildHouse(opts = {}) {
  const {
    width = 4, depth = 4, wallH = 3, roof = 'gable',
    wallColor = PROP_COLORS.houseCream, roofColor = PROP_COLORS.roofRed,
  } = opts;
  const parts = [
    part('box', [0, wallH / 2, 0], wallColor, { size: [width, wallH, depth] }),
    // Door and two windows on the front (+Z).
    part('box', [-width * 0.22, 0.9, depth / 2 + 0.02], PROP_COLORS.benchWoodDark,
      { size: [0.9, 1.8, 0.05] }),
    part('box', [width * 0.25, 1.9, depth / 2 + 0.02], PROP_COLORS.lampGlow,
      { size: [0.8, 0.8, 0.05] }),
    part('box', [-width * 0.25, 1.9, -depth / 2 - 0.02], PROP_COLORS.lampGlow,
      { size: [0.8, 0.8, 0.05] }),
  ];
  if (roof === 'gable') {
    // Triangular prism approximated with a 4-sided cone, squashed.
    parts.push(part('cone', [0, wallH + 0.9, 0], roofColor,
      { radius: width * 0.75, height: 1.8, radialSegments: 4, rotation: [0, Math.PI / 4, 0], scale: [1, 1, depth / width] }));
  } else {
    parts.push(part('box', [0, wallH + 0.25, 0], roofColor,
      { size: [width + 0.4, 0.5, depth + 0.4] }));
  }
  return {
    name: 'house',
    anchor: { door: [-width * 0.22, 0.9, depth / 2], roofTop: [0, wallH + 1.8, 0] },
    parts,
  };
}

// ---------------------------------------------------------------------------
// Trees
// ---------------------------------------------------------------------------

export function buildTree(opts = {}) {
  const { height = 3.2, trunkColor = PROP_COLORS.treeTrunk, leafColor = PROP_COLORS.treeGreen } = opts;
  return {
    name: 'tree',
    anchor: { top: [0, height, 0] },
    parts: [
      part('cylinder', [0, height * 0.22, 0], trunkColor,
        { radiusTop: 0.14, radiusBottom: 0.20, height: height * 0.44 }),
      part('sphere', [0, height * 0.62, 0], leafColor, { radius: height * 0.28 }),
      part('sphere', [-height * 0.16, height * 0.50, 0.05], leafColor, { radius: height * 0.20 }),
      part('sphere', [height * 0.16, height * 0.52, -0.05], PROP_COLORS.treeGreenDark, { radius: height * 0.19 }),
      part('sphere', [0, height * 0.82, 0], leafColor, { radius: height * 0.20 }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Sign — "Stay 3 steps back." Same words as the voice.
// ---------------------------------------------------------------------------

export function buildSign(text = 'Stay 3 steps back.') {
  return {
    name: 'sign',
    text, // the renderer draws this text on the sign board
    anchor: { board: [0, 1.5, 0.06] },
    parts: [
      part('box', [-0.55, 0.75, 0], PROP_COLORS.benchWoodDark, { size: [0.09, 1.5, 0.09] }),
      part('box', [0.55, 0.75, 0], PROP_COLORS.benchWoodDark, { size: [0.09, 1.5, 0.09] }),
      part('box', [0, 1.5, 0], PROP_COLORS.signWood, { size: [1.5, 0.8, 0.06] }),
      // White inner board — the text goes on this face.
      part('box', [0, 1.5, 0.035], PROP_COLORS.signWhite, { size: [1.35, 0.65, 0.02] }),
    ],
    // Text layout for the renderer to draw on the board face:
    // two lines, dark text, centred. The board is 1.35 m wide.
    textLayout: {
      lines: ['Stay 3 steps', 'back.'],
      fontSize: 0.22, color: PROP_COLORS.signBlack,
      face: '+Z', width: 1.35, height: 0.65,
    },
  };
}

// ---------------------------------------------------------------------------
// Street lamp (night set)
// ---------------------------------------------------------------------------

export function buildStreetLamp() {
  return {
    name: 'street-lamp',
    anchor: { light: [0, 2.9, 0] },
    parts: [
      part('cylinder', [0, 1.4, 0], PROP_COLORS.lampPost,
        { radiusTop: 0.06, radiusBottom: 0.09, height: 2.8 }),
      part('sphere', [0, 2.9, 0], PROP_COLORS.lampGlow, { radius: 0.18 }),
      part('cone', [0, 3.12, 0], PROP_COLORS.lampPost,
        { radius: 0.28, height: 0.25, radialSegments: 8 }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Bird — a small dark V in the sky (day set only). Two thin boxes;
// the renderer drifts it along x with time, or freezes it when
// the story says the birds stop.
// ---------------------------------------------------------------------------

export function buildBird() {
  return {
    name: 'bird',
    anchor: { centre: [0, 0, 0] },
    parts: [
      part('box', [-0.14, 0, 0], '#1a1a1a', { size: [0.30, 0.03, 0.06], rotation: [0, 0, 0.45] }),
      part('box', [0.14, 0, 0], '#1a1a1a', { size: [0.30, 0.03, 0.06], rotation: [0, 0, -0.45] }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Prop states — what a plan sentence can say about the world.
//
// A sentence carries `propStates`, e.g.:
//   { fountain: 'stopped', wind: 'stopped', birds: 'stopped' }
//   { lights: 'flicker' }
//   { sky: 'red' }
// The renderer resolves set default -> living-world propStateAt
// (line) -> sentence propStates, so a state set by the story
// stays set afterwards (a stopped fountain never runs again).
// Values (see PROP_STATE_DEFAULTS in assets/sets.mjs):
//   fountain: 'running' | 'stopped' — water column on, or still water
//   lights:   'on' | 'flicker' | 'off' — street lamps, one street at a time
//   sky:      'day' | 'night' | 'red' — sky + sun/moon colour
//   wind:     'blowing' | 'stopped' — tree sway on, or still trees
//   birds:    'drifting' | 'stopped' — birds move, or hang still
//   button:   'pressed' | 'unpressed' — the red dome sinks 0.1 m
// ---------------------------------------------------------------------------
export const PROP_STATES = {
  fountain: ['running', 'stopped'],
  lights: ['on', 'flicker', 'off'],
  sky: ['day', 'night', 'red'],
  wind: ['blowing', 'stopped'],
  birds: ['drifting', 'stopped'],
  button: ['pressed', 'unpressed'],
};

/**
 * Lamp flicker, one street at a time (Red Button line 21: "The
 * lights flicker, one street at a time"). The square has 4 street
 * lamps; during a flicker shot each lamp gets a 0.65 s window in
 * turn (lamp 0, then 1, 2, 3, then the cycle repeats) and toggles
 * on/off ~7 times a second inside its window while the other
 * three stay on. Deterministic: same lamp + same time → same
 * brightness, so the flicker never strobes differently per frame.
 * @param {number} lampIndex — 0..3, the lamp's order in SQUARE_LAMPS
 * @param {number} t — absolute seconds
 * @param {number} shotStart — the flicker shot's start (seconds)
 * @returns {number} brightness factor 0 (dark) .. 1 (fully lit)
 */
export function lampFlickerFactor(lampIndex, t, shotStart) {
  const WINDOW = 0.65; // seconds per lamp, one street at a time
  const LAMPS = 4;
  const rel = Math.max(0, t - shotStart);
  const turn = Math.floor(rel / WINDOW) % LAMPS;
  if (turn !== lampIndex) return 1;
  // Inside its window the lamp toggles: on unless the seeded
  // square wave says off — irregular enough to read as a failing
  // lamp, regular enough to be deterministic.
  const phase = (rel * 7 + lampIndex * 1.7) % 1;
  return phase < 0.45 ? 0 : 1;
}

/** Brightness factor -> lamp glow colour (lit warm -> dark). */
export function lampGlowColor(factor) {
  if (factor >= 1) return '#ffe9a8';
  if (factor <= 0) return '#2a2a2a';
  return '#7a6a3a';
}

// ---------------------------------------------------------------------------
// Registry + three.js bridge
// ---------------------------------------------------------------------------

export const PROP_BUILDERS = {
  'red-button-pole': buildRedButtonPole,
  bench: buildBench,
  'clock-tower': buildClockTower,
  fountain: buildFountain,
  house: buildHouse,
  tree: buildTree,
  sign: buildSign,
  'street-lamp': buildStreetLamp,
  bird: buildBird,
};

/** Build a prop spec by name: buildProp('bench'). Extra opts pass through. */
export function buildProp(name, opts) {
  const builder = PROP_BUILDERS[name];
  if (!builder) throw new Error(`Unknown prop: ${name}`);
  return builder(opts);
}

/**
 * Turn a prop spec into a THREE.Group. Supports box / cylinder /
 * sphere / cone part shapes. Text on the sign is the renderer's
 * job (draw the spec's `text` on the board face) — this bridge
 * builds the geometry only.
 */
export function buildPropGroup(THREE, spec) {
  if (!THREE) throw new Error('buildPropGroup needs THREE passed in');
  const group = new THREE.Group();
  group.name = spec.name;
  for (const p of spec.parts) {
    let geometry;
    if (p.shape === 'box') {
      geometry = new THREE.BoxGeometry(...p.size);
    } else if (p.shape === 'cylinder') {
      geometry = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 24);
    } else if (p.shape === 'sphere') {
      geometry = new THREE.SphereGeometry(p.radius, 24, 18);
      if (p.scale) geometry.scale(...p.scale);
    } else if (p.shape === 'cone') {
      geometry = new THREE.ConeGeometry(p.radius, p.height, p.radialSegments || 24);
      if (p.scale) geometry.scale(...p.scale);
    } else {
      throw new Error(`Unsupported prop shape: ${p.shape}`);
    }
    const material = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.8 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...p.position);
    if (p.rotation) mesh.rotation.set(...p.rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  group.userData.propSpec = spec;
  return group;
}
