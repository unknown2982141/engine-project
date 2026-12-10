// render.mjs — Roblox Shorts renderer (Node + three.js, headless).
//
// Renders a plan.json (per-sentence story plan) to PNG frames,
// 1080x1920, 24fps by default. One camera per shot, cuts on word
// timings, faces change on the word, big white word-at-a-time
// captions with a black outline, warm lighting, three moods
// (day / night / red-sky) as lighting setups, not filters.
//
// HOW IT RENDERS (read this before assuming it is a fake):
//   * The scene is a real three.js scene: THREE.Scene, Perspective
//     Camera, MeshStandardMaterial box/cylinder/sphere/cone meshes
//     built by assets/characters.mjs, assets/props.mjs and
//     assets/sets.mjs (blocky R6 characters, the red-button pole,
//     bench, sign, clock tower, fountain, houses, lamps).
//   * three.js does the scene graph, the camera math and the
//     lighting model (ambient + directional sun/moon + warm point
//     lamps, one light per character in the shading step).
//   * Rasterisation is a 2D-canvas fallback, because headless GL
//     does NOT work in this VM: the `gl` npm package (native
//     node-gyp build) fails to install — node-gyp cannot extract
//     its Node-headers tarball here (TAR_ENTRY_ERROR EPERM /
//     fchown, reproduced in /tmp and in the workspace, 2026-12-09)
//     — and there is no Chromium binary for a WebGL browser path.
//     So each mesh is projected with THREE.Vector3.project()
//     through the shot's PerspectiveCamera and drawn as shaded
//     polygons on an @napi-rs/canvas 2D canvas (painter's
//     algorithm, Lambert shading from the set's lights). Faces
//     are drawn with assets/faces.mjs drawFace() onto the head's
//     front face; captions are drawn on the frame (burned in).
//     The frames are real renders of the three.js scene — the
//     only thing swapped out is the GPU rasteriser. If headless
//     GL ever becomes available, the scene/camera/lighting code
//     below is already three.js and can be pointed at a
//     WebGLRenderer instead.
//   * Frames are actually written to disk as PNGs. Nothing here
//     is a placeholder: if a frame cannot be drawn, the run fails.
//
// Usage:
//   node engine/render.mjs --story <plan.json> --out <frames-dir>
//       [--width 1080 --height 1920 --fps 24] [--crowd-max 200]
//       [--debug] [--check]
//   node engine/render.mjs --story <plan.json> --check   (validate only)
//
// Plan format: see engine/story-schema.json. `sentences` (or the
// legacy alias `shots`) is one entry per spoken line: where it
// happens (set), who stands where and what they do on which word,
// one camera per sentence, word timings for captions/faces.

import * as THREE from 'three';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildCharacter, buildNamed, buildCharacterGroup, crowd as buildCrowd, layoutCrowd, CHARACTERS,
} from '../assets/characters.mjs';
import { faceFor, isFace, drawFace, FACE_NAMES } from '../assets/faces.mjs';
import { buildProp, buildPropGroup, lampFlickerFactor, lampGlowColor, PROP_STATES } from '../assets/props.mjs';
import { getSet, getCameraPreset, CAMERA_PRESETS, CROWD, PROP_STATE_DEFAULTS } from '../assets/sets.mjs';
import { propStateAt, cameraBreath } from '../assets/living-world.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ---------------------------------------------------------------------------
// Fonts (captions). Montserrat ExtraBold first (bundled in fonts/,
// SIL OFL — see fonts/LICENSE.txt), then Fredoka, then Noto.
// ---------------------------------------------------------------------------
const FONT_FILES = [
  ['Montserrat', 'Montserrat-ExtraBold.ttf'],
  ['Fredoka', 'Fredoka-SemiBold.ttf'],
  ['Noto Sans', 'NotoSans-ExtraBold.ttf'],
];
let CAPTION_FONT = 'sans-serif';
for (const [family, file] of FONT_FILES) {
  const p = path.join(ROOT, 'fonts', file);
  if (fs.existsSync(p)) {
    try {
      GlobalFonts.registerFromPath(p, family);
      if (CAPTION_FONT === 'sans-serif') CAPTION_FONT = family;
    } catch { /* keep the next font */ }
  }
}
// System fallback, if the bundled fonts are ever missing.
for (const p of ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']) {
  if (CAPTION_FONT === 'sans-serif' && fs.existsSync(p)) {
    try { GlobalFonts.registerFromPath(p, 'CaptionFallback'); CAPTION_FONT = 'CaptionFallback'; } catch { /* ignore */ }
  }
}
// Single-letter caption font (D5): Montserrat's "I" is a plain
// stem — at caption size it reads as a white vertical bar, not a
// letter, and the old 1.6x horizontal stretch did not fix it
// (measured 2026-12-10: 42 px wide at 124 px, ratio 0.34; at 1.6x
// still a bar). DejaVu Serif Bold's "I" has top and bottom bars
// and reads as a letter at 1.0x (58 px, ratio 0.47 — verified by
// rendering all four variants). Bundled in fonts/ (Bitstream Vera
// licence — see fonts/LICENSE.txt §4). System copy is the fallback.
export let CAPTION_SERIF_AVAILABLE = false;
for (const p of [path.join(ROOT, 'fonts', 'DejaVuSerif-Bold.ttf'), '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf']) {
  if (fs.existsSync(p)) {
    try { GlobalFonts.registerFromPath(p, 'CaptionSerif'); CAPTION_SERIF_AVAILABLE = true; break; } catch { /* keep looking */ }
  }
}

// Caption draw style for one word, from its measured width in the
// caption font at `size` px. Returns { font, scaleX }. A one-letter
// word whose glyph is a narrow stem (width < 0.5x the font size —
// in practice the word "I") gets the serif font so it reads as a
// letter; without the serif font it keeps the old 1.6x stretch.
// Every other word draws in the caption font at 1.0x. Shared by
// the burned-in render, engine/captions.mjs and the lint check, so
// all three agree on what a caption looks like.
// The width/ratio bar is 0.40: a rendered single-letter caption
// narrower than that is a bar, not a letter (lint errors below it).
export const CAPTION_MIN_WIDTH_RATIO = 0.4;
export function captionStyleFor(word, widthPx, sizePx) {
  const letters = String(word || '').replace(/[^A-Za-z0-9]/g, '');
  if (letters.length === 1 && widthPx < 0.5 * sizePx) {
    if (CAPTION_SERIF_AVAILABLE) return { font: 'CaptionSerif', scaleX: 1 };
    return { font: CAPTION_FONT, scaleX: 1.6 };
  }
  return { font: CAPTION_FONT, scaleX: 1 };
}

// Shared caption measurement, so lint measures words with the same
// fonts as the render instead of guessing widths.
const _measureCanvas = createCanvas(16, 16);
const _measureCtx = _measureCanvas.getContext('2d');
export function measureCaptionWord(word, sizePx, font = CAPTION_FONT) {
  _measureCtx.font = `800 ${sizePx}px ${font}, sans-serif`;
  return _measureCtx.measureText(word).width;
}

// ---------------------------------------------------------------------------
// Quality profiles (yuzhang-style): draft is a fast offline animatic,
// ultra is delivery resolution. No profile changes the story, the
// cameras or the timings — only the pixels.
// ---------------------------------------------------------------------------
export const PROFILES = {
  draft: { width: 540, height: 960, fps: 24, supersample: 1, note: 'fast offline animatic — framing, timing, readability' },
  standard: { width: 720, height: 1280, fps: 24, supersample: 1, note: 'standard preview' },
  high: { width: 1080, height: 1920, fps: 24, supersample: 1, note: 'delivery resolution' },
  ultra: { width: 1080, height: 1920, fps: 24, supersample: 1.5, note: 'delivery resolution, rasterised 1.5x then downscaled (edge anti-aliasing)' },
};

// Lens (focal length, mm, 24mm-tall sensor) -> vertical field of view.
// Every beat names angle · lens · light; the lens is what sets fov.
export function lensToFov(lensMm) {
  return (2 * Math.atan(12 / lensMm) * 180) / Math.PI;
}
export const LENS_BY_SHOT = { wide: 24, wideHigh: 24, medium: 35, close: 50, closeHands: 50, low: 28, pushIn: 35, slowCreep: 35, fastPush: 35, drift: 28, towerClose: 50, fountainClose: 24, signClose: 50 };

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    if (['check', 'debug', 'help'].includes(key)) { out[key] = true; continue; }
    out[key] = argv[++i];
  }
  return out;
}

function usage() {
  console.log(`Usage:
  node engine/render.mjs --story <plan.json> --out <frames-dir>
      [--width 1080 --height 1920 --fps 24] [--crowd-max 200] [--debug]
      [--profile draft|standard|high|ultra] [--supersample 1.5]
      [--until <seconds>] [--gate <clip-dir>]
  node engine/render.mjs --story <plan.json> --check`);
}

// ---------------------------------------------------------------------------
// Colour / shading helpers
// ---------------------------------------------------------------------------
function hexToRgb(hex) {
  const h = String(hex).replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shadeColor(hex, factor, warm = 0) {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor + warm * 14)},${clamp(g * factor + warm * 6)},${clamp(b * factor)})`;
}

// ---------------------------------------------------------------------------
// Plan normalisation + validation
// ---------------------------------------------------------------------------
// Parse a free-text `whoStandsWhere` field into structured casting.
// Format (one entry per ';'): "mia at [0.7, 0, 1.3] face shocked"
// or "crowd at [0, 0, 3.5] face worried". Plans that already carry
// `characters` / `crowd` are untouched — this is a safety net so a
// plan written in the human-readable form is never silently
// rendered as an empty square (QA B2).
export function parseWhoStandsWhere(text, plan) {
  const characters = [];
  let crowd = null;
  if (!text) return { characters, crowd };
  for (const entry of String(text).split(';')) {
    const m = entry.match(/([A-Za-z][\w-]*)\s+at\s*\[\s*([-\d.,\s]+)\]\s*(?:face\s+([\w-]+))?/);
    if (!m) continue;
    const [, id, posStr, face] = m;
    const position = posStr.split(',').map((v) => Number(v.trim()));
    if (position.length !== 3 || position.some((v) => !Number.isFinite(v))) continue;
    if (id.toLowerCase() === 'crowd') {
      crowd = {
        count: plan?.cast?.crowd?.count || 200,
        face: face || 'worried',
        position,
      };
    } else {
      characters.push({ id, character: id, position, face: face || 'neutral', action: 'idle' });
    }
  }
  return { characters, crowd };
}

// ---------------------------------------------------------------------------
// Prop states — the world remembers (HIDUP rule 6).
//
// Plan-level resolver: set default (PROP_STATE_DEFAULTS in
// assets/sets.mjs) -> the sentence's own `propStates` (the plan is
// the story's memory: a stopped fountain stays stopped because
// every later sentence carries it, see tools/convert_red_button.py).
// The per-line living-world rule (assets/living-world.mjs
// propStateAt: clock hands, fountain/wind/birds by line) is folded
// in separately by resolveScenePropStates below, which is what
// buildSentenceScene uses; this resolver stays story-agnostic.
// Values: see PROP_STATES in assets/props.mjs.
// ---------------------------------------------------------------------------
export function resolvePropStates(sentence) {
  const defaults = PROP_STATE_DEFAULTS[sentence.set] || {};
  return { ...defaults, ...(sentence.propStates || {}) };
}

// The set a sentence renders under. `propStates.sky === 'red'`
// re-lights the whole square under the red-sky setup (same props,
// red-sky lights/ground/sky) — a lighting change on the word,
// not a filter added after the render. Any other sky value keeps
// the sentence's own set.
export function effectiveSet(sentence) {
  const states = resolvePropStates(sentence);
  if (states.sky === 'red' && sentence.set !== 'town-square-red-sky') return getSet('town-square-red-sky');
  return getSet(sentence.set);
}

export function normalisePlan(raw) {
  const plan = { ...raw };
  plan.name = plan.name || raw.slug || plan.title || 'untitled';
  plan.width = plan.width || raw.format?.width || 1080;
  plan.height = plan.height || raw.format?.height || 1920;
  plan.fps = plan.fps || raw.format?.fps || 24;
  // The story format is per-sentence (plan.json). `shots` is kept as
  // a legacy alias for the same array.
  plan.sentences = plan.sentences || plan.shots || [];
  if (!Array.isArray(plan.sentences)) throw new Error('plan.sentences must be an array');
  plan.set = plan.set || raw.defaultSet || 'town-square-day';
  plan.cast = plan.cast || {};
  for (const s of plan.sentences) {
    // Field aliases used by sibling plan writers: `sentence` for
    // `text`, `n` for `id`, a set id in `place`.
    s.text = s.text || s.sentence || '';
    if (s.id === undefined) s.id = s.n ?? s.line ?? '?';
    if (!s.set && s.place && ['town-square-day', 'town-square-night', 'town-square-red-sky'].includes(s.place)) s.set = s.place;
    s.set = s.set || plan.set;
    // Casting may arrive as a free-text `whoStandsWhere` string
    // ("mia at [0.7, 0, 1.3] face shocked; crowd at [0, 0, 3.5]
    // face shocked"). Parse it — a plan with no structured cast
    // must not silently render an empty square.
    if ((!s.characters || !s.characters.length) && !s.crowd && s.whoStandsWhere) {
      const parsed = parseWhoStandsWhere(s.whoStandsWhere, plan);
      if (parsed.characters.length) s.characters = parsed.characters;
      if (parsed.crowd) s.crowd = parsed.crowd;
    }
    // Words: explicit timings win; otherwise split the line evenly.
    if (!s.words || !s.words.length) {
      const words = String(s.text || '').split(/\s+/).filter(Boolean);
      const dur = (s.end - s.start) || 1;
      s.words = words.map((word, i) => ({
        word,
        start: s.start + (dur * i) / words.length,
        end: s.start + (dur * (i + 1)) / words.length,
      }));
    }
    s.characters = s.characters || [];
    s.camera = s.camera || 'wide';
  }
  plan.duration = plan.duration || Math.max(0, ...plan.sentences.map((s) => s.end || 0));
  return plan;
}

export function validatePlan(plan) {
  const errors = [];
  const warnings = [];
  if (!plan.sentences.length) errors.push('plan has no sentences');
  for (const s of plan.sentences) {
    const label = `sentence ${s.id ?? '?'} (${String(s.text || '').slice(0, 40)})`;
    if (typeof s.start !== 'number' || typeof s.end !== 'number' || s.end <= s.start) {
      errors.push(`${label}: start/end must be numbers with end > start`);
    }
    try { getSet(s.set); } catch (e) { errors.push(`${label}: ${e.message}`); }
    const camName = typeof s.camera === 'string' ? s.camera : (s.camera?.preset || 'wide');
    if (!CAMERA_PRESETS[camName] && !(typeof s.camera === 'object' && s.camera.position)) {
      errors.push(`${label}: unknown camera preset '${camName}'`);
    }
    for (const c of s.characters || []) {
      const id = c.character || c.id;
      if (!CHARACTERS[id] && !(plan.cast && plan.cast[id])) {
        // Unknown ids are NOT fatal: the renderer builds a
        // deterministic generic blocky character for them (see
        // resolveCharacterDef) so a story file is never blocked
        // by a cast name the asset set has not defined yet.
        warnings.push(`${label}: unknown character '${id}' (generic blocky character will be used)`);
      }
      for (const f of [c.face, ...(c.faceChanges || []).map((fc) => fc.face)]) {
        if (f && !isFace(f)) warnings.push(`${label}: unknown face '${f}' (falls back to neutral)`);
      }
    }
    const textWords = String(s.text || '').split(/\s+/).filter(Boolean).length;
    if (s.words && Math.abs(s.words.length - textWords) > 0) {
      warnings.push(`${label}: ${s.words.length} timed words vs ${textWords} words in text`);
    }
    // Prop states: an unknown key or value is a typo that would
    // silently do nothing — fail loudly instead.
    for (const [k, v] of Object.entries(s.propStates || {})) {
      if (!PROP_STATES[k]) warnings.push(`${label}: unknown prop state '${k}' (ignored — see PROP_STATES in assets/props.mjs)`);
      else if (!PROP_STATES[k].includes(v)) errors.push(`${label}: prop state ${k}='${v}' is not one of ${PROP_STATES[k].join(', ')}`);
    }
  }
  // Contiguity: gaps hold the previous shot, overlaps cut early — warn either way.
  // Only gaps over 0.25 s warn: a shorter hold is a normal breath
  // pause between script lines (the Red Button timings put ~0.19 s
  // between lines), and warning on every one drowned the real
  // warnings. The error threshold for a pause is 1.0 s (lint).
  const sorted = [...plan.sentences].sort((a, b) => a.start - b.start);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start > sorted[i - 1].end + 0.25) {
      warnings.push(`gap ${(sorted[i].start - sorted[i - 1].end).toFixed(2)}s between sentences ${sorted[i - 1].id} and ${sorted[i].id} (previous shot holds)`);
    }
    if (sorted[i].start < sorted[i - 1].end - 0.001) {
      warnings.push(`overlap between sentences ${sorted[i - 1].id} and ${sorted[i].id}`);
    }
  }
  return { errors, warnings };
}

function wordAt(sentence, t) {
  const words = sentence.words || [];
  for (const w of words) if (t >= w.start && t < w.end) return w.word;
  if (words.length) {
    if (t < words[0].start) return words[0].word;
    return words[words.length - 1].word;
  }
  return '';
}

function faceAt(char, t, delay = 0) {
  let face = char.face || 'neutral';
  for (const fc of char.faceChanges || []) {
    if (typeof fc.at === 'number' && t >= fc.at + delay && fc.face) face = fc.face;
  }
  return face;
}

// HIDUP: blinking. Deterministic per character: a 0.12s blink every
// ~3.7s, offset by the character's name so the cast never blinks
// in unison. Faces whose eyes are already closed/hidden never blink.
function isBlinking(entry, t) {
  const face = entry.group.userData.currentFace || 'neutral';
  const spec = faceFor(face);
  if (!spec.eyes || ['closed', 'hidden', 'happy-arc'].includes(spec.eyes.shape)) return false;
  let h = 0;
  for (const ch of String(entry.spec.name || 'x')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const offset = (h % 100) / 100 * 3.7;
  return ((t + offset) % 3.7) < 0.12;
}

// ---------------------------------------------------------------------------
// Character / prop / set construction (three.js scene graph)
// ---------------------------------------------------------------------------
// Characters the asset set has not defined yet (e.g. Milo from the
// test story) get a deterministic generic blocky character, so the
// render never blocks on a cast name. Colours come from the id, so
// the same id always looks the same.
// avatars/*.json are the designed looks (33 files, same fields as
// buildCharacter takes). An id with no CHARACTERS entry but an
// avatar file uses the avatar file — the designed look wins over
// the generic fallback, so the 27 avatar files the renderer
// ignored are no longer decorative (QA P4).
const AVATAR_CACHE = new Map();
function avatarDef(id) {
  if (AVATAR_CACHE.has(id)) return AVATAR_CACHE.get(id);
  let def = null;
  try {
    const p = path.join(ROOT, 'avatars', `${String(id)}.json`);
    if (fs.existsSync(p)) {
      const a = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (a && (a.shirt || a.height)) def = a;
    }
  } catch { def = null; }
  AVATAR_CACHE.set(id, def);
  return def;
}

function resolveCharacterDef(plan, charRef) {
  const id = charRef.character || charRef.id;
  if (CHARACTERS[id]) return { id, def: CHARACTERS[id] };
  const castEntry = plan.cast ? plan.cast[id] : undefined;
  if (castEntry && typeof castEntry === 'object') {
    // Cast entries may be { avatar: 'mia', face, position } or a
    // full inline character definition.
    if (castEntry.avatar && CHARACTERS[castEntry.avatar]) {
      return { id, def: { ...CHARACTERS[castEntry.avatar], face: castEntry.face || CHARACTERS[castEntry.avatar].face } };
    }
    if (castEntry.name || castEntry.shirt || castEntry.height) return { id, def: castEntry };
  }
  if (typeof castEntry === 'string' && CHARACTERS[castEntry]) return { id, def: CHARACTERS[castEntry] };
  const av = avatarDef(id);
  if (av) return { id, def: av };
  return { id, def: genericCharacterDef(id) };
}

// Characters the asset set has not defined yet (e.g. Milo from the
// test story) get a deterministic generic blocky character, so the
// render never blocks on a cast name. Colours come from the id, so
// the same id always looks the same.
const GENERIC_SHIRTS = ['#3a6ea5', '#5a8a5a', '#8a6a3a', '#7a5a8a', '#a55a5a', '#4a7a7a'];
function genericCharacterDef(id) {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const known = {
    milo: { name: 'Milo', height: 1.25, shirt: '#3a6ea5', hair: { style: 'short', color: '#5b3a1e' } },
  };
  const base = known[String(id).toLowerCase()] || {};
  return {
    name: base.name || String(id).replace(/^\w/, (c) => c.toUpperCase()),
    height: base.height || 1.7,
    skin: '#f5cd30',
    shirt: base.shirt || GENERIC_SHIRTS[h % GENERIC_SHIRTS.length],
    pants: '#2b2b2b',
    shoes: '#1a1a1a',
    hair: base.hair || { style: 'short', color: '#5b3a1e' },
    face: 'neutral',
  };
}

// Free-text actions in story files ("Milo waves — the only person
// you can see") map to the renderer's pose verbs by keyword.
export function mapAction(action) {
  const a = String(action || 'idle').toLowerCase();
  for (const verb of ['wave', 'walk', 'sit', 'reach', 'kneel', 'gasp', 'count']) {
    if (a.includes(verb)) return verb;
  }
  return 'idle';
}

// Crowd-cap notes are logged once per (count, cap), not once per
// crowd sentence — a 63-shot plan has 35 crowd shots.
const notedCrowdCaps = new Set();

// Effective prop state for this sentence: set default ->
// living-world propStateAt(line) -> sentence propStates.
// A state the story sets (fountain stops, sky turns red) stays
// set afterwards — props remember their state across beats
// (HIDUP rule 6). Stored on the scene for poseScene/renderFrame.
// Named resolveScenePropStates (not resolvePropStates) because
// the exported resolvePropStates(sentence) above is the
// plan+defaults-only resolver used by effectiveSet; this one
// additionally folds in the per-line living-world rule (clock
// hands, fountain/wind/birds by line) and the set object.
function resolveScenePropStates(sentence, set) {
  const line = sentence.line ?? sentence.id ?? 1;
  const fromWorld = propStateAt(set.id, line);
  const merged = {
    ...(PROP_STATE_DEFAULTS[set.id] || {}),
    fountain: fromWorld.fountain,
    lights: fromWorld.lights,
    sky: fromWorld.sky,
    wind: fromWorld.wind,
    birds: fromWorld.birds,
    clockHour: fromWorld.clockHour,
    clockMinute: fromWorld.clockMinute,
    ...(sentence.propStates || {}),
  };
  return merged;
}

function buildSentenceScene(plan, sentence, opts) {
  const set = getSet(sentence.set);
  const scene = new THREE.Scene();
  scene.userData.set = set;
  scene.userData.sentence = sentence;
  scene.userData.propStates = resolveScenePropStates(sentence, set);
  const propStates = scene.userData.propStates;

  // Real three.js lights (they drive the shading step below).
  for (const l of set.lights || []) {
    if (l.type === 'ambient') scene.add(new THREE.AmbientLight(new THREE.Color(l.color), l.intensity));
    else if (l.type === 'directional') {
      const d = new THREE.DirectionalLight(new THREE.Color(l.color), l.intensity);
      d.position.set(...(l.position || [8, 14, 6]));
      scene.add(d);
      scene.userData.sunDir = new THREE.Vector3(...(l.position || [8, 14, 6])).normalize();
      scene.userData.sunIntensity = l.intensity;
    } else if (l.type === 'point') {
      const p = new THREE.PointLight(new THREE.Color(l.color), l.intensity, l.distance || 10);
      p.position.set(...(l.position || [0, 3, 0]));
      scene.add(p);
    }
  }
  // One warm light per character, as the formula asks: a small
  // point light riding just above each character's head.
  scene.userData.charLights = [];

  // Ground: one thin box, the set's stone colour.
  const [gw, gz] = set.ground.size || [28, 28];
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(gw, 0.2, gz),
    new THREE.MeshStandardMaterial({ color: set.ground.color, roughness: 0.95 }),
  );
  ground.position.set(0, -0.1, 0);
  ground.name = 'ground';
  scene.add(ground);

  // Set props (same placements in every mood — the button is
  // always at (0,0,0); only the lighting changes). Prop-state
  // continuity: the fountain runs iff the effective state says
  // so (set default -> line -> sentence propStates), the clock
  // hands move forward only (5:55 -> 5:59 -> 6:00), and a
  // pressed button stays pressed (see sentence.propStates).
  let lampIndex = 0;
  for (const placement of set.props || []) {
    try {
      const opts = { ...(placement.opts || {}) };
      if (placement.prop === 'fountain') opts.running = propStates.fountain !== 'stopped';
      if (placement.prop === 'clock-tower') { opts.hour = propStates.clockHour; opts.minute = propStates.clockMinute; }
      const spec = buildProp(placement.prop, opts);
      const group = buildPropGroup(THREE, spec);
      group.position.set(...(placement.position || [0, 0, 0]));
      group.rotation.y = placement.rotationY || 0;
      if (placement.prop === 'street-lamp') {
        // Each lamp's glow sphere gets its own material instance
        // (buildPropGroup builds fresh materials per prop), so
        // poseScene can dim one lamp at a time for the flicker
        // without dimming the others or the house windows.
        group.traverse((m) => {
          if (m.isMesh && meshColor(m) === '#ffe9a8') group.userData.glowMesh = m;
        });
        group.userData.lampIndex = lampIndex++;
      }
      if (placement.prop === 'bird') {
        group.userData.basePosition = group.position.clone();
        group.userData.birdSeed = Math.abs(Math.sin(group.position.x * 12.9 + group.position.z * 78.2)) * 20;
      }
      if (sentence.propStates?.button === 'pressed' && placement.prop === 'red-button-pole') {
        // The dome sinks: every red button mesh drops 0.1m.
        group.traverse((m) => {
          if (m.isMesh && meshColor(m) === '#d21f2b') m.position.y -= 0.1;
        });
      }
      scene.add(group);
    } catch (e) {
      console.warn(`  [warn] prop '${placement.prop}' skipped: ${e.message}`);
    }
  }

  // Characters + crowd.
  scene.userData.characters = [];
  const placeCharacter = (spec, placement) => {
    const group = buildCharacterGroup(THREE, spec);
    group.position.set(...(placement.position || [0, 0, 0]));
    group.rotation.y = placement.rotationY || 0;
    group.userData.basePosition = group.position.clone();
    group.userData.baseRotationY = group.rotation.y;
    // Remember each mesh's base transform so poses reset cleanly.
    group.userData.baseMeshes = {};
    group.traverse((m) => {
      if (m.isMesh) {
        group.userData.baseMeshes[m.name] = {
          position: m.position.clone(), rotation: m.rotation.clone(),
        };
      }
    });
    const light = new THREE.PointLight(new THREE.Color('#ffe9c8'), 2.5, 4);
    light.position.set(placement.position[0], 1.8, placement.position[2] + 0.8);
    scene.add(light);
    scene.userData.charLights.push(light);
    scene.add(group);
    scene.userData.characters.push({ group, spec, placement });
    return group;
  };

  for (const c of sentence.characters || []) {
    const { def } = resolveCharacterDef(plan, c);
    const spec = buildCharacter({ ...def, face: c.face || sentence.face || def.face || 'neutral' });
    placeCharacter(spec, c);
  }
  if (sentence.crowd && (sentence.crowd.count || 0) > 0) {
    // Cap: assets/sets.mjs CROWD (default 200, hard cap 200).
    // --crowd-max overrides the default per run but never exceeds
    // the hard cap — the square only holds 200 in the layout arc.
    const max = Math.min(opts.crowdMax ?? CROWD.defaultMax, CROWD.maxVisible);
    const count = Math.min(sentence.crowd.count, max);
    const variants = buildCrowd(CROWD.variants);
    // A hero standing in front of the crowd arc (Mia walking to
    // the button) has the arc's centre members directly behind her
    // head from a south camera, and their faces tile over hers.
    // In person shots (low/close/medium) leave a 2 m lane behind
    // the first named character so her head reads clean; wide
    // shots keep the full wall — it reads fine at that distance.
    const lanePresets = ['low', 'close', 'closeHands', 'medium'];
    const heroPos = lanePresets.includes(sentence.camera?.preset)
      ? (sentence.characters || [])[0]?.position : null;
    // The fountainClose camera sits 7 m south of the fountain
    // looking north, and the crowd arc passes right across that
    // sightline: in a fountainClose shot the fountain hid behind
    // a wall of people (measured 2026-12-10: frame 1335 showed
    // crowd faces and a house roof, no fountain at all). Keep a
    // 1.3 m corridor clear on the camera–fountain axis, only in
    // fountainClose shots — the same lane idea as the hero lane.
    const fountainSpot = (set.props || []).find((p) => p.prop === 'fountain');
    const fountainClose = (sentence.camera?.preset) === 'fountainClose' && fountainSpot;
    // Shoulder-to-shoulder arc (assets/characters.mjs
    // layoutCrowd): rows grow with the radius, so 200 people fit
    // on the square instead of needing 20 rows out past the tower.
    const spots = layoutCrowd(count);
    let placed = 0;
    for (let i = 0; i < spots.length; i++) {
      const { position: [x, , z], rotationY } = spots[i];
      if (heroPos && Math.abs(x - heroPos[0]) < 1.0 && z < heroPos[2]) continue;
      if (fountainClose && Math.abs(x - fountainSpot.position[0]) < 1.3
        && z > fountainSpot.position[2] - 0.5 && z < fountainSpot.position[2] + 4.5) continue;
      const spec = variants[i % variants.length];
      const g = placeCharacter(spec, {
        position: [x, 0, z], rotationY,
      });
      g.userData.crowdFace = sentence.crowd.face || 'worried';
      g.userData.crowdIndex = i;
      placed++;
    }
    // Exact counts, on the scene for analyseShot / the manifest:
    // spoken = what the story says, rendered = members actually
    // placed (lane skips in person shots remove a few), cap = the
    // --crowd-max / CROWD cap in force.
    scene.userData.crowd = { spoken: sentence.crowd.count, rendered: placed, cap: max };
    if (sentence.crowd.count > max && !notedCrowdCaps.has(`${sentence.crowd.count}>${max}`)) {
      notedCrowdCaps.add(`${sentence.crowd.count}>${max}`);
      console.log(`  [note] crowd ${sentence.crowd.count} in story, rendering ${placed} placed (cap ${max})`);
    }
  }
  return scene;
}

// ---------------------------------------------------------------------------
// Poses — small, physical, one action per character per shot.
// Meshes rotate about their own centre (blocky style); the move
// is deliberately simple so it reads at 1080x1920.
// ---------------------------------------------------------------------------
function applyPose(entry, t, sentence) {
  const { group, placement } = entry;
  const phase = t - sentence.start;
  // Reset to base transforms first.
  group.traverse((m) => {
    const base = group.userData.baseMeshes?.[m.name];
    if (m.isMesh && base) { m.position.copy(base.position); m.rotation.copy(base.rotation); }
  });
  group.position.copy(group.userData.basePosition);
  group.scale.set(1, 1, 1);
  const mesh = (name) => group.getObjectByName(name);
  // P8: arms rotate about their own centre by default, so a raised
  // arm swings away from the shoulder and reads as a detached
  // plank. Pivot an arm about its top (shoulder) end instead: after
  // setting the rotation, move the mesh so its top stays at the
  // rest top position.
  const pivotArm = (arm) => {
    if (!arm) return;
    const h = arm.geometry?.parameters?.height || 0.4;
    const top = new THREE.Vector3(arm.position.x, arm.position.y + h / 2, arm.position.z);
    const up = new THREE.Vector3(0, h / 2, 0).applyEuler(arm.rotation);
    arm.position.set(top.x - up.x, top.y - up.y, top.z - up.z);
  };
  const actionText = String(placement.action || sentence.action || 'idle').toLowerCase();
  const action = mapAction(placement.action || sentence.action || 'idle');
  const bob = Math.sin(phase * 2.2) * 0.02; // idle breathing (was 0.012 — too small to read as motion between word changes; see the frozen-shot note at the breathing camera)
  // Sitting: hips rest on the seat (top y = 0.49), so the drop is
  // hip height minus seat height — proportional to the character.
  // The old fixed -0.32 sank Mia (hip 0.43 m) 0.32 m into the
  // bench, so the backrest slats crossed her face.
  const sitDrop = Math.max(0, (entry.spec.anchors?.hipY ?? 0.6) - 0.49);
  const sitBody = () => {
    const ll = mesh('leftLeg'); const rl = mesh('rightLeg');
    if (ll) ll.rotation.x = -1.35;
    if (rl) rl.rotation.x = -1.35;
    group.position.y = -sitDrop;
  };
  if (actionText.includes('sit') && actionText.includes('wav')) {
    // Sitting wave (Mia on the bench, waving at the button): the
    // seated base with the waving arm. One action per shot cannot
    // express this, so the combination is a pose of its own.
    sitBody();
    const arm = mesh('rightArm');
    if (arm) { arm.rotation.z = -2.3 + Math.sin(phase * 6) * 0.25; arm.rotation.x = -0.2; pivotArm(arm); }
  } else if (action === 'wave') {
    const arm = mesh('rightArm');
    if (arm) { arm.rotation.z = -2.3 + Math.sin(phase * 6) * 0.25; arm.rotation.x = -0.2; pivotArm(arm); } // the wave moves
    group.position.y = bob;
  } else if (action === 'walk') {
    const s = Math.sin(phase * 7);
    const ll = mesh('leftLeg'); const rl = mesh('rightLeg');
    const la = mesh('leftArm'); const ra = mesh('rightArm');
    if (ll) ll.rotation.x = s * 0.45;
    if (rl) rl.rotation.x = -s * 0.45;
    if (la) la.rotation.x = -s * 0.3;
    if (ra) ra.rotation.x = s * 0.3;
    group.position.y = Math.abs(Math.cos(phase * 7)) * 0.02;
    // Walk forward a little within the shot, if the plan says so.
    if (placement.walkTo) {
      const k = Math.min(1, phase / Math.max(0.1, (sentence.end - sentence.start)));
      group.position.x = group.userData.basePosition.x + (placement.walkTo[0] - group.userData.basePosition.x) * k;
      group.position.z = group.userData.basePosition.z + (placement.walkTo[2] - group.userData.basePosition.z) * k;
    }
  } else if (action === 'sit') {
    sitBody();
  } else if (action === 'reach') {
    // Reach for the button, not at the viewer: the character
    // faces the camera (south) and the button stands to their
    // right (west), so the right arm raises sideways-up toward
    // it (rotation.z, like the wave/gasp sideways raises — the
    // sign is load-bearing: -1.9 points the hand west-up at the
    // button, +1.9 points it east-up away from it, verified by
    // rendering both, 2026-12-10). The old rotation.x = -1.5
    // swung the arm straight at the camera and foreshortened it
    // to a stub — the reach never read (shot 60, 2026-12-10).
    const arm = mesh('rightArm');
    if (arm) { arm.rotation.z = -1.9; arm.rotation.x = -0.2; pivotArm(arm); }
    group.position.y = bob;
  } else if (action === 'kneel') {
    group.scale.y = 0.68;
    const ll = mesh('leftLeg'); const rl = mesh('rightLeg');
    if (ll) ll.rotation.x = -1.2;
    if (rl) rl.rotation.x = -0.4;
    group.position.y = -0.05;
  } else if (action === 'gasp') {
    const la = mesh('leftArm'); const ra = mesh('rightArm');
    if (la) { la.rotation.z = 0.9; pivotArm(la); }
    if (ra) { ra.rotation.z = -0.9; pivotArm(ra); }
  } else if (action === 'count') {
    const arm = mesh('rightArm');
    if (arm) { arm.rotation.x = -1.1; pivotArm(arm); }
    group.position.y = bob;
  } else {
    group.position.y = bob; // idle
  }
  // HIDUP ambient motion: the crowd never stands perfectly still.
  if (group.userData.crowdIndex !== undefined) {
    group.position.x += Math.sin(phase * 0.9 + group.userData.crowdIndex * 1.3) * 0.02;
  }
}

// HIDUP: pose every character in a scene for one frame, resolve
// faces (hero first, everyone else reacts 0.2s later), sway trees.
export function poseScene(scene, sentence, t) {
  const heroId = sentence.characters?.[0] ? (sentence.characters[0].character || sentence.characters[0].id) : null;
  for (const entry of scene.userData.characters) {
    applyPose(entry, t, sentence);
    const placement = entry.placement;
    const isCrowd = entry.group.userData.crowdFace !== undefined;
    let face = 'neutral';
    if (isCrowd) {
      const spread = (entry.group.userData.crowdIndex || 0) * 0.03;
      face = sentence.crowd?.face || entry.group.userData.crowdFace;
      if (sentence.crowd?.faceChanges) {
        for (const fc of sentence.crowd.faceChanges) if (t >= fc.at + spread) face = fc.face;
      }
    } else {
      // Reaction delay: non-hero characters change face 0.2s after
      // the hero does — reactions lag, they never fire in unison.
      const isHero = (placement.character || placement.id) === heroId;
      face = faceAt({ ...placement, face: placement.face || sentence.face || 'neutral' }, t, isHero ? 0 : 0.2);
    }
    entry.group.userData.currentFace = face;
  }
  const propStates = scene.userData.propStates || {};
  scene.traverse((obj) => {
    if (!obj.isGroup) return;
    const propName = obj.userData.propSpec?.name;
    if (propName === 'tree') {
      // Wind: trees sway ±2° while it blows, and go dead still
      // when the story says the wind stops (line 22).
      obj.rotation.z = propStates.wind === 'stopped' ? 0 : Math.sin(t * 0.8 + obj.position.x) * 0.02;
    } else if (propName === 'bird') {
      // Birds drift across the sky as a slow oscillation (±3.5 m
      // around their placed centre, 0.15 rad/s, seeded phase) —
      // never a sawtooth loop: a 20 m loop walks a bird out of
      // the 9:16 frame within a second and teleports it back.
      // When the story says the birds stop they hang frozen
      // mid-air. Night/red-sky sets have no birds at all — they
      // are gone, not frozen.
      if (propStates.birds === 'stopped') {
        obj.position.x = obj.userData.basePosition.x;
      } else {
        obj.position.x = obj.userData.basePosition.x
          + Math.sin(t * 0.15 + (obj.userData.birdSeed || 0)) * 3.5;
      }
    } else if (propName === 'street-lamp' && obj.userData.glowMesh) {
      // Lights: on, off, or flicker — one street at a time.
      // Each lamp's glow material is its own instance (see
      // buildSentenceScene), so dimming one never dims the others.
      let factor = 1;
      if (propStates.lights === 'off') factor = 0;
      else if (propStates.lights === 'flicker') {
        factor = lampFlickerFactor(obj.userData.lampIndex || 0, t, sentence.start);
      }
      obj.userData.glowMesh.material.color.set(lampGlowColor(factor));
    }
  });
  scene.updateMatrixWorld(true);
}

// Subject for a person preset: the character's head (body centre
// for `low`, so feet stay in frame), plus the minimum camera
// standoff for that preset. Presets are defined against the button
// origin, but characters stand ~2 units in front of it — aiming at
// the subject without moving the camera put the lens inside the
// subject's head (QA B4: brown screen, giant clipped sign,
// floating head).
const PERSON_PRESETS = ['medium', 'close', 'closeHands', 'low'];
const MIN_STANDOFF = {
  // Measured to the head centre; the face plane sits ~0.2 m
  // closer, so 1.9 m keeps even the tallest head (0.42 m) under
  // lint's 60%-of-frame error at a 50 mm lens.
  close: 1.9, medium: 2.3, low: 4.0, // low is 4.0 so a crowd standing behind the hero reads as a crowd, not a wall of giant faces looming over her head
  // closeHands aims at the hands, not the head: at 50 mm the
  // horizontal coverage is ~0.27 m per metre of distance, and
  // both gloves (outer edge at ±0.49 m for an adult) need ~1.3 m
  // of coverage for a comfortable margin, so 4.8 m. At 1.9 m the
  // hands sat below the frame (shot 11: the mayor's face and a
  // sliver of glove at the bottom edge); at 3.3 m they were
  // clipped at the frame edges; at 4.3 m with the old sideways
  // preset they still touched the edges (2026-12-10).
  closeHands: 4.8,
  // `signClose` must fit the whole 1.35 m board in a 9:16 frame:
  // at a 50 mm lens the horizontal coverage is only
  // 2 * dist * tan(13.5°) * 9/16 ≈ 0.27 * dist, so 3.6 m showed
  // 0.97 m of board and the text clipped on both sides. 6.5 m
  // covers 1.76 m — the board reads whole.
  signClose: 6.5, fountainClose: 7.0, towerClose: 6.5,
  pushIn: 2.5, fastPush: 2.0, slowCreep: 3.0, drift: 3.0,
  wide: 6, wideHigh: 6,
};
function personSubject(entry, presetName) {
  const headTop = entry.spec.anchors?.headTop || 1.7;
  const p = entry.group.position;
  // `low` frames the whole body from the feet up; `closeHands`
  // frames the hands — the gloves, the reaching hand. Aiming at
  // the head (the old behaviour) put the hands below the frame:
  // shot 11 was a close-up of the mayor's worried face with a
  // sliver of glove at the bottom edge (2026-12-10). Every other
  // person preset frames the head.
  const y = presetName === 'low' ? Math.max(0.5, headTop * 0.45)
    : presetName === 'closeHands' ? (entry.spec.anchors?.handY ?? headTop * 0.5)
    : headTop * 0.82;
  return { pos: [p.x, y, p.z], minDist: MIN_STANDOFF[presetName] || 2.0, person: true };
}
function placeSubject(setId, presetName) {
  const set = getSet(setId);
  const find = (name) => (set.props || []).find((p) => p.prop === name);
  if (presetName === 'signClose') {
    const s = find('sign');
    const [x, , z] = s ? s.position : [-1.3, 0, 2.6];
    return { pos: [x, 1.5, z], minDist: MIN_STANDOFF.signClose, person: false };
  }
  if (presetName === 'fountainClose') {
    const s = find('fountain');
    const [x, , z] = s ? s.position : [6.5, 0, -4];
    return { pos: [x, 1.0, z], minDist: MIN_STANDOFF.fountainClose, person: false };
  }
  if (presetName === 'towerClose') {
    const s = find('clock-tower');
    const [x, , z] = s ? s.position : [0, 0, -11];
    return { pos: [x, 6.5, z], minDist: MIN_STANDOFF.towerClose, person: false };
  }
  return null;
}

// One camera per shot. `lensMm` (or the shot-size lens table) sets
// the field of view; `move` is the only motion allowed. HIDUP
// breathing camera: a tiny sinusoidal drift rides on every shot.
export function setupShotCamera(scene, sentence, t, W, H) {
  const camSpec = typeof sentence.camera === 'string'
    ? { preset: sentence.camera } : { ...sentence.camera };
  const preset = getCameraPreset(sentence.set, camSpec.preset || 'wide');
  const lensMm = camSpec.lensMm || camSpec.lens || LENS_BY_SHOT[camSpec.preset || 'wide'];
  const fov = lensMm ? lensToFov(lensMm) : (camSpec.fov || preset.fov || 45);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 100);
  const progress = Math.max(0, Math.min(1, (t - sentence.start) / Math.max(0.01, sentence.end - sentence.start)));
  const move = camSpec.move || preset.move || 'static';
  const moveEnd = camSpec.moveEnd || preset.moveEnd || preset.position;
  let k = progress;
  if (move === 'push-in') k = progress * progress * (3 - 2 * progress);
  else if (move === 'fast-push') k = Math.min(1, progress * 2.2);
  else if (move === 'slow-creep') k = progress * 0.35;
  else if (move === 'drift') k = progress;
  else if (move === 'whip') k = progress < 0.25 ? progress * 2.8 : 0.7 + (progress - 0.25) * 0.4;
  else k = 0;
  const presetName = camSpec.preset || 'wide';
  // Who/what this shot is about. An explicit targetCharacter wins;
  // person presets fall back to the first named character; place
  // presets (sign/fountain/tower) frame the prop, not the button.
  // An explicit `target` keeps its old meaning: a place framing.
  let subject = null;
  let subjectEntry = null;
  if (!camSpec.target) {
    const findEntry = (id) => scene.userData.characters.find((e) => (e.placement.character || e.placement.id) === id);
    if (camSpec.targetCharacter) {
      subjectEntry = findEntry(camSpec.targetCharacter);
      if (subjectEntry) subject = personSubject(subjectEntry, presetName);
    }
    if (!subject && PERSON_PRESETS.includes(presetName)) {
      subjectEntry = scene.userData.characters.find((e) => e.group.userData.crowdFace === undefined);
      if (subjectEntry) subject = personSubject(subjectEntry, presetName);
    }
    if (!subject && ['signClose', 'fountainClose', 'towerClose'].includes(presetName)) {
      subject = placeSubject(sentence.set, presetName);
    }
  }
  // Two-shot: a medium framing two named characters pulls back so
  // both fit (QA: the stranger's medium had Mia half out of
  // frame — 1.23 m of horizontal coverage for two people 0.7 m
  // apart). Close-ups stay on the subject; medium is the
  // two-shot size. The pull-back is sized on BOTH axes: the old
  // width-only formula (spread + 0.9) left the 1.9 m stranger
  // filling ~67% of frame height as a near-black slab while Mia
  // (1.2 m) was dwarfed (S53, 2026-12-10). The taller body must
  // also fit inside ~58% of frame height, so the distance is the
  // larger of the width need and the height need. A kneeling
  // character counts at 0.68x height (the kneel pose's scale.y).
  let twoShot = null;
  if (subject && subject.person && presetName === 'medium' && subjectEntry) {
    const other = scene.userData.characters.find((e) => e.group.userData.crowdFace === undefined && e !== subjectEntry);
    if (other) {
      const s2 = personSubject(other, presetName);
      const spread = Math.hypot(s2.pos[0] - subject.pos[0], s2.pos[2] - subject.pos[2]);
      const needW = (spread + 0.9) / (2 * Math.tan((fov * Math.PI) / 360) * (W / H));
      const effH = (e) => {
        const h = e.spec.anchors?.headTop || 1.7;
        const act = mapAction(e.placement.action || '');
        return act === 'kneel' ? h * 0.68 : h;
      };
      const tallerH = Math.max(effH(subjectEntry), effH(other));
      const needH = (tallerH / 0.58) / (2 * Math.tan((fov * Math.PI) / 360));
      twoShot = {
        pos: [(subject.pos[0] + s2.pos[0]) / 2, (subject.pos[1] + s2.pos[1]) / 2, (subject.pos[2] + s2.pos[2]) / 2],
        minDist: Math.max(needW, needH),
      };
    }
  }
  let target = twoShot ? twoShot.pos : (subject ? subject.pos : (camSpec.target || preset.target || [0, 1.2, 0]));
  const presetPos = camSpec.position || preset.position;
  const presetTarget = camSpec.target || preset.target || [0, 1.2, 0];
  let camPos;
  if (subject && !camSpec.position) {
    // Re-anchor the preset to the subject, preserving the preset's
    // framing scale: the camera keeps the preset's distance to its
    // target, minus how far the subject sits in front of that
    // target along the viewing direction. The old code kept the
    // preset's absolute position and only re-aimed, so for a
    // subject at [1.5, 0, 2] the closeHands camera ended up
    // behind the subject (back to camera, head 64% of frame).
    const viewDir = new THREE.Vector3(presetPos[0] - presetTarget[0], presetPos[1] - presetTarget[1], presetPos[2] - presetTarget[2]);
    const startDist = viewDir.length();
    viewDir.divideScalar(startDist || 1);
    const endDist = new THREE.Vector3(moveEnd[0] - presetTarget[0], moveEnd[1] - presetTarget[1], moveEnd[2] - presetTarget[2]).length();
    const along = (target[0] - presetTarget[0]) * viewDir.x + (target[1] - presetTarget[1]) * viewDir.y + (target[2] - presetTarget[2]) * viewDir.z;
    const dist = Math.max(subject.minDist, twoShot ? twoShot.minDist : 0, (startDist + (endDist - startDist) * k) - along);
    camPos = [target[0] + viewDir.x * dist, target[1] + viewDir.y * dist, target[2] + viewDir.z * dist];
  } else {
    camPos = presetPos.map((v, i) => v + (moveEnd[i] - v) * k);
    if (subject) {
      // Explicit camera position: enforce the standoff along the
      // preset's viewing direction instead.
      const dir = new THREE.Vector3(camPos[0] - target[0], camPos[1] - target[1], camPos[2] - target[2]);
      let len = dir.length();
      if (len < 0.05) { dir.set(0, 0.15, 1); len = dir.length(); }
      dir.divideScalar(len);
      if (len < subject.minDist) {
        camPos = [target[0] + dir.x * subject.minDist, target[1] + dir.y * subject.minDist, target[2] + dir.z * subject.minDist];
      }
    }
  }
  // P2: the button sits on the hero's head when the hero stands on
  // the button axis between camera and pole. Step the camera
  // sideways so the pole reads beside the head, not through it.
  if (subject && subject.person && !twoShot && Math.abs(subject.pos[0]) < 0.7 && PERSON_PRESETS.includes(presetName)) {
    camPos[0] += 0.9;
  }
  // Never place the camera inside a character (any shot, any
  // preset): keep >= 0.9 m from every character's body centre.
  for (const e of scene.userData.characters) {
    const c = e.group.position;
    const centre = new THREE.Vector3(c.x, (e.spec.anchors?.headTop || 1.7) * 0.5, c.z);
    const d = new THREE.Vector3(camPos[0], camPos[1], camPos[2]).sub(centre);
    const dl = d.length();
    if (dl < 0.9 && dl > 0.001) {
      d.divideScalar(dl).multiplyScalar(0.9);
      camPos = [centre.x + d.x, centre.y + d.y, centre.z + d.z];
    }
  }
  if (camPos[1] < 0.3) camPos[1] = 0.3; // never under the floor
  // HIDUP breathing camera (assets/living-world.mjs cameraBreath):
  // ±0.10 m lateral / ±0.05 m vertical. The old inline ±0.03 m was
  // too small to register on QA's 54x96 downsampled frozen check —
  // measured 2026-12-10, the 0.5 s lag diff between word changes
  // was 0.26-0.29, under the 0.5 threshold, so static wide shots
  // read as frozen. ±0.10 m moves ~15 px at 1080x1920 over 0.5 s:
  // a gentle handheld feel, not a shake.
  const breath = cameraBreath(t);
  camPos[0] += breath.x;
  camPos[1] += breath.y;
  camera.position.set(...camPos);
  camera.lookAt(new THREE.Vector3(...target));
  camera.updateMatrixWorld(true);
  return { camera, camSpec, preset, fov, move };
}

// ---------------------------------------------------------------------------
// Rasteriser — project three.js meshes to the 2D canvas.
// Each mesh contributes shaded polygons (boxes: 6 quads; cylinders:
// side quads + caps; cones: side triangles + base; spheres: one
// shaded ellipse). Polygons are painter-sorted far -> near and
// Lambert-shaded from the set's directional light + ambient.
// ---------------------------------------------------------------------------
function meshColor(mesh) {
  const m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const c = m?.color;
  if (!c) return '#888888';
  return `#${c.getHexString()}`;
}

function localPolygons(mesh) {
  const geo = mesh.geometry;
  const p = geo.parameters || {};
  const polys = []; // { pts: [[x,y,z]...], kind: 'poly' }
  const ellipses = []; // { center: [x,y,z], radii: [rx,ry,rz] }
  if (geo.type === 'BoxGeometry') {
    const [w, h, d] = [p.width, p.height, p.depth];
    const x = w / 2, y = h / 2, z = d / 2;
    const c = [
      [-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z],
      [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z],
    ];
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]];
    for (const f of faces) polys.push({ pts: f.map((i) => c[i]) });
  } else if (geo.type === 'CylinderGeometry') {
    const N = 12;
    const top = [], bot = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      top.push([Math.sin(a) * p.radiusTop, p.height / 2, Math.cos(a) * p.radiusTop]);
      bot.push([Math.sin(a) * p.radiusBottom, -p.height / 2, Math.cos(a) * p.radiusBottom]);
    }
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      polys.push({ pts: [bot[i], bot[j], top[j], top[i]] });
    }
    polys.push({ pts: [...top].reverse() });
    polys.push({ pts: [...bot] });
  } else if (geo.type === 'ConeGeometry') {
    const N = 10;
    const base = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      base.push([Math.sin(a) * p.radius, -p.height / 2, Math.cos(a) * p.radius]);
    }
    const apex = [0, p.height / 2, 0];
    for (let i = 0; i < N; i++) polys.push({ pts: [apex, base[i], base[(i + 1) % N]] });
    polys.push({ pts: [...base] });
  } else if (geo.type === 'SphereGeometry') {
    // One shaded ellipse, sized from the geometry bounding box
    // (handles the squashed button dome: geometry.scale is baked in).
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox;
    ellipses.push({
      center: [0, 0, 0],
      radii: [(bb.max.x - bb.min.x) / 2, (bb.max.y - bb.min.y) / 2, (bb.max.z - bb.min.z) / 2],
    });
  } else {
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const [w, h, d] = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
    const cx = (bb.max.x + bb.min.x) / 2, cy = (bb.max.y + bb.min.y) / 2, cz = (bb.max.z + bb.min.z) / 2;
    const x = w / 2, y = h / 2, z = d / 2;
    const c = [[cx - x, cy - y, cz - z], [cx + x, cy - y, cz - z], [cx + x, cy + y, cz - z], [cx - x, cy + y, cz - z],
      [cx - x, cy - y, cz + z], [cx + x, cy - y, cz + z], [cx + x, cy + y, cz + z], [cx - x, cy + y, cz + z]];
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]];
    for (const f of faces) polys.push({ pts: f.map((i) => c[i]) });
  }
  return { polys, ellipses };
}

function projectPoint(v3, camera, W, H) {
  const cs = v3.clone().applyMatrix4(camera.matrixWorldInverse);
  if (cs.z > -0.05) return null; // behind the camera
  const ndc = v3.clone().project(camera);
  return { x: ((ndc.x + 1) / 2) * W, y: ((1 - ndc.y) / 2) * H, depth: -cs.z };
}

// Clip a polygon (view-space points, z negative in front) to the
// near plane, Sutherland–Hodgman. Without this, any polygon with
// a corner behind the camera was dropped whole — and the 28 m
// ground box straddles every camera, so the ground NEVER rendered
// and every character's feet stood on sky (measured 2026-12-10:
// the wide frame's lower half is sky gradient, not stone).
// Clipping keeps the in-front part of the polygon.
function clipNearPlane(pts, near = 0.1) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const aIn = a.z <= -near, bIn = b.z <= -near;
    if (aIn) out.push(a);
    if (aIn !== bIn) {
      const k = (-near - a.z) / (b.z - a.z);
      out.push(new THREE.Vector3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, -near));
    }
  }
  return out;
}

// Project a view-space point (already through matrixWorldInverse).
function projectViewPoint(v3, camera, W, H) {
  if (v3.z > -0.05) return null; // behind the camera
  const ndc = v3.clone().applyMatrix4(camera.projectionMatrix);
  return { x: ((ndc.x + 1) / 2) * W, y: ((1 - ndc.y) / 2) * H, depth: -v3.z };
}

function drawSky(ctx, set, W, H, t, moodOverride) {
  // The sky turns red on Mia reaching out (line 29): the sentence
  // propStates.sky drives the sky colour, so the red sky is a
  // world state, not a filter. 'red' is the prop-state name for
  // the 'red-sky' set mood.
  const mood = moodOverride === 'red' ? 'red-sky' : moodOverride || set.mood || 'day';
  let top, bottom;
  if (mood === 'night') { top = '#0d1526'; bottom = '#27355c'; }
  else if (mood === 'red-sky') { top = '#b01a1a'; bottom = '#ff8a5c'; }
  else { top = '#6db9f2'; bottom = '#dff3ff'; }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (mood === 'night') {
    // Stars + moon, deterministic so they do not twinkle between frames.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) {
      const x = ((i * 173 + 41) % 1000) / 1000 * W;
      const y = ((i * 97 + 13) % 1000) / 1000 * H * 0.45;
      ctx.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ead0';
    // Moon at H*0.09 (not 0.12): the house roof at [9,0,-6] cuts the
    // moon in fountainClose when it sits lower (final-render f1234).
    ctx.beginPath(); ctx.arc(W * 0.8, H * 0.09, 46, 0, Math.PI * 2); ctx.fill();
  } else if (mood === 'day') {
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath(); ctx.arc(W * 0.78, H * 0.11, 52, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#ff2a1a';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.10, 64, 0, Math.PI * 2); ctx.fill();
  }
}

// Face image cache: one 256px canvas per (face, skin, blink).
const faceCanvasCache = new Map();
function faceCanvas(faceName, skin, blink = false) {
  const key = `${faceName}|${skin}|${blink ? 'blink' : 'open'}`;
  if (faceCanvasCache.has(key)) return faceCanvasCache.get(key);
  const c = createCanvas(256, 256);
  const ctx = c.getContext('2d');
  drawFace(ctx, faceName, 256, 256, { skin });
  if (blink) {
    // Paint the eyes shut: skin over the eye, then a closed line.
    const spec = faceFor(faceName);
    if (spec.eyes) {
      ctx.fillStyle = skin;
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const side of [spec.eyes.left, spec.eyes.right]) {
        const x = (side.u + 0.5) * 256, y = (0.5 - side.v) * 256;
        const w = side.w * 256;
        ctx.fillRect(x - w / 2 - 3, y - 16, w + 6, 32);
        ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
      }
    }
  }
  faceCanvasCache.set(key, c);
  return c;
}

// Map a square image onto a projected quad (affine approximation).
function drawImageOnQuad(ctx, img, quad) {
  // quad: [topLeft, topRight, bottomLeft] in screen px.
  const [p00, p10, p01] = quad;
  const a = (p10.x - p00.x) / 256, b = (p10.y - p00.y) / 256;
  const cc = (p01.x - p00.x) / 256, d = (p01.y - p00.y) / 256;
  if (![a, b, cc, d].every(Number.isFinite)) return;
  ctx.save();
  ctx.setTransform(a, b, cc, d, p00.x, p00.y);
  ctx.drawImage(img, 0, 0, 256, 256);
  ctx.restore();
}

function renderFrame(plan, sceneCache, sentence, t, W, H, opts = {}) {
  const set = getSet(sentence.set);
  // B1: the canvas is reused across frames when the caller passes
  // one in (renderStory does). A fresh @napi-rs/canvas per frame
  // holds a native RGBA buffer the JS GC cannot see, so 1861
  // frames leaked ~3.7 MB each until the kernel OOM-killed the run
  // at frame 1624. Reusing one canvas makes long renders flat.
  const canvas = opts.canvas || createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  let scene = sceneCache.get(sentence.id ?? sentence.start);
  if (!scene) {
    scene = buildSentenceScene(plan, sentence, opts);
    sceneCache.set(sentence.id ?? sentence.start, scene);
  }
  poseScene(scene, sentence, t); // poses, faces, HIDUP motion
  // The sky is drawn first (background), but its colour comes
  // from the scene's prop state — so the scene is built and
  // posed before the sky is painted, not after.
  drawSky(ctx, set, W, H, t, scene.userData.propStates?.sky);
  const { camera } = setupShotCamera(scene, sentence, t, W, H);

  // Lighting for the shading step (from the set's real lights).
  // The effective mood follows the prop state (red sky), not just
  // the set id, so a sky override re-lights the shading too.
  const effMood = scene.userData.propStates?.sky === 'red' ? 'red-sky'
    : scene.userData.propStates?.sky || set.mood;
  const sunDir = scene.userData.sunDir || new THREE.Vector3(0.4, 0.8, 0.3).normalize();
  const sunI = scene.userData.sunIntensity ?? 1.2;
  const ambient = effMood === 'night' ? 0.42 : effMood === 'red-sky' ? 0.55 : 0.62;
  const camPosV = camera.position.clone();

  // Collect drawable polygons + ellipses.
  const items = [];
  const tmp = new THREE.Vector3();
  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const color = meshColor(obj);
    const { polys, ellipses } = localPolygons(obj);
    const isCharPart = !!obj.parent?.userData?.characterSpec;
    for (const poly of polys) {
      const world = poly.pts.map(([x, y, z]) => tmp.set(x, y, z).clone().applyMatrix4(obj.matrixWorld));
      // Backface cull: skip faces pointing away from the camera.
      const a = world[0], b = world[1], c = world[2];
      const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
      const centre = world.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / world.length);
      if (n.dot(new THREE.Vector3().subVectors(camPosV, centre)) <= 0.01) continue;
      // Clip to the near plane instead of dropping the polygon
      // when a corner is behind the camera (see clipNearPlane).
      const view = world.map((v) => v.clone().applyMatrix4(camera.matrixWorldInverse));
      const clipped = clipNearPlane(view);
      if (clipped.length < 3) continue;
      const proj = clipped.map((v) => projectViewPoint(v, camera, W, H));
      if (proj.some((p) => !p)) continue;
      // Depth: the FARTHEST projected point. The old average
      // depth made the ground plane (spanning 0.1–24 m) sort in
      // front of distant characters standing on it and paint over
      // their legs; the farthest point sorts the ground behind
      // everything standing on it — the correct painter's order
      // for a floor.
      const depth = Math.max(...proj.map((p) => p.depth));
      const lambert = Math.max(0, n.dot(sunDir));
      let factor = ambient + (sunI * 0.45) * lambert;
      if (isCharPart) factor += 0.10; // the warm light per character
      factor = Math.max(0.22, Math.min(1.12, factor));
      // Send Check: no flat world materials. World polygons get a
      // deterministic ±4% procedural variation (hash of the polygon
      // centre, so it never flickers between frames); character
      // identity colours stay exact. Downward faces pick up a
      // coloured bounce fill tinted by the ground.
      let bounceTint = null;
      if (!isCharPart) {
        const h = Math.abs(Math.sin(centre.x * 12.9898 + centre.y * 78.233 + centre.z * 37.719) * 43758.5453) % 1;
        factor *= 1 + (h - 0.5) * 0.08;
        if (n.y < -0.2) bounceTint = set.ground.color;
      }
      items.push({ kind: 'poly', pts: proj, color, factor, depth, warm: effMood === 'day' ? 1 : 0, bounceTint });
    }
    for (const el of ellipses) {
      const centreW = tmp.set(...el.center).clone().applyMatrix4(obj.matrixWorld);
      const pc = projectPoint(centreW, camera, W, H);
      if (!pc) continue;
      const px = projectPoint(centreW.clone().add(new THREE.Vector3(el.radii[0], 0, 0)), camera, W, H);
      const py = projectPoint(centreW.clone().add(new THREE.Vector3(0, el.radii[1], 0)), camera, W, H);
      if (!px || !py) continue;
      const rx = Math.max(1, Math.abs(px.x - pc.x));
      const ry = Math.max(1, Math.abs(py.y - pc.y));
      items.push({ kind: 'ellipse', x: pc.x, y: pc.y, rx, ry, color, factor: Math.max(0.3, Math.min(1.1, ambient + sunI * 0.35)), depth: pc.depth, warm: 0 });
    }
  });
  items.sort((a, b) => b.depth - a.depth); // far first
  for (const it of items) {
    ctx.fillStyle = shadeColor(it.color, it.factor, it.warm);
    if (it.bounceTint) {
      // Blend the shaded colour 15% toward the ground colour.
      const [r1, g1, b1] = hexToRgb(it.color).map((v) => v * it.factor);
      const [r2, g2, b2] = hexToRgb(it.bounceTint);
      const mix = (a, b) => Math.max(0, Math.min(255, Math.round(a * 0.85 + b * 0.15)));
      ctx.fillStyle = `rgb(${mix(r1, r2)},${mix(g1, g2)},${mix(b1, b2)})`;
    }
    if (it.kind === 'poly') {
      ctx.beginPath();
      ctx.moveTo(it.pts[0].x, it.pts[0].y);
      for (let i = 1; i < it.pts.length; i++) ctx.lineTo(it.pts[i].x, it.pts[i].y);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(it.x, it.y, it.rx, it.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Faces on head fronts + sign text, after the geometry.
  // Faces are drawn far -> near by head depth: without the sort,
  // a crowd member standing behind the hero painted their face
  // OVER the hero's (the face pass used build order, not depth).
  const faceDraws = [];  for (const entry of scene.userData.characters) {
    const head = entry.group.getObjectByName('head');
    if (!head) continue;
    const spec = entry.spec;
    const hw = spec.faceAnchor.width, hh = spec.faceAnchor.height;
    const corners = [
      [-hw / 2, hh / 2, spec.faceAnchor.z], [hw / 2, hh / 2, spec.faceAnchor.z],
      [-hw / 2, -hh / 2, spec.faceAnchor.z],
    ].map(([x, y, z]) => tmp.set(x, y, z).clone().applyMatrix4(head.matrixWorld));
    const proj = corners.map((v) => projectPoint(v, camera, W, H));
    if (proj.some((p) => !p)) continue;
    // Only draw if the face plane points at the camera.
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()));
    const centre = corners.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / 3);
    if (n.dot(new THREE.Vector3().subVectors(camPosV, centre)) <= 0.01) continue;
    const skin = entry.spec.parts.find((p) => p.name === 'head')?.color || '#f5cd30';
    faceDraws.push({
      depth: centre.distanceTo(camPosV),
      img: faceCanvas(entry.group.userData.currentFace || 'neutral', skin, isBlinking(entry, t)),
      quad: proj,
    });
  }
  // Occluders for the face pass: the face canvases are opaque
  // skin-coloured quads drawn after the 3D paint, so a face whose
  // head sits behind a nearer prop paints OVER that prop — the
  // final wide (shot 63) showed crowd faces over the sign board
  // and the sign text over those faces (2026-12-10). Each prop's
  // projected bounding box + depth is cheap (~10 props); a face
  // whose centre falls inside a nearer prop's box is skipped.
  // The depth test keeps far props (tower, houses) from hiding
  // faces, and the box test only fires where the prop actually
  // covers the face — the bench's box tops out below head
  // height, the lamps and pole are thin, so they rarely hide one.
  const faceOccluders = [];
  scene.traverse((obj) => {
    if (!obj.isGroup || !obj.userData.propSpec) return;
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    const corners = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      corners.push(projectPoint(new THREE.Vector3(x, y, z), camera, W, H));
    }
    if (corners.some((p) => !p)) return;
    const centre = new THREE.Vector3();
    box.getCenter(centre);
    faceOccluders.push({
      depth: centre.distanceTo(camPosV),
      x0: Math.min(...corners.map((p) => p.x)), x1: Math.max(...corners.map((p) => p.x)),
      y0: Math.min(...corners.map((p) => p.y)), y1: Math.max(...corners.map((p) => p.y)),
    });
  });
  faceDraws.sort((a, b) => b.depth - a.depth);
  for (const f of faceDraws) {
    const cx = (f.quad[0].x + f.quad[1].x + f.quad[2].x) / 3;
    const cy = (f.quad[0].y + f.quad[1].y + f.quad[2].y) / 3;
    if (faceOccluders.some((o) => o.depth < f.depth - 0.05 && cx > o.x0 && cx < o.x1 && cy > o.y0 && cy < o.y1)) continue;
    drawImageOnQuad(ctx, f.img, f.quad);
  }
  // Sign boards: draw the rule text on the white board face.
  scene.traverse((obj) => {
    if (!obj.isGroup || obj.userData.propSpec?.name !== 'sign') return;
    const layout = obj.userData.propSpec.textLayout;
    if (!layout) return;
    const w = layout.width, h = layout.height;
    const shifted = [[-w / 2, 1.5 + h / 2, 0.05], [w / 2, 1.5 + h / 2, 0.05], [-w / 2, 1.5 - h / 2, 0.05]]
      .map(([x, y, z]) => tmp.set(x, y, z).clone().applyMatrix4(obj.matrixWorld));
    const proj = shifted.map((v) => projectPoint(v, camera, W, H));
    if (proj.some((p) => !p)) return;
    const pxW = Math.hypot(proj[1].x - proj[0].x, proj[1].y - proj[0].y);
    const pxH = Math.hypot(proj[2].x - proj[0].x, proj[2].y - proj[0].y);
    if (pxW < 12 || pxH < 8) return;
    const cx = (proj[0].x + proj[1].x + proj[2].x) / 3 + (proj[1].x - proj[0].x) / 6;
    const cy = (proj[0].y + proj[1].y + proj[2].y) / 3;
    const angle = Math.atan2(proj[1].y - proj[0].y, proj[1].x - proj[0].x);
    // Occluders: characters standing between the camera and the
    // board. The text below is drawn in 2D after the 3D paint,
    // so without this it paints OVER anyone in front of the sign
    // — shot 13 drew "back." across the baker's face (2026-12-10).
    // A character occludes only if nearer than the board.
    const boardDepth = shifted.reduce((s, v) => s + v.distanceTo(camPosV), 0) / shifted.length;
    const occluders = [];
    for (const entry of scene.userData.characters) {
      const p = entry.group.position;
      const headTop = entry.spec.anchors?.headTop || 1.7;
      if (new THREE.Vector3(p.x, headTop * 0.5, p.z).distanceTo(camPosV) >= boardDepth - 0.05) continue;
      const pts = [
        [p.x - 0.35, 0, p.z], [p.x + 0.35, 0, p.z],
        [p.x - 0.35, headTop, p.z], [p.x + 0.35, headTop, p.z],
      ].map(([x, y, z]) => projectPoint(new THREE.Vector3(x, y, z), camera, W, H));
      if (pts.some((q) => !q)) continue;
      occluders.push({
        x0: Math.min(...pts.map((q) => q.x)), x1: Math.max(...pts.map((q) => q.x)),
        y0: Math.min(...pts.map((q) => q.y)), y1: Math.max(...pts.map((q) => q.y)),
      });
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = layout.color || '#1a1a1a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.max(8, (pxH / layout.lines.length) * 0.52);
    ctx.font = `700 ${fontSize}px ${CAPTION_FONT}, sans-serif`;
    layout.lines.forEach((line, i) => {
      const ly = (i - (layout.lines.length - 1) / 2) * fontSize * 1.25;
      // Skip a line a nearer character stands in front of — the
      // text would paint over their face or body. (The line rect
      // is axis-aligned in screen space; the sign is upright, so
      // its rotation is ~0 and the approximation holds.)
      const lw = ctx.measureText(line).width;
      const rect = { x0: cx - lw / 2, x1: cx + lw / 2, y0: cy + ly - fontSize * 0.62, y1: cy + ly + fontSize * 0.62 };
      if (occluders.some((o) => rect.x0 < o.x1 && rect.x1 > o.x0 && rect.y0 < o.y1 && rect.y1 > o.y0)) return;
      ctx.fillText(line, 0, ly);
    });
    ctx.restore();
  });

  // Captions: the current word, big, white with a black outline.
  // --no-captions (publish kit clean cover) skips them.
  const word = wordAt(sentence, t);
  if (word && !opts.noCaptions) {
    const size = Math.round(W * 0.115);
    ctx.font = `800 ${size}px ${CAPTION_FONT}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    const y = H * 0.82;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(6, size * 0.14);
    // D5: a one-letter word whose glyph is a narrow stem ("I")
    // draws in the serif font so it reads as a letter, not a bar
    // (see captionStyleFor above). The width is measured in the
    // caption font first; the style decision is shared with lint.
    const style = captionStyleFor(word, ctx.measureText(word).width, size);
    if (style.font !== CAPTION_FONT) ctx.font = `800 ${size}px ${style.font}, sans-serif`;
    ctx.save();
    if (style.scaleX !== 1) {
      ctx.translate(W / 2, y);
      ctx.scale(style.scaleX, 1);
      ctx.translate(-W / 2, -y);
    }
    ctx.strokeText(word, W / 2, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(word, W / 2, y);
    ctx.restore();
  }
  if (opts.debug) {
    ctx.font = `700 ${Math.round(W * 0.022)}px ${CAPTION_FONT}, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;
    const label = `SHOT ${sentence.id ?? ''} · ${sentence.set} · ${t.toFixed(2)}s · ${word}`;
    ctx.strokeText(label, 24, 24);
    ctx.fillText(label, 24, 24);
  }
  return canvas;
}

// ---------------------------------------------------------------------------
// Shot measurement (for lint / QA): project a shot's heads, the hero
// button and the caption band through the real camera, so checks
// measure the render instead of guessing from the plan.
// Returns screen rects in px at W x H.
// ---------------------------------------------------------------------------
export function analyseShot(plan, sentence, t, W = 1080, H = 1920, opts = {}) {
  const scene = buildSentenceScene(plan, sentence, opts);
  poseScene(scene, sentence, t);
  const { camera, fov, move } = setupShotCamera(scene, sentence, t, W, H);
  const tmp = new THREE.Vector3();
  const heads = [];
  for (const entry of scene.userData.characters) {
    const head = entry.group.getObjectByName('head');
    if (!head) continue;
    const spec = entry.spec;
    const hw = spec.faceAnchor.width, hh = spec.faceAnchor.height;
    const corners = [
      [-hw / 2, hh / 2, spec.faceAnchor.z], [hw / 2, hh / 2, spec.faceAnchor.z],
      [-hw / 2, -hh / 2, spec.faceAnchor.z], [hw / 2, -hh / 2, spec.faceAnchor.z],
    ].map(([x, y, z]) => tmp.set(x, y, z).clone().applyMatrix4(head.matrixWorld));
    const proj = corners.map((v) => projectPoint(v, camera, W, H));
    // A head with a corner behind the camera is not "no data" —
    // it means the camera is inside/through the subject. Report
    // it as unprojectable so lint can fail the shot (QA B5: the
    // old `continue` let the brown-screen close-up pass lint).
    if (proj.some((p) => !p)) {
      heads.push({
        id: entry.placement.character || entry.placement.id || entry.spec.name,
        crowd: entry.group.userData.crowdFace !== undefined,
        unprojectable: true, inFrame: false, facingCamera: false,
        headHeightPct: 0, x: 0, y: 0, w: 0, h: 0,
      });
      continue;
    }
    const xs = proj.map((p) => p.x), ys = proj.map((p) => p.y);
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()));
    const centre = corners.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / 4);
    heads.push({
      id: entry.placement.character || entry.placement.id || entry.spec.name,
      crowd: entry.group.userData.crowdFace !== undefined,
      unprojectable: false,
      x: Math.min(...xs), y: Math.min(...ys),
      w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
      headHeightPct: ((Math.max(...ys) - Math.min(...ys)) / H) * 100,
      facingCamera: n.dot(new THREE.Vector3().subVectors(camera.position, centre)) > 0,
      inFrame: Math.min(...xs) < W && Math.max(...xs) > 0 && Math.min(...ys) < H && Math.max(...ys) > 0,
    });
  }
  // The hero button: project its dome centre + radius.
  let button = { visible: false };
  scene.traverse((obj) => {
    if (button.visible || !obj.isGroup || obj.userData.propSpec?.name !== 'red-button-pole') return;
    const centre = tmp.set(0, 1.58, 0).clone().applyMatrix4(obj.matrixWorld);
    const pc = projectPoint(centre, camera, W, H);
    const px = projectPoint(centre.clone().add(new THREE.Vector3(0.28, 0, 0)), camera, W, H);
    if (pc && px) button = { visible: true, x: pc.x, y: pc.y, sizePx: Math.abs(px.x - pc.x) * 2 };
  });
  // Caption band: the current word at 82% height, ~11.5% of width tall.
  const word = wordAt(sentence, t);
  const capSize = Math.round(W * 0.115);
  const caption = { word, x: 0, y: H * 0.82 - capSize / 2, w: W, h: capSize, sizePx: capSize };
  const captionOverlapsHead = heads.some((hd) =>
    hd.inFrame && hd.x < caption.x + caption.w && hd.x + hd.w > caption.x &&
    hd.y < caption.y + caption.h && hd.y + hd.h > caption.y);
  // Whole-body rects for named characters (heads alone cannot catch
  // a giant-slab two-shot: the stranger's head was 15.6% while his
  // coat filled ~60% of the frame, S53 2026-12-10). The world-space
  // bounding box of the posed group, projected through the camera.
  // Crowd members are skipped — only named characters must read.
  const bodies = [];
  for (const entry of scene.userData.characters) {
    if (entry.group.userData.crowdFace !== undefined) continue;
    const id = entry.placement.character || entry.placement.id || entry.spec.name;
    const box = new THREE.Box3().setFromObject(entry.group);
    if (box.isEmpty()) continue;
    const corners = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      corners.push(new THREE.Vector3(x, y, z));
    }
    const proj = corners.map((v) => projectPoint(v, camera, W, H));
    if (proj.some((p) => !p)) {
      bodies.push({ id, unprojectable: true, inFrame: false, x: 0, y: 0, w: 0, h: 0, heightPct: 0, widthPct: 0, visibleFrac: 0 });
      continue;
    }
    const xs = proj.map((p) => p.x), ys = proj.map((p) => p.y);
    const bx = Math.min(...xs), by = Math.min(...ys);
    const bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    const ox = Math.max(0, Math.min(bx + bw, W) - Math.max(bx, 0));
    const oy = Math.max(0, Math.min(by + bh, H) - Math.max(by, 0));
    bodies.push({
      id, unprojectable: false,
      x: bx, y: by, w: bw, h: bh,
      heightPct: (bh / H) * 100, widthPct: (bw / W) * 100,
      visibleFrac: bw > 0 && bh > 0 ? (ox * oy) / (bw * bh) : 0,
      inFrame: bx < W && bx + bw > 0 && by < H && by + bh > 0,
    });
  }
  return {
    sentence: sentence.id, t, fov, move,
    heads, bodies, peopleInFrame: heads.filter((h) => h.inFrame).length,
    // Exact crowd counts for this shot: spoken = the story's
    // number, rendered = members actually placed, cap = the
    // --crowd-max / CROWD cap in force. Heads in frame is the
    // stricter visible count (heads are the countable unit).
    crowd: scene.userData.crowd || null,
    button, caption, captionOverlapsHead,
    cameraDistance: camera.position.distanceTo(new THREE.Vector3(0, 1.2, 0)),
  };
}

function sentenceAt(plan, t) {
  const ss = plan.sentences;
  for (const s of ss) if (t >= s.start && t < s.end) return s;
  // Gaps hold the previous shot (the last sentence that started),
  // never the final shot — a gap must not jump to the ending.
  let prev = ss[0];
  for (const s of ss) { if (s.start <= t) prev = s; else break; }
  return prev;
}

// Render exactly one frame at time t (used by the stills gate —
// a still must show the shot at that moment, face and pose included).
export function renderSingleFrame(plan, t, outPath, opts = {}) {
  const profile = opts.profile ? PROFILES[opts.profile] : null;
  const W = opts.width || profile?.width || plan.width || 1080;
  const H = opts.height || profile?.height || plan.height || 1920;
  const sentence = sentenceAt(plan, t);
  const canvas = renderFrame(plan, new Map(), sentence, t, W, H, opts);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(outPath), canvas.encodeSync('png'));
  return outPath;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
// Free a sentence scene's three.js geometries/materials. Scenes
// are rebuilt per sentence, so holding them all (the old Map
// cache) kept every sentence's meshes alive for the whole run.
function disposeScene(scene) {
  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.geometry?.dispose?.();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) m?.dispose?.();
  });
}

export async function renderStory(plan, outDir, opts = {}) {
  const profile = opts.profile ? PROFILES[opts.profile] : null;
  if (opts.profile && !profile) throw new Error(`Unknown profile '${opts.profile}'. Known: ${Object.keys(PROFILES).join(', ')}`);
  const W = opts.width || profile?.width || plan.width || 1080;
  const H = opts.height || profile?.height || plan.height || 1920;
  const fps = opts.fps || profile?.fps || plan.fps || 24;
  const supersample = opts.supersample || profile?.supersample || 1;
  const duration = opts.until ? Math.min(plan.duration, opts.until) : plan.duration;
  const totalFrames = Math.max(1, Math.round(duration * fps));
  fs.mkdirSync(outDir, { recursive: true });
  // B1: ONE reused canvas for every frame (see renderFrame) and a
  // single-entry scene cache — only the current sentence's scene
  // is alive. The old code created a canvas per frame and cached
  // every sentence's scene, and the run OOM-died at frame 1624.
  const SW = Math.round(W * supersample), SH = Math.round(H * supersample);
  const frameCanvas = createCanvas(SW, SH);
  const smallCanvas = supersample !== 1 ? createCanvas(W, H) : null;
  const sceneCache = new Map();
  let currentKey = null;
  let maxRssMB = 0;
  // Exact crowd counts for the render log + manifest: spoken =
  // the largest crowd the story asks for, rendered = the most
  // members actually placed in any one shot (lane skips in
  // person shots place a few less), cap = the cap in force.
  let crowdSpoken = 0, crowdRendered = 0;
  const crowdCap = Math.min(opts.crowdMax ?? CROWD.defaultMax, CROWD.maxVisible);
  const t0 = Date.now();
  for (let i = 0; i < totalFrames; i++) {
    const t = i / fps;
    const sentence = sentenceAt(plan, t);
    const key = sentence.id ?? sentence.start;
    if (currentKey !== null && currentKey !== key) {
      const old = sceneCache.get(currentKey);
      if (old) disposeScene(old);
      sceneCache.delete(currentKey);
    }
    currentKey = key;
    const canvas = renderFrame(plan, sceneCache, sentence, t, SW, SH, { ...opts, canvas: frameCanvas });
    const sceneCrowd = sceneCache.get(currentKey)?.userData.crowd;
    if (sceneCrowd) {
      crowdSpoken = Math.max(crowdSpoken, sceneCrowd.spoken);
      crowdRendered = Math.max(crowdRendered, sceneCrowd.rendered);
    }
    let outCanvas = canvas;
    if (smallCanvas) {
      smallCanvas.getContext('2d').drawImage(canvas, 0, 0, W, H);
      outCanvas = smallCanvas;
    }
    const buf = outCanvas.encodeSync('png');
    fs.writeFileSync(path.join(outDir, `frame_${String(i + 1).padStart(6, '0')}.png`), buf);
    // Native canvas/three buffers are invisible to the JS GC; when
    // the process was started with --expose-gc, collect on a
    // schedule so RSS stays flat instead of creeping.
    if (global.gc && (i + 1) % 96 === 0) global.gc();
    const rssMB = process.memoryUsage().rss / 1048576;
    if (rssMB > maxRssMB) maxRssMB = rssMB;
    if ((i + 1) % 24 === 0 || i === totalFrames - 1) {
      console.log(`  frame ${i + 1}/${totalFrames} (${((Date.now() - t0) / 1000).toFixed(1)}s, rss ${rssMB.toFixed(0)} MB)`);
    }
  }
  const manifest = {
    title: plan.title || plan.name || '', width: W, height: H, fps,
    duration, frames: totalFrames, profile: opts.profile || null, supersample,
    sentences: plan.sentences.map((s) => ({ id: s.id, start: s.start, end: s.end, text: s.text, set: s.set })),
    crowd: crowdSpoken ? { spoken: crowdSpoken, rendered: crowdRendered, cap: crowdCap } : null,
    renderer: 'three.js scene + 2D-canvas rasteriser (headless-GL fallback — see engine/README.md)',
    seconds: ((Date.now() - t0) / 1000).toFixed(1),
    maxRssMB: Math.round(maxRssMB),
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  if (crowdSpoken) console.log(`  crowd: spoken ${crowdSpoken}, rendered up to ${crowdRendered} (cap ${crowdCap})`);
  return manifest;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.story) { usage(); process.exit(args.help ? 0 : 1); }
  const storyPath = path.resolve(args.story);
  if (!fs.existsSync(storyPath)) { console.error(`story not found: ${storyPath}`); process.exit(1); }
  const plan = normalisePlan(JSON.parse(fs.readFileSync(storyPath, 'utf8')));
  const { errors, warnings } = validatePlan(plan);
  for (const w of warnings) console.log(`  [warn] ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`  [error] ${e}`);
    process.exit(1);
  }
  console.log(`plan: ${plan.title || plan.name || path.basename(storyPath)} — ${plan.sentences.length} sentences, ${plan.duration}s, ${plan.fps}fps, ${plan.width}x${plan.height}`);
  if (args.check) { console.log('check: OK'); return; }
  if (!args.out) { console.error('--out <frames-dir> is required to render'); process.exit(1); }
  // Asset Gate: when --gate <clip-dir> is given, refuse to render
  // until the gate passes (see engine/gate.mjs). Without --gate the
  // renderer warns only, so direct node use still works for tests.
  if (args.gate) {
    const gatePath = path.join(path.resolve(args.gate), 'asset-gate.json');
    if (!fs.existsSync(gatePath)) {
      console.error(`asset gate: ${gatePath} not found — run: node engine/gate.mjs --story ${storyPath} --clip ${path.resolve(args.gate)}`);
      process.exit(1);
    }
    const gate = JSON.parse(fs.readFileSync(gatePath, 'utf8'));
    if (gate.verdict !== 'pass') {
      console.error(`asset gate: ${gate.verdict} — ${gate.missing?.length || 0} missing item(s) in ${gatePath}. Build them, re-run the gate, then render.`);
      for (const m of gate.missing || []) console.error(`  missing: ${m.item} (${m.kind})`);
      process.exit(1);
    }
    console.log(`asset gate: pass (${gatePath})`);
  }
  const manifest = await renderStory(plan, path.resolve(args.out), {
    width: args.width ? Number(args.width) : undefined,
    height: args.height ? Number(args.height) : undefined,
    fps: args.fps ? Number(args.fps) : undefined,
    crowdMax: args['crowd-max'] ? Number(args['crowd-max']) : undefined,
    profile: args.profile || undefined,
    supersample: args.supersample ? Number(args.supersample) : undefined,
    until: args.until ? Number(args.until) : undefined,
    debug: !!args.debug,
  });
  console.log(`done: ${manifest.frames} frames in ${manifest.seconds}s -> ${path.resolve(args.out)}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
