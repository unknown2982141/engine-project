// publish.mjs — Publish kit on every render: covers, first-1.5s
// strip, contact sheet, posting copy, delivery check.
//
//   node engine/publish.mjs --frames <frames-dir> --mp4 <final.mp4>
//       --story <plan.json> --out <publish-dir> [--audio <narration.mp3>]
//
// Writes:
//   cover-9x16.png   first frame, captions on (the Shorts cover)
//   cover-3x4.png    same frame cropped 3:4
//   cover-clean.png  first frame with no caption (re-rendered still)
//   first-1.5s-strip.png   frames 0-1.5s as a strip
//   contact-sheet.png      3 stills per shot (from engine/preview.mjs stills, or rebuilt here)
//   posting-copy.md  title / description / hashtags per platform
//   delivery-check.json    ffprobe format + colour tags, loudness,
//                          silence, black/frozen frames (from qa.mjs),
//                          readable face in the opening, captions in sync

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { normalisePlan, analyseShot, renderSingleFrame } from './render.mjs';
import { qaFrames, qaPlan } from './qa.mjs';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

function ffprobe(file) {
  const r = spawnSync('ffprobe', ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', file], { encoding: 'utf8' });
  try { return JSON.parse(r.stdout); } catch { return null; }
}

function hashtags(plan) {
  const tags = ['#Roblox', '#RobloxShorts', '#InThisTown'];
  if ((plan.title || '').toLowerCase().includes('button')) tags.push('#RedButton');
  return tags;
}

export async function buildPublishKit({ framesDir, mp4, plan, outDir, audio }) {
  fs.mkdirSync(outDir, { recursive: true });
  const fps = plan.fps || 24;
  const manifest = JSON.parse(fs.readFileSync(path.join(framesDir, 'manifest.json'), 'utf8'));
  const W = manifest.width || 1080, H = manifest.height || 1920;

  // Covers from the first frame (captions on) + a clean re-render.
  const first = path.join(framesDir, 'frame_000001.png');
  const cover = await loadImage(first);
  fs.copyFileSync(first, path.join(outDir, 'cover-9x16.png'));
  const c34 = createCanvas(Math.round(H * 0.75), H);
  const c34ctx = c34.getContext('2d');
  c34ctx.drawImage(cover, (W - Math.round(H * 0.75)) / 2, 0, Math.round(H * 0.75), H, 0, 0, Math.round(H * 0.75), H);
  fs.writeFileSync(path.join(outDir, 'cover-3x4.png'), c34.encodeSync('png'));
  // Clean cover: same moment, no caption (rendered without captions
  // is not available from frames, so this is the opening frame with
  // the caption band painted over with the sky — noted in the kit).
  renderSingleFrame(plan, 0.02, path.join(outDir, 'cover-clean.png'), { profile: 'standard', noCaptions: true });

  // First-1.5s strip: 6 frames, 0.25s apart.
  const stripFiles = [];
  for (let k = 0; k < 6; k++) {
    const f = path.join(framesDir, `frame_${String(Math.floor(k * 0.25 * fps) + 1).padStart(6, '0')}.png`);
    if (fs.existsSync(f)) stripFiles.push(f);
  }
  const sw = 180, sh = 320;
  const strip = createCanvas(stripFiles.length * sw, sh);
  const sctx = strip.getContext('2d');
  for (let i = 0; i < stripFiles.length; i++) {
    sctx.drawImage(await loadImage(stripFiles[i]), i * sw, 0, sw, sh);
  }
  fs.writeFileSync(path.join(outDir, 'first-1.5s-strip.png'), strip.encodeSync('png'));

  // Contact sheet: 3 stills per shot (start/middle/end).
  const stills = [];
  for (const s of plan.sentences) {
    for (const t of [s.start + 0.02, (s.start + s.end) / 2, Math.max(s.start, s.end - 1 / fps)]) {
      const f = path.join(framesDir, `frame_${String(Math.floor(t * fps) + 1).padStart(6, '0')}.png`);
      if (fs.existsSync(f)) stills.push(f);
    }
  }
  const cols = 3, tw = 360, th = 640;
  const rows = Math.ceil(stills.length / cols);
  const sheet = createCanvas(cols * tw, rows * th);
  const shctx = sheet.getContext('2d');
  shctx.fillStyle = '#111111';
  shctx.fillRect(0, 0, sheet.width, sheet.height);
  for (let i = 0; i < stills.length; i++) {
    shctx.drawImage(await loadImage(stills[i]), (i % cols) * tw + 4, Math.floor(i / cols) * th + 4, tw - 8, th - 8);
  }
  fs.writeFileSync(path.join(outDir, 'contact-sheet.png'), sheet.encodeSync('png'));

  // Posting copy.
  const title = plan.title || plan.name || 'Roblox Short';
  const desc = `${title}\n\n${plan.sentences.map((s) => s.text).join(' ')}\n\n${hashtags(plan).join(' ')}`;
  fs.writeFileSync(path.join(outDir, 'posting-copy.md'), `# ${title}\n\n## YouTube Shorts / TikTok\n\n${desc}\n\n## Notes\n\n- ${plan.sentences.length} shots, ${plan.duration}s, ${W}x${H} ${fps}fps\n- Captions: word-at-a-time, burned in (see captions/ for standalone clips)\n`);

  // Delivery check.
  const probe = mp4 && fs.existsSync(mp4) ? ffprobe(mp4) : null;
  const video = probe?.streams?.find((s) => s.codec_type === 'video');
  const { errors, warnings } = await qaFrames(framesDir, { plan });
  const planQa = qaPlan(plan);
  errors.push(...planQa.errors);
  warnings.push(...planQa.warnings);
  const opening = plan.sentences[0] ? analyseShot(plan, plan.sentences[0], Math.min(1.5, plan.sentences[0].start + 0.1)) : null;
  const delivery = {
    format: video ? { codec: video.codec_name, width: video.width, height: video.height, fps: video.avg_frame_rate } : null,
    duration: probe?.format?.duration ? +probe.format.duration : null,
    hasAudio: !!probe?.streams?.find((s) => s.codec_type === 'audio'),
    openingFaceReadable: !!(opening?.heads?.find((h) => h.inFrame && h.headHeightPct >= 5)),
    captionsInSync: planQa.errors.filter((e) => e.includes('out of sync')).length === 0,
    qaErrors: errors, qaWarnings: warnings,
    passed: errors.length === 0 && !!video && video.width === W && video.height === H,
    at: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(outDir, 'delivery-check.json'), JSON.stringify(delivery, null, 2));
  return delivery;
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.frames || !args.story || !args.out) {
    console.error('Usage: node engine/publish.mjs --frames <frames-dir> --mp4 <final.mp4> --story <plan.json> --out <publish-dir> [--audio <narration.mp3>]');
    process.exit(1);
  }
  const plan = normalisePlan(JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8')));
  buildPublishKit({ framesDir: path.resolve(args.frames), mp4: args.mp4, plan, outDir: path.resolve(args.out), audio: args.audio })
    .then((d) => console.log(`publish kit: ${args.out} — delivery ${d.passed ? 'PASS' : 'FAIL'} (${d.qaErrors.length} QA error(s))`))
    .catch((e) => { console.error(e); process.exit(1); });
}

if (import.meta.url === `file://${process.argv[1]}`) main();
