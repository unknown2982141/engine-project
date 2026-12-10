// faces.mjs — Faces, drawn / code-generated.
//
// Faces must change ON THE WORD: the renderer swaps the face
// the moment a shot's word timing says so (see story-schema.md).
// So a face is not a picture file — it is a small spec the
// renderer can draw in under a millisecond, either as a
// CanvasTexture on the head's front face (three.js) or as flat
// shapes placed just in front of the head.
//
// Coordinate system for a face spec:
//   The face plane is the front (+Z) face of the head box.
//   u goes left→right across the face, v goes bottom→top.
//   Both run -0.5 … +0.5, centred on the face. (0, 0) is the
//   middle of the face. Eyes sit around v = +0.12, the mouth
//   around v = -0.18. Sizes are in the same units (fractions
//   of the head width / height).
//
// A face spec:
//   {
//     name: 'happy',
//     eyes: { shape, left: {u, v, w, h, ...}, right: {...} },
//     brows: { shape, left: {u, v, angle}, right: {...} } | null,
//     mouth: { shape, u, v, w, h, ... },
//     cheeks: { color, left: {u,v,r}, right } | null,
//     shadow: 0 … 1,   // 1 = face fully in shadow (the Stranger)
//   }
//
// Eye / mouth `shape` values the renderer must support:
//   eyes: 'dot' | 'oval' | 'happy-arc' (∩, closed happy eyes)
//         | 'wide' (big scared eyes) | 'closed' (a flat line)
//         | 'squint' (angry, half-closed) | 'hidden'
//   brows: 'flat' | 'raised' | 'angled-down' (angry)
//          | 'angled-up' (worried / sad) | null (no brows drawn)
//   mouth: 'smile' | 'open-smile' | 'small-smile' | 'flat'
//          | 'frown' | 'open' (round O) | 'open-wide' (gasp)
//          | 'wavy' (worried) | 'whisper' (small open oval, off-centre)
//          | 'hidden'
//
// Usage in the renderer:
//   import { faceFor, drawFace, faceTexture } from '../assets/faces.mjs';
//   const spec = faceFor('scared');            // plain data
//   const tex = faceTexture(THREE, 'scared'); // THREE.CanvasTexture
//   // ...or draw straight onto a 2D canvas:
//   drawFace(ctx, 'happy', 256, 256);         // ctx = canvas 2d context
//
// Face changes: never tween between faces. Cut hard from one
// face to the next on the word boundary, exactly like a caption
// cut. A half-beat spread for the crowd gasp means: the crowd's
// faces change over ~0.15 s, person by person, not all at once.

export const FACE_NAMES = [
  'neutral', 'happy', 'sad', 'scared', 'angry', 'surprised',
  'shocked', 'worried', 'curious', 'determined', 'calm',
  'gentle', 'whispering', 'holding-breath', 'gasping', 'hidden',
];

// Aliases — story JSON may use any of these; they all resolve
// to one of the faces above. Add new aliases here, never by
// inventing a new face name in a story file.
export const FACE_ALIASES = {
  smile: 'happy',
  smiling: 'happy',
  afraid: 'scared',
  fearful: 'scared',
  mad: 'angry',
  wow: 'surprised',
  amazed: 'surprised',
  puzzled: 'curious',
  counting: 'curious',
  serious: 'determined',
  brave: 'determined',
  relaxed: 'calm',
  storytelling: 'calm',
  sadgentle: 'gentle',
  lonely: 'gentle',
  whisper: 'whispering',
  urgent: 'worried',
  careful: 'worried',
  busy: 'worried',
  breath: 'holding-breath',
  gasp: 'gasping',
  shadow: 'hidden',
  none: 'neutral',
};

// Eyes: two of everything, mirrored. `w`/`h` are fractions of
// the head width. `color` is almost always near-black.
const EYES = {
  normal: {
    shape: 'oval',
    left: { u: -0.20, v: 0.12, w: 0.075, h: 0.11 },
    right: { u: 0.20, v: 0.12, w: 0.075, h: 0.11 },
    color: '#1a1a1a',
  },
  wide: {
    shape: 'wide',
    left: { u: -0.20, v: 0.12, w: 0.10, h: 0.16 },
    right: { u: 0.20, v: 0.12, w: 0.10, h: 0.16 },
    color: '#1a1a1a',
  },
  happyArc: {
    shape: 'happy-arc',
    left: { u: -0.20, v: 0.10, w: 0.11, h: 0.06 },
    right: { u: 0.20, v: 0.10, w: 0.11, h: 0.06 },
    color: '#1a1a1a',
  },
  closed: {
    shape: 'closed',
    left: { u: -0.20, v: 0.12, w: 0.09, h: 0.02 },
    right: { u: 0.20, v: 0.12, w: 0.09, h: 0.02 },
    color: '#1a1a1a',
  },
  squint: {
    shape: 'squint',
    left: { u: -0.20, v: 0.12, w: 0.10, h: 0.05 },
    right: { u: 0.20, v: 0.12, w: 0.10, h: 0.05 },
    color: '#1a1a1a',
  },
  hidden: {
    shape: 'hidden',
    left: { u: -0.20, v: 0.12, w: 0.08, h: 0.10 },
    right: { u: 0.20, v: 0.12, w: 0.08, h: 0.10 },
    color: '#1a1a1a',
  },
  dots: {
    shape: 'dot',
    left: { u: -0.20, v: 0.12, w: 0.05, h: 0.05 },
    right: { u: 0.20, v: 0.12, w: 0.05, h: 0.05 },
    color: '#1a1a1a',
  },
};

const BROWS = {
  flat: {
    shape: 'flat',
    left: { u: -0.20, v: 0.27, angle: 0 },
    right: { u: 0.20, v: 0.27, angle: 0 },
  },
  raised: {
    shape: 'raised',
    left: { u: -0.20, v: 0.30, angle: 12 },
    right: { u: 0.20, v: 0.30, angle: -12 },
  },
  angry: {
    shape: 'angled-down',
    left: { u: -0.20, v: 0.26, angle: -28 },
    right: { u: 0.20, v: 0.26, angle: 28 },
  },
  worried: {
    shape: 'angled-up',
    left: { u: -0.20, v: 0.28, angle: 22 },
    right: { u: 0.20, v: 0.28, angle: -22 },
  },
  sad: {
    shape: 'angled-up',
    left: { u: -0.20, v: 0.28, angle: 28 },
    right: { u: 0.20, v: 0.28, angle: -28 },
  },
  oneRaised: {
    shape: 'raised',
    left: { u: -0.20, v: 0.30, angle: 18 },
    right: { u: 0.20, v: 0.26, angle: 0 },
  },
};

const MOUTHS = {
  flat: { shape: 'flat', u: 0, v: -0.20, w: 0.16, h: 0.02 },
  smile: { shape: 'smile', u: 0, v: -0.20, w: 0.22, h: 0.09 },
  smallSmile: { shape: 'small-smile', u: 0, v: -0.20, w: 0.14, h: 0.06 },
  openSmile: { shape: 'open-smile', u: 0, v: -0.20, w: 0.18, h: 0.12 },
  frown: { shape: 'frown', u: 0, v: -0.22, w: 0.18, h: 0.08 },
  open: { shape: 'open', u: 0, v: -0.20, w: 0.10, h: 0.13 },
  openWide: { shape: 'open-wide', u: 0, v: -0.20, w: 0.14, h: 0.19 },
  wavy: { shape: 'wavy', u: 0, v: -0.20, w: 0.18, h: 0.05 },
  whisper: { shape: 'whisper', u: 0.02, v: -0.20, w: 0.07, h: 0.10 },
  hidden: { shape: 'hidden', u: 0, v: -0.20, w: 0.10, h: 0.10 },
  tight: { shape: 'flat', u: 0, v: -0.20, w: 0.10, h: 0.015 },
};

const CHEEKS = {
  pink: {
    color: '#f2a0a0',
    left: { u: -0.30, v: -0.05, r: 0.055 },
    right: { u: 0.30, v: -0.05, r: 0.055 },
  },
};

// ---------------------------------------------------------------------------
// The face table — the required 8, plus the extras the Red Button
// script actually needs (curious / determined / calm / gentle /
// whispering / holding-breath / gasping / hidden).
// ---------------------------------------------------------------------------

export const FACES = {
  neutral: {
    eyes: EYES.normal, brows: BROWS.flat, mouth: MOUTHS.flat, cheeks: null, shadow: 0,
  },
  happy: {
    eyes: EYES.happyArc, brows: BROWS.raised, mouth: MOUTHS.openSmile,
    cheeks: CHEEKS.pink, shadow: 0,
  },
  sad: {
    eyes: EYES.normal, brows: BROWS.sad, mouth: MOUTHS.frown, cheeks: null, shadow: 0,
  },
  scared: {
    eyes: EYES.wide, brows: BROWS.worried, mouth: MOUTHS.open, cheeks: null, shadow: 0,
  },
  angry: {
    eyes: EYES.squint, brows: BROWS.angry, mouth: MOUTHS.frown, cheeks: null, shadow: 0,
  },
  surprised: {
    eyes: EYES.wide, brows: BROWS.raised, mouth: MOUTHS.open, cheeks: null, shadow: 0,
  },
  shocked: {
    // Surprised, held longer and bigger: the gasp / red-sky face.
    eyes: EYES.wide, brows: BROWS.raised, mouth: MOUTHS.openWide, cheeks: null, shadow: 0,
  },
  worried: {
    eyes: EYES.normal, brows: BROWS.worried, mouth: MOUTHS.wavy, cheeks: null, shadow: 0,
  },
  curious: {
    eyes: EYES.normal, brows: BROWS.oneRaised, mouth: MOUTHS.smallSmile, cheeks: null, shadow: 0,
  },
  determined: {
    eyes: EYES.squint, brows: BROWS.flat, mouth: MOUTHS.tight, cheeks: null, shadow: 0,
  },
  calm: {
    eyes: EYES.dots, brows: BROWS.flat, mouth: MOUTHS.smallSmile, cheeks: null, shadow: 0,
  },
  gentle: {
    // Mia thinking the button looks lonely: soft, a little sad.
    eyes: EYES.normal, brows: BROWS.sad, mouth: MOUTHS.smallSmile, cheeks: null, shadow: 0,
  },
  whispering: {
    eyes: EYES.squint, brows: BROWS.worried, mouth: MOUTHS.whisper, cheeks: null, shadow: 0.55,
  },
  'holding-breath': {
    eyes: EYES.wide, brows: BROWS.raised, mouth: MOUTHS.tight, cheeks: null, shadow: 0,
  },
  gasping: {
    eyes: EYES.wide, brows: BROWS.raised, mouth: MOUTHS.openWide, cheeks: null, shadow: 0,
  },
  hidden: {
    // The Stranger before the whisper: hood up, face in shadow.
    // Eyes and mouth are barely visible shapes under the shadow.
    eyes: EYES.hidden, brows: null, mouth: MOUTHS.hidden, cheeks: null, shadow: 0.85,
  },
};

/**
 * Resolve a face name (or alias) to a face spec.
 * Unknown names fall back to 'neutral' — never throw mid-render.
 * @param {string} name
 * @returns {object} face spec (a copy; safe to mutate per character)
 */
export function faceFor(name) {
  const key = FACE_ALIASES[name] || name;
  const face = FACES[key] || FACES.neutral;
  return JSON.parse(JSON.stringify({ name: key in FACES ? key : 'neutral', ...face }));
}

/** True if `name` is a known face or alias. */
export function isFace(name) {
  return Boolean(FACES[name] || FACE_ALIASES[name]);
}

// ---------------------------------------------------------------------------
// 2D drawing — the renderer turns this into a CanvasTexture.
// drawFace(ctx, name, w, h) draws the face centred on a w×h canvas
// whose background must already be the skin colour (or transparent,
// if the texture is applied over a skin-coloured head).
// ---------------------------------------------------------------------------

function px(u, w) { return (u + 0.5) * w; }
function py(v, h) { return (0.5 - v) * h; }

function drawEye(ctx, eye, w, h) {
  const x = px(eye.u, w);
  const y = py(eye.v, h);
  const ew = eye.w * w;
  const eh = eye.h * h;
  ctx.strokeStyle = eye.color || '#1a1a1a';
  ctx.fillStyle = eye.color || '#1a1a1a';
  ctx.lineWidth = Math.max(2, w * 0.012);
  ctx.lineCap = 'round';
  if (eye.shape === 'happy-arc') {
    ctx.beginPath();
    ctx.arc(x, y + eh * 0.4, ew / 2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (eye.shape === 'closed' || eye.shape === 'squint') {
    ctx.beginPath();
    ctx.moveTo(x - ew / 2, y);
    ctx.lineTo(x + ew / 2, y);
    ctx.stroke();
  } else if (eye.shape === 'hidden') {
    // Two faint dots under the shadow — barely there.
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.ellipse(x, y, ew / 2, eh / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    // 'oval' | 'wide' | 'dot'
    ctx.beginPath(); ctx.ellipse(x, y, ew / 2, eh / 2, 0, 0, Math.PI * 2); ctx.fill();
    if (eye.shape === 'wide') {
      // White highlight dot so wide eyes read as scared, not blank.
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x + ew * 0.15, y - eh * 0.2, Math.max(1.5, w * 0.008), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = eye.color || '#1a1a1a';
    }
  }
}

function drawBrow(ctx, brow, w, h) {
  if (!brow) return;
  const x = px(brow.u, w);
  const y = py(brow.v, h);
  const len = w * 0.11;
  const rad = (brow.angle || 0) * Math.PI / 180;
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = Math.max(2, w * 0.014);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - (len / 2) * Math.cos(rad), y - (len / 2) * Math.sin(rad));
  ctx.lineTo(x + (len / 2) * Math.cos(rad), y + (len / 2) * Math.sin(rad));
  ctx.stroke();
}

function drawMouth(ctx, mouth, w, h) {
  const x = px(mouth.u, w);
  const y = py(mouth.v, h);
  const mw = mouth.w * w;
  const mh = mouth.h * h;
  ctx.strokeStyle = '#1a1a1a';
  ctx.fillStyle = '#5a1a1a';
  ctx.lineWidth = Math.max(2, w * 0.012);
  ctx.lineCap = 'round';
  switch (mouth.shape) {
    case 'smile':
    case 'small-smile':
      ctx.beginPath(); ctx.arc(x, y - mh, mw / 2, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      break;
    case 'open-smile':
      ctx.beginPath(); ctx.ellipse(x, y, mw / 2, mh / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.beginPath(); ctx.ellipse(x, y, mw / 2, mh / 2, 0, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'frown':
      ctx.beginPath(); ctx.arc(x, y + mh * 1.4, mw / 2, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      break;
    case 'open':
    case 'open-wide':
    case 'whisper':
      ctx.beginPath(); ctx.ellipse(x, y, mw / 2, mh / 2, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'wavy':
      ctx.beginPath();
      ctx.moveTo(x - mw / 2, y);
      ctx.quadraticCurveTo(x - mw / 4, y - mh, x, y);
      ctx.quadraticCurveTo(x + mw / 4, y + mh, x + mw / 2, y);
      ctx.stroke();
      break;
    case 'flat':
    default:
      if (mouth.shape === 'hidden') break;
      ctx.beginPath(); ctx.moveTo(x - mw / 2, y); ctx.lineTo(x + mw / 2, y); ctx.stroke();
      break;
  }
}

/**
 * Draw a face onto a 2D canvas context.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} name — face name or alias
 * @param {number} w — canvas width in px
 * @param {number} h — canvas height in px
 * @param {object} [opts] — { skin: '#f5cd30' } fills the background
 *   with skin colour first; omit for a transparent background.
 */
export function drawFace(ctx, name, w, h, opts = {}) {
  const face = faceFor(name);
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  if (opts.skin) {
    ctx.fillStyle = opts.skin;
    ctx.fillRect(0, 0, w, h);
  }
  const eyes = face.eyes;
  if (eyes) {
    drawEye(ctx, { ...eyes.left, shape: eyes.shape, color: eyes.color }, w, h);
    drawEye(ctx, { ...eyes.right, shape: eyes.shape, color: eyes.color }, w, h);
  }
  if (face.brows) {
    drawBrow(ctx, face.brows.left, w, h);
    drawBrow(ctx, face.brows.right, w, h);
  }
  if (face.mouth) drawMouth(ctx, face.mouth, w, h);
  if (face.cheeks) {
    ctx.fillStyle = face.cheeks.color;
    ctx.globalAlpha = 0.7;
    for (const side of [face.cheeks.left, face.cheeks.right]) {
      ctx.beginPath();
      ctx.arc(px(side.u, w), py(side.v, h), side.r * w, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (face.shadow > 0) {
    // Hood shadow: a dark wash over the top of the face, fading
    // out by ~78% of the height. The old hard-edged rect (dark
    // to 72%, skin below) read at medium distance as an
    // unexplained tan band across the lower half of the Stranger's
    // head (S53, 2026-12-10); a gradient reads as a shadow.
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    grad.addColorStop(0, `rgba(10, 10, 20, ${face.shadow})`);
    grad.addColorStop(1, 'rgba(10, 10, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h * 0.78);
  }
  ctx.restore();
  return face;
}

/**
 * Build a THREE.CanvasTexture for a face (renderer passes THREE in).
 * Cache textures per face name in the renderer — do not rebuild
 * one per frame; rebuild only when the face changes on a word.
 */
export function faceTexture(THREE, name, skin = '#f5cd30', size = 256) {
  if (!THREE) throw new Error('faceTexture needs THREE passed in');
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  drawFace(canvas.getContext('2d'), name, size, size, { skin });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// ---------------------------------------------------------------------------
// Named face sets — one locked set per character (bungrahman-style
// 5-expression sets; yuzhang-style 8-face decal core below).
// A character NEVER wears a face outside their set: that is how
// the audience recognises them shot to shot. The gate
// (assets/asset-gate.mjs, tools/asset_gate.py) checks every face
// a story uses against the wearer's set. Add a face to a set only
// when a script genuinely needs it — never per shot.
// Identity features (hood, hat, hair, glasses) never change with
// the face; only eyes, brows and mouth change.
// ---------------------------------------------------------------------------

// The 8 core face decals — the only faces a brand-new character
// starts with. Everything else is earned by a script needing it.
export const FACE_DECALS = [
  'neutral', 'happy', 'sad', 'scared',
  'angry', 'surprised', 'shocked', 'worried',
];

export const FACE_SETS = {
  "mia": ["neutral", "curious", "happy", "determined", "scared", "gentle", "calm", "shocked", "surprised"],
  "milo": [
    "neutral",
    "curious",
    "happy",
    "determined",
    "scared",
    "surprised"
  ],
  "mayor": [
    "worried",
    "neutral",
    "scared",
    "determined",
    "calm"
  ],
  "stranger": [
    "hidden",
    "whispering",
    "worried",
    "shocked",
    "neutral"
  ],
  "grandpa-ned": [
    "calm",
    "curious",
    "happy",
    "worried",
    "neutral"
  ],
  "baker": ["worried", "happy", "neutral", "calm", "scared", "curious"],
  "teacher": [
    "calm",
    "curious",
    "worried",
    "neutral",
    "surprised"
  ],
  "grandma": [
    "calm",
    "happy",
    "worried",
    "neutral",
    "gentle"
  ],
  "fogg": [
    "hidden",
    "worried",
    "neutral",
    "scared",
    "whispering"
  ],
  "santa": [
    "happy",
    "calm",
    "worried",
    "neutral",
    "surprised"
  ],
  "mrsclaus": [
    "happy",
    "calm",
    "worried",
    "neutral",
    "gentle"
  ],
  "crowd": ["worried", "scared", "curious", "gasping", "holding-breath", "neutral", "shocked", "happy", "surprised"],
  "ben": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "bigred": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "dex": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "holly": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "ivy": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "jax": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "kai": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "lily": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "nora": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "pip": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "red": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "remy": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "skye": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "tess": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "theo": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "zoe": [
    "neutral",
    "happy",
    "curious",
    "scared",
    "determined"
  ],
  "builderman": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "dad": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "dad_rain": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "doctor": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "doctor_suit": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "gary": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "lunchlady": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "mom": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "pizza_guy": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ],
  "principal": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared", "determined"],
  "rosa": [
    "neutral",
    "worried",
    "happy",
    "calm",
    "scared"
  ]
};

/**
 * The locked face set for a character id (avatar id).
 * Unknown ids get the adult default set — never an open set.
 */
export function characterFaceSet(id) {
  return [...(FACE_SETS[id] || FACE_SETS.__defaultAdult)];
}
FACE_SETS.__defaultAdult = ['neutral', 'worried', 'happy', 'calm', 'scared'];

/** True if `face` (or alias) is in character `id`'s locked set. */
export function faceInSet(id, face) {
  const key = FACE_ALIASES[face] || face;
  return characterFaceSet(id).includes(key);
}
