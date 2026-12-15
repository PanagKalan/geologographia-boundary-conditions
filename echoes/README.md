# Boundary Echoes

**Sound sent down, a change sent back.** An interactive sound work that comes before the descent below Sleipner in *GeoLogoGraphia: Boundary Conditions*. The Atlas's passage into Boundary Conditions leads here, and "Descend below Sleipner" leads on to the exhibition.

**▶ Open:** https://panagkalan.github.io/geologographia-boundary-conditions/echoes/

## The work

The visitor sees the sea above Sleipner from above. A click sends a pulse down, shaped like the air-gun pulse of a marine seismic survey (hold longer for a longer, deeper pulse); a drag sails a survey line, firing as it goes. After a composed pause the ground answers.

- **The echo** is the visitor's pulse convolved with the seismic trace recorded at that place in 2010 (Sleipner 4D Seismic Dataset, one trace every 100 m). In seismology a recorded trace is a source signal convolved with the reflections of the ground; here the ground becomes the response of a room. The trace is not filtered or normalised, so a louder echo is a louder recording. The echo keeps its recorded timing; with speakers it is played four times faster, so it can be heard.
- **The light** is the reflection strength (envelope) of the same survey between 0.76 and 1.14 s two-way time, one trace every 50 m, slice by slice from shallow to deep. Pale is what was already there in 1994; clear blue is what is stronger in 2010 than in 1994.
- **The lines** that appear once enough of the changed ground has been heard are the interpreted outlines of the nine CO₂ layers in 2010. They are interpretations, not measurements.

Nothing here is a storage figure, a forecast or a safety assessment. When no one is playing, a ghost ship sails a line every 45 s; after 4 minutes without a visitor the work returns to its title.

`docs/echoes/instrument.html` is the detailed version of the instrument (several sources, the visitor's voice, 1994 / 2010 / change, the trace drawn as it sounds).

## Files

| Path | Contents |
|---|---|
| `docs/echoes/` | The work: `index.html`, `sea.js`, `sea.css`; the detailed instrument: `instrument.html`, `echoes.js`, `echoes.css` |
| `docs/echoes/data/` | Recorded traces (`traces_1994.i16`, `traces_2010.i16`), loudness maps (`maps.u16`), envelope cube (`cube.u8`, `cube.json`) and `echoes.json` (geometry, sampling, provenance, outlines) |
| `echoes/pipeline/` | MATLAB extraction from the SEG-Y cubes (`be_extract_traces.m`, `be_extract_cube.m`, reader `l9_segy.m`) and the Python packing scripts |
| `echoes/sound/impulse-responses/` | The echoes along a south–north line through the injection point, as WAV impulse responses for sound software (see `echoes/sound/README.md`) |
| `echoes/research/FACT_CHECK.md` | Every factual statement in the work, with its source |

## Data pipeline

1. Download the *Sleipner 4D Seismic Dataset* (doi:10.11582/2020.00005) from CO2DataShare. Only the full stacks of the 2010 time-lapse processing are needed: `94p10ful` (1994) and `10p10ful` (2010).
2. In MATLAB, run `echoes/pipeline/be_extract_traces.m` (one trace every 100 m, 0–1.4 s, one int16 scale for both years, RMS loudness 0.80–1.10 s at 25 m) and `be_extract_cube.m` (the 50 m cube, 0.76–1.14 s). No filter, gain or interpolation is applied.
3. `python echoes/pipeline/prepare_web_data.py <export folder> <plume boundary folder> docs/echoes/data` packs the traces and the nine plume outlines of the *Sleipner 2019 Benchmark Model* (doi:10.11582/2020.00004); `prepare_envelope.py` writes `cube.u8`.
4. Optional: `python echoes/pipeline/export_irs.py docs/echoes/data echoes/sound/impulse-responses` writes the WAV impulse responses.

To view locally, serve `docs/` (not `docs/echoes/` alone, since the fonts are shared) and open http://localhost:8000/echoes/.

Data terms: see `NOTICE.md` (Sleipner CO₂ Reference Dataset Licence, attribution to The Sleipner Group).
