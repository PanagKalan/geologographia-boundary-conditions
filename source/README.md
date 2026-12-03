# Source

Source code of *GeoLogo-Graphia: Boundary Conditions*. Build instructions are in the repository README.

| Path | Contents |
|---|---|
| `src/gallery/` | The exhibition: `index.html`, stylesheets and modules (`main.mjs` is the entry point) |
| `src/` | Shared modules: scene, landscape, keyboard, viewport, prologue plates |
| `prologue/` | The GEOLOGO–GRAPHIA prologue: `src/` (HTML, CSS, JS, data) and `build.py` |
| `scripts/build-gallery.mjs` | Bundles the exhibition and writes the offline edition and the website package |
| `scripts/package-site.mjs` | Arranges the website: prologue at the root, exhibition at `exhibition.html` |
| `scripts/seed-dist.mjs` | Copies the frozen data modules from `../docs` before a build |
| `scripts/prepare-field.py` | Writes `docs/field-data.js` (the field test, plate 10) from the Layer 9 export of `study/layer9/scripts/l9_export_field.m`, and checks every overlap against the study's results |
| `scripts/prepare-reference.mjs`, `scripts/curate-spatial.py` | Data preparation from the research outputs (need the private research files; not required for building) |

Licence: MIT (see `../LICENSE`). Bundled third-party code: three.js (MIT). Fonts: Instrument Serif and Manrope (SIL OFL 1.1).
