#!/usr/bin/env python3
"""mix.py — mix narration + music bed + SFX into the final audio.

    python mix.py --name red-button
    python mix.py --narration audio/narration.mp3 --cues audio/cues/red-button.json \\
        --out audio/mix/red-button-mix.mp3

What goes in:
    narration  audio/narration.mp3 (or --narration). Full volume.
               Falls back to audio/narration-placeholder.mp3 (silence)
               so the mix can still be tested before real narration exists.
    music      audio/music.mp3 if you dropped an instrumental there,
               otherwise the generated placeholder audio/music-bed.wav
               (8 s, loopable, labelled placeholder — see audio/README.md).
               Looped under the voice at -20 dB (volume 0.10) and ducked
               to -28 dB (0.04) for the last 10 seconds, where the
               red-sky beat plays near-silently.
    sfx        audio/sfx/*.wav, placed at cue times from a cues JSON file
               ([{"sfx": "clock-bell.wav", "at": 74.5, "gain_db": -6}]).
               With no --cues, built-in Red Button defaults are derived
               from the timings file: footsteps on "One"/"Two"/"Three",
               clock bell on "strike", gasp on "gasps", red-sky drone on
               "red" (the sky-turns-red word).

Output is MP3 (192k) unless the output name ends in .wav. Length is
the narration length (amix duration=first). Requires ffmpeg on PATH;
no API key is involved.

LOUDNESS. After the mix, the file is measured and normalised to
−14 LUFS (playlikemen target; laSenu's measured range is −14 to
−16 LUFS) with ffmpeg's loudnorm filter, unless --no-loudnorm is
passed. The measured integrated loudness before and after is printed.
If ffmpeg has no loudnorm filter, the step is skipped with a warning
and the mix is left as-is — the target is then UNVERIFIED, and no
loudness number is printed or claimed. Never fake a measurement.

Cue times are seconds from the start of the narration. "at" is the
moment the SFX starts; pick the word-start time of the word it lands
on (see audio/timings/*-words.json).
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(REPO_ROOT, "audio")
SFX_DIR = os.path.join(AUDIO_DIR, "sfx")

MUSIC_DB = -20.0   # music bed under the voice
MUSIC_DUCK_DB = -28.0  # ducked level for the final 10 seconds
DUCK_LAST_S = 10.0

# Loudness target for the finished mix (see module docstring).
TARGET_LUFS = -14.0   # playlikemen: -14 LUFS; laSenu range: -14 to -16
TARGET_TP_DB = -1.5   # true-peak ceiling for the loudnorm pass
TARGET_LRA = 11.0     # loudness-range target for the loudnorm pass


def _db_to_gain(db: float) -> float:
    return 10 ** (db / 20.0)


def _codec_for(out: str) -> list[str]:
    return ["-codec:a", "libmp3lame" if out.endswith(".mp3")
            else "pcm_s16le"]


def find_narration(explicit: str | None) -> str:
    """Narration file: explicit path, else narration.mp3, else the
    silent placeholder (so a mix can be tested with no real voice)."""
    if explicit:
        return explicit
    for candidate in ("narration.mp3", "narration-placeholder.mp3"):
        path = os.path.join(AUDIO_DIR, candidate)
        if os.path.exists(path):
            return path
    raise FileNotFoundError(
        "no narration found: run narrate.py first, or pass --narration")


def find_music(explicit: str | None) -> tuple[str, str]:
    """Music source: explicit path, else a user-dropped audio/music.mp3,
    else the generated placeholder bed. Returns (path, label)."""
    if explicit:
        return explicit, "explicit path"
    dropped = os.path.join(AUDIO_DIR, "music.mp3")
    if os.path.exists(dropped):
        return dropped, "user instrumental (audio/music.mp3)"
    bed = os.path.join(AUDIO_DIR, "music-bed.wav")
    if os.path.exists(bed):
        return bed, "generated placeholder bed (audio/music-bed.wav)"
    raise FileNotFoundError(
        "no music found: drop an instrumental at audio/music.mp3 or "
        "keep the generated audio/music-bed.wav")


def default_cues(timings_path: str | None) -> list[dict]:
    """Red Button cue defaults, read off the timings file.

    Each cue lands on a word: {"sfx", "at" (word start, seconds),
    "gain_db"}. Falls back to fixed times (for the ~77.6 s estimated
    narration) when no timings file exists.
    """
    fallbacks = {"One": 61.0, "Two": 62.4, "Three": 63.8,
                 "strike": 72.5, "gasps": 71.0, "red": 75.5}
    starts: dict[str, list[float]] = {}
    if timings_path and os.path.exists(timings_path):
        with open(timings_path, encoding="utf-8") as fh:
            for entry in json.load(fh):
                starts.setdefault(entry["word"], []).append(entry["start"])
    # "red" appears twice: line 1 ("big red button") and line 30
    # ("the whole sky turns red"). The drone belongs to the last one.
    # Every other cue word occurs once, so first == only occurrence.
    last_occurrence = {"red"}
    cues = []
    for word, sfx, gain in (("One", "footstep-thud.wav", -6),
                            ("Two", "footstep-thud.wav", -6),
                            ("Three", "footstep-thud.wav", -6),
                            ("strike", "clock-bell.wav", -6),
                            ("gasps", "gasp-breath-placeholder.wav", -3),
                            ("red", "red-sky-drone.wav", -10)):
        times = starts.get(word)
        if times:
            at = times[-1] if word in last_occurrence else times[0]
        else:
            at = fallbacks[word]
        cues.append({"sfx": sfx, "at": round(at, 3), "gain_db": gain})
    return cues


def load_cues(path: str | None, timings_path: str | None) -> list[dict]:
    if path:
        with open(path, encoding="utf-8") as fh:
            cues = json.load(fh)
        if not isinstance(cues, list):
            raise ValueError(f"{path}: cues file must be a JSON list")
        return cues
    return default_cues(timings_path)


def narration_duration(path: str) -> float | None:
    """Duration in seconds via ffprobe; None when it cannot be read."""
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", path],
            capture_output=True, text=True, check=True)
        return float(result.stdout.strip())
    except (subprocess.CalledProcessError, ValueError, FileNotFoundError):
        return None


def loudnorm_available() -> bool:
    """True when this ffmpeg build has the loudnorm filter.

    Checked by asking ffmpeg about the filter; never assumed from
    the ffmpeg version alone. Returns False (no exception) when
    ffmpeg is missing or the filter is absent.
    """
    try:
        result = subprocess.run(
            ["ffmpeg", "-h", "filter=loudnorm"],
            capture_output=True, text=True)
    except FileNotFoundError:
        return False
    return result.returncode == 0 and "loudnorm" in result.stdout


def measure_loudness(path: str, target_lufs: float = TARGET_LUFS) -> dict | None:
    """Measure a file's loudness with ffmpeg loudnorm (EBU R128).

    Returns the parsed loudnorm JSON (keys include input_i,
    input_tp, input_lra, target_offset) or None when the measurement
    could not be made — ffmpeg missing, no loudnorm filter, file
    unreadable, or the JSON not found in ffmpeg's output. None means
    "not measured", never a guessed number: callers must say so.
    """
    if not loudnorm_available():
        return None
    try:
        result = subprocess.run(
            ["ffmpeg", "-i", path, "-vn", "-af",
             f"loudnorm=I={target_lufs}:TP={TARGET_TP_DB}:LRA={TARGET_LRA}"
             ":print_format=json",
             "-f", "null", "-"],
            capture_output=True, text=True)
    except FileNotFoundError:
        return None
    # loudnorm prints its JSON to stderr, after the filter log lines.
    import re
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", result.stderr)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except ValueError:
        return None


def normalize_loudness(path: str, target_lufs: float = TARGET_LUFS) -> dict | None:
    """Normalise ``path`` in place to ``target_lufs`` LUFS.

    Single-pass loudnorm (linear=true), re-encoded with the same
    codec as the file's extension — so an MP3 mix is re-encoded once,
    with a small quality cost; that is the price of the step, and it
    is stated here rather than hidden. The file is replaced via a
    temp file, so a failed ffmpeg run leaves the original untouched.

    Returns the post-normalisation measurement dict, or None when
    the step could not run (no loudnorm filter / ffmpeg missing /
    measurement failed after the pass). Prints what it did; when it
    returns None it also prints a warning that the target is
    unverified — the caller must not claim −14 LUFS in that case.
    """
    if not loudnorm_available():
        print(f"mix: WARNING ffmpeg has no loudnorm filter — "
              f"loudness target {target_lufs:g} LUFS NOT verified, "
              f"mix left as-is: {path}")
        return None
    before = measure_loudness(path, target_lufs)
    if before is not None:
        print(f"mix: loudness before normalisation: "
              f"{before.get('input_i')} LUFS integrated, "
              f"true peak {before.get('input_tp')} dBTP")
    tmp = path + ".loudnorm-tmp" + (".mp3" if path.endswith(".mp3") else ".wav")
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", path, "-af",
           f"loudnorm=I={target_lufs}:TP={TARGET_TP_DB}:LRA={TARGET_LRA}"
           ":linear=true",
           *_codec_for(path)]
    if path.endswith(".mp3"):
        cmd += ["-b:a", "192k"]
    cmd += [tmp]
    try:
        subprocess.run(cmd, check=True)
    except (subprocess.CalledProcessError, FileNotFoundError) as exc:
        print(f"mix: WARNING loudness normalisation failed ({exc}) — "
              f"loudness target {target_lufs:g} LUFS NOT verified, "
              f"mix left as-is: {path}")
        if os.path.exists(tmp):
            os.unlink(tmp)
        return None
    os.replace(tmp, path)
    after = measure_loudness(path, target_lufs)
    if after is not None:
        print(f"mix: loudness after normalisation: "
              f"{after.get('input_i')} LUFS integrated, "
              f"true peak {after.get('input_tp')} dBTP "
              f"(target {target_lufs:g} LUFS)")
    else:
        print(f"mix: WARNING could not re-measure loudness after "
              f"normalisation — target {target_lufs:g} LUFS NOT verified")
    return after


def build_command(narration: str, music: str, cues: list[dict],
                  out: str, duration: float | None = None) -> list[str]:
    """Build the ffmpeg command. Inputs: 0 narration, 1 music,
    2..n SFX. Music is looped, quiet, and ducked over 2 s to the ducked
    level for the final DUCK_LAST_S seconds (needs the narration
    duration; without it the bed stays flat at MUSIC_DB).
    Each SFX is delayed to its cue time. amix duration=first keeps
    the mix the length of the narration."""
    inputs = ["-i", narration, "-stream_loop", "-1", "-i", music]
    for cue in cues:
        inputs += ["-i", os.path.join(SFX_DIR, cue["sfx"])]

    filters = []
    base = _db_to_gain(MUSIC_DB)          # 0.10  (-20 dB)
    ducked = _db_to_gain(MUSIC_DUCK_DB)   # 0.04  (-28 dB)
    if duration is not None and duration > DUCK_LAST_S + 2:
        start = duration - DUCK_LAST_S
        ratio = ducked / base
        # Ramp from full bed to ducked over 2 s, starting at `start`.
        # Single quotes protect the commas inside the expression.
        expr = (f"{base:.4f}*if(lt(t,{start:.3f}),1,"
                f"if(gt(t,{start + 2:.3f}),{ratio:.4f},"
                f"1-(t-{start:.3f})/2*{1 - ratio:.4f}))")
        filters.append(f"[1:a]volume='{expr}':eval=frame[music]")
    else:
        filters.append(f"[1:a]volume={base:.4f}[music]")
    mixed = ["[0:a]", "[music]"]
    for i, cue in enumerate(cues):
        idx = 2 + i
        delay_ms = int(round(float(cue["at"]) * 1000))
        gain = _db_to_gain(float(cue.get("gain_db", -6)))
        filters.append(
            f"[{idx}:a]adelay={delay_ms}:all=1,volume={gain:.4f}[sfx{i}]")
        mixed.append(f"[sfx{i}]")
    n_inputs = 2 + len(cues)
    filters.append(
        f"{''.join(mixed)}amix=inputs={n_inputs}:duration=first:"
        f"normalize=0[aout]")
    cmd = ["ffmpeg", "-y", "-v", "error"] + inputs + [
        "-filter_complex", ";".join(filters),
        "-map", "[aout]",
        "-codec:a", "libmp3lame" if out.endswith(".mp3") else "pcm_s16le",
        "-b:a", "192k", out,
    ]
    return cmd


def mix(narration: str | None = None, music: str | None = None,
        cues_path: str | None = None, timings_path: str | None = None,
        out: str | None = None, name: str = "red-button",
        target_lufs: float = TARGET_LUFS,
        loudnorm: bool = True) -> str:
    """Mix one story. Returns the output path.

    With loudnorm=True (default) the finished mix is measured and
    normalised to ``target_lufs`` LUFS (see normalize_loudness);
    pass loudnorm=False to skip that step.
    """
    narration_path = find_narration(narration)
    music_path, music_label = find_music(music)
    if timings_path is None:
        timings_path = os.path.join(AUDIO_DIR, "timings", f"{name}-words.json")
    cues = load_cues(cues_path, timings_path)
    missing = [c["sfx"] for c in cues
               if not os.path.exists(os.path.join(SFX_DIR, c["sfx"]))]
    if missing:
        raise FileNotFoundError(f"missing SFX files in audio/sfx/: {missing}")
    out = out or os.path.join(AUDIO_DIR, "mix", f"{name}-mix.mp3")
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    duration = narration_duration(narration_path)
    if duration is None:
        print("mix: could not read narration duration — music bed will "
              "not duck at the end")
    cmd = build_command(narration_path, music_path, cues, out, duration)
    print(f"mix: narration {os.path.basename(narration_path)}")
    print(f"mix: music {music_label}")
    print(f"mix: {len(cues)} SFX cues: " +
          ", ".join(f"{c['sfx']}@{c['at']}s" for c in cues))
    subprocess.run(cmd, check=True)
    print(f"mix: wrote {out} ({os.path.getsize(out)} bytes)")
    if loudnorm:
        normalize_loudness(out, target_lufs)
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--name", default="red-button",
                        help="story slug (finds timings, names output)")
    parser.add_argument("--narration", default=None)
    parser.add_argument("--music", default=None,
                        help="music file; default: audio/music.mp3 if present, "
                             "else the generated music-bed.wav")
    parser.add_argument("--cues", default=None,
                        help="cues JSON file; default: derived from timings")
    parser.add_argument("--timings", default=None)
    parser.add_argument("--out", default=None)
    parser.add_argument("--target-lufs", type=float, default=TARGET_LUFS,
                        help="integrated loudness target in LUFS "
                             f"(default {TARGET_LUFS:g}; playlikemen -14, "
                             "laSenu range -14 to -16)")
    parser.add_argument("--no-loudnorm", action="store_true",
                        help="skip the loudness measure/normalise step; "
                             "the mix loudness is then unverified")
    args = parser.parse_args(argv)
    try:
        mix(args.narration, args.music, args.cues, args.timings,
            args.out, args.name, args.target_lufs,
            loudnorm=not args.no_loudnorm)
    except (FileNotFoundError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"mix: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
