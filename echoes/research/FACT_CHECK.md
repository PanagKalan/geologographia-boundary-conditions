# Fact check

Every factual statement shown in the work, with its source. **Computed** means computed in this work from the data named; the code is in `echoes/pipeline/` and `docs/echoes/` (`sea.js`, `echoes.js`).

| # | Statement in the work | Where | Source | Status |
|---|---|---|---|---|
| 1 | Since 1996, CO₂ separated from natural gas at Sleipner has been injected into the Utsira Sand | Opening | Chadwick & Eiken (2013), doi:10.1533/9780857097279.3.227: injection since September 1996 | Verified |
| 2 | About a kilometre below the North Sea | Opening | Injection at about 1012 m below sea level (SACS2 WP5.4 final report, 2002; Chadwick & Eiken 2013) | Verified |
| 3 | It is known through sound: a ship sends a pulse down and records what comes back | Opening | Repeated marine seismic surveys 1994–2010 (Equinor 2020, doi:10.11582/2020.00005; Chadwick et al. 2004) | Verified |
| 4 | Where the CO₂ lies the echoes are louder, and the sound passing through it is slowed | Opening | "Bright sub-horizontal reflections … underlain by a prominent velocity pushdown" (Chadwick, Arts & Eiken 2005, Petroleum Geology: North-West Europe, 1385–1399); pushdown caused by slower travel through CO₂-saturated rock (Chadwick et al. 2010, The Leading Edge 29(2), 170–177, doi:10.1190/1.3304820) | Verified |
| 5 | Up to nine layers; outlines of nine layers, about 800–1030 m below sea level | Reveal | Nine plume-boundary polygons, 2010 (Equinor 2020, doi:10.11582/2020.00004); mean depths 802–1034 m from the reference-geometry study of *Boundary Conditions* | Verified |
| 6 | 1994: two years before injection began | Year note | 1994 baseline survey (Equinor 2020, doi:10.11582/2020.00005); injection from 1996 (#1) | Verified |
| 7 | 2010: about 14 years after injection began | Year note | 2010 monitor survey; September 1996 to 2010 | Verified |
| 8 | The first strong echo, near 0.1 s, is the sea floor, about 80 m down | Trace panel | Water depth about 80 m (Chadwick & Eiken 2013, §10.2); two-way time 2 × 80 m / ~1480 m/s ≈ 0.11 s; the first strong arrival in the traces is at about 0.11 s | Verified + computed |
| 9 | The Utsira Sand window, 0.80–1.10 s | Trace panel, map | Difference energy 2010 − 1994 near the injection point peaks at 0.898 s (computed, `be_extract_traces.m`); the window brackets the bright plume reflections in the traces | Computed |
| 10 | The ground answers mostly below 50 Hz | Opening, README | Mean power spectrum of all 1994 traces: peak at 19 Hz, 90% of energy below 51 Hz (computed) | Computed |
| 11 | 1994 and 2010 agree in loudness above the store within 0.1% | About | RMS 0.3–0.7 s over all traces: 0.23839 (1994) and 0.23850 (2010), a difference of 0.05% (computed) | Computed |
| 12 | Inside the 2010 outline of the uppermost layer, the echo in the Utsira window is a median 10.9 dB louder in 2010 than in 1994; outside it, 0.2 dB quieter | About | RMS maps at 25 m against the Layer 9 polygon (computed) | Computed |
| 13 | Some places were loud in 1994, before any CO₂ was injected | About | 1994 RMS map, bright patches south of the plume around northing 6,469,500 m (computed; their cause is not interpreted in this work) | Computed |
| 14 | One second of sound is one second of two-way travel time (true time); 4× faster raises pitch two octaves | Listening | Definition of the playback; log₂ 4 = 2 | By construction |
| 15 | Each point's echo is one recorded trace, taken every 100 m; nothing is filtered or normalised point by point | About, README | `be_extract_traces.m`, `prepare_web_data.py`, `echoes.js` (one gain for all points and years) | By construction |
| 16 | The convolutional model: a recorded trace is a source signal convolved with the ground's reflections | About | Standard model of reflection seismology (e.g. Yilmaz, *Seismic Data Analysis*, SEG 2001) | Verified |
| 17 | Pulse "like the air bubble of a marine survey gun"; sweep "like a vibrating survey source" | Source notes | Descriptive analogies: air-gun signatures include bubble pulses; vibrator sources emit sweeps. The synthesised sounds are not models of a specific source | Analogy, marked as such |
| 18 | Along the south–north line in `sound/`, the 2010 echo is 6.7–13.2 dB louder where it crosses the plume, under 3 dB elsewhere | `sound/README.md` | RMS 0.8–1.1 s of the exported WAV files (computed) | Computed |

## Not claimed

- No saturation, mass, volume or thickness of CO₂ is derived from the echoes.
- Loudness is not taken as proof of CO₂ on its own (#13); the change between 1994 and 2010 is the evidence.
- The outlines are interpretations of the 2010 survey, not measurements.
- The work is not a forecast, a storage certificate or a safety assessment.

## References

- Chadwick, R. A., Arts, R., Eiken, O., Kirby, G. A., Lindeberg, E. & Zweigel, P. (2004). 4D seismic imaging of an injected CO₂ plume at the Sleipner Field, central North Sea. In Davies, R. J. et al. (eds), *3D Seismic Technology*, Geological Society, London, Memoirs 29, 311–320.
- Chadwick, R. A., Arts, R. & Eiken, O. (2005). 4D seismic quantification of a growing CO₂ plume at Sleipner, North Sea. In Doré, A. G. & Vining, B. A. (eds), *Petroleum Geology: North-West Europe and Global Perspectives*, Geological Society, London, 1385–1399.
- Chadwick, R. A. & Eiken, O. (2013). Offshore CO₂ storage: Sleipner natural gas field beneath the North Sea. In Gluyas, J. & Mathias, S. (eds), *Geological Storage of Carbon Dioxide (CO₂)*, Woodhead, 227–250. doi:10.1533/9780857097279.3.227
- Chadwick, A., Williams, G., Delepine, N., Clochard, V., Labat, K., Sturton, S. et al. (2010). Quantitative analysis of time-lapse seismic monitoring data at the Sleipner CO₂ storage operation. *The Leading Edge* 29(2), 170–177. doi:10.1190/1.3304820
- Equinor (2020). *Sleipner 4D Seismic Dataset*. CO2DataShare. doi:10.11582/2020.00005
- Equinor (2020). *Sleipner 2019 Benchmark Model*. CO2DataShare. doi:10.11582/2020.00004
- Yilmaz, Ö. (2001). *Seismic Data Analysis*. Society of Exploration Geophysicists. doi:10.1190/1.9781560801580
