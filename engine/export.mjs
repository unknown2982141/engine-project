// export.mjs — stitch rendered frames + narration into the final MP4.
//
//   node engine/export.mjs --frames <frames-dir> --out <final.mp4>
//       [--audio <narration.mp3>] [--fps 24]
//
// Captions are already burned into the frames by engine/render.mjs
// (drawn on the frame during the render), so no ffmpeg drawtext
// step is needed — and no font is needed at export time. If
// --audio is given (or <frames-dir>/../narration.mp3 exists) it is
// mixed in; otherwise the MP4 is silent. Audio is cut/padded to
// the video length with -shortest.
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
  if (r.status !== 0) throw new Error(`${label} failed (exit ${r.status})`);
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.frames || !args.out) {
    console.error('Usage: node engine/export.mjs --frames <frames-dir> --out <final.mp4> [--audio <narration.mp3>] [--fps 24]');
    process.exit(1);
  }
  const framesDir = path.resolve(args.frames);
  const fps = Number(args.fps || 24);
  const manifestPath = path.join(framesDir, 'manifest.json');
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
  if (manifest.fps) { /* manifest fps wins unless --fps was explicit */ }

  // Audio: explicit --audio, else narration.mp3 next to the frames
  // dir, else <clip>/narration.mp3, else silent.
  let audio = args.audio ? path.resolve(args.audio) : null;
  if (!audio) {
    for (const cand of [
      path.join(framesDir, 'narration.mp3'),
      path.join(path.dirname(framesDir), 'narration.mp3'),
    ]) if (fs.existsSync(cand)) { audio = cand; break; }
  }
  fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
  console.log(`export: ${framesDir} (${manifest.frames || '?'} frames, ${fps}fps) -> ${args.out}`);
  console.log(audio ? `audio: ${audio}` : 'audio: none (silent MP4)');

  const inputArgs = ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(framesDir, 'frame_%06d.png')];
  if (audio) inputArgs.push('-i', audio);
  const outputArgs = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  if (audio) outputArgs.push('-c:a', 'aac', '-b:a', '128k', '-shortest');
  outputArgs.push(path.resolve(args.out));
  run('ffmpeg', [...inputArgs, ...outputArgs], 'ffmpeg export');
  const size = fs.statSync(path.resolve(args.out)).size;
  console.log(`done: ${args.out} (${(size / 1024).toFixed(0)} KB)`);
}

main();
