# Layer 9 study

Code, summary results and figures for the study described in [`research/LAYER9_STUDY.md`](../../research/LAYER9_STUDY.md).

- `scripts/`: MATLAB scripts (MRST 2026a with co2lab). Start with `build_layer9_grid`, then `make_design`, `run_ensemble`, `analyse_ensemble`, `calibrate_forecast`, `verify_posterior`, `make_figures`.
- Topography studies: `make_design_topo`, `topo_pipeline`, `make_design_chan`, `chan_pipeline`, `topo_calibrate`, `topo_figures`. Direct calibration with the simulator: `cem_setup`, `cem_prm`, `cem_worker`, `cem_calibrate`, `cem_pipeline`, `cem_test`, `cem_figure`. Seismic footprints: `l9_segy` (reader), `l9_zmap` (grid reader), `l9_seismic_maps`, `l9_seismic_test`, `l9_window_test`, `l9_window_scores`, `l9_layer8_test`.
- `results/`: `summary.json` and `calibration_summary.json` (first ensemble), `topo_summary.json` (broad uplift), `chan_summary.json` (narrow ridge), `cem_summary.json`, `cem_aligned_summary.json`, `cem_path_summary.json` `cem_prior_summary.json` and `cem_prior_seed1–3_summary.json` (direct calibrations; errors by area in `cem_path_errors_by_area.json` and `cem_prior_errors_by_area.json`), `seismic_test.json` (scores against the seismic footprints), `window_test.json` and `window_scores.json` (window-depth and threshold tests), `layer8_test.json` (Layer 8 footprints and 2008 errors).
- `figures/`: the thirteen figures.

The input data are not included. Download the Sleipner 2019 Benchmark Model (doi:10.11582/2020.00004) from CO2DataShare under its licence and place it in `data/Sleipner2019/`. The observed thickness maps are distributed with MRST co2lab. The seismic cubes come from the *Sleipner 4D Seismic Dataset* (doi:10.11582/2020.00005), under the same licence; only the full stacks are needed. `l9_paths.m` expects MRST in `Downloads/mrst-2026a`; change `p.mrst` if it is elsewhere.

Code licence: MIT (see `LICENSE`). Figures and text: CC BY-NC-ND 4.0 (see `LICENSE-CONTENT.md`).
