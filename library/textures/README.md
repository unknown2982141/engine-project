# Library — textures

**There are no texture image files in this engine.** Surfaces are
flat colours + toon shading + ink outline (`assets/materials.mjs`).
This folder is a catalogue of the surfaces the engine uses, where a
real texture would come from, and how to fetch it on setup. Do not
claim a texture exists until `fetch_assets.py --check` says it does.

## Surface catalogue (colours actually used)

| Surface | Colour(s) | Where |
| --- | --- | --- |
| Town square ground (day) | Pale stone `#a8a49a` | `town-square-day`, 28 × 28 m |
| Ground (night) | `#38383f` | `town-square-night` |
| Ground (red-sky) | `#5a3a3a` | `town-square-red-sky` |
| Sky (day / night / red) | `#87ceeb` / `#0d1526` / `#c81e1e` | `assets/sets.mjs` |
| House walls | `#f2e6c8`, `#f2d98a`, `#e8b8a8` | `assets/kits.mjs` |
| House roofs | `#a83a2e`, `#3a5a8a`, `#4a7a4a` | `assets/kits.mjs` |
| Character skin (classic) | `#f5cd30` | `avatars/*.json` |
| Stranger's coat | `#4b5563` | Separates from the night ground `#38383f` (was `#4a4a52` — same tone, his lower body vanished) |
| Button dome | Red (see `PROP_COLORS`, `assets/props.mjs`) | Centre of the square |

## Where real textures come from (verified sources)

| Texture | Source | Licence |
| --- | --- | --- |
| Ground / stone / wood textures | **ambientCG** (ambientcg.com) | **CC0** — verified in the Cocajola research: "ground textures ambientCG CC0". Download on setup; do not resell raw textures. |
| Any other photographic texture | Polyhaven / Sketchfab — **free only**, from the SensBlox study ("world from free Polyhaven/Sketchfab only") | Check the individual asset's licence before use; a free download is not automatically CC0. |
| Sketchfab token | `.sketchfab_token` — **never in chat, never committed** | Per the study. |

## How to add a texture

1. Download it from ambientCG (CC0) or another verified-free source
   with `library/fetch_assets.py` — add its URL + licence to the
   fetch script, do not hand-place a file and forget its source.
2. Add a row to the table above and to `library/INDEX.json`, with
   source + licence.
3. Reference it from `assets/materials.mjs` (`SURFACES` /
   `materialFor`) — the renderer reads specs, so a texture file with
   no spec entry is unused.
4. Render one still with it and one without, and keep the still that
   reads better at 1080×1920 on a phone screen — a texture that only
   reads on a desktop monitor is a wasted texture.
