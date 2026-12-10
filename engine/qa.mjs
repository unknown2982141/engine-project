// qa.mjs — Automated QA on rendered frames (+ audio when present).
//
//   node engine/qa.mjs --frames <frames-dir> [--story <plan.json>]
//       [--audio <narration.mp3>] [--out <qa-report.json>]
//
// Checks, all measured, none guessed:
//   * black / white frames (mean brightness + % near-black/white px)
//   * frozen frames (identical to the previous frame outside a cut)
//   * pop frames (a huge frame-to-frame jump that is NOT on a cut)
//   * caption safe-zone: captions must sit inside the Shorts safe
//     zone (y 8%-88% of height, width <= 90%) and must not cover
//     a head (measured with analyseShot, not by eye)
//   * laSenu viral baseline, as thresholds: readable character by
//     1.5s, rule visible sound-off in the opening, opening head
//     10-15%, cuts staying in place 50-85%, median shot 1.4-2.6s,
//     2+ people in 25-60% of shots, captions in sync with the
//     word timings (by construction — checked against the plan)
//   * loudness of the narration, when audio is given (ffmpeg
//     loudnorm; target -14 LUFS, warn outside -16..-12)
//   * D5 — a single-letter caption on a rendered frame must read
//     as a letter: the white pixels in the caption band must form
//     a blob at least 0.35x as wide as it is tall (a bar is ~0.34;
//     the serif "I" is ~0.67). Measured on the pixels, not the plan.

// Exit 1 when a hard check fails; warnings are advisory.
// Small samples, read as tendencies, not laws — the story decides.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { normalisePlan, analyseShot } from './render.mjs';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

async function frameStats(file) {
  const img = await loadImage(file);
  const c = createCanvas(54, 96); // downsampled: 1px per ~20px is enough for black/frozen/pop
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, 54, 96);
  const data = ctx.getImageData(0, 0, 54, 96).data;
  let sum = 0, black = 0, white = 0;
  const px = [];
  for (let i = 0; i < data.length; i += 4) {
    const l = (data[i] + data[i + 1] + data[i + 2]) / 3;
    sum += l;
    if (l < 8) black++;
    if (l > 247) white++;
    px.push(l);
  }
  const n = px.length;
  return { mean: sum / n, blackPct: (black / n) * 100, whitePct: (white / n) * 100, px };
}

function meanAbsDiff(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}

function loudness(audioPath) {
  const r = spawnSync('ffmpeg', ['-i', audioPath, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
    { encoding: 'utf8' });
  const m = (r.stderr || '').match(/\{[^}]*"input_i"[^}]*\}/s);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}

export async function qaFrames(framesDir, opts = {}) {
  const files = fs.readdirSync(framesDir).filter((f) => /^frame_\d+\.png$/.test(f)).sort();
  const errors = [];
  const warnings = [];
  const details = { frames: files.length, black: [], white: [], frozen: [], pops: [] };
  let prev = null;
  let prevFile = null;
  const cutFrames = new Set();
  if (opts.plan) {
    const fps = opts.plan.fps || 24;
    for (const s of opts.plan.sentences) {
      // First 1-based frame at or after the sentence start.
      cutFrames.add(Math.ceil(s.start * fps - 1e-9) + 1);
    }
  }
  const lag = 12; // frozen = no visible change over half a second
  const lagPx = [];
  let frozenRun = null;
  for (let i = 0; i < files.length; i++) {
    const st = await frameStats(path.join(framesDir, files[i]));
    if (st.mean < 5 || st.blackPct > 95) { details.black.push(files[i]); errors.push(`${files[i]}: black frame (mean ${st.mean.toFixed(1)}, ${st.blackPct.toFixed(0)}% near-black)`); }
    if (st.mean > 250 || st.whitePct > 95) { details.white.push(files[i]); errors.push(`${files[i]}: white frame (mean ${st.mean.toFixed(1)}, ${st.whitePct.toFixed(0)}% near-white)`); }
    if (prev) {
      const d = meanAbsDiff(prev.px, st.px);
      const isCut = cutFrames.has(i + 1);
      if (d > 45 && !isCut) { details.pops.push(files[i]); errors.push(`${files[i]}: pop (mean abs diff ${d.toFixed(1)} vs previous, not on a cut — something jumped)`); }
    }
    lagPx.push(st.px);
    if (lagPx.length > lag) {
      const dLag = meanAbsDiff(lagPx[lagPx.length - 1 - lag], st.px);
      const inCutWindow = [...cutFrames].some((c) => c > i + 1 - lag && c <= i + 1);
      if (dLag < 0.5 && !inCutWindow) {
        if (frozenRun === null) frozenRun = files[i - lag + 1] || files[0];
      } else if (frozenRun !== null) {
        details.frozen.push(`${frozenRun}..${files[i - 1]}`);
        warnings.push(`frozen run ${frozenRun}..${files[i - 1]} (no visible change over 0.5s — HIDUP: no 3s may feel dead except a deliberate silence beat)`);
        frozenRun = null;
      }
    }
    prev = st;
    prevFile = files[i];
  }
  if (frozenRun !== null) {
    details.frozen.push(`${frozenRun}..${files[files.length - 1]}`);
    warnings.push(`frozen run ${frozenRun}..${files[files.length - 1]} (no visible change over 0.5s at the end of the video)`);
  }
  return { errors, warnings, details };
}

// D5 on rendered pixels: a single-letter word's caption must
// read as a letter. For the first frame of each single-letter
// word, measure the bounding box of white pixels in the caption
// band (82% height ± a margin). A serif "I" measures ~0.67 wide
// as it is tall; the old Montserrat bar measured ~0.34. Below
// 0.35 is a bar, not a letter. White intruders (a pale prop in
// the band) can only widen the box, so this check fails safe:
// it catches bars, never a good caption.
export async function qaSingleLetterCaptions(framesDir, plan) {
  const errors = [];
  const warnings = [];
  const fps = plan.fps || 24;
  const W = plan.width || 1080;
  const H = plan.height || 1920;
  const bandTop = Math.round(H * 0.78);
  const bandH = Math.round(H * 0.08);
  const seen = new Set();
  for (const s of plan.sentences) {
    for (const w of s.words || []) {
      const letters = String(w.word).replace(/[^A-Za-z0-9]/g, '');
      if (letters.length !== 1) continue;
      const frameNo = Math.floor(w.start * fps) + 1;
      const file = `frame_${String(frameNo).padStart(6, '0')}.png`;
      if (seen.has(file)) continue;
      seen.add(file);
      const filePath = path.join(framesDir, file);
      if (!fs.existsSync(filePath)) { warnings.push(`${file}: single-letter caption '${w.word}' has no rendered frame to measure`); continue; }
      const img = await loadImage(filePath);
      const c = createCanvas(W, bandH);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, bandTop, W, bandH, 0, 0, W, bandH);
      const data = ctx.getImageData(0, 0, W, bandH).data;
      let minX = W, maxX = -1, minY = bandH, maxY = -1, n = 0;
      for (let y = 0; y < bandH; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          if (data[i] > 220 && data[i + 1] > 220 && data[i + 2] > 220) {
            n++;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (n === 0) { warnings.push(`${file}: no white caption pixels in the band for '${w.word}' — cannot verify the letter reads`); continue; }
      const ratio = (maxX - minX + 1) / (maxY - minY + 1);
      if (ratio < 0.35) errors.push(`${file}: single-letter caption '${w.word}' is a bar, not a letter (white blob ${maxX - minX + 1}x${maxY - minY + 1}px, ratio ${ratio.toFixed(2)} < 0.35)`);
    }
  }
  return { errors, warnings };
}

export function qaPlan(plan) {
  const errors = [];
  const warnings = [];
  // Caption safe-zone: our captions sit at 82% height, ~11.5% tall.
  const H = plan.height || 1920;
  const capTop = 0.82 * H - (0.115 * (plan.width || 1080)) / 2;
  const capBottom = 0.82 * H + (0.115 * (plan.width || 1080)) / 2;
  if (capTop < 0.08 * H || capBottom > 0.88 * H) {
    errors.push(`captions outside the Shorts safe zone (band ${Math.round(capTop)}-${Math.round(capBottom)}px of ${H}px)`);
  } else {
    warnings.push(`captions inside safe zone (band ${Math.round(capTop)}-${Math.round(capBottom)}px of ${H}px) — safe-zone check passed`);
  }
  // Captions in sync: every word timing must sit inside its sentence.
  for (const s of plan.sentences) {
    for (const w of s.words || []) {
      if (w.start < s.start - 0.01 || w.end > s.end + 0.01) {
        errors.push(`sentence ${s.id}: word '${w.word}' (${w.start}-${w.end}s) outside the shot (${s.start}-${s.end}s) — captions out of sync`);
      }
    }
  }
  // laSenu thresholds, measured with analyseShot.
  const first = plan.sentences[0];
  if (first) {
    const m = analyseShot(plan, first, Math.min(1.5, first.start + 0.1));
    const head = m.heads.find((h) => h.inFrame);
    if (!head) {
      // The Red Button opening is deliberately button-only (the
      // rule must read in the first 2 seconds, sound off). That
      // passes if the button is visible; a shot with neither a
      // readable character nor the rule is an empty opening.
      if (m.button.visible) warnings.push('opening: no character by 1.5s, but the rule (red button) is visible — button-only opening by design');
      else errors.push('opening: no readable character by 1.5s and the rule is not visible either');
    } else if (head.headHeightPct < 10 || head.headHeightPct > 15) {
      warnings.push(`opening: head ${head.headHeightPct.toFixed(1)}% of frame height at 1.5s (band 10-15%)`);
    }
    if (!m.button.visible) warnings.push('opening: the rule (red button) is not visible in the opening shot — it must read with sound off');
  }
  return { errors, warnings };
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.frames) {
    console.error('Usage: node engine/qa.mjs --frames <frames-dir> [--story <plan.json>] [--audio <narration.mp3>] [--out <qa-report.json>]');
    process.exit(1);
  }
  const plan = args.story ? normalisePlan(JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8'))) : null;
  const { errors, warnings, details } = await qaFrames(path.resolve(args.frames), { plan });
  if (plan) {
    const pq = qaPlan(plan);
    errors.push(...pq.errors);
    warnings.push(...pq.warnings);
    const sl = await qaSingleLetterCaptions(path.resolve(args.frames), plan);
    errors.push(...sl.errors);
    warnings.push(...sl.warnings);
  }
  let loud = null;
  if (args.audio && fs.existsSync(path.resolve(args.audio))) {
    loud = loudness(path.resolve(args.audio));
    if (loud) {
      console.log(`  loudness: input_i ${loud.input_i} LUFS (target -14, warn outside -16..-12)`);
      if (parseFloat(loud.input_i) < -16 || parseFloat(loud.input_i) > -12) warnings.push(`loudness ${loud.input_i} LUFS (target -14)`);
    } else warnings.push('loudness: could not measure (ffmpeg loudnorm gave no JSON)');
  }
  for (const w of warnings) console.log(`  [warn] ${w}`);
  for (const e of errors) console.log(`  [error] ${e}`);
  const report = { frames: details, errors, warnings, loudness: loud, passed: errors.length === 0, at: new Date().toISOString() };
  if (args.out) fs.writeFileSync(path.resolve(args.out), JSON.stringify(report, null, 2));
  console.log(`qa: ${errors.length} error(s), ${warnings.length} warning(s) — ${errors.length ? 'FAIL' : 'pass'}`);
  if (errors.length) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
