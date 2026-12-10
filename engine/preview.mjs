// preview.mjs — low-res preview MP4 + 3 stills per shot from rendered frames.
//
//   node engine/preview.mjs --frames <frames-dir> --story <plan.json>
//       --out <preview.mp4> [--stills <stills-dir>] [--fps 24] [--scale 0.25]
//
// The preview is 25% (270x480 by default) so it is quick to watch
// and cheap to share; the stills are full-res PNGs, one each from
// the start / middle / end of every sentence, for frame-by-frame QA.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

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
  const r = spawnSync(cmd, args, { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`${label} failed (exit ${r.status}): ${cmd} ${args.join(' ')}`);
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.frames || !args.out) {
    console.error('Usage: node engine/preview.mjs --frames <frames-dir> --out <preview.mp4> [--story <plan.json>] [--stills <dir>] [--fps 24] [--scale 0.25]');
    process.exit(1);
  }
  const framesDir = path.resolve(args.frames);
  const fps = Number(args.fps || 24);
  const scale = Number(args.scale || 0.25);
  const manifestPath = path.join(framesDir, 'manifest.json');
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
  const W = manifest.width || 1080;
  const H = manifest.height || 1920;
  const outW = Math.round(W * scale / 2) * 2;
  const outH = Math.round(H * scale / 2) * 2;

  fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
  console.log(`preview: ${framesDir} -> ${args.out} (${outW}x${outH}, ${fps}fps)`);
  run('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(framesDir, 'frame_%06d.png'),
    '-vf', `scale=${outW}:${outH}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    path.resolve(args.out)], 'ffmpeg preview');

  if (args.story && args.stills) {
    const plan = JSON.parse(fs.readFileSync(path.resolve(args.story), 'utf8'));
    const sentences = plan.sentences || plan.shots || [];
    const stillsDir = path.resolve(args.stills);
    fs.mkdirSync(stillsDir, { recursive: true });
    let n = 0;
    for (const s of sentences) {
      const marks = [
        ['start', s.start],
        ['middle', (s.start + s.end) / 2],
        ['end', Math.max(s.start, s.end - 1 / fps)],
      ];
      for (const [name, t] of marks) {
        const frameNo = Math.max(1, Math.min(manifest.frames || 999999, Math.floor(t * fps) + 1));
        const src = path.join(framesDir, `frame_${String(frameNo).padStart(6, '0')}.png`);
        if (!fs.existsSync(src)) { console.log(`  [warn] no frame ${frameNo} for sentence ${s.id} ${name}`); continue; }
        const dest = path.join(stillsDir, `shot-${String(s.id ?? n).padStart(2, '0')}-${name}.png`);
        fs.copyFileSync(src, dest);
        n++;
      }
    }
    console.log(`stills: ${n} written -> ${stillsDir}`);
  }
  const size = fs.statSync(path.resolve(args.out)).size;
  console.log(`done: ${args.out} (${(size / 1024).toFixed(0)} KB)`);
}

main();
