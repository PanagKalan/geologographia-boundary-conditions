"""Write docs/field-data.js, the Layer 9 field test shown on plate 10.

Usage: python3 scripts/prepare-field.py <field_export.json> <study results folder> [field3d_export.json]

field_export.json comes from study/layer9/scripts/l9_export_field.m. The scores are
recomputed here from the exported masks and checked against the study's summaries
(study/layer9/results), so the artwork cannot show a number the study does not.
"""
import base64, hashlib, json, sys
from pathlib import Path

src, results = Path(sys.argv[1]), Path(sys.argv[2])
raw = src.read_bytes(); F = json.loads(raw)
g = F['grid']; n = g['nx'] * g['ny']; years = F['years']
dec = lambda s: base64.b64decode(s)
masks = {k: [dec(s) for s in F[k]] for k in ('footprint', 'calibrated_mask', 'reference_mask')}
for k, v in masks.items():
    assert all(len(m) == n and set(m) <= {0, 1} for m in v), k

def iou(a, b):
    inter = sum(1 for x, y in zip(a, b) if x and y); union = sum(1 for x, y in zip(a, b) if x or y)
    return inter / union

seis = masks['footprint']; j06 = years.index(2006)
cal = [round(iou(m, f), 3) for m, f in zip(masks['calibrated_mask'], seis)]
ref = [round(iou(m, f), 3) for m, f in zip(masks['reference_mask'], seis)]
pers = {y: round(iou(seis[j06], seis[years.index(y)]), 3) for y in (2008, 2010)}

# check against the study's own summaries
S0 = json.loads((results / 'cem_prior_summary.json').read_text())
assert all(abs(a - b) < 0.0015 for a, b in zip(cal, S0['mean_seismic'])), (cal, S0['mean_seismic'])
seeds = [S0] + [json.loads((results / f'cem_prior_seed{k}_summary.json').read_text()) for k in (1, 2, 3)]
rng = lambda y: [round(min(s['mean_seismic'][years.index(y)] for s in seeds), 2), round(max(s['mean_seismic'][years.index(y)] for s in seeds), 2)]
rho = [round(s['mean_params']['rho']) for s in seeds]

# the yearly simulation and the top of Layer 9, for the plates that show the computed account
if len(sys.argv) > 3:
    raw3 = Path(sys.argv[3]).read_bytes(); G = json.loads(raw3)
    assert G['grid']['nx'] == g['nx'] and G['grid']['ny'] == g['ny'] and abs(G['grid']['x0'] - g['x0']) < 1e-6 and abs(G['grid']['y0'] - g['y0']) < 1e-6
    hj = [dec(s) for s in G['calibrated_h']]
    for y in years:  # the yearly fields reproduce the scored footprints to within the 0.1 m rounding
        a = hj[G['years'].index(y)]; m = masks['calibrated_mask'][years.index(y)]
        assert sum(1 for v, w in zip(a, m) if (v > 5) != bool(w)) <= 8, y
    yearly = {'source_file_sha256': hashlib.sha256(raw3).hexdigest(), 'years': G['years'], 'h': G['calibrated_h'], 'h_scale': 0.1,
              'area_km2': [round(v, 3) for v in G['calibrated_km2']], 'inflow_Mt': [round(v, 4) for v in G['inflow_Mt']],
              'top_benchmark': G['top_benchmark'], 'top_calibrated': G['top_calibrated'], 'top_scale': 0.1, 'z_ref_m': round(G['z_ref'], 2),
              'top_rule': 'Depth of the top of Layer 9 below sea level: z_ref_m + value x top_scale (uint16, little-endian)',
              'uplift_range_m': [round(-G['dz_range'][1], 1), round(-G['dz_range'][0], 1)]}
else:
    yearly = None

field = {
    'schema': 'gg.layer9-field-test.v1',
    'source_file_sha256': hashlib.sha256(raw).hexdigest(),
    'layer': 'Layer 9, the uppermost CO2 layer, below the caprock',
    'grid': g, 'years': years, 'injection_point': F['injection_point'],
    'calibration_years': [2001, 2004, 2006], 'forecast_years': [2008, 2010],
    'footprint': F['footprint'], 'amplitude': F['amplitude'],
    'calibrated_h': F['calibrated_h'], 'reference_h': F['reference_h'],
    'calibrated_mask': F['calibrated_mask'], 'reference_mask': F['reference_mask'],
    'h_scale': 0.2, 'amplitude_scale': 0.1,
    'area_km2': {'seismic': F['footprint_km2'], 'calibrated': F['calibrated_km2'], 'reference': F['reference_km2']},
    'overlap': {'calibrated': cal, 'reference': ref, 'persistence': pers},
    'forecast_range': {'2008': rng(2008), '2010': rng(2010)},
    'calibrations': len(seeds),
    'density_kg_m3': {'reference_calibration': rho[0], 'range': [min(rho), max(rho)],
                      'gravity_prior': '530 ± 65 (Nooner et al. 2007)'},
    'footprint_rule': 'RMS of the monitor-minus-1994 seismic difference in a 16 ms window, 16 ms below the top of the Sand Wedge, above four times its median',
    'model_rule': 'Cells with more than 0.5 m of CO2 in the vertical-equilibrium simulation (MRST co2lab)',
    'overlap_rule': 'Shared area divided by combined area (intersection over union); 1 is a perfect match',
    'sources': {
        'seismic': 'The Sleipner Group / Equinor (2020), Sleipner 4D Seismic Dataset, CO2DataShare, https://doi.org/10.11582/2020.00005',
        'grid': 'The Sleipner Group / Equinor (2020), Sleipner 2019 Benchmark Model, CO2DataShare, https://doi.org/10.11582/2020.00004',
        'simulator': 'MATLAB Reservoir Simulation Toolbox (MRST) co2lab, SINTEF',
        'study': 'research/LAYER9_STUDY.md, sections 4.10 and 4.14',
    },
    'yearly': yearly,
    'limits': ['The 2008 and 2010 surveys were not used to calibrate the simulation.',
               'Part of the south-western footprint is probably signal from Layer 8 below.',
               'A footprint is an area, not an amount of CO2.'],
}
out = Path(__file__).resolve().parents[2] / 'docs' / 'field-data.js'
out.write_text('window.GG_FIELD=' + json.dumps(field, separators=(',', ':'), ensure_ascii=False) + ';\n')
print(json.dumps({'out': str(out), 'bytes': out.stat().st_size, 'calibrated': cal, 'reference': ref, 'persistence': pers,
                  'range': field['forecast_range'], 'density': field['density_kg_m3']}))
