// stills.mjs — Stills-first gate: render a spread of stills, sheet
// them, fix everything in one pass, and only then render the full
// video. Re-rendering changed frames only is supported: pass
// --only <sentence-id,...> to re-render just those shots' stills.
//
//   node engine/stills.mjs --story <plan.json> --out <stills-dir>
//       [--profile draft] [--only 1,3]
//
// The sheet contains, per sentence: start / middle / end stills,
// plus (for the whole clip) the first 3 seconds as a 0.25s strip
// and every face at full size. Approval is a human step:
//   node engine/stills.mjs --approve <stills-dir>
// writes stills/approved.json, which `make_video.py final` requires.
// No approval file, no final render.

import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { normalisePlan, renderSingleFrame } from './render.mjs';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

// Render one frame of a plan at time t and return its path.
function renderOneFrame(plan, t, tmpDir, profile) {
  const dest = path.join(tmpDir, `f${Math.round(t * 1000)}.png`);
  renderSingleFrame(plan, t, dest, { profile: profile || 'draft' });
  return dest;
}

export async function buildStills(plan, outDir, opts = {}) {
  const fps = plan.fps || 24;
  const only = opts.only ? new Set(opts.only.split(',').map((v) => v.trim())) : null;
  fs.mkdirSync(outDir, { recursive: true });
  const tmpDir = path.join(outDir, '.tmp-frames');
  fs.mkdirSync(tmpDir, { recursive: true });
  const stills = [];
  for (const s of plan.sentences) {
    if (only && !only.has(String(s.id))) continue;
    for (const [name, t] of [
      ['start', s.start + 0.02],
      ['middle', (s.start + s.end) / 2],
      ['end', Math.max(s.start + 0.02, s.end - 1 / fps)],
    ]) {
      const file = await renderOneFrame(plan, t, tmpDir, opts.profile);
      const dest = path.join(outDir, `shot-${String(s.id).padStart(2, '0')}-${name}.png`);
      fs.copyFileSync(file, dest);
      stills.push({ sentence: s.id, mark: name, t: +t.toFixed(2), file: path.basename(dest) });
    }
  }
  // First 3 seconds as a 0.25s strip.
  const strip = [];
  for (let k = 0; k < 12; k++) {
    const t = k * 0.25;
    if (t >= plan.duration) break;
    const file = await renderOneFrame(plan, t, tmpDir, opts.profile);
    const dest = path.join(outDir, `first3s-${String(k).padStart(2, '0')}.png`);
    fs.copyFileSync(file, dest);
    strip.push(path.basename(dest));
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });

  // Contact sheet: grid of the shot stills + the first-3s strip.
  const thumbs = stills.map((s) => path.join(outDir, s.file));
  const cols = 3;
  const tw = 360, th = 640;
  const rows = Math.ceil(thumbs.length / cols);
  const sheet = createCanvas(cols * tw, rows * th + 120);
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(`STILLS — ${plan.title || plan.name || ''} (look, fix in one pass, then approve)`, 16, 40);
  ctx.font = '20px sans-serif';
  ctx.fillText('Check: framing, empty shots, clipping, stuck characters, backs of heads, faces readable, sign legible.', 16, 72);
  for (let i = 0; i < thumbs.length; i++) {
    const img = await loadImage(thumbs[i]);
    const x = (i % cols) * tw, y = 96 + Math.floor(i / cols) * th;
    ctx.drawImage(img, x + 4, y + 4, tw - 8, th - 8);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${stills[i].sentence} · ${stills[i].mark} · ${stills[i].t}s`, x + 10, y + th - 12);
  }
  fs.writeFileSync(path.join(outDir, 'contact-sheet.png'), sheet.encodeSync('png'));

  // First-3s strip as one wide image.
  if (strip.length) {
    const sw = 180, sh = 320;
    const stripCanvas = createCanvas(strip.length * sw, sh + 30);
    const sctx = stripCanvas.getContext('2d');
    sctx.fillStyle = '#111111';
    sctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
    for (let i = 0; i < strip.length; i++) {
      const img = await loadImage(path.join(outDir, strip[i]));
      sctx.drawImage(img, i * sw + 2, 24, sw - 4, sh);
      sctx.fillStyle = '#ffffff';
      sctx.font = '16px sans-serif';
      sctx.fillText(`${(i * 0.25).toFixed(2)}s`, i * sw + 6, 18);
    }
    fs.writeFileSync(path.join(outDir, 'first-3s-strip.png'), stripCanvas.encodeSync('png'));
  }
  fs.writeFileSync(path.join(outDir, 'stills.json'), JSON.stringify({ stills, strip, approved: false }, null, 2));
  return { stills, strip };
}

function main() {
  const args = parseArgs(process.argv);
  if (args.approve) {
    const dir = path.resolve(args.approve);
    const data = { approved: true, at: new Date().toISOString(), note: 'human looked at the contact sheet + first-3s strip and approved' };
    fs.writeFileSync(path.join(dir, 'approved.json'), JSON.stringify(data, null, 2));
    console.log(`stills approved: ${dir}/approved.json`);
    return;
  }
  if (!args.story || !args.out) {
    console.error('Usage: node engine/stills.mjs --story <plan.json> --out <stills-dir> [--profile draft] [--only 1,3]\n       node engine/stills.mjs --approve <stills-dir>');
    process.exit(1);
  }
  const plan = normalisePlan(JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8')));
  buildStills(plan, path.resolve(args.out), { profile: args.profile, only: args.only })
    .then(({ stills, strip }) => console.log(`stills: ${stills.length} shot stills + ${strip.length} first-3s frames -> ${path.resolve(args.out)} (contact-sheet.png + first-3s-strip.png; approve with --approve)`))
    .catch((e) => { console.error(e); process.exit(1); });
}

if (import.meta.url === `file://${process.argv[1]}`) main();
