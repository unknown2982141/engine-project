#!/usr/bin/env python3
"""voice.py — voice profiles for the Roblox Shorts engine.

One narrator carries every Short: first-person young-boy narration in
the SensBlox style. This module holds the per-provider voice settings
for that narrator, so make_voice.py and narrate.py stay thin.

Honest note: none of the three providers ships a real child voice.
Each profile below is the closest young-male voice on that provider,
picked for a bright, young, storytelling read. If the user finds a
better voice id, change the id here — one place — not in the scripts.

ElevenLabs (best quality — the SensBlox setting, verified 2026-12-09):
    model: eleven_v3 (11v3)
    stability:        0.5
    similarity_boost: 0.8
    style:            0.3
    speed:            1.05
    voice_id: NOT a real id. tts.py ships the placeholder
    "11v3-young-boy" so nothing silently points at someone else's
    voice. Set ELEVENLABS_VOICE_ID in keys.env (see keys.example.env)
    to a real voice id from your ElevenLabs account, or pass
    --voice-id on the make_voice.py command line.

edge-tts (free default, Microsoft voices, no account):
    en-US-ChristopherNeural — young adult male, clear, good storyteller.
    Alternatives: en-GB-RyanNeural, en-US-GuyNeural, en-AU-NatashaNeural
    is female; keep the narrator male for the young-boy read.
    Rate: +5% (matches the ElevenLabs speed 1.05); pitch: +0 Hz.

Kokoro (free, offline):
    af_bella — young female, speed 1.2, +4 semitones rubberband pitch
    shift (median F0 260 Hz on the Red Button sample, 2026-12-10).
    Previous default am_adam (young adult male, median F0 133 Hz) is
    kept as the backup narration at audio/narration-am_adam-20261210.mp3.
    Alternatives: am_michael, am_eric (the Stranger's dialogue voice).

Usage:
    from voice import narrator_profile
    profile = narrator_profile("elevenlabs")   # -> VoiceProfile
    print(profile.settings)  # provider-specific settings dict

    from voice import character_profile
    mia = character_profile("Mia")  # -> CharacterProfile (dialogue voice)
    print(mia.edge_voice, mia.rate, mia.pitch)

Per-character dialogue voices (bungrahman idea, our own profiles):
    Narration is always the narrator above — one voice, first person.
    Quoted dialogue lines get a per-character Edge TTS profile (one
    male and one female base voice, plus rate/pitch offsets per
    character, so characters sound distinct). Kokoro has far fewer
    voices, so each character also names its closest Kokoro voice.
    ElevenLabs dialogue uses the same 11v3 settings as the narrator;
    a distinct ElevenLabs voice id per character is NOT set here —
    set one per character in keys.env only if you clone a voice for
    that character, otherwise dialogue falls back to edge-tts.

    Honest note, copied as a practice from bungrahman: these are
    *profiles*, not distinct real voices. Edge TTS voices really are
    different voices, but none of them is a real 9-year-old girl or a
    real whispering stranger — Mia's profile is the closest child
    voice plus a faster, higher read, the Stranger's is a slower,
    lower read. Never claim the dialogue was voiced by distinct
    actors. make_voice.py / narrate.py still synthesize narration
    only; the profiles below are the table a dialogue step calls.
    For Red Button, the Stranger's whisper IS wired:
    tools/make_dialogue_narration.py synthesizes the narration in
    the narrator voice, the Stranger's two quoted sentences in
    am_eric (slow, quiet), and stitches them — see audio/VOICE_PLAN.md
    for which lines are dialogue vs narration. General multi-voice
    dialogue for other stories is still to do.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field


@dataclass(frozen=True)
class VoiceProfile:
    """Voice + synthesis settings for one provider's narrator."""
    provider: str
    voice_id: str
    description: str
    # Provider-specific synthesis settings, passed through unchanged.
    settings: dict = field(default_factory=dict)


@dataclass(frozen=True)
class CharacterProfile:
    """Per-character dialogue voice profile.

    ``edge_voice`` / ``rate`` / ``pitch`` are passed straight to
    edge-tts (Microsoft voices, free, no account) — the dialogue
    provider. ``kokoro_voice`` is the closest Kokoro voice for the
    same character, for offline synthesis. ``elevenlabs_voice_id``
    is None unless the user sets a per-character ElevenLabs voice;
    dialogue must then fall back to edge-tts, never silently use
    the narrator's voice for a character.
    """
    name: str
    role: str
    edge_voice: str
    rate: str
    pitch: str
    kokoro_voice: str
    elevenlabs_voice_id: str | None = None

    @property
    def edge_settings(self) -> dict:
        """edge-tts settings dict, same shape as make_voice expects."""
        return {"rate": self.rate, "pitch": self.pitch, "volume": "+0%"}


# --- ElevenLabs: the SensBlox reference setting ---------------------------
ELEVENLABS_11V3 = {
    "model_id": "eleven_v3",
    "stability": 0.5,
    "similarity_boost": 0.8,
    "style": 0.3,
    "speed": 1.05,
    "output_format": "mp3_44100_128",
}

# --- edge-tts: free Microsoft voices --------------------------------------
EDGE_TTS_DEFAULT = {
    "rate": "+5%",   # matches ElevenLabs speed 1.05
    "pitch": "+0Hz",
    "volume": "+0%",
}

# --- Kokoro: free offline --------------------------------------------------
# Narrator default (chosen 2026-12-10, measured — see audio/VOICE_PLAN.md):
# af_bella at speed 1.2, pitch-shifted +4 semitones with ffmpeg rubberband
# (duration-preserving). Median F0 260 Hz on the Red Button sample, vs
# 133 Hz for the old am_adam narrator and 207 Hz for af_bella unshifted —
# the closest free offline approximation to a young storyteller / child
# voice (a 9-year-old reads ~250-280 Hz). It is a pitch-shifted
# young-adult female voice, NOT a real child voice: Kokoro ships no
# child voice, edge-tts's child voice is unreachable in this VM, and
# ElevenLabs has no key configured. Never present it as ElevenLabs 11v3.
KOKORO_DEFAULT = {
    "speed": 1.2,
    "lang_code": "a",  # American English
    "pitch_semitones": 4,  # rubberband pitch shift, applied by make_voice.py
}

_DEFAULTS = {
    "elevenlabs": ("11v3-young-boy", "ElevenLabs 11v3 — set a real voice id "
                   "in ELEVENLABS_VOICE_ID; see module docstring."),
    "edge-tts": ("en-US-ChristopherNeural", "Microsoft en-US-ChristopherNeural "
                 "(young adult male, free, no account)."),
    "kokoro": ("af_bella", "Kokoro af_bella (young female, free offline), "
               "speed 1.2, +4 semitones rubberband pitch shift — closest "
               "free approximation to a young storyteller; NOT a real "
               "child voice (Kokoro ships none)."),
}

_SETTINGS = {
    "elevenlabs": ELEVENLABS_11V3,
    "edge-tts": EDGE_TTS_DEFAULT,
    "kokoro": KOKORO_DEFAULT,
}


def narrator_profile(provider: str, voice_id: str | None = None) -> VoiceProfile:
    """Return the narrator profile for ``provider``.

    provider: "elevenlabs" | "edge-tts" | "kokoro".
    voice_id: override the default voice id. For ElevenLabs the default
    is a placeholder — pass a real id here or set ELEVENLABS_VOICE_ID.
    """
    provider = provider.lower()
    if provider not in _DEFAULTS:
        raise ValueError(
            f"unknown provider {provider!r}; want one of {sorted(_DEFAULTS)}"
        )
    default_id, description = _DEFAULTS[provider]
    if provider == "elevenlabs" and voice_id is None:
        voice_id = os.environ.get("ELEVENLABS_VOICE_ID") or default_id
    return VoiceProfile(
        provider=provider,
        voice_id=voice_id or default_id,
        description=description,
        settings=dict(_SETTINGS[provider]),
    )


def list_profiles() -> list[VoiceProfile]:
    """All three narrator profiles, in cheapest-first order."""
    return [narrator_profile(p) for p in ("edge-tts", "kokoro", "elevenlabs")]


# --- Per-character dialogue profiles (Edge TTS) ---------------------------
# One male and one female base voice each, distinguished by rate/pitch
# offsets (bungrahman pattern). Edge voice names are Microsoft's
# public voice catalogue; if Microsoft renames one, change it here —
# one place. Rates/pitches are relative to that voice's default read.
# Mia's voice, en-US-AnaNeural, is Microsoft's child voice; the
# others are adult voices read faster/slower, higher/lower to fit.
CHARACTER_PROFILES: dict[str, CharacterProfile] = {
    # Narrator is NOT a character: narration always uses
    # narrator_profile() above. Listed here only so dialogue code
    # can look the narrator up by the same name and get the same
    # answer ("narration voice, not a dialogue voice").
    "Narrator": CharacterProfile(
        name="Narrator",
        role="First-person young-boy narration (Mia's voice as narrator "
             "in Red Button; see narrator_profile, not this row, for "
             "synthesis — this row exists only for name lookup).",
        edge_voice="en-US-ChristopherNeural",
        rate="+5%", pitch="+0Hz", kokoro_voice="af_bella"),
    "Mia": CharacterProfile(
        name="Mia",
        role="Hero, 9 years old, the only kid who isn't scared of the "
             "button. Bright, curious, a little faster than the narrator.",
        edge_voice="en-US-AnaNeural",   # Microsoft child voice (female)
        rate="+10%", pitch="+4Hz", kokoro_voice="af_bella"),
    "Mayor": CharacterProfile(
        name="Mayor",
        role="Worried authority. Slow, careful, lower — a man who wears "
             "gloves just to walk past the button.",
        edge_voice="en-US-GuyNeural",   # adult male
        rate="-5%", pitch="-2Hz", kokoro_voice="am_michael"),
    "Stranger": CharacterProfile(
        name="Stranger",
        role="Tall figure in a long grey coat. Whispering, urgent, "
             "hidden — the slowest, lowest read in the cast.",
        edge_voice="en-US-EricNeural",  # adult male
        rate="-10%", pitch="-4Hz", kokoro_voice="am_eric"),
    "Grandma": CharacterProfile(
        name="Grandma",
        role="Recurring town elder (not in the Red Button pilot; kept "
             "for later stories). Warm, slow, lower female read.",
        edge_voice="en-GB-SoniaNeural",  # adult female
        rate="-5%", pitch="-2Hz", kokoro_voice="af_sarah"),
}


def character_profile(name: str) -> CharacterProfile:
    """Return the dialogue profile for ``name`` (case-insensitive).

    Raises KeyError with the known names when the character is not
    in the table — add a row to CHARACTER_PROFILES, do not invent
    a voice inline at the call site.
    """
    for key, profile in CHARACTER_PROFILES.items():
        if key.lower() == name.lower():
            return profile
    raise KeyError(
        f"unknown character {name!r}; known characters: "
        f"{sorted(CHARACTER_PROFILES)}")


def list_character_profiles() -> list[CharacterProfile]:
    """All character dialogue profiles, narrator first, then cast."""
    order = ["Narrator", "Mia", "Mayor", "Stranger", "Grandma"]
    return [CHARACTER_PROFILES[n] for n in order]


if __name__ == "__main__":
    for profile in list_profiles():
        print(f"{profile.provider:12s} {profile.voice_id}")
        print(f"             {profile.description}")
        print(f"             {profile.settings}")
    print()
    print("Character dialogue profiles (Edge TTS):")
    for char in list_character_profiles():
        print(f"  {char.name:10s} {char.edge_voice} "
              f"rate={char.rate} pitch={char.pitch} "
              f"(kokoro: {char.kokoro_voice})")
        print(f"             {char.role}")
