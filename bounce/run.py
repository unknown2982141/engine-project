"""bounce/run.py — run the pipeline from inside bounce/.

    python bounce/run.py demo
    python bounce/run.py check my_video

Thin wrapper: everything lives in make_video.py at the repo root.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from make_video import main  # noqa: E402

if __name__ == "__main__":
    main()
