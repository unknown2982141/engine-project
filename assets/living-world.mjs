// living-world.mjs — HIDUP: the living-world overlay.
//
// Idea (paraphrased from the other-repos research, bungrahman):
// life BETWEEN the big actions. A Short watched with the sound
// off must never feel dead for 3 seconds, except on a deliberate
// silence beat. The overlay is a small set of ALWAYS-ON motion
// rules in the renderer — not hand animation per scene.
//
// The renderer owns the motion; this module owns the numbers:
// the periods, amplitudes and delays, so every video breathes
// the same way. All functions are pure (time in, number out),
// deterministic per seed, so the same story renders the same
// way every run.
//
// Rules:
//   1. Breathing — every character's torso rises/falls gently.
//   2. Blinking — eyes close briefly on a per-character rhythm.
//   3. Reaction delays — a crowd never reacts all at once; each
//      person reacts a little later than the last (half-beat spread).
//   4. Ambient motion — trees sway, fountain runs, birds drift.
//   5. Breathing camera — the camera drifts almost invisibly.
//   6. Prop-state continuity — props remember their state across
//      beats: the fountain stops and STAYS stopped, the clock
//      hands move only forward, the sign stays hung.

export const HIDUP_RULES = [
  { id: 'breathing', name: 'Breathing', rule: 'Torso scale 1.00–1.02, period 3.0 s, per-character phase from seed. Never on a held-breath beat (the crowd holds still instead).' },
  { id: 'blinking', name: 'Blinking', rule: 'Eyes close for 0.12 s every 2.5–4.5 s per character (seeded). No blinks on a gasp or a whisper close-up.' },
  { id: 'reaction-delay', name: 'Reaction delays', rule: 'Crowd reactions spread 0.03 s per person from the front row back. A 200-person gasp takes ~1 s to roll through the crowd, not one frame.' },
  { id: 'ambient', name: 'Ambient motion', rule: 'Trees sway ±2°, fountain runs (day/night sets), birds drift. Something is always moving, however small.' },
  { id: 'camera-breath', name: 'Breathing camera', rule: 'Camera position drifts ±0.10 m lateral / ±0.05 m vertical on a 4 s period. No static shot: every hold creeps or breathes. (Was ±0.02 m — measured 2026-12-10: at that amplitude the 0.5 s lag diff between word changes was 0.26-0.29, under QA\'s 0.5 frozen threshold, so static wide shots read as frozen. ±0.10 m moves ~15 px at 1080x1920 over 0.5 s: a gentle handheld feel, not a shake.)' },
  { id: 'prop-continuity', name: 'Prop-state continuity', rule: 'Props remember state across beats. Fountain: running in day/night, stopped in red-sky and after the "fountain stops" line. Clock: hands move forward only, 5:55 → 6:00. Sign: hung once, stays hung.' },
];

// Deliberate silence beats: the only moments allowed to feel
// dead with the sound off. Every other 3-second window must
// have visible motion (breathing counts).
export const SILENCE_BEATS = [22, 23]; // Red Button lines: fountain stops, held breath

// --- helpers (pure, deterministic) ---------------------------------------

/** Small deterministic pseudo-random in [0, 1) from (seed, salt). */
export function seeded(seed, salt = 0) {
  const x = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Breathing: torso scale factor at time t (seconds).
 * 1.00 at rest, up to 1.02 at the top of the breath.
 * @param {number} t — absolute seconds
 * @param {number} seed — per-character seed (crowd index, or 0)
 * @param {boolean} holdingBreath — true on held-breath beats
 */
export function breathing(t, seed = 0, holdingBreath = false) {
  if (holdingBreath) return 1.0;
  const phase = seeded(seed, 1) * Math.PI * 2;
  return 1.0 + 0.01 * (1 + Math.sin((t / 3.0) * Math.PI * 2 + phase)) ;
}

/**
 * Blinking: 1 = eyes open, 0 = eyes closed, at time t.
 * A blink lasts 0.12 s; gaps are 2.5–4.5 s, seeded per character.
 */
export function blink(t, seed = 0) {
  const gap = 2.5 + seeded(seed, 2) * 2.0;
  const offset = seeded(seed, 3) * gap;
  const phase = (t + offset) % gap;
  return phase < 0.12 ? 0 : 1;
}

/**
 * Reaction delay for crowd member `index` (0 = front row).
 * Seconds after the beat's trigger word before this person reacts.
 */
export function reactionDelay(index) {
  return index * 0.03;
}

/**
 * Ambient motion at time t: tree sway (radians), fountain
 * column height factor (1 = running, 0 = stopped), bird drift.
 * Birds oscillate ±3.5 m around their placed centre (a 20 m
 * sawtooth loop walks them out of a 9:16 frame within a second).
 */
export function ambientMotion(t, { fountainRunning = true } = {}) {
  return {
    treeSway: Math.sin(t * 0.8) * 0.035, // ±2°
    fountain: fountainRunning ? 0.8 + 0.2 * Math.sin(t * 2.1) : 0,
    birdDrift: Math.sin(t * 0.15) * 3.5, // metres from the placed centre
  };
}

/**
 * Breathing camera: tiny positional offset at time t, metres.
 * Add to the camera position; never more than ±0.10 m lateral /
 * ±0.05 m vertical. (Was ±0.02 m — too small to register on
 * QA's 54x96 downsampled frozen check; see rule 5 above.)
 */
export function cameraBreath(t) {
  return {
    x: Math.sin(t * (Math.PI * 2 / 4.0)) * 0.10,
    y: Math.sin(t * (Math.PI * 2 / 4.0) + 1.3) * 0.05,
    z: 0,
  };
}

/**
 * Prop state for a shot: what the world remembers.
 * @param {string} setId — town-square-day | -night | -red-sky
 * @param {number} line — script line number (1-based). The old
 *   30-line plan had one shot per line, so its shot ids ARE line
 *   numbers; the 63-shot plan carries `line` on every sentence
 *   (tools/convert_red_button.py) — keying off `line` keeps the
 *   thresholds true after the re-split. Callers without a line
 *   pass the sentence id instead (demo/test plans: ids 1..10,
 *   all before every threshold, so defaults apply).
 * @returns the effective prop state for the line: fountain,
 *   lights, sky, wind, birds, clock hands, sign. Clock:
 *   5:55 through the day, 5:59 from the hum (line 20), 6:00
 *   from the strike (line 28). Hands move forward only.
 *   Fountain: running in day/night until line 22 ("The fountain
 *   stops") and stopped ever after, including red-sky. Lights
 *   flicker only on line 21 ("The lights flicker, one street at
 *   a time"). Wind and birds stop on line 22. Sky turns red on
 *   line 29 (the set switches to red-sky there too — both
 *   mechanisms agree, the set is the lighting, this is the state).
 */
export function propStateAt(setId, line = 1) {
  const signHung = line >= 6; // the baker hangs it in line 6
  let hour = 5, minute = 55;
  if (line >= 28) { hour = 6; minute = 0; }
  else if (line >= 20) { minute = 59; }
  const fountainStopped = setId === 'town-square-red-sky' || line >= 22;
  return {
    // Back-compat fields (the renderer used to read these only).
    fountainRunning: !fountainStopped,
    clockHour: hour,
    clockMinute: minute,
    signHung,
    // Full prop state (PROP_STATES in assets/props.mjs).
    fountain: fountainStopped ? 'stopped' : 'running',
    lights: line === 21 ? 'flicker' : 'on',
    sky: setId === 'town-square-red-sky' ? 'red'
      : setId === 'town-square-night' ? 'night' : 'day',
    wind: line >= 22 ? 'stopped' : 'blowing',
    birds: line >= 22 ? 'stopped' : 'drifting',
  };
}

/** True if shot `shotId` is a deliberate silence beat. */
export function isSilenceBeat(shotId) {
  return SILENCE_BEATS.includes(shotId);
}
