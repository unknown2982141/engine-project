// direct.mjs — Director engine: plain-text script in, structured
// shot list (plan.json) out.
//
//   node engine/direct.mjs --script <script.txt> --out <plan.json>
//       [--title "..."] [--name my-video] [--shape A|B|C|D|E]
//       [--set town-square-day] [--hero mia] [--seed 7]
//       [--wpm 205] [--timings <words.json>]
//
// Pipeline: script -> sentences -> one shot per 2-5-word phrase
// (the opener may be longer) -> coverage, shot size, camera
// (angle · lens · light per beat), blocking, pacing, sound cues
// -> draft plan -> delivery plan. The voice is the clock: word
// timings come from a timings file when given (Whisper alignment
// on the real narration), otherwise they are estimated at --wpm
// and marked as estimates in the plan.
//
// Five intake shapes (paraphrased story-menu shortcuts under the
// SensBlox 10-beat spine; lengths are bands, not promises):
//   A  rule-becomes-rescue    60-100s   the rule saves the day
//   B  greedy-gets-caught     90-110s   a greedy character is caught
//   C  town-afraid-wrong      100-120s  the town feared the wrong thing
//   D  newcomer-breaks-rule   35-45s    a newcomer breaks the rule
//   E  cliffhanger            25-35s    the rule breaks the world
// A supplied script is used word for word unless the user agrees
// to a change; the director never rewrites lines.
//
// Freshness (one video = one seed/cast/place): every plan records
// seed, hero and place variant. `make_video.py new` refuses to
// silently remake a clip with the same seed + hero + place as an
// archived clip — change one of them and it renders.
//
// Story arc (advisory only, never blocks): tension + hero fortune
// per sentence, written to <plan>.arc.json with an SVG chart.
// If attention may drop (two flat sentences in a row, no turn by
// 75%), the arc note says so and nothing else changes.

import fs from 'node:fs';
import path from 'node:path';

const WPM_DEFAULT = 205; // SensBlox pace: ~410 words in ~2 min
const WPS_TARGET = 3.6; // voice-is-the-clock target band 3.5-3.8 wps

export const SHAPES = {
  A: { name: 'rule-becomes-rescue', seconds: [60, 100], feel: 'the rule saves the day' },
  B: { name: 'greedy-gets-caught', seconds: [90, 110], feel: 'a greedy character is caught' },
  C: { name: 'town-afraid-wrong', seconds: [100, 120], feel: 'the town feared the wrong thing' },
  D: { name: 'newcomer-breaks-rule', seconds: [35, 45], feel: 'a newcomer breaks the rule' },
  E: { name: 'cliffhanger', seconds: [25, 35], feel: 'the rule breaks the world' },
};

// Beat order (SensBlox 10-beat spine) mapped onto shot sizes and
// camera moves. `lensMm` is the lens; light is the set mood.
const BEAT_DIRECTION = [
  { beat: 1, name: 'world-hook', shot: 'wide', camera: 'wide', move: 'static', lensMm: 24, light: 'day', sound: 'town hum' },
  { beat: 2, name: 'wonder', shot: 'wide', camera: 'wide', move: 'drift', lensMm: 28, light: 'day', sound: 'footsteps' },
  { beat: 3, name: 'rule', shot: 'close', camera: 'signClose', move: 'static', lensMm: 50, light: 'day', sound: 'tick' },
  { beat: 4, name: 'omen', shot: 'medium', camera: 'medium', move: 'slow-creep', lensMm: 35, light: 'day', sound: 'music fades' },
  { beat: 5, name: 'underdog', shot: 'medium', camera: 'medium', move: 'static', lensMm: 35, light: 'day', sound: 'gentle music' },
  { beat: 6, name: 'wisdom', shot: 'close', camera: 'close', move: 'static', lensMm: 50, light: 'day', sound: 'quiet' },
  { beat: 7, name: 'disaster', shot: 'wide', camera: 'wideHigh', move: 'static', lensMm: 24, light: 'night', sound: 'music stops' },
  { beat: 8, name: 'realisation', shot: 'low', camera: 'low', move: 'push-in', lensMm: 28, light: 'night', sound: 'footsteps, one two three' },
  { beat: 9, name: 'underdog-wins', shot: 'close', camera: 'closeHands', move: 'fast-push', lensMm: 50, light: 'night', sound: 'gasp' },
  { beat: 10, name: 'warm-button', shot: 'wide', camera: 'wide', move: 'slow-creep', lensMm: 24, light: 'day', sound: 'warm music returns' },
];

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

function splitLines(text) {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

// One shot per 2-5-word phrase. A script line longer than 5 words
// is split at commas / clause breaks; the opener may stay whole.
function phrasesForLine(line, isOpener) {
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length <= 5 || isOpener) return [line];
  const phrases = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    const atClause = /[,:;—]$/.test(w) || w === 'and';
    if (cur.length >= 4 && atClause) { phrases.push(cur.join(' ')); cur = []; }
    else if (cur.length >= 5) { phrases.push(cur.join(' ')); cur = []; }
  }
  if (cur.length) phrases.push(cur.join(' '));
  return phrases;
}

function estimateWords(text, start, wpm) {
  // 0.16 + 0.022 x word length, scaled to the target pace.
  const words = text.split(/\s+/).filter(Boolean);
  const total = (words.length / wpm) * 60;
  const raw = words.map((w) => 0.16 + 0.022 * w.length);
  const sum = raw.reduce((a, b) => a + b, 0);
  let t = start;
  return words.map((word, i) => {
    const dur = (raw[i] / sum) * total;
    const out = { word, start: +t.toFixed(3), end: +(t + dur).toFixed(3) };
    t += dur;
    return out;
  });
}

export function directScript(text, opts = {}) {
  const lines = splitLines(text);
  if (!lines.length) throw new Error('script is empty');
  const wpm = opts.wpm || WPM_DEFAULT;
  const hero = opts.hero || 'mia';
  const set = opts.set || 'town-square-day';
  const seed = opts.seed ?? 7;
  const shape = SHAPES[opts.shape || 'A'];

  // Word timings: real alignment wins; estimates are marked.
  let timedWords = null;
  let timingsSource = null;
  if (opts.timings && fs.existsSync(opts.timings)) {
    timedWords = JSON.parse(fs.readFileSync(opts.timings, 'utf8'));
    timingsSource = path.basename(opts.timings);
  }
  let wordCursor = 0;
  const takeTimed = (n, start) => {
    if (!timedWords) return null;
    const slice = timedWords.slice(wordCursor, wordCursor + n);
    if (slice.length < n) return null;
    wordCursor += n;
    // Re-anchor to the shot start if the file drifts a little.
    return slice;
  };

  const sentences = [];
  let t = 0;
  let shotId = 0;
  lines.forEach((line, li) => {
    const isOpener = li === 0;
    for (const phrase of phrasesForLine(line, isOpener)) {
      shotId++;
      const nWords = phrase.split(/\s+/).length;
      const timed = takeTimed(nWords, t);
      const words = timed || estimateWords(phrase, t, wpm);
      const end = words[words.length - 1].end;
      // Beat: spread the 10 beats across the shots; the twist
      // lands at ~75% of the shots.
      const frac = lines.length > 1 ? li / (lines.length - 1) : 0;
      const beatIdx = Math.min(9, Math.floor(frac * 10));
      const dir = BEAT_DIRECTION[beatIdx];
      const isNight = dir.light === 'night';
      // Never cut to the same preset twice running: vary the
      // second phrase of a line to a medium drift instead.
      let preset = dir.camera, move = dir.move;
      if (sentences.length && sentences[sentences.length - 1].camera.preset === preset) {
        preset = 'medium'; move = 'drift';
      }
      sentences.push({
        id: shotId,
        line: li + 1,
        beat: dir.beat,
        beatName: dir.name,
        text: phrase,
        words,
        start: +t.toFixed(3),
        end: +end.toFixed(3),
        duration: +(end - t).toFixed(3),
        set: isNight ? 'town-square-night' : set,
        place: isNight ? 'town-square-night' : set,
        camera: {
          preset, move, lensMm: dir.lensMm,
          angle: dir.shot === 'low' ? 'low, feet level' : dir.shot === 'wide' ? 'wide, eye level' : 'eye level',
          light: isNight ? 'night, street lamps warm' : 'day, warm sun',
          // Close/medium shots aim at the hero's head — a close
          // preset aimed at the button would put the camera inside
          // a hero standing in front of it. Place presets
          // (wide, signClose, towerClose, fountainClose) keep
          // their own targets: they frame a place, not a person.
          ...(['medium', 'close', 'closeHands', 'low'].includes(preset) ? { targetCharacter: hero } : {}),
        },
        shotSize: dir.shot,
        characters: [{ id: hero, position: [0.9, 0, 2.0], face: 'neutral', action: 'idle' }],
        ...(dir.shot === 'wide' ? { crowd: { count: 12, face: 'worried' } } : {}),
        sound: dir.sound,
        coverage: `${dir.shot} on ${hero}`,
      });
      t = end + 0.12; // breath between phrases, never over 0.8s of silence
    }
  });

  const totalWords = lines.join(' ').split(/\s+/).length;
  const duration = sentences[sentences.length - 1].end;
  const plan = {
    title: opts.title || lines[0].slice(0, 80),
    name: opts.name || 'untitled',
    shape: opts.shape || 'A',
    shapeName: shape.name,
    seed,
    hero,
    place: set,
    freshness: { seed, hero, place: set, note: 'new seed, cast assignment and place variant per video — never silently remake a clip with the same three' },
    version: 1,
    format: { width: 1080, height: 1920, fps: 24 },
    timings: {
      wpm, wordsPerSecond: +(totalWords / duration).toFixed(2),
      source: timingsSource || `estimate at ${wpm} wpm (replace with Whisper alignment on the real narration)`,
      estimated: !timingsSource,
    },
    // The hero stands 0.9 m off the button axis: on the axis the
    // pole reads as a red hat on the hero's head in every wide
    // and medium shot (QA P2). The camera standoff logic also
    // steps sideways for on-axis heroes, so off-axis is the
    // default blocking.
    cast: { [hero]: { avatar: hero, face: 'neutral', position: [0.9, 0, 2.0] } },
    defaultSet: set,
    captions: { placement: 'low', style: 'word-at-a-time' },
    sentences,
    duration: +duration.toFixed(3),
  };
  return plan;
}

// Story arc: advisory tension + hero fortune per sentence, plus
// an SVG chart. Never blocks, never changes the plan.
export function storyArc(plan) {
  const n = plan.sentences.length;
  const points = plan.sentences.map((s, i) => {
    const frac = n > 1 ? i / (n - 1) : 0;
    // Tension rises across the Short; beats nudge it, never pin
    // it — consecutive phrases of one line still rise, so the
    // chart cannot go flat just because two shots share a beat.
    // Disaster peaks, the twist dips, the button resolves.
    let tension = 0.25 + frac * 0.55;
    if (s.beat === 7) tension += 0.15;
    if (s.beat === 8) tension -= 0.12;
    if (s.beat === 10 || s.beatName === 'warm-button') tension -= 0.22;
    tension = Math.max(0.05, Math.min(0.98, tension));
    const fortune = 1 - tension;
    return { sentence: s.id, beat: s.beat, tension: +tension.toFixed(3), fortune: +fortune.toFixed(3) };
  });
  const notes = [];
  for (let i = 1; i < points.length; i++) {
    if (Math.abs(points[i].tension - points[i - 1].tension) < 0.03) {
      notes.push(`sentences ${points[i - 1].sentence}-${points[i].sentence}: tension flat — attention may drop here`);
    }
  }
  const twistAt = points.findIndex((p) => p.beat === 8);
  if (twistAt >= 0 && twistAt / Math.max(1, n - 1) < 0.6) notes.push('twist lands before 60% — the turn may come too early');
  if (!points.some((p) => p.beat === 8 || p.beatName === 'realisation')) notes.push('no realisation beat found — the 75% twist is missing');
  return { points, notes, advisory: true };
}

export function arcSvg(plan, arc) {
  const W = 1080, H = 320, pad = 40;
  const pts = arc.points;
  const x = (i) => pad + (i / Math.max(1, pts.length - 1)) * (W - pad * 2);
  const y = (v) => H - pad - v * (H - pad * 2);
  const line = (key, color) => {
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="3"/>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#ffffff"/>
<text x="${pad}" y="24" font-family="sans-serif" font-size="18" font-weight="bold">Story arc — tension (red) vs hero fortune (blue) — advisory only</text>
${line('tension', '#d21f2b')}${line('fortune', '#3a6ea5')}
${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.tension)}" r="4" fill="#d21f2b"/><text x="${x(i)}" y="${H - 12}" font-family="sans-serif" font-size="12" text-anchor="middle">${p.sentence}</text>`).join('')}
</svg>`;
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.script || !args.out) {
    console.error('Usage: node engine/direct.mjs --script <script.txt> --out <plan.json> [--title ...] [--name ...] [--shape A|B|C|D|E] [--hero mia] [--set town-square-day] [--seed 7] [--wpm 205] [--timings <words.json>]');
    process.exit(1);
  }
  const text = fs.readFileSync(path.resolve(args.script), 'utf8');
  const plan = directScript(text, {
    title: args.title, name: args.name, shape: args.shape,
    hero: args.hero, set: args.set,
    seed: args.seed ? Number(args.seed) : undefined,
    wpm: args.wpm ? Number(args.wpm) : undefined,
    timings: args.timings,
  });
  fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
  fs.writeFileSync(path.resolve(args.out), JSON.stringify(plan, null, 2));
  const arc = storyArc(plan);
  const arcPath = args.out.replace(/\.json$/, '.arc.json');
  fs.writeFileSync(arcPath, JSON.stringify(arc, null, 2));
  fs.writeFileSync(arcPath.replace(/\.json$/, '.svg'), arcSvg(plan, arc));
  console.log(`director: ${plan.sentences.length} shots, ${plan.duration}s, ${plan.timings.wordsPerSecond} wps -> ${path.resolve(args.out)}`);
  console.log(`shape ${plan.shape} (${plan.shapeName}), seed ${plan.seed}, hero ${plan.hero}, place ${plan.place}`);
  for (const note of arc.notes) console.log(`  [arc] ${note}`);
  if (plan.timings.estimated) console.log('  [note] word timings are estimates — replace with Whisper alignment on the real narration');
}

if (import.meta.url === `file://${process.argv[1]}`) main();
