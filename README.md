# GeoLogo-Graphia: Boundary Conditions

**A performed negative atlas.** An interactive web artwork about carbon dioxide stored beneath the North Sea at Sleipner, Norway: about the landscapes industrial life keeps out of sight, and about the limits of computed futures.

Panagiotis Kalantzis · MARes Hybrid Arts, Department of Audio & Visual Arts, Ionian University · 2026–2027
Exhibited at *Carmentalia: The Future of Humanity and Technology*, Poznań, 2026.

**▶ Open the artwork:** https://panagkalan.github.io/geologographia-boundary-conditions/
Go straight to the exhibition: [`exhibition.html`](https://panagkalan.github.io/geologographia-boundary-conditions/exhibition.html)

---

## The work

The work has two parts.

1. **Prologue: GEOLOGO–GRAPHIA.** A cartographic instrument built around the question *what sustains an inhabited place?* Visitors turn a ring of concepts and landscapes, choose a point of view and compose relations. The prologue introduces hidden landscapes, the Negative Atlas and the relation between people and the ground they depend on.
2. **Exhibition: Boundary Conditions.** Fourteen plates in four movements:
   - **GEO, the ground:** hidden infrastructure; an archive of 54 carbon capture and storage records in 26 countries; the descent below Sleipner.
   - **LOGOS, how we know it:** the nine interpreted outlines of the 2010 CO₂ plume; one computed model day in which machine learning is compared with a simpler estimate; and a field test in which a simulation of Layer 9, calibrated on the seismic surveys of 2001–2006, forecasts 2008 and 2010 against the simplest forecast, the 2006 map unchanged.
   - **VOID, where evidence stops:** an imagined closure, and what the work cannot know.
   - **GRAPHIA, how we draw it:** the visitor composes and downloads a map (PNG, SVG, text, JSON evidence record).

Every image carries one of six marks (archival, authored, interpreted, computed, composed, void), so a visitor can see what kind of knowledge it holds.

## Viewing

- **Online:** the link above.
- **Locally:** serve the `docs/` folder with any static web server, e.g. `cd docs && python3 -m http.server`, then open http://localhost:8000.
- **Offline, without a server:** open `docs/GeoLogoGraphia_Prologue_offline.html`. It leads to `GeoLogoGraphia_BoundaryConditions_Exhibition_offline.html`. Both files are self-contained.

The 3D plates need WebGL. Sound starts only after a visitor action.

## Repository

| Path | Contents |
|---|---|
| `docs/` | The published website, served by GitHub Pages |
| `source/` | Source of the exhibition (`src/`, `scripts/`) and of the prologue (`source/prologue/`) |
| `research/` | Methodology, the claim-by-claim fact-check ledger, the model record and the Layer 9 study |
| `study/layer9/` | MATLAB/MRST code, summary results and figures of the Layer 9 study |
| `LICENSE` | MIT licence for the code |
| `LICENSE-CONTENT.md` | CC BY-NC-ND 4.0 for the artwork, texts and images |
| `NOTICE.md` | Credits, third-party licences and the Sleipner data terms |
| `CITATION.cff` | How to cite the work |

## Building from source

Requires Node.js 20+ and Python 3.

```sh
cd source
npm ci
node scripts/seed-dist.mjs        # copies the frozen data modules from ../docs into dist/
(cd prologue && python3 build.py) # builds the prologue
node scripts/build-gallery.mjs    # builds the exhibition and the website package in site/
```

Copy `source/site/` over `docs/` to publish. The numerical data modules (`evidence.js`, `ml-data.js`, `spatial-data.js`, `reference-data.js`) are frozen exports of the MATLAB/MRST research. MATLAB is not needed to view or rebuild the artwork.

## The science, briefly

- Gas from the Sleipner Vest field contains about 9% CO₂, which must be reduced below 2.5% for sale. Since September 1996 the separated CO₂ has been injected into the Utsira Sand, about 1 km below sea level. Over 13 Mt had been stored by late 2011 (Chadwick & Eiken 2013). In 2023 the figure was 106,000 t (Norwegian Environment Agency, reported by DeSmog 2025).
- The nine outlines are the interpreted 2010 plume in the *Sleipner 2019 Benchmark Model* (Equinor 2020, doi:10.11582/2020.00004).
- The field test (plate 10) compares a simulation of Layer 9 with Layer 9 footprints picked from the Sleipner 4D seismic surveys of 1999–2010 (Equinor 2020, doi:10.11582/2020.00005). Calibrated on 2001–2006 only, it overlaps the 2010 footprint about as well as the unchanged 2006 map (0.47–0.52 against 0.48) and the 2008 footprint less well (0.47–0.50 against 0.69). See [`research/LAYER9_STUDY.md`](research/LAYER9_STUDY.md).
- The computed section is a 24-hour MRST experiment at 3–13 t CO₂ per day, hundreds of times below Sleipner's rate. It is not a forecast, a storage certificate or a safety assessment. Its machine-learning emulator is outperformed by a simpler rate-scaled estimate, and the work says so.

See [`research/METHODOLOGY.md`](research/METHODOLOGY.md) and [`research/FACT_CHECK.md`](research/FACT_CHECK.md).

## Credits

Concept, research, design and all artistic and editorial decisions: **Panagiotis Kalantzis**.
Programming was assisted by AI coding tools. Simulations: MATLAB with the MATLAB Reservoir Simulation Toolbox (MRST, SINTEF).
Data: The Sleipner Group / Equinor, via CO2DataShare. No endorsement by the Sleipner Group is claimed.
Three.js (MIT); Instrument Serif and Manrope (SIL OFL 1.1); Natural Earth (public domain); NASA Earth Observatory (MODIS image).

## Licence

- **Code** (`source/` and the website's scripts and stylesheets): [MIT](LICENSE).
- **Artwork, texts, drawings, images and sound design:** [CC BY-NC-ND 4.0](LICENSE-CONTENT.md).
- **Sleipner-derived data:** Sleipner CO₂ Reference Dataset Licence. Third-party components keep their own licences. See [`NOTICE.md`](NOTICE.md).

© 2026 Panagiotis Kalantzis
