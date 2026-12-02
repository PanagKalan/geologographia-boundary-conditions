# Layer 9 study

Code, summary results and figures for the study described in [`research/LAYER9_STUDY.md`](../../research/LAYER9_STUDY.md).

- `scripts/`: MATLAB scripts (MRST 2026a with co2lab). Start with `build_layer9_grid`, then `make_design`, `run_ensemble`, `analyse_ensemble`, `calibrate_forecast`, `verify_posterior`, `make_figures`.
- `results/summary.json`, `results/calibration_summary.json`: the numbers reported in the study.
- `figures/`: the four figures.

The input data are not included. Download the Sleipner 2019 Benchmark Model (doi:10.11582/2020.00004) from CO2DataShare under its licence and place it in `data/Sleipner2019/`. The observed thickness maps are distributed with MRST co2lab. `l9_paths.m` expects MRST in `Downloads/mrst-2026a`; change `p.mrst` if it is elsewhere.

Code licence: MIT (see `LICENSE`). Figures and text: CC BY-NC-ND 4.0 (see `LICENSE-CONTENT.md`).
