# Fact-check ledger

Every factual claim shown to visitors, its source and its status. Last full pass: 2 December 2026; LOGOS rework checked 3 December 2026.

Status:
- **✓ checked** means the claim was compared with the named source on 2 Dec 2026.
- **✓ corrected** means the claim was changed on that date to match the source.
- **source record** means the claim was checked against its cited source when written (Oct 2026) and not re-opened since.

## A. Exhibition: Sleipner and CCS

| Claim in the work | Source | Status |
|---|---|---|
| Sleipner Vest gas contains about 9% CO₂; sales gas must be below 2.5% | Chadwick & Eiken 2013, §10.2; Furre et al. 2017 | ✓ checked |
| Before Norway's 1991 offshore CO₂ tax the separated CO₂ would have been vented; the tax avoided exceeds storage cost | Chadwick & Eiken 2013, §10.2 | ✓ checked |
| Injection into the Utsira Formation since 1996 (15 September 1996, well 15/9-A-16) | Furre et al. 2017 | ✓ checked |
| Injection point 1,012 m below sea level | Chadwick & Eiken 2013, §10.2; Arts et al. 2008 | ✓ checked |
| About 80 m of water, about 700 m of overburden, a mudstone seal 50–100 m thick | Chadwick & Eiken 2013, §10.3.2, §10.4.3 | ✓ checked |
| Utsira Sand mostly fine-grained and largely uncemented, 35–40% porosity | Chadwick & Eiken 2013, §10.3.1 | ✓ checked |
| Over 13 Mt stored by late 2011 | Chadwick & Eiken 2013, abstract | ✓ checked |
| Early injection about 0.9 Mt per year (about 2,500 t per day) | Furre et al. 2017 | ✓ corrected (was "about 2,700 t per day") |
| 2023: 106,000 t captured and stored | Norwegian Environment Agency, via DeSmog, 14 Jan 2025 | ✓ checked |
| 2017–2021 figures overstated by more than a quarter because of a faulty flow transmitter (replaced March 2021): Jan 2017–Mar 2021 revised from 2.700 to 2.115 Mt | DeSmog, 28 Oct 2024 | ✓ corrected (the earlier wording "lowered by more than a quarter" overstated the revision; the reduction is 22%, the overstatement 28%) |
| Equinor removed its "about one million tonnes a year" claim in late 2024 | DeSmog, 14 Jan 2025 | ✓ corrected (was "in 2025") |
| 2023: Sleipner platform turbines emitted 658,000 t CO₂, more than six times the amount stored | DeSmog, 14 Jan 2025, citing Equinor sustainability reporting | ✓ checked |
| Partial power from shore since 2024 | Equinor, 4 Apr 2024 | ✓ checked |
| World fossil CO₂ emissions 38.1 Gt in 2025; 13 Mt ≈ 3 hours, 106,000 t ≈ 1.5 minutes of them | Global Carbon Budget 2025 | ✓ corrected (was GCB 2024, 37.4 Gt; arithmetic unchanged) |
| Nine interpreted outlines of the 2010 plume, mean depths 802–1,034 m below sea level | Sleipner 2019 Benchmark Model, §3.1.2, §3.5 | ✓ corrected (year added) |
| Well-chosen sites are very likely to retain more than 99% over 100 years, and likely over 1,000 years | IPCC 2005, Special Report on CCS, SPM | ✓ checked |
| Dissolved CO₂ is not visible on seismic surveys | Chadwick & Eiken 2013, §10.5.1 | ✓ checked |
| No evidence of migration out of the reservoir in the period studied | Chadwick & Eiken 2013, abstract, §10.4 | ✓ checked |
| A 2013 review found no systematic leakage monitoring beyond repeated seismic surveys | Chadwick & Eiken 2013, §10.5.1 | ✓ checked |
| Seismic mass bounds consistent with the injected CO₂ | Bergmann & Chadwick 2015 | source record |

## B. Set aside: the one-day model

The one-day model and its machine-learning comparison are not shown in the exhibition. Their summary appears in *Read & sources → Why there is no machine learning here* and in the README.

| Claim | Source | Status |
|---|---|---|
| ML 4.01%, rate-scaled reference 1.88% on the two test cases | `research/ml_model_card.json` | ✓ checked |
| Layer 9 surrogate (GP) trained to 2006 forecasts the simulator's own 2010 map at overlap 0.30; the 2006 map scaled by mass 0.39, unchanged 0.36 (median over held-out runs) | `research/LAYER9_STUDY.md` §4.3 | ✓ corrected (first drafted as if against the observed map) |

## B2. Exhibition: the surveys, the computed account and the field test (plates 8–10)

Every number on plates 8–10 is read from `docs/field-data.js`, written by `source/scripts/prepare-field.py`, which recomputes the overlaps from the exported masks and stops if they differ from the study's summaries. The artwork recomputes the shown overlaps again at load time.

| Claim | Source | Status |
|---|---|---|
| Layer 9 footprints picked from the 4D seismic surveys of 1999–2010; window set on 2001 only; overlap with the published Layer 9 maps 0.70–0.81 | `study/layer9/results/seismic_test.json`; `research/LAYER9_STUDY.md` §4.5 | ✓ checked |
| Simulation calibrated on 2001, 2004 and 2006 only, against the published Layer 9 maps (Chadwick & Noy 2010); 2008 and 2010 not used; all shown overlaps measured against the seismic footprints | `study/layer9/scripts/cem_setup.m` (`C.cal`), `cem_worker.m` (`S.obsH`); §1, §4.14 | ✓ corrected (the plate said "to the surveys", which could be read as the picked footprints) |
| Overlap with the seismic footprint, reference calibration: 0.49 (2008), 0.47 (2010) | `study/layer9/results/cem_prior_summary.json` | ✓ checked |
| Four calibrations: 0.47–0.50 (2008), 0.47–0.52 (2010) | `cem_prior_summary.json`, `cem_prior_seed1–3_summary.json` | ✓ checked |
| The 2006 footprint unchanged: 0.69 (2008), 0.48 (2010) | recomputed from the masks in `docs/field-data.js`; §4.10 | ✓ checked |
| Before calibration: 0.26 (2008), 0.24 (2010) | `docs/field-data.js` (reference run masks); §4.10 | ✓ checked |
| CO₂ density 450–497 kg/m³ across the four calibrations | `cem_prior*_summary.json` (`mean_params.rho`) | ✓ checked |
| Seafloor gravity: 530 ± 65 kg/m³ | Nooner et al. 2007, *Int. J. Greenhouse Gas Control* 1, 198–214 | ✓ checked |
| Top surface raised by about 26 m along a strip roughly 200 m across, where the 2019 depth map has a saddle | `chan_summary.json` posterior median `chanA` 25.9 m, `chanW` 81 m (Gaussian σ; full width at half height ≈ 190 m); §4.1, §4.7 | ✓ checked |
| Seven public surveys: 1994 baseline and 1999, 2001, 2004, 2006, 2008, 2010; a 2002 survey also exists | CO2DataShare 4D dataset; Kennett & Eiken (2015) | ✓ checked |
| Monitoring continued: ten monitor surveys to 2020 (2013, 2016, 2020 after 2010); only 1999–2010 openly released | Viridien, EAGE special-topic article (June 2025); arXiv:2105.11622, “Connect the Dots: In Situ 4D Seismic Monitoring of CO₂ Storage with Spatio-temporal CNNs” (2021) | ✓ checked |
| The calibration tilted the top surface up to the north by about 10 m per km | `cem_setup.m` `C.fixed.tiltN` = 10.54 m/km (posterior median of the ridge ensemble); §4.7 | ✓ checked |
| In the 3D view, the calibration raises or lowers the surface by up to about 30 m within the shown area | `field3d_export.json` (top_benchmark − top_calibrated: +28.0 / −27.0 m in the shown crop) | ✓ checked |
| Yearly inflow into Layer 9 in the model, e.g. 0.27 Mt in 2008 | `field3d_export.json` (`inflow_Mt`, from MRST co2lab Sleipner data) | ✓ checked |
| South-western footprint probably Layer 8; leaving it out does not change the ranking | `window_test.json`, `window_scores.json`, `layer8_test.json`; §4.11–4.12 | ✓ checked |
| Plates 6–7: outlines and mean depths of the nine layers | Equinor 2020, *Sleipner 2019 Benchmark Model* (plume boundary polygons), doi:10.11582/2020.00004 | ✓ checked |
| Plate 8: top of Layer 9 lies about 800 m below sea level in the shown area | `field3d_export.json` (z 770.5–837.8 m) | ✓ checked |
| Plate 8: CO₂ injected at about 1,010 m and rising to Layer 9 | Chadwick & Noy 2010; Chadwick & Eiken 2013 (injection point ≈1,012 m) | ✓ checked |
| Plate 8: footprint area by survey, 0.03 km² (1999) to 1.70 km² (2010) | `field-data.js` `area_km2.seismic` | ✓ checked |
| Plate 10: 0.49 / 0.69 (2008) and 0.47 / 0.48 (2010); calibration range 0.47–0.52 | `field-data.js` `overlap`, `forecast_range` | ✓ checked |

## B3. Exhibition: the climate account (plate 11)

| Claim | Source | Status |
|---|---|---|
| Jan 2017–Mar 2021 figure revised from 2.70 to 2.12 Mt (22% lower) | DeSmog, 28 Oct 2024 | ✓ checked (2.115/2.700 = 0.783) |
| About 50 Mt a year of capture in operation in early 2025 ≈ 0.13% of 38.1 Gt | IEA 2025 (F14); Global Carbon Budget 2025 (F21) | ✓ checked (50/38,100) |
| Jevons quotation, *The Coal Question* (1865), ch. 7 | Library of Economics and Liberty text of the 2nd edition (1866), public domain | ✓ checked |
| Theory notes: Barad 2007, Lefebvre 1991 (1974), Haraway 1988, Haraway 2016, Parikka 2015, Nixon 2011 | publisher records; `source/prologue/src/data/sources.json` | ✓ bibliographic record checked |
| Plate 11 notes: Equinor withdrew the ~1 Mt/yr storage claim in late 2024 | DeSmog, 14 Jan 2025 | ✓ checked |
| Plate 11: "no evidence of CO₂ leaving the storage reservoir in the years it examines" | Chadwick & Eiken 2013 | ✓ checked (paraphrase) |
| Plates 6–7 layer cards: thin mudstone layers inside the Utsira Sand stop the rising CO₂, which spreads beneath them; L9 lies under the caprock | Chadwick & Eiken 2013, §10.3–10.4 | ✓ checked |
| Plates 6–7: height above the injection point = 1,012 m − mean depth | Section A (injection point 1,012 m) and the benchmark mean depths | ✓ arithmetic |
| Plate 11: one day of world fossil CO₂ ≈ 104 Mt (38.1 Gt ÷ 365); 13 Mt ≈ 3 hours; 106,000 t ≈ 1.5 minutes | Global Carbon Budget 2025 | ✓ arithmetic |
| Plate 11: turbines emitted 6.2 × what was stored in 2023 (658,000 ÷ 106,000) | Section A rows | ✓ arithmetic |
| Plate 14: Heidegger, "Building Dwelling Thinking" (lecture 1951): dwelling as sparing and preserving | Heidegger 1971, *Poetry, Language, Thought*, trans. Hofstadter | ✓ bibliographic record checked |
| Slide 15: "the geological agency that human beings were acquiring" | Chakrabarty, *Critical Inquiry* 35 (2), 2009, p. 208 | ✓ wording corrected 3 Dec 2026 |

## C. Exhibition: archive (status checks)

The archive lists 54 CCS sites from the Geoengineering Monitor map. Records whose status changed after that inventory were re-checked on 2 Dec 2026 and their descriptions updated. The remaining records keep the inventory wording and its date.

| Record | Check (2 Dec 2026) | Source |
|---|---|---|
| Project Greensand | ✓ corrected: commercial operations since 18 Sep 2026 | INEOS |
| Northern Lights | ✓ corrected: first CO₂ injected in August 2025 | Equinor, 25 Aug 2025 |
| Porthos | ✓ corrected: start moved to 2027 | S&P Global, June 2026 |
| Gorgon | ✓ corrected: about 30% of reservoir CO₂ injected (Oct 2022–Jun 2025) against an 80% benchmark; injection limited to about 1.6 Mt a year | IEEFA, from Chevron reporting |
| ADM Decatur | ✓ corrected: 2024 migration into an unauthorised zone; EPA order Aug 2025; injection restarted 29 Aug 2025 | US EPA; company statements |
| Pathways Alliance | ✓ corrected: renamed Oil Sands Alliance (Feb 2026), scaled to about 6 Mt a year, FID targeted late 2027 | Alliance and press reports, 2026 |
| Petra Nova | ✓ checked: shut May 2020, restarted Sep 2023 | JX Nippon |
| Heidelberg Materials Mitchell | ✓ corrected: US DOE cancelled its $500 million award, May 2025 | US DOE |
| Milaki (OLYMPUS, Greece) | ✓ corrected: about 1 Mt a year; €124.5 million EU Innovation Fund grant (2023); construction began May 2025; operation planned 2029 | Heracles/Holcim; Lafarge Greece |
| Wabash Valley | ✓ corrected: low-carbon ammonia, not hydrogen | project description |
| In Salah | ✓ checked: injection from 2004, suspended 2011 | Ringrose et al. 2013 |
| STRATOS | ✓ start-up delayed to 2027 | Occidental, Aug 2026 |
| Midwest Carbon Express | ✓ rerouted, in litigation, reported repurposing | Inside Climate News, 2026 |
| Other 40 records (Sleipner itself is covered in section A) | inventory wording, dated 2024 | Geoengineering Monitor map (labelled in the work as a research inventory, not individual verification) |

## D. Prologue: context facts

All 21 facts were re-checked on 2 Dec 2026.

| ID | Claim (short) | Source | Status |
|---|---|---|---|
| F01 | Data centres about 415 TWh in 2024 (about 1.5%); about 945 TWh by 2030 | IEA, *Energy and AI*, 2025 | ✓ checked; citation now the IEA report |
| F02 | US data centres about 176 TWh in 2023 (4.4%) | Shehabi et al., LBNL 2024, doi:10.71468/P1WC7Q | ✓ checked; citation now the LBNL report |
| F03 | A 100 MW US data centre may consume about 2 million litres of water a day | CRS R48646, 12 May 2026, citing IEA | ✓ corrected (the CRS replaced its earlier "2,600 households" wording) |
| F04 | The Dalles: Google's data centres used about 29% of city water in 2021 (records released Dec 2022) | The Oregonian/OregonLive, Dec 2022; AP and DCD coverage | ✓ corrected (was "nearly 30%, records reported in 2023") |
| F05 | ISA: 31 exploration contracts in force (March 2026); 19 nodules, 17 in the CCZ | ISA contribution to the UN SG report, 2026; ISBA/31/C/3 | ✓ corrected (was 32) |
| F06 | No exploitation rules by July 2026; about 45 states call for a moratorium or pause | ENB, 28 Jul 2026 | ✓ checked (45 on 28 Jul; 46 by the end of the session) |
| F07 | US applications under the 1980 DSHMRA under NOAA review | NOAA, Oct 2026: application found fully compliant; comment period closed 19 Oct 2026; no permit issued | ✓ checked |
| F08 | 5,578 species recorded in the CCZ; 88% undescribed | Rabone et al. 2023 | ✓ checked |
| F09 | Nodules grow a few millimetres per million years | Geo-Ocean (hydrogenetic up to about 10 mm/Myr; diagenetic 10–100) | ✓ checked |
| F10 | "Dark oxygen" (Sweetman et al. 2024) is contested | Sweetman et al. 2024; Downes et al. 2025, *Front. Mar. Sci.* 12:1721853 (opinion; corresponding author at The Metals Company) | ✓ corrected (the 2025 critique is an opinion article, and its industry affiliation is now stated) |
| F11 | CBD decision X/33, para. 8(w) | CBD 2010 | ✓ checked |
| F12 | SCoPEx halted March 2024; 2021 Sweden test cancelled | MIT Technology Review 2024 | ✓ checked |
| F13 | Sleipner: injection since 1996 into the Utsira Formation, about 800–1,000 m below sea level | Chadwick & Eiken 2013 | ✓ corrected (was "more than 800 m below the seabed") |
| F14 | Just over 50 Mt per year of CCS capacity in operation in early 2025 | IEA 2025 | ✓ checked |
| F15 | 62 Mt of e-waste in 2022; 22.3% formally collected and recycled | ITU/UNITAR, *Global E-waste Monitor 2024* | ✓ checked |
| F16 | Top-three refining share 82% (2020) → 86% (2024); about 90% of supply growth from the top supplier | IEA, *Global Critical Minerals Outlook 2025* | ✓ corrected (removed an unsupported "over 95%" claim) |
| F17 | IPBES: about 1 million species threatened; 75% of land and 66% of ocean significantly altered | IPBES 2019 | ✓ checked |
| F18 | Seven of nine planetary boundaries transgressed (six in 2023) | Planetary Health Check 2025; Richardson et al. 2023 | ✓ checked |
| F19 | Anthropocene epoch proposal rejected, March 2024 | ICS/SQS 2024 | ✓ checked |
| F20 | Mishka Henner, *Dutch Landscapes* (2011) | Artist's documentation | ✓ checked |
| F21 | 38.1 Gt fossil CO₂ projected for 2025 | Friedlingstein et al. 2026, *ESSD* 18: 3211–3288, doi:10.5194/essd-18-3211-2026 | ✓ checked; citation now the journal article |

## E. Bibliography

The 71 references are in `source/prologue/src/data/sources.json`, each with a verification level shown to visitors:

| Level | Count | Meaning |
|---|---|---|
| DOI checked (Crossref) | 14 | DOI resolves to the cited article |
| Checked at source | 28 | compared with the publisher's or issuing body's page |
| Bibliographic record checked | 19 | books and essays from the thesis bibliography; author, title, publisher, year and (for chapters and articles) pages checked against standard records |
| Standard record | 9 | treaties, decisions and official documents |
| Via named secondary report | 1 | *The Oregonian*, Dec 2022 (paywalled); figures confirmed through AP and DCD coverage |

Changes on 2 Dec 2026: four secondary citations replaced by primary sources (IEA, LBNL, Global Carbon Budget, Sweetman/Downes); the Heidegger entry no longer links to a commentary page; Chakrabarty 2009 now carries its DOI (10.1086/596640).

Before quoting any book directly in a publication, check the page numbers against the copy you use.
