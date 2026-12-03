# Layer 9 study: simulation, emulation and calibration against seismic observations

This study tests the computed side of the work against field observations. It asks whether a learned surrogate adds predictive value beyond simpler methods for the spreading of CO₂ in the uppermost Utsira sand at Sleipner (Layer 9), and where the simulator itself fails. It is separate from the one-day experiment shown in the exhibition (see `METHODOLOGY.md`, section 4).

Code, results and figures: `study/layer9/`.

## 1. Data

| Input | Source |
|---|---|
| Grid, porosity, permeability; Layer 9 = layers k 11–31 of the 2019 grid (k 1–10 are caprock) | Equinor 2020, *Sleipner 2019 Benchmark Model*, doi:10.11582/2020.00004 |
| Interpreted 2010 Layer 9 outline | same dataset (plume boundary polygons) |
| CO₂ column-height maps, 2001, 2004, 2006 | Chadwick & Noy 2010, distributed with MRST co2lab |
| CO₂ column-height map, 2010 | Furre & Eiken 2014, distributed with MRST co2lab |
| Depth surfaces and interval-velocity trends (top of the Sand Wedge = top of Layer 9) | Equinor 2020, *Sleipner 2019 Benchmark Model* |
| 4D seismic, full stacks 1994 (four processings), 1999, 2001, 2004, 2006, 2008, 2010 | Equinor 2020, *Sleipner 4D Seismic Dataset*, doi:10.11582/2020.00005 |
| Inflow into Layer 9, 1999–2010 | MRST co2lab Sleipner example (Statoil benchmark data); entry point as in Singh et al. 2010 |

The observed 2010 map and the 2010 outline agree closely (IoU 0.81), which confirms that the two datasets are co-registered. The CO₂ enters Layer 9 through the main chimney; the two other feeders in the 2019 benchmark reach only Layers 5–8. The datasets are not redistributed here. `study/layer9/scripts/build_layer9_grid.m` builds the grid from the downloaded benchmark.

## 2. Simulator

MATLAB with MRST co2lab: a vertical-equilibrium, sharp-interface model (`CO2VEBlackOilTypeModel`) on the top surface of Layer 9 (7,552 columns of 50 m). The CO₂ mass injected each year is fixed; quarterly time steps run from 1999 to 2010; the boundaries are held at hydrostatic pressure. Dissolution, residual trapping, capillarity and heat transport are not modelled. One run takes about 40 s on a laptop.

## 3. Ensemble

201 runs. Run 1 is the reference (CO₂ density 695.9 kg/m³; all multipliers 1). Runs 2–151 are a Latin hypercube; runs 152–201 extend the permeability range so that it includes the published history match of Nilsen et al. (11–13 D).

| Parameter | Range |
|---|---|
| CO₂ density | 400–800 kg/m³ |
| Permeability multiplier (base about 2 D) | 0.5–8, log-uniform |
| Porosity multiplier (base 0.36) | 0.6–1.1 |
| Top-surface relief multiplier | 0.7–1.3 |
| Inflow multiplier | 0.8–1.2 |

Published density estimates for comparison: 760 kg/m³ (IEAGHG Layer 9 benchmark); about 530 ± 65 kg/m³ from seafloor gravity 2002–2005 (Nooner et al. 2007); about 720 kg/m³ from gravity 2002–2009 (Alnes et al. 2011; Zumberge 2011); about 475–478 kg/m³ with 11–13 D in a history match (Nilsen et al. 2017; arXiv:1712.08652).

Footprints are compared with intersection over union (IoU) of the area where the CO₂ column exceeds 0.5 m.

## 4. Results

### 4.1 The simulator against observations

| | 2001 | 2004 | 2006 | 2010 | 2010 outline |
|---|---|---|---|---|---|
| Observed area (km²) | 0.21 | 0.60 | 1.00 | 2.06 | |
| Reference run, IoU | 0.42 | 0.37 | 0.29 | 0.21 | 0.22 |
| Ensemble median, IoU | 0.36 | 0.32 | 0.26 | 0.23 | 0.24 |
| Best run in the ensemble, IoU | 0.47 | 0.40 | 0.33 | 0.31 | 0.33 |

The ensemble brackets the observed areas (2010: 1.22–3.08 km², 5–95%), so the plume's size is not the problem. Its shape is. Even the best of the 201 runs overlaps the observed 2010 footprint by less than a third, and the fit worsens every year (figure 2).

Figures 1 and 4 show why. The observed plume moves north along a ridge in the caprock and reaches about 6,474 km northing by 2010. In the model it stays around the entry point and spreads east–west. On the 2019 grid's top surface, a saddle about 19 m deep separates the dome near the entry point (about 788 m along easting 438.9 km) from the northern ridge (about 775–785 m). The model's CO₂ must fill the dome below that saddle before it can move north; the observed CO₂ does so early. A southern lobe of the observed plume (around 6,470.5 km northing) is not reproduced by any run either.

Rank correlation with the 2010 IoU is strongest for permeability (+0.85). CO₂ density mainly controls the plume's area (−0.68), not its shape.

### 4.2 Emulating the simulator

Predicting a run's 2010 map from its five parameters (10-fold cross-validation over runs, median):

| Method | IoU | RMSE (m) | Area error |
|---|---|---|---|
| Analytical radial solution (Nordbotten & Celia 2006) | 0.27 | 3.14 | +187% |
| Nearest run | 0.86 | 0.75 | 0% |
| Five nearest runs | 0.88 | 0.60 | +5% |
| PCA + Gaussian process | **0.95** | **0.20** | +3% |

The surrogate reproduces the simulator well. The analytical solution ignores the caprock topography and fails.

### 4.3 Forecasting the simulator's 2010 map from 1999–2006

For runs not used in training (median over runs):

| Method | IoU | RMSE (m) |
|---|---|---|
| Persistence (2006 map) | 0.36 | 3.65 |
| 2006 map scaled by injected mass | **0.39** | 4.96 |
| PCA + Gaussian process over time | 0.30 | 4.72 |

Trained on years up to 2006, the surrogate forecasts 2010 worse than either simple baseline. It interpolates well and extrapolates poorly in time, the same finding as the exhibition's one-day experiment.

### 4.4 Calibration on 2001–2006, forecast of 2010

The 2010 observations were not used. Calibration combined a ranking of the ensemble with approximate Bayesian computation: the surrogate scored 20,000 prior samples and the best 1% were kept.

| Forecast of 2010 | IoU with 2010 map | IoU with 2010 outline |
|---|---|---|
| Reference run | 0.21 | 0.22 |
| Best-ranked ensemble run | 0.25 | 0.27 |
| Mean of the ten best-ranked runs | 0.23 | 0.24 |
| Posterior mean (surrogate) | 0.23 | 0.24 |
| Best run chosen with hindsight (upper bound) | 0.31 | |

Ten posterior samples re-run in the simulator gave a median 2010 IoU of 0.225, against 0.228 predicted by the surrogate. The surrogate is therefore faithful to the simulator, and the limit lies in the simulator.

| Posterior (5% / median / 95%) | Value | Prior |
|---|---|---|
| CO₂ density (kg/m³) | 639 / 749 / 791 | 400–800 |
| Permeability multiplier | 0.51 / 0.63 / 0.85 | 0.5–8 |
| Porosity multiplier | 0.87 / 1.00 / 1.09 | 0.6–1.1 |
| Relief multiplier | 0.72 / 0.85 / 1.03 | 0.7–1.3 |
| Inflow multiplier | 0.82 / 0.94 / 1.08 | 0.8–1.2 |

The early years favour a compact, slowly spreading plume (high density, low permeability, at the lower edge of the prior), whereas the 2010 footprint favours high permeability. No single set of the five global parameters fits both. Calibration on the early surveys therefore improves the 2010 forecast only slightly, from 0.21 to 0.23–0.25.

### 4.5 Footprints picked from the 4D seismic

To test the models on a year that no calibration uses, Layer 9 was mapped directly from the seismic cubes. For each monitor survey, the full-stack difference to the 1994 baseline of the same processing was measured (RMS) in a 16 ms window that follows the top of Layer 9. The window's position is the two-way time of the top surface from the 2019 depth grid and velocity trend, plus a bulk shift. The shift (16 ms), window and threshold (4 times the median RMS) were chosen on the 2001 survey only. Cross-correlating the four 1994 baselines found no time shift between the processings.

| Survey | Area (km²) | IoU with the published map |
|---|---|---|
| 1999 | 0.03 | (no published map; first arrival) |
| 2001 | 0.21 | 0.79 (used to choose the settings) |
| 2004 | 0.43 | 0.70 |
| 2006 | 0.81 | 0.81 |
| 2008 | 1.17 | (no published map) |
| 2010 | 1.70 | 0.74 (0.78 with the 2010 outline) |

The independent years agree with the published interpretations at IoU 0.70–0.81 (figure 5). The picked footprints are somewhat smaller than the published ones (2010: 1.70 against 2.06 km²) because the threshold is conservative. By 2004 the CO₂ had already crossed the saddle of section 4.1 through a strip only about 100–200 m wide (easting about 438.9–439.0 km) and reached 6,473 km northing.

### 4.6 A low-order correction of the top surface

A second ensemble of 161 runs added a north–south tilt (−5 to 15 m/km) and a Gaussian uplift of the top surface (0–30 m, Gaussian half-width 150–500 m, centred anywhere in a 0.7 × 1.1 km box over the saddle) to CO₂ density (400–800 kg/m³) and permeability (multiplier 0.25–4). Porosity, relief and inflow were fixed. The calibration was the same as in section 4.4: 2001–2006 only.

| Forecast of 2010 (calibrated on 2001–2006) | IoU with 2010 map | IoU with 2010 outline |
|---|---|---|
| Reference run | 0.21 | 0.22 |
| Best-ranked run | 0.33 | 0.34 |
| Mean of the ten best-ranked runs | 0.37 | 0.38 |
| Posterior mean (surrogate) | 0.36 | 0.37 |
| Ten posterior samples, re-run in the simulator (median) | 0.35 | 0.37 |
| Best run chosen with hindsight (upper bound) | 0.40 | |

The posterior places an uplift of 12–29 m (median 23 m) with a half-width of about 300 m at about (438.77, 6,471.87 km), on the saddle, with a northward tilt of up to 14 m/km (median 7). Permeability again sits at the lower edge of its range (multiplier 0.27–0.66). The surrogate again matches the simulator (0.350 predicted, 0.353 simulated).

Figure 6 shows the limit. The correction moves the simulated plume north, but a smooth uplift hundreds of metres wide cannot open a channel 100–200 m wide, so the northern tongue seen from 2004 onwards is still missing.

### 4.7 A narrow ridge along the seismic path

A third ensemble of 161 runs replaced the broad uplift by a narrow north–south ridge in the top surface, starting at northing 6,471.5 km. Its height (0–30 m), Gaussian half-width (40–200 m), easting (438.7–439.2 km) and northern end (6,472.3–6,473.8 km) were uncertain, together with the tilt, CO₂ density and permeability (multiplier now 0.1–4). The prior box was set from the 2001–2006 surveys only, and the calibration again used 2001–2006 only.

| Posterior (5% / median / 95%) | Value |
|---|---|
| Ridge height (m) | 20 / 26 / 30 |
| Ridge half-width (m) | 43 / 81 / 139 |
| Ridge easting (km) | 438.81 / 438.90 / 438.96 |
| Northern end (km) | 6,472.4 / 6,473.2 / 6,473.8 |
| North–south tilt (m/km) | 1 / 11 / 14 |
| CO₂ density (kg/m³) | 412 / 519 / 657 |
| Permeability multiplier | 0.23 / 0.53 / 1.09 |

The calibration places the ridge where the seismic shows the path (figure 7), and it reproduces the northern tongue in 2004, 2008 and 2010. The posterior density (median 519 kg/m³) agrees with the seafloor-gravity estimate of Nooner et al. (2007), about 530 ± 65 kg/m³, and is close to the history match of Nilsen et al. (about 475 kg/m³). Permeability no longer sits at the edge of its range.

The fit to the calibration years improves, but the forecast does not. The ten posterior samples re-run in the simulator score 0.56 / 0.51 / 0.43 on 2001 / 2004 / 2006 and 0.30 on the 2010 map, below the broad uplift (0.35). Here the surrogate overstates its own forecast (0.38 predicted against 0.30 simulated), because 161 runs are too few for an emulator to resolve a feature only one or two cells wide. The remaining error lies in the main body of the plume: the observed CO₂ spreads south and west of the entry point more than any run does, and the simulated plume extends west at 6,472–6,472.5 km where little CO₂ is seen.

### 4.8 Direct calibration with the simulator

Because the surrogate cannot resolve narrow features, the last calibration used the simulator itself. The ridge of section 4.7 was kept at its posterior median, and the main body of the plume was given nine Gaussian modes of the top surface (half-width 300 m, on a 3 × 3 grid with 500 m spacing around the entry point, each between −12 and +12 m), together with CO₂ density and permeability. A cross-entropy search ran 16 generations of 12 simulations (194 runs in all, three in parallel, about 75 minutes); each generation kept the best four and moved the sampling distribution towards them. The objective was again the mean of (1 − IoU) on 2001, 2004 and 2006 only.

The objective fell from 0.50 to 0.44 and levelled off after about ten generations. The calibrated correction lowers the top surface by about 9 m north-west of the entry point (438.1, 6,471.7 km), which removes the spurious western spread, and raises it by about 8 m north of the entry point (438.6, 6,471.7 km). The density moved to the lower edge of its range (407 kg/m³ against a bound of 400) and the permeability multiplier to 0.46.

| | 2001 | 2004 | 2006 | 2010 | 2010 outline |
|---|---|---|---|---|---|
| Published maps, final mean | 0.58 | 0.59 | 0.49 | 0.39 | 0.40 |

Figure 8 shows that the northern tongue and the eastern edge now follow the seismic, but the southern and south-western part of the plume is still missing.

### 4.9 Direct calibration with modes aligned to the seismic

The second direct calibration addressed the two limits of section 4.8. The density range was opened to 250–800 kg/m³. The fixed 3 × 3 grid was replaced by sixteen modes on a 4 × 4 grid with 450 m spacing, moved south over the main body of the plume (each between −15 and +15 m), and one further mode was shaped like the 2006 seismic footprint, smoothed over 150 m, so that the correction can follow the outline the last calibration survey shows. The ridge, the objective and the calibration years were unchanged; 2008 and 2010 were again kept for testing. The search ran 18 generations of 16 simulations (288 runs, about 4.3 hours with three in parallel).

The objective fell from 0.49 to 0.43, slightly below the 0.44 of section 4.8. The density settled at 383 kg/m³, inside the new range rather than at a bound, and the permeability multiplier at 0.58. The footprint-shaped mode took most of the weight (+9.4 m); the grid modes mostly lower the surface by 2–10 m south and west of the entry point.

| | 2001 | 2004 | 2006 | 2010 | 2010 outline |
|---|---|---|---|---|---|
| Published maps, final mean | 0.57 | 0.61 | 0.53 | 0.43 | 0.43 |

Figure 9 shows a tighter fit of the eastern edge and the northern tongue, but the south-western part of the plume, below about 6,471 km, is still not reached. The footprint-shaped mode carries information from the 2006 survey into the topography, so part of the gain in the forecast years is persistence carried by the model; no 2008 or 2010 data were used.

### 4.10 Out-of-sample test against the seismic footprints, including 2008

IoU with the footprints of section 4.5:

| | 1999 | 2001 | 2004 | 2006 | **2008** | 2010 |
|---|---|---|---|---|---|---|
| Reference run | 0.14 | 0.40 | 0.40 | 0.32 | **0.26** | 0.24 |
| Global calibration (section 4.4), posterior median | 0.15 | 0.43 | 0.42 | 0.34 | **0.28** | 0.25 |
| Broad uplift (section 4.6), posterior median | 0.13 | 0.49 | 0.51 | 0.46 | **0.40** | 0.37 |
| Narrow ridge (section 4.7), posterior median | 0.13 | 0.54 | 0.54 | 0.47 | **0.38** | 0.31 |
| Ridge and nine modes, direct calibration (section 4.8) | 0.25 | 0.57 | 0.63 | 0.54 | **0.44** | 0.41 |
| Ridge and seismic-aligned modes, direct calibration (section 4.9) | 0.22 | 0.56 | 0.64 | 0.56 | 0.47 | 0.45 |
| The same with a permeable path (section 4.13) | 0.21 | 0.56 | 0.63 | 0.56 | **0.50** | 0.45 |
| The same with a gravity prior on the density (section 4.14) | 0.19 | 0.57 | 0.63 | 0.53 | 0.49 | **0.47** |
| 2006 seismic footprint carried forward | | | | | **0.69** | 0.48 |

No model used 2008. Corrections of the top surface raise the 2008 score from 0.26 to 0.38–0.47; the direct calibration with seismic-aligned modes (section 4.9) scores best on 2008 and 2010 (0.47 and 0.45). The narrow ridge alone fits the calibration years better than the broad uplift but forecasts worse. Carrying the 2006 footprint forward unchanged still scores 0.69 for 2008 and 0.48 for 2010, so none of the simulations forecasts better than persistence. On 2010 the gap has narrowed to 0.03; on 2008 it remains 0.22.

### 4.11 Does the south-western footprint belong to Layer 9?

No calibration reproduces the south-western part of the seismic footprint (section 4.9). Two explanations were tested.

*Thin CO₂ below the 0.5 m threshold.* The calibrated model was scored at thresholds from 0.05 to 1 m. The 2008 and 2010 scores change by at most 0.02, and the model holds no CO₂ in the south-western area (south of 6,470.9 km and west of 438.8 km, dashed in Figure 10) until 2010, and then only 0.02–0.09 km² of it. The threshold is not the cause.

*Signal from below Layer 9.* The footprints were recomputed in 16 ms windows starting 0 to 40 ms below the top of the Sand Wedge (the study uses 16 ms; the top of the Utsira Formation, under the thick shale, lies about 29 m deeper). The northern tongue, which exists only in Layer 9, is strongest at 16–24 ms and has vanished at 40 ms. The south-western signal behaves the other way: its area grows steadily with depth, from 0.12 to 0.34 km² in 2010 and from 0.03 to 0.17 km² in 2008, and its mean amplitude rises with it (Figure 10). This points to Layer 8 or deeper CO₂ seen through the window, not to Layer 9. The south-western area makes up 0.08 of 1.17 km² of the 2008 footprint and 0.20 of 1.70 km² of the 2010 footprint.

The forecast scores were recomputed with the footprints restricted in two ways: outside the south-western area, and only where the 16 ms window is at least as strong as the 40 ms window (signal dominated by shallow reflections).

| IoU | 2008 full | 2008 outside SW | 2008 shallow | 2010 full | 2010 outside SW | 2010 shallow |
|---|---|---|---|---|---|---|
| Reference run | 0.26 | 0.27 | 0.22 | 0.24 | 0.26 | 0.20 |
| Ridge and nine modes (section 4.8) | 0.44 | 0.47 | 0.39 | 0.41 | 0.44 | 0.37 |
| Ridge and seismic-aligned modes (section 4.9) | 0.47 | 0.49 | 0.43 | 0.45 | 0.50 | **0.42** |
| 2006 footprint carried forward | **0.69** | **0.72** | **0.59** | **0.48** | **0.52** | 0.40 |

The ranking of the simulations does not change. Against persistence, the 2010 forecast is within 0.03 under every footprint definition and slightly ahead when only the shallow-dominated footprint is used; the 2008 forecast is 0.16–0.23 behind under all three. The south-western footprint is therefore best read as signal from below Layer 9, and it is not what separates the simulations from persistence in 2008.

### 4.12 Separating Layer 8, and where the 2008 forecast loses

A footprint of Layer 8 was picked in the same way as the Layer 9 footprint, in a window that follows the top of the Utsira Formation (about 26 ms below the Layer 9 window, from the 2019 depth grid and the 1994 interval-velocity trend). Layer 8 underlies the whole Layer 9 plume and reaches further south-west (Figure 11, blue), where the south-western Layer 9 footprint sits on top of it; this supports section 4.11.

Removing every Layer 9 cell where Layer 8 is picked and stronger does not give a cleaner Layer 9 map. It also removes much of the core of the plume, and the result agrees far less with the published Layer 9 maps (IoU 0.26 / 0.48 / 0.56 / 0.61 in 2001 / 2004 / 2006 / 2010, against 0.79 / 0.70 / 0.81 / 0.74 for the study's footprints). Where both layers hold CO₂, the amplitudes alone cannot separate them, so the study's footprints remain the reference. Against the reduced footprints the ranking is unchanged (2008: 0.42 for the best calibration against 0.58 for persistence; 2010: 0.41 against 0.39).

The 2008 errors of the best calibration (section 4.9) and of persistence were then split by area, against the study's footprint (Figure 11, right):

| km² in 2008 | Observed | Calibration: missed | Calibration: false | Persistence: missed | Persistence: false |
|---|---|---|---|---|---|
| North of 6,472.5 km | 0.26 | 0.18 | 0.05 | 0.14 | 0.00 |
| Path, 6,472–6,472.5 km | 0.12 | 0.03 | 0.02 | 0.03 | 0.00 |
| Main body, west of 438.6 km | 0.35 | 0.12 | 0.06 | 0.06 | 0.00 |
| Main body, east of 438.6 km | 0.36 | 0.08 | 0.20 | 0.08 | 0.00 |
| South of 6,470.9 km | 0.08 | 0.08 | 0.00 | 0.06 | 0.00 |
| Total | 1.17 | 0.48 | 0.32 | 0.36 | 0.01 |

Persistence makes almost no false alarms, because the plume only grows; its errors are the new ground covered since 2006. The calibration loses in two places. It spreads about 0.2 km² too far east of the entry point, and its northern tongue in 2008 is shorter than the observed tongue was already in 2006 (missing 0.18 km² north of 6,472.5 km against 0.14 for persistence). The simulated CO₂ moves north along the path too slowly and spreads sideways in the main body instead.

### 4.13 Direct calibration with a permeable path

A third direct calibration started from the surface of section 4.9 and added two terms aimed at the errors of section 4.12: a permeability multiplier along the ridge (1 to 30, over a strip of Gaussian half-width 40–300 m), so that CO₂ can move north faster, and a mode east of the entry point (−15 to +10 m) to limit the eastern spread. Density, the permeability multiplier and the footprint-shaped mode were free again; the sixteen grid modes stayed fixed. Calibration years and objective were unchanged (12 generations of 12 simulations, 144 runs, about 45 minutes).

The objective fell from 0.43 to 0.42. The search used little of the new freedom: the path permeability settled at ×1.75 over a strip of half-width about 65 m, and the eastern mode near zero (+0.6 m). Most of the change came from the density, which fell to 278 kg/m³, close to the new lower bound of 250 and well below every published estimate (about 475–760 kg/m³, section 3). At that density the same injected mass fills a larger volume, and the plume grows: in 2010 the simulated footprint covers 2.59 km² against 1.70 km² observed (Figure 12).

| IoU | 2001 | 2004 | 2006 | 2008 | 2010 |
|---|---|---|---|---|---|
| Seismic footprints, calibrated (278 kg/m³) | 0.56 | 0.63 | 0.56 | **0.50** | 0.45 |
| Same, density set to 530 kg/m³ (gravity) | 0.52 | 0.63 | 0.53 | 0.49 | 0.45 |
| Published maps, calibrated | 0.58 | 0.63 | 0.54 | | 0.48 |

With the density set back to the gravity estimate of Nooner et al. (2007) and everything else unchanged, the calibration years fit worse (objective 0.48) but the forecasts hardly move (0.49 and 0.45). The small forecast gain over section 4.9 therefore comes from the path, not from the unrealistic density. Split by area, the calibrated run misses less of the northern tongue in 2008 (0.07 km² against 0.18) but adds false alarms there (0.13 km²) and still spreads east (0.23 km²); in 2010 the false alarms reach 1.27 km².

The data from 2001–2006 do not pin down the density and the path permeability separately: a lighter CO₂ and a faster path both move the plume north. Persistence remains ahead in 2008 (0.69).

### 4.14 Direct calibration with a gravity prior on the density

The calibration of section 4.13 was repeated with two terms added to the objective: a Gaussian prior on the CO₂ density from seafloor gravity, 530 ± 65 kg/m³ (Nooner et al. 2007; weight 0.02 × half the squared standardised distance), with the density bounded to 335–725 kg/m³; and a penalty on the plume area of the calibration years against the published maps (0.1 × the mean absolute log ratio). Everything else was unchanged (144 runs, about 45 minutes).

The density settled at 497 kg/m³, inside the gravity range and close to the history match of Nilsen et al. (about 475 kg/m³). The path permeability settled at ×1.77 over a strip of half-width about 94 m, the eastern mode at −1.7 m and the footprint-shaped mode at +7.8 m. The objective, which now includes the two penalties, ended at 0.50.

| IoU | 1999 | 2001 | 2004 | 2006 | 2008 | 2010 |
|---|---|---|---|---|---|---|
| Seismic footprints | 0.19 | 0.57 | 0.63 | 0.53 | **0.49** | **0.47** |
| Published maps | | 0.58 | 0.57 | 0.49 | | 0.43 (outline 0.44) |

With a physically plausible density the forecasts stay at the level of the unconstrained calibrations: 0.49 in 2008 and 0.47 in 2010, against 0.69 and 0.48 for persistence. In 2010 the gap to persistence is 0.01. The simulated plume is now smaller than the seismic footprint, not larger (0.73 of the footprint area in 2008 and 0.77 in 2010; Figure 13). The largest misses are the north end of the tongue (0.18 km² in 2008, 0.23 km² in 2010) and, in 2010, the south-western area attributed to Layer 8 in section 4.12 (0.19 km²); the eastern false alarms fall to 0.09 km² in 2008 and 0.18 km² in 2010.

The search was repeated three times with other random seeds (`cem_seeds`; same settings, 144 runs each):

| Seed | Density (kg/m³) | Path permeability | Objective | IoU 2008 | IoU 2010 | Published 2010 |
|---|---|---|---|---|---|---|
| Reference | 497 | ×1.77 | 0.496 | 0.49 | 0.47 | 0.43 |
| 1 | 450 | ×1.70 | 0.488 | 0.50 | 0.50 | 0.46 |
| 2 | 463 | ×3.25 | 0.488 | 0.49 | 0.52 | 0.49 |
| 3 | 467 | ×2.29 | 0.487 | 0.47 | 0.47 | 0.44 |

The four searches reach almost the same objective (0.487–0.496) with different parameters: the density stays within 450–497 kg/m³, but the path permeability ranges from ×1.7 to ×3.3, so the data constrain the combination more than each term. The forecast scores are stable: 0.47–0.50 in 2008 (mean 0.49) and 0.47–0.52 in 2010 (mean 0.49). Against persistence (0.69 and 0.48), the 2008 forecast is clearly behind, and the 2010 forecast is level: two searches are just above persistence and two just below.

This calibration is the study's reference result: it uses only 2001–2006, keeps the density within the independent gravity estimate, and is the one shown in the artwork.

## 5. Interpretation

1. The surrogate does what it is built for when the inputs act smoothly: it emulates the simulator accurately and quickly (sections 4.2, 4.4, 4.6) and makes calibration cheap. For a feature one or two cells wide it overstates its own skill (section 4.7), so every calibrated result here was re-run in the simulator.
2. It does not forecast beyond its training period better than simple scaling (section 4.3).
3. The main error lies in the simulator's caprock surface, not in the surrogate or in the global parameters. Global parameters cannot move the plume across the saddle (section 4.1). A local uplift at the saddle, found from the 2001–2006 surveys alone, improves the 2008 and 2010 forecasts by about half (section 4.10). A narrow ridge where the seismic shows the path reproduces the northern tongue and gives a CO₂ density consistent with gravity data, but it does not forecast better (section 4.7): the remaining error lies in the main body of the plume. This agrees with Nilsen et al. (2017), who adjusted the topography itself to match Layer 9.
4. The CO₂ enters Layer 9 only through the main chimney, so an extra feeder does not explain the mismatch.
5. Better fit to the calibration years does not by itself mean a better forecast (sections 4.6–4.7). Correcting the main body as well, with the simulator in the loop, gives the best forecasts (sections 4.8–4.9): 2008 IoU 0.47 against 0.26 for the reference.
6. Against persistence, the fairest yardstick for a forecast two or four years ahead, no simulation tested here has clear positive skill (best 0.50 in 2008 and 0.47 in 2010, against 0.69 and 0.48). In 2010 the calibrations are level with persistence within ±0.03 under three footprint definitions; in 2008 they are 0.16–0.23 behind under all of them (sections 4.11, 4.14).
7. The south-western part of the seismic footprint, which no calibration reproduces, grows with window depth while the Layer 9 northern tongue fades, and lies over the Layer 8 plume; it is most likely signal from below Layer 9 rather than a missing feature of the simulator (sections 4.11–4.12). Amplitudes alone cannot remove Layer 8 where both layers hold CO₂.
8. What separates the best calibration from persistence in 2008 is the speed of migration along the path: the simulated tongue lags and the main body spreads east instead (section 4.12). A more permeable path raises the 2008 score to 0.50, but the calibration also drives the CO₂ density to an unrealistic 278 kg/m³; the 2001–2006 data cannot separate density from path permeability (section 4.13). With a gravity prior the density settles at 450–497 kg/m³ over four searches and the forecasts hold (2008: 0.47–0.50; 2010: 0.47–0.52; section 4.14): level with persistence in 2010, about 0.2 behind in 2008.

## 6. Next steps

- Separating Layer 8 needs more than amplitudes, for example time shifts (pushdown) below each layer or the published Layer 8 maps.
- Report forecast skill against persistence as the main score in any comparison of plume models.
- Add capillary and thermal effects.

## 7. Reproducing

Requirements: MATLAB (tested with R2026b, no extra toolboxes) and MRST 2026a with co2lab. In `study/layer9/scripts/`:

1. `build_layer9_grid` once, after placing the 2019 benchmark in `data/`.
2. `make_design`, then `run_ensemble` (about 2.5 hours; it can be restarted and skips completed runs).
3. `analyse_ensemble`, `calibrate_forecast`, `verify_posterior`, `make_figures`.

`run_pipeline_after` runs steps 2 and 3 in sequence. Random seeds are fixed in the scripts.

Topography studies: `topo_pipeline` (broad uplift; results in `results_topo/`) and `chan_pipeline` (narrow ridge; `results_chan/`), each with 161 runs and the calibration, then `topo_figures`.

Direct calibration: `cem_pipeline` starts three `cem_worker` processes and the master `cem_calibrate` (settings in `cem_setup`; results in `results_cem/`), then `cem_test` and `cem_figure`. The environment variable `L9_CEM` chooses the configuration: `grid` (section 4.8, the default), `aligned` (section 4.9, results in `results_cem_aligned/`) `path` (section 4.13, results in `results_cem_path/`; needs `aligned` first) or `prior` (section 4.14, results in `results_cem_prior/`; needs `aligned` first). `cem_seeds` repeats `prior` with three other random seeds (environment variable `L9_SEED`, results in `results_cem_prior_seed1/` to `_seed3/`).

Window and threshold tests (section 4.11): `l9_window_test`, then `l9_window_scores`, after the seismic footprints and both direct calibrations. Layer 8 footprints and the 2008 error analysis (section 4.12): `l9_layer8_test`.

Seismic footprints: place the full-stack SEG-Y files of the *Sleipner 4D Seismic Dataset* in `data/seismic4d/` and the benchmark's velocity and surface files in `data/Sleipner2019/`, then run `l9_seismic_maps` and `l9_seismic_test`.

## References

- Alnes, H., et al. 2011. Results from Sleipner gravity monitoring. *Energy Procedia* 4: 5504–5511. doi:10.1016/j.egypro.2011.02.536
- Chadwick, R. A., and Noy, D. J. 2010. History-matching flow simulations and time-lapse seismic data from the Sleipner CO₂ plume. *Petroleum Geology Conference Series* 7: 1171–1182. doi:10.1144/0071171
- Equinor. 2020. *Sleipner 2019 Benchmark Model.* doi:10.11582/2020.00004
- Equinor. 2020. *Sleipner 4D Seismic Dataset.* Prepared by A.-K. Furre. doi:10.11582/2020.00005
- Furre, A.-K., and Eiken, O. 2014. Dual sensor streamer technology used in Sleipner CO₂ injection monitoring. *Geophysical Prospecting* 62: 1075–1088. doi:10.1111/1365-2478.12120
- Lie, K.-A. 2019. *An Introduction to Reservoir Simulation Using MATLAB/GNU Octave.* Cambridge University Press. doi:10.1017/9781108591416
- Nilsen, H. M., et al. 2017. Using sensitivities and vertical-equilibrium models for parameter estimation of CO₂ injection models with application to Sleipner data. *Energy Procedia* 114: 3476–3495. doi:10.1016/j.egypro.2017.03.1478
- Nooner, S. L., et al. 2007. Constraints on the in situ density of CO₂ within the Utsira formation from time-lapse seafloor gravity measurements. *International Journal of Greenhouse Gas Control* 1: 198–214. doi:10.1016/S1750-5836(07)00018-7
- Nordbotten, J. M., and Celia, M. A. 2006. Similarity solutions for fluid injection into confined aquifers. *Journal of Fluid Mechanics* 561: 307–327. doi:10.1017/S0022112006000802
- Rasmussen, C. E., and Williams, C. K. I. 2006. *Gaussian Processes for Machine Learning.* MIT Press.
- Singh, V. P., et al. 2010. Reservoir modeling of CO₂ plume behavior calibrated against monitoring data from Sleipner, Norway. SPE 134891. doi:10.2118/134891-MS
- Zumberge, M. A. 2011. *A Sea Floor Gravity Survey of the Sleipner Field to Monitor CO₂ Migration.* Final report, US DOE. OSTI 1038534.
