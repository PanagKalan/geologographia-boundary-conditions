# Notice: credits, third-party material and data terms

## The work

*GeoLogoGraphia: Boundary Conditions* © 2026 Panagiotis Kalantzis, MARes Hybrid Arts, Department of Audio & Visual Arts, Ionian University.

Concept, research, design and all artistic and editorial decisions: Panagiotis Kalantzis. Programming was assisted by AI coding tools. Simulations: MATLAB with the MATLAB Reservoir Simulation Toolbox (MRST, SINTEF; GPL-3.0). MRST itself is not distributed in this repository.

Code: MIT (`LICENSE`). Artwork, texts, drawings, images and sound design: CC BY-NC-ND 4.0 (`LICENSE-CONTENT.md`).

## Sleipner data

Parts of the exhibition are **Adapted Material** in the sense of the licence below: the nine interpreted plume outlines, and the conditional model fields and traces computed on its simulation grid. They derive from:

> Equinor (2020). *Sleipner 2019 Benchmark Model*. CO2DataShare. https://doi.org/10.11582/2020.00004
> Data owners: Equinor (operator), ExxonMobil Exploration and Production Norway AS, LOTOS Exploration and Production Norge AS, KUFPEC Norway AS and the Norwegian Petroleum Directorate (now the Norwegian Offshore Directorate). Published via SINTEF on behalf of the CSDC project.

The Layer 9 study (`study/layer9/`, `research/LAYER9_STUDY.md`) also shows footprints derived from:

> Equinor (2020). *Sleipner 4D Seismic Dataset*. Prepared by Anne-Kari Furre. CO2DataShare. https://doi.org/10.11582/2020.00005
> Seismic data acquired for Licence PL046 (1994, 2004, 2006, 2008, 2010) and the SACS project (1999, 2001); processing financed by SACS, CO2Remove and Licence PL046.

The Layer 9 study shows only derived footprint maps. *Boundary Echoes* (`docs/echoes/`, `echoes/`) includes a selection of the seismic data as Adapted Material: from the 2010 time-lapse processing, one full-stack trace every 100 m of the 1994 baseline and the 2010 monitor, 0–1.4 s, quantised to 16 bits; reflection-strength envelopes every 50 m between 0.76 and 1.14 s; RMS loudness maps at 25 m in the window 0.80–1.10 s; and impulse responses (WAV) along one south–north line. The full seismic cubes are not included.

This material is shared under the **Sleipner CO₂ Reference Dataset Licence** (https://co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf), with attribution to The Sleipner Group as §3.3 requires. Any recipient may use it under the same terms. It may not be sold (§3.2).

The licence was reviewed on 2 December 2026. §3.1 permits Adapted Material, and §3.3 permits open sharing with attribution and a notice. Fields marked `public_export_allowed: false` in `research/ml_model_card.json` and `research/frozen_replay_record.json` were set before that review. The exported fields, traces and outlines published here are cleared under §3.3.

No connection with, sponsorship by or endorsement from The Sleipner Group or its participating companies is claimed (§4). The Licensed Material is provided "as is" (§5). The model in this work is a conditional research experiment, not a field forecast or safety assessment, and its injection rates are stated in tonnes so that it is not mistaken for Sleipner's operation (§3.2).

The private model weights, prediction cache, simulator inputs and raw data are not part of this repository.

## GEOLOGOGRAPHIA · Atlas (the site root)

The entrance at the site root (`docs/index.html`, `app.css`, `js/`, `data/`, `datasheets/`, `passages/` and its fonts in `docs/fonts/`) is *GEOLOGOGRAPHIA · Atlas* © 2026 Panagiotis Kalantzis, a separate work built in its own repository. The MIT and CC BY-NC-ND licences of this repository do not cover it. Its credits and the licences of its components and data layers (including ODbL 1.0 and CC BY-SA 4.0 layers, each kept in its own file) are in `docs/NOTICES.txt` and in each layer's datasheet in `docs/datasheets/`.

## Other third-party material

| Component | Author | Licence |
|---|---|---|
| three.js 0.180.0 (incl. OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, Line2, LineGeometry, LineMaterial, RoomEnvironment, RoundedBoxGeometry) | three.js authors | MIT |
| Instrument Serif | The Instrument Serif Project Authors | SIL Open Font Licence 1.1 |
| Manrope | The Manrope Project Authors | SIL Open Font Licence 1.1 |
| Coastline outlines | Natural Earth | Public domain |
| North Sea image, 27 Oct 2006 | NASA Earth Observatory / Jesse Allen, Aqua–MODIS | NASA media guidelines (credit requested) |
| Archive records (Carbon Atlas) | Compiled by the author from the Geoengineering Monitor map and cited operator and press sources | Dated research references, not verified operational status |

Full licence texts are in `docs/THIRD_PARTY_NOTICES.txt`.
