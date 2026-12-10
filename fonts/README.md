# fonts/ — caption fonts

## Fonts included (3 × SIL Open Font License 1.1 + 1 × Bitstream Vera — see LICENSE.txt)

| Font | File | Role | Verified |
| --- | --- | --- | --- |
| **Montserrat ExtraBold** (weight 800) | `Montserrat-ExtraBold.ttf` (183,604 bytes) | **Primary caption font.** Clean geometric sans, heavy weight reads at a glance — the SensBlox-style word-at-a-time look. | Licence `OFL` in google/fonts `ofl/montserrat/METADATA.pb`; OFL.txt fetched and word-identical to the text in `LICENSE.txt`. |
| **Fredoka SemiBold** (weight 600) | `Fredoka-SemiBold.ttf` (48,768 bytes) | **Alternate / display font.** Rounded, friendly — good for the sign ("Stay 3 steps back."), numbers shown big on screen (200, One/Two/Three), or title cards. | Licence `OFL` in google/fonts `ofl/fredoka/METADATA.pb`; OFL.txt fetched and word-identical to `LICENSE.txt`. |
| **Noto Sans ExtraBold** (weight 800) | `NotoSans-ExtraBold.ttf` (515,984 bytes) | **Fallback.** System font (`fonts-noto-core`), same OFL-1.1 licence. Use it if the other two are ever missing. | Debian copyright states OFL-1.1; OFL text in `LICENSE.txt` copied from it. |
| **DejaVu Serif Bold** | `DejaVuSerif-Bold.ttf` (356,668 bytes) | **Single-letter captions only.** A plain-stem sans "I" (Montserrat, DejaVu Sans) reads as a white bar at 120 px; DejaVu Serif Bold's "I" has top/bottom bars (58 px wide at 124 px, ratio 0.47) and reads unambiguously as the letter. The renderer (`captionStyleFor` in `engine/render.mjs`) switches narrow single letters to this font automatically. | **Bitstream Vera licence** (not OFL) — full text in `LICENSE.txt` §4. Copied from the system font `/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf`. |

Both Google Fonts files are the **latin-subset static instances**
served by Google Fonts for the requested weight — enough for every
character in the Red Button and test-story captions (verified with
fontTools: no missing glyphs for any caption character, including
`o'clock`, `won't`, digits, quotes and `...`). For text outside the
latin subset (e.g. accented characters beyond latin-1), use the full
variable fonts from the upstream repos instead — same OFL licence.

## Caption style (SensBlox)

Big **white word-at-a-time** captions, **black outline**, one word on
screen at a time, cut on the word timings in `audio/timings/`.
Numbers as digits (`3`, `200`). Never more than one word per caption
(except the big on-screen numbers: `200`, `One`, `Two`, `Three`).

For **1080×1920** (9:16):

| Setting | Value |
| --- | --- |
| Font | Montserrat ExtraBold (`fonts/Montserrat-ExtraBold.ttf`) |
| Font size | **120 px** (110–130 px is the usable range; 120 is the default) |
| Colour | White (`white`) |
| Outline | Black, **borderw 8** (6–10 px range) |
| Position | Centred horizontally, **y = h − 320** (lower third, above the bottom safe area). Do not mix lower-third and near-top placement in one Short — pick one and keep it. |
| Alternate | Fredoka SemiBold at the same size/position for display words (sign, big numbers). |

## ffmpeg / drawtext (exact)

```sh
ffmpeg -i input.mp4 -vf \
  "drawtext=fontfile=fonts/Montserrat-ExtraBold.ttf:text='Mia':fontsize=120:fontcolor=white:borderw=8:bordercolor=black:x=(w-text_w)/2:y=h-320" \
  -c:a copy output.mp4
```

One `drawtext` per word, enabled only during that word's timing
window (`enable='between(t,START,END)'`), driven by
`audio/timings/red-button-words.json`. Verified working on this
machine (ffmpeg 8.1.2 with libfreetype): a test frame renders
correctly with all four fonts.

## Fallback if a font file is missing

Use the font from its system path instead of the bundled file:

```sh
# Montserrat is not a system font; fall back in this order:
fontfile=/usr/share/fonts/truetype/noto/NotoSans-ExtraBold.ttf   # Noto Sans ExtraBold (installed)
# or, if DejaVu is all that is present:
fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf    # DejaVu Sans Bold (installed)
```

Keep the same size (120), colour (white) and outline (black,
borderw 8) — only the font file changes. Do **not** silently swap in
an unverified font from the internet: if a font's licence cannot be
verified as open (OFL or equivalent), do not bundle it; use one of
the four fonts in this folder instead.
