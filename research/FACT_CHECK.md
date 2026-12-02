# Fact-check ledger

Every factual claim shown to visitors, its source and its status. Last full pass: 2 December 2026.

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

## B. Exhibition: the computed model

| Claim | Source | Status |
|---|---|---|
| Model rates about 3.3, 6.6 and 13.1 t CO₂ per day; the longest model day ends with 13 t | `docs/evidence.js` (gas mass at 86,400 s) | ✓ checked |
| ML 4.01%, rate-scaled reference 1.88% on the two test cases; P2_R1 3.13%, P3_R3 4.24% | `research/ml_model_card.json` | ✓ checked |
| Withheld interior-time block: 12.39% vs 1.17% | `research/ml_model_card.json` | ✓ checked |

## C. Exhibition: archive (selected status checks)

| Record | Status shown | Check |
|---|---|---|
| Project Greensand | operational | ✓ commercial operations since 18 Sep 2026 (INEOS) |
| STRATOS | planned | ✓ start-up delayed to 2027 (Occidental, Aug 2026) |
| Midwest Carbon Express | planned | ✓ corrected description: rerouted, in litigation, reported repurposing (Inside Climate News, 2026) |
| In Salah | historical | ✓ injection suspended 2011 |
| Petra Nova | operational (2023) | source record |
| Other 49 records | dated labels | source record (Geoengineering Monitor map and cited sources) |

## D. Prologue: context facts

| ID | Claim (short) | Source | Status |
|---|---|---|---|
| F01 | Data centres about 415 TWh in 2024 (about 1.5%); about 945 TWh by 2030 | IEA, *Energy and AI*, 2025 | source record (cited via Scientific American; cite the IEA report directly in publications) |
| F02 | US data centres about 176 TWh in 2023 (4.4%) | Shehabi et al., LBNL 2024 | source record (via CRS) |
| F03 | A 100 MW US data centre may consume about 2 million litres of water a day | CRS R48646, 12 May 2026, citing IEA | ✓ corrected (the CRS replaced its earlier "2,600 households" wording) |
| F04 | The Dalles: nearly 30% of city water use attributed to Google (2023 records) | CRS R48646, Aug 2025 | source record |
| F05 | ISA: 31 exploration contracts in force (March 2026); 19 nodules, 17 in the CCZ | ISA contribution to the UN SG report, 2026; ISBA/31/C/3 | ✓ corrected (was 32) |
| F06 | No exploitation rules by July 2026; about 45 states call for a moratorium or pause | ENB, 28 Jul 2026 | ✓ checked (45 on 28 Jul; 46 by the end of the session) |
| F07 | US applications under the 1980 DSHMRA under NOAA review | NOAA, Oct 2026 | source record |
| F08 | 5,578 species recorded in the CCZ; 88% undescribed | Rabone et al. 2023 | source record |
| F09 | Nodules grow a few millimetres per million years | Geo-Ocean | source record |
| F10 | "Dark oxygen" (Sweetman et al. 2024) is contested | Sweetman et al. 2024 and later critiques | source record |
| F11 | CBD decision X/33, para. 8(w) | CBD 2010 | source record |
| F12 | SCoPEx halted March 2024; 2021 Sweden test cancelled | MIT Technology Review 2024 | source record |
| F13 | Sleipner: injection since 1996 into the Utsira Formation, about 800–1,000 m below sea level | Chadwick & Eiken 2013 | ✓ corrected (was "more than 800 m below the seabed") |
| F14 | Just over 50 Mt per year of CCS capacity in operation in early 2025 | IEA 2025 | source record |
| F15 | 62 Mt of e-waste in 2022; 22.3% formally collected and recycled | ITU/UNITAR, *Global E-waste Monitor 2024* | source record |
| F16 | Top-three refining share 82% (2020) → 86% (2024); about 90% of supply growth from the top supplier | IEA, *Global Critical Minerals Outlook 2025* | ✓ corrected (removed an unsupported "over 95%" claim) |
| F17 | IPBES: about 1 million species threatened; 75% of land and 66% of ocean significantly altered | IPBES 2019 | source record |
| F18 | Seven of nine planetary boundaries transgressed (six in 2023) | Planetary Health Check 2025; Richardson et al. 2023 | source record |
| F19 | Anthropocene epoch proposal rejected, March 2024 | ICS/SQS 2024 | source record |
| F20 | Mishka Henner, *Dutch Landscapes* (2011) | Artist's documentation | source record |
| F21 | 38.1 Gt fossil CO₂ projected for 2025 | Global Carbon Budget 2025 | ✓ checked |

## E. Bibliography

The 69 references are listed in `source/prologue/src/data/sources.json`, each with its verification level. Before journal submission, three steps remain:

1. Check the 28 books and essays taken from the thesis bibliography against publisher records or the copies used.
2. Replace the four secondary citations (via Scientific American, CRS or VLIZ) with the primary reports.
3. Re-check the Heidegger entry. Its link opens a commentary page, not the essay itself.
