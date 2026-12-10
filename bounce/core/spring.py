"""bounce/core/spring.py — spring / bounce motion for camera moves.

Poses are reached in a few frames with a small spring overshoot
(the bounce that makes a push-in feel alive instead of robotic).
Same idea as the renderer's move easing, in Python form for the
check step: spring_curve(move) returns 9 samples of the move's
progress curve so `make_video.py check` can print it.
"""

from __future__ import annotations

import math


def spring(t, stiffness=120.0, damping=14.0):
    """Damped spring from 0 to 1 at time t (seconds, 0..1)."""
    if t <= 0:
        return 0.0
    if t >= 1:
        return 1.0
    w = math.sqrt(stiffness)
    d = damping / (2 * math.sqrt(stiffness))
    if d < 1:  # under-damped: overshoot, then settle
        wd = w * math.sqrt(1 - d * d)
        return 1 - math.exp(-d * w * t) * (math.cos(wd * t) + d / math.sqrt(1 - d * d) * math.sin(wd * t))
    return 1 - math.exp(-w * t) * (1 + w * t)


def spring_curve(move, samples=9):
    """Progress samples for a named camera move."""
    out = []
    for i in range(samples):
        t = i / (samples - 1)
        if move == "push-in":
            out.append(round(t * t * (3 - 2 * t), 3))
        elif move == "fast-push":
            out.append(round(min(1.0, spring(t * 1.4)), 3))
        elif move == "slow-creep":
            out.append(round(t * 0.35, 3))
        elif move == "drift":
            out.append(round(t, 3))
        elif move == "whip":
            out.append(round(t * 2.8 if t < 0.25 else 0.7 + (t - 0.25) * 0.4, 3))
        else:  # static
            out.append(0.0)
    return out
