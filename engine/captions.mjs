// captions.mjs — Standalone caption clips, so captions can be
// re-cut without re-rendering the picture.
//
//   node engine/captions.mjs --story <plan.json> --out <captions-dir>
//       [--width 1080 --height 1920 --fps 24]
//
// Outputs, all from the same word timings as the burned-in captions:
//   * captions-green.mp4  — captions on a green screen (for editors)
//   * captions-alpha.mov  — captions with real transparency
//     (ProRes 4444, verified yuva444p — VP9/WebM alpha is not
//     supported by this ffmpeg build, so it is not offered)
//   * captions.srt        — one cue per word, for uploads
//   * frames/caption_XXXXXX.png — transparent PNG per frame
// Style: white with black outline, stressed words in yellow,
// centred at ~71.5% of frame height in the standalone clips
// (the burned-in render uses 82% — the clips are made for
// re-cutting, so they sit higher, clear of Shorts UI).

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { normalisePlan, captionStyleFor } from './render.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
for (const [family, file] of [['Montserrat', 'Montserrat-ExtraBold.ttf'], ['Fredoka', 'Fredoka-SemiBold.ttf']]) {
  const p = path.join(ROOT, 'fonts', file);
  if (fs.existsSync(p)) { try { GlobalFonts.registerFromPath(p, family); } catch { /* ignore */ } }
}

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

function run(cmd, args, label) {
  const r = spawnSync(cmd, args, { stdio: 'pipe', encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${label} failed: ${r.stderr || r.stdout || r.status}`);
}

function wordAt(sentence, t) {
  for (const w of sentence.words || []) if (t >= w.start && t < w.end) return w;
  return null;
}

function srtTime(s) {
  const ms = Math.round(s * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor(ms / 60000) % 60).padStart(2, '0');
  const sec = String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  const milli = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${sec},${milli}`;
}

export async function buildCaptionClips(plan, outDir, opts = {}) {
  const W = opts.width || plan.width || 1080;
  const H = opts.height || plan.height || 1920;
  const fps = opts.fps || plan.fps || 24;
  const framesDir = path.join(outDir, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  const total = Math.max(1, Math.round(plan.duration * fps));
  const size = Math.round(W * 0.115);
  let n = 0;
  // ONE reused canvas for all frames (B1 pattern): a fresh
  // 1080x1920 canvas per frame holds a native RGBA buffer the JS
  // GC cannot see, so 1861 frames leaked ~8 MB each and the
  // ffmpeg child spawned after the loop was OOM-killed
  // (spawnSync status null, "ffmpeg green failed: null").
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < total; i++) {
    const t = i / fps;
    const sentence = plan.sentences.find((s) => t >= s.start && t < s.end) || plan.sentences[plan.sentences.length - 1];
    const w = sentence ? wordAt(sentence, t) : null;
    ctx.clearRect(0, 0, W, H);
    if (w) {
      // Stressed words (all-caps in the script, or the rule words)
      // go yellow; everything else stays white.
      const stressed = /^[A-Z]{2,}$/.test(w.word.replace(/[^A-Za-z]/g, '')) || ['red', 'button'].includes(w.word.toLowerCase().replace(/[^a-z]/g, ''));
      ctx.font = `800 ${size}px Montserrat, Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      const y = H * 0.715;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(6, size * 0.14);
      // D5, same rule as the burned-in render: a narrow-stem
      // one-letter word ("I") draws in the serif font so it reads
      // as a letter, not a bar.
      const style = captionStyleFor(w.word, ctx.measureText(w.word).width, size);
      if (style.font !== 'Montserrat') ctx.font = `800 ${size}px ${style.font}, Montserrat, Fredoka, sans-serif`;
      ctx.save();
      if (style.scaleX !== 1) {
        ctx.translate(W / 2, y);
        ctx.scale(style.scaleX, 1);
        ctx.translate(-W / 2, -y);
      }
      ctx.strokeText(w.word, W / 2, y);
      ctx.fillStyle = stressed ? '#ffe14d' : '#ffffff';
      ctx.fillText(w.word, W / 2, y);
      ctx.restore();
      n++;
    }
    fs.writeFileSync(path.join(framesDir, `caption_${String(i + 1).padStart(6, '0')}.png`), canvas.encodeSync('png'));
    // Native canvas buffers are invisible to the JS GC; collect
    // on a schedule when started with --expose-gc (see B1).
    if (global.gc && (i + 1) % 96 === 0) global.gc();
  }
  // Green-screen MP4: composite the transparent caption frames
  // over a green background (for editors). VP9/WebM keeps alpha.
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=0x00ff00:s=${W}x${H}:d=${(total / fps).toFixed(2)}`,
    '-framerate', String(fps), '-i', path.join(framesDir, 'caption_%06d.png'),
    '-filter_complex', '[0:v][1:v]overlay=0:0', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    path.join(outDir, 'captions-green.mp4')], 'ffmpeg green');
  // ProRes 4444 MOV keeps real alpha (verified yuva444p). VP9/WebM
  // alpha was tried and drops to yuv420p in this ffmpeg build, so
  // it is not offered as an alpha deliverable.
  run('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(framesDir, 'caption_%06d.png'),
    '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le',
    path.join(outDir, 'captions-alpha.mov')], 'ffmpeg alpha');
  // SRT: one cue per word.
  let srt = '';
  let idx = 0;
  for (const s of plan.sentences) {
    for (const w of s.words || []) {
      idx++;
      srt += `${idx}\n${srtTime(w.start)} --> ${srtTime(w.end)}\n${w.word}\n\n`;
    }
  }
  fs.writeFileSync(path.join(outDir, 'captions.srt'), srt);
  return { frames: total, withWord: n, srtCues: idx };
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.story || !args.out) {
    console.error('Usage: node engine/captions.mjs --story <plan.json> --out <captions-dir> [--width 1080 --height 1920 --fps 24]');
    process.exit(1);
  }
  const plan = normalisePlan(JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8')));
  buildCaptionClips(plan, path.resolve(args.out), {
    width: args.width ? Number(args.width) : undefined,
    height: args.height ? Number(args.height) : undefined,
    fps: args.fps ? Number(args.fps) : undefined,
  }).then((r) => console.log(`captions: ${r.frames} frames, ${r.withWord} with a word, ${r.srtCues} SRT cues -> ${path.resolve(args.out)}`))
    .catch((e) => { console.error(e.message); process.exit(1); });
}

if (import.meta.url === `file://${process.argv[1]}`) main();
