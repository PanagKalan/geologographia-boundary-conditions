# Methodology

## 1. Evidence types

Every image in the work belongs to one of six kinds of evidence, and the kinds are never merged:

| Mark | Meaning | Example |
|---|---|---|
| Archival | A dated record from a published source | Carbon Atlas entries; Sleipner tonnages |
| Authored | Drawn by the artist; no measured coordinates | The opening terrain; the descent section |
| Interpreted | A published interpretation of observations | The nine 2010 plume outlines |
| Computed | Output of the numerical model | Saturation fields, 0–24 model hours |
| Composed | Arranged by the visitor | The final map |
| Void | Evidence that does not exist | A field after 24 hours; tonnes from an outline |

A missing value is never drawn as zero, and a value is never moved from one kind to another (for example, an outline is never read as a mass).

## 2. Archive

The Carbon Atlas lists 54 records in 26 countries: storage, enhanced oil recovery, industrial capture, removal and an Africa inventory. Records carry the year of their source (2023, 2024 or 2026). Markers are representative locations, not surveyed sites. Operational status is reported, not independently verified. The atlas is a research index, not a complete or current register.

## 3. Sleipner: published facts

Facts about Sleipner (gas composition, the 1991 offshore CO₂ tax, injection since 15 September 1996, the geology of the Utsira Sand and its seal, stored tonnages, the 2017–2021 correction) are each tied to a source in [`FACT_CHECK.md`](FACT_CHECK.md). The plume outlines are those provided for 2010 in the Sleipner 2019 Benchmark Model (Equinor 2020, doi:10.11582/2020.00004, §3.5). They are drawn at their representative mean depths with a ninefold vertical exaggeration.

## 4. The computational experiment

**Simulator.** MATLAB with the MATLAB Reservoir Simulation Toolbox (MRST). A sealed, hybrid vertical-equilibrium model on the Sleipner 2019 Benchmark grid, with approximate brine properties, prescribed boundaries, isotropic permeability and fixed temperatures.

**Not modelled:** heat transport, dissolution, capillarity, residual trapping, hysteresis and field calibration.

**Design.**
- 11 cases: 3 thermal profiles × 3 injection rates, plus 2 zero-injection controls.
- Injection is at constant rates of 5×10⁻⁵, 1×10⁻⁴ and 2×10⁻⁴ m³/s. These correspond to about **3.3, 6.6 and 13.1 t CO₂ per day**.
- For comparison, Sleipner injected about 0.9 Mt per year in its early years, roughly 2,500 t per day (Furre et al. 2017), and about 290 t per day on average in 2023. The model rates describe a small conditional situation, not Sleipner's operation.

**Output.**
- One model day, sampled every 15 minutes: 97 scalar samples per case.
- Spatial fields at 0, 6, 12, 18 and 24 hours.
- The target is the pore-volume-weighted gas saturation at 67,968 model positions. It is not a seismic observation and not a CO₂ mass.

**Emulator.**
- Non-negative matrix factorisation (rank 8) with Gaussian-kernel regression over time and case parameters.
- Hyperparameters were selected on validation cases only. Preprocessing and basis were fitted on training data only.
- Grouped split by physical case:

| Role | Cases |
|---|---|
| Train | P1_R1, P1_R2, P2_R2, P2_R3, P3_R1 |
| Validation | P1_R3, P3_R2 |
| Test | P2_R1, P3_R3 |

- A block of interior times was withheld from training as a separate interpolation test.
- Queries beyond the trained time window are refused rather than extrapolated.

**Baselines.**
- **Zero field.**
- **Rate-scaled reference:** the nearest training run, rescaled by the ratio of injection rates, with no learning.

**Results** (relative weighted L1 error against the simulator; lower is better):

| | ML emulator | Rate-scaled reference |
|---|---|---|
| Held-out test cases (P2_R1, P3_R3) | 4.01% | 1.88% |
| — P2_R1 alone / P3_R3 alone | 3.13% / 4.24% | — |
| Withheld interior-time block | 12.39% | 1.17% |

The emulator improves on the zero field (96% lower weighted RMSE on test) but does not beat the rate-scaled reference. This is expected physically: injected mass grows linearly with time and rate, and over one day at these rates the filled pore space grows almost in proportion to the rate. The three thermal profiles change the mean field by only about 2–3%. A rescaled neighbouring run is therefore almost exact, while the emulator must reconstruct that proportionality from five training cases. The work presents this as its finding about the computational method. These figures describe reproduction of the simulator, not agreement with field observations.

**Records.**
- `ml_model_card.json`: the full evaluation, including per-case metrics and the validation search.
- `frozen_replay_record.json`: confirms that the published values reproduce the frozen model exactly (maximum replay difference 0).

## 5. Layer 9 study

A separate study tests the simulator and the surrogate against the seismic observations of 2001–2010: 201 simulations of Layer 9, a comparison of emulation and forecasting methods, and a calibration on 2001–2006 scored against 2010. See [`LAYER9_STUDY.md`](LAYER9_STUDY.md).

## 6. Visitor composition

The visitor's chosen places, relation and question shape the composed map. They are recorded as curatorial choices and never alter model values. Downloads (PNG, SVG, text, JSON) carry the sources, times and limits of every element. No visitor data leaves the browser.

## 7. Limits

- No field forecast, storage certificate or safety assessment.
- The one-day model shown in the exhibition is not matched to the interpreted outlines. The Layer 9 study compares a separate 1999–2010 model with them; its best fit to the 2010 footprint is IoU 0.31.
- Physical-device, screen-reader and visitor-study evaluation have not yet been carried out.
