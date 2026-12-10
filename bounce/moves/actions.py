"""bounce/moves/actions.py — the acting vocabulary: one small
physical action per character per shot, and the face set.
Free-text actions in story files map to these verbs by keyword
(see engine/render.mjs mapAction); unknown text becomes idle.
"""

from __future__ import annotations

ACTIONS = ("idle", "wave", "walk", "sit", "reach", "kneel", "gasp", "count")

FACES = (
    "neutral", "happy", "sad", "scared", "angry", "surprised",
    "shocked", "worried", "curious", "determined", "calm",
    "gentle", "whispering", "holding-breath", "gasping", "hidden",
)

# Face changes are hard cuts on the word, never tweens. Big
# expressions only at turning points; blinks happen on their own
# (HIDUP, in the renderer), never on a word.
KEYWORDS = {
    "wave": "wave", "walk": "walk", "sit": "sit", "reach": "reach",
    "kneel": "kneel", "gasp": "gasp", "count": "count",
}


def map_action(text):
    a = str(text or "idle").lower()
    for keyword, verb in KEYWORDS.items():
        if keyword in a:
            return verb
    return "idle"
