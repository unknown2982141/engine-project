#!/usr/bin/env python3
"""make_dialogue_narration.py — Red Button narration with one wired dialogue voice.

The Red Button script is third-person narration EXCEPT for one passage
of direct quoted dialogue — the Stranger's whisper. Everything else
that looks like speech is reported/indirect speech and stays in the
narrator's voice. The split is found from the script text itself
(the line starting "He whispers,"), not from hard-coded line numbers,
because the file's script section breaks lines differently from the
shot tables (here "Mia walks forward. One step. Two steps. Three
steps." is ONE line, and the whisper spans TWO lines):

    Narration (Kokoro af_bella, speed 1.2, +4 semitones rubberband):
        script lines 1-25, "He whispers," (narration frame at the
        start of line 26), lines 28-30.
    Stranger dialogue (Kokoro am_eric, speed 0.9, -3 dB, no shift):
        "It must be pressed before the last bell. Not one second
        later." (rest of line 26 + line 27).

    Reported speech that stays narration (NOT dialogue):
        line 6  — the baker's sign text, "Stay 3 steps back." (a sign,
                  read aloud by the narrator, not spoken by the baker)
        lines 8-9 — Grandpa Ned "says ..." (reported, not quoted)
        line 15 — Mia "says good morning to it" (reported, not quoted)
    Mia, the Mayor and the Baker have NO direct quoted lines in this
    script, so they get no dialogue voice here. See audio/VOICE_PLAN.md.

Word counts are checked with narrate.tokenize (the repo's counter):
A + B + C must equal the script's 265 words, with no word missing
and none repeated. The build FAILS otherwise.

Honest labels: af_bella +4 semitones is a pitch-shifted young-adult
female voice, NOT a real child voice. No free offline voice in this
VM is a real child voice (Kokoro ships no child voice; edge-tts's
child voice en-US-AnaNeural is unreachable here — TLS blocked;
ElevenLabs has no key configured). am_eric is an adult male voice
read slow and quiet — a whisper-style read, not a true whisper.

    python3 tools/make_dialogue_narration.py [--speed 1.2] [--shift 4]
        [--out audio/narration.mp3]

Writes the stitched MP3 plus segment WAVs under
test-output/voice-build/ for inspection, and prints durations,
pace (wpm), RMS levels and join times. Backs up any existing
audio/narration.mp3 to audio/narration-am_adam-20261210.mp3 first
(only if that backup does not already exist).
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO_ROOT, "audio_tools"))

NARRATOR_VOICE = "af_bella"
NARRATOR_SPEED = 1.2
NARRATOR_SHIFT_ST = 4          # semitones, rubberband, duration-preserving
STRANGER_VOICE = "am_eric"
STRANGER_SPEED = 0.9
STRANGER_DB = -3.0             # relative to narrator RMS
GAP_AFTER_WHISPERS_S = 0.25    # beat after "He whispers,"
GAP_AFTER_STRANGER_S = 0.30    # beat after "Not one second later."


def sh(cmd: list[str]) -> str:
    out = subprocess.run(cmd, check=True, capture_output=True, text=True)
    return out.stderr + out.stdout


def synth(pipeline, text: str, voice: str, speed: float):
    import numpy as np

    chunks = []
    for _, _, audio in pipeline(text, voice=voice, speed=speed):
        chunks.append(audio)
    if not chunks:
        raise RuntimeError(f"kokoro returned no audio for {voice}")
    return np.concatenate(chunks)


def trim_silence(src: str, dst: str) -> None:
    """Trim leading/trailing silence (areverse trick)."""
    sh(["ffmpeg", "-y", "-v", "error", "-i", src, "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB,"
        "areverse", dst])


def pitch_shift(src: str, dst: str, semitones: float) -> None:
    factor = 2 ** (semitones / 12.0)
    sh(["ffmpeg", "-y", "-v", "error", "-i", src, "-af",
        f"rubberband=pitch={factor:.4f}", dst])


def volume_stats(path: str) -> dict[str, float]:
    out = sh(["ffmpeg", "-i", path, "-af", "volumedetect",
              "-vn", "-sn", "-dn", "-f", "null", "-"])
    stats = {}
    for key in ("mean_volume", "max_volume"):
        m = re.search(rf"{key}: ([-\d.]+) dB", out)
        if not m:
            raise RuntimeError(f"volumedetect {key} failed on {path}")
        stats[key] = float(m.group(1))
    return stats


def duration_s(path: str) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], check=True, capture_output=True, text=True)
    return float(out.stdout.strip())


def split_script(lines: list[str]) -> tuple[str, str, str]:
    """Split the script into (narrator_before, stranger, narrator_after).

    Finds the line starting 'He whispers,'; the narration frame is
    everything before it plus 'He whispers,'; the dialogue is the
    rest of that line plus following lines that start with a quote
    (the whisper continues onto the next line); the rest is narration.
    """
    idx = next(i for i, ln in enumerate(lines)
               if ln.startswith("He whispers,"))
    frame, rest = "He whispers,", lines[idx][len("He whispers,"):].strip()
    dialogue_parts = [rest.strip(' "')] if rest else []
    j = idx + 1
    while j < len(lines) and lines[j].lstrip().startswith('"'):
        dialogue_parts.append(lines[j].strip().strip('"'))
        j += 1
    seg_a = " ".join(lines[:idx] + [frame])
    seg_b = " ".join(dialogue_parts)
    seg_c = " ".join(lines[j:])
    return seg_a, seg_b, seg_c


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--speed", type=float, default=NARRATOR_SPEED)
    parser.add_argument("--shift", type=float, default=NARRATOR_SHIFT_ST)
    parser.add_argument("--script", default=os.path.join(
        REPO_ROOT, "scripts", "red-button.md"))
    parser.add_argument("--out", default=os.path.join(
        REPO_ROOT, "audio", "narration.mp3"))
    parser.add_argument("--workdir", default=os.path.join(
        REPO_ROOT, "test-output", "voice-build"))
    args = parser.parse_args(argv)

    from narrate import read_script_lines, tokenize  # noqa: E402
    from kokoro import KPipeline  # noqa: E402
    import soundfile as sf  # noqa: E402

    lines = read_script_lines(args.script, markdown=True)
    seg_a_text, seg_b_text, seg_c_text = split_script(lines)
    counts = {k: len(tokenize([v])) for k, v in
              [("A", seg_a_text), ("B", seg_b_text), ("C", seg_c_text)]}
    total_script = len(tokenize(lines))
    total_segs = sum(counts.values())
    print(f"segments: A={counts['A']} words (narration, lines 1-25 + "
          f"'He whispers,'), B={counts['B']} words (Stranger), "
          f"C={counts['C']} words (narration, lines 28-30)")
    print(f"segment total {total_segs} vs script {total_script} words")
    if total_segs != total_script:
        raise RuntimeError(
            f"segment word count {total_segs} != script {total_script}: "
            "a word is missing or repeated — refusing to build")
    # The dialogue must be exactly the stranger's two sentences.
    if seg_b_text != ("It must be pressed before the last bell. "
                      "Not one second later."):
        raise RuntimeError(f"unexpected dialogue segment: {seg_b_text!r}")

    os.makedirs(args.workdir, exist_ok=True)
    print("loading Kokoro pipeline lang=a ...", flush=True)
    pipeline = KPipeline(lang_code="a")

    raw = {}
    for name, text, voice, speed in [
            ("A", seg_a_text, NARRATOR_VOICE, args.speed),
            ("B", seg_b_text, STRANGER_VOICE, STRANGER_SPEED),
            ("C", seg_c_text, NARRATOR_VOICE, args.speed)]:
        audio = synth(pipeline, text, voice, speed)
        path = os.path.join(args.workdir, f"seg-{name}-raw.wav")
        sf.write(path, audio, 24000)
        raw[name] = path
        print(f"synth seg {name}: {voice} speed={speed} "
              f"{len(audio) / 24000:.2f}s -> {path}")

    # Trim silence, pitch-shift narrator segments, gain-match stranger.
    proc = {}
    for name in ("A", "C"):
        trimmed = os.path.join(args.workdir, f"seg-{name}-trim.wav")
        trim_silence(raw[name], trimmed)
        shifted = os.path.join(args.workdir, f"seg-{name}-shift.wav")
        pitch_shift(trimmed, shifted, args.shift)
        proc[name] = shifted
        print(f"seg {name}: trimmed {duration_s(raw[name]):.2f}s -> "
              f"{duration_s(trimmed):.2f}s, +{args.shift:g}st -> "
              f"{duration_s(shifted):.2f}s")
    trimmed_b = os.path.join(args.workdir, "seg-B-trim.wav")
    trim_silence(raw["B"], trimmed_b)
    vol_a = volume_stats(proc["A"])["mean_volume"]
    vol_b = volume_stats(trimmed_b)["mean_volume"]
    gain_b = (vol_a + STRANGER_DB) - vol_b
    proc["B"] = os.path.join(args.workdir, "seg-B-gain.wav")
    sh(["ffmpeg", "-y", "-v", "error", "-i", trimmed_b, "-af",
        f"volume={gain_b:.2f}dB", proc["B"]])
    print(f"levels: narrator mean {vol_a:.1f} dB, stranger raw {vol_b:.1f} dB, "
          f"stranger gain {gain_b:+.2f} dB -> target {vol_a + STRANGER_DB:.1f} dB")

    # Stitch: A + gap + B + gap + C, then MP3.
    gap1 = os.path.join(args.workdir, "gap1.wav")
    gap2 = os.path.join(args.workdir, "gap2.wav")
    for gap_path, secs in [(gap1, GAP_AFTER_WHISPERS_S),
                           (gap2, GAP_AFTER_STRANGER_S)]:
        sh(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
            "anullsrc=r=24000:cl=stereo", "-t", str(secs),
            "-c:a", "pcm_s16le", gap_path])
    stitched = os.path.join(args.workdir, "narration-stitched.wav")
    sh(["ffmpeg", "-y", "-v", "error",
        "-i", proc["A"], "-i", gap1, "-i", proc["B"], "-i", gap2,
        "-i", proc["C"],
        "-filter_complex",
        "[0:a][1:a][2:a][3:a][4:a]concat=n=5:v=0:a=1[out]",
        "-map", "[out]", stitched])
    dur_a = duration_s(proc["A"])
    dur_b = duration_s(proc["B"])
    print(f"joins: A ends {dur_a:.2f}s, B runs "
          f"{dur_a + GAP_AFTER_WHISPERS_S:.2f}s-"
          f"{dur_a + GAP_AFTER_WHISPERS_S + dur_b:.2f}s, "
          f"C starts {dur_a + GAP_AFTER_WHISPERS_S + dur_b + GAP_AFTER_STRANGER_S:.2f}s")

    if os.path.exists(args.out):
        backup = os.path.join(os.path.dirname(args.out),
                              "narration-am_adam-20261210.mp3")
        if not os.path.exists(backup):
            shutil.copy2(args.out, backup)
            print(f"backup: existing narration -> {backup}")
    sh(["ffmpeg", "-y", "-v", "error", "-i", stitched,
        "-codec:a", "libmp3lame", "-b:a", "128k", args.out])
    total = duration_s(args.out)
    stats = volume_stats(args.out)
    print(f"wrote {args.out}: {total:.3f}s, "
          f"{total_script / total * 60:.1f} wpm ({total_script} words), "
          f"{os.path.getsize(args.out)} bytes, "
          f"max volume {stats['max_volume']:.1f} dB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
