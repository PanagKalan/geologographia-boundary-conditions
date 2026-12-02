"""Verify owner-supplied export; produce a bounded exhibition projection.

No simulation, inference, fitting, spatial interpolation, clipping or imputation.
The full uploaded review payload and original private export flags stay unchanged.
"""
from pathlib import Path
import argparse
import hashlib
import json
import math
import numpy as np

def pin(path):
    p = Path(path)
    return {'file': p.name, 'bytes': p.stat().st_size,
            'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}

def decode(e, present):
    ids = np.asarray(e['nonzero_target_ids'], dtype=float).reshape(-1)
    values = np.asarray(e['nonzero_values'], dtype=float).reshape(-1)
    assert len(ids) == len(values) and np.all(np.isfinite(ids))
    assert np.all(ids == np.floor(ids)) and len(np.unique(ids)) == len(ids)
    assert np.all((ids >= 1) & (ids <= len(present)))
    ids = ids.astype(int) - 1
    assert np.all(present[ids])
    assert np.all(np.isfinite(values) & (values > 0) & (values <= 1))
    out = np.full(len(present), np.nan)
    if not e['available']:
        assert e['missing_reason'] and len(ids) == 0
    else:
        assert not e['missing_reason']
        out[present] = 0
        out[ids] = values
    return out

def main():
    p = argparse.ArgumentParser()
    for name in ['payload', 'result', 'trace', 'preview']:
        p.add_argument('--' + name, required=True)
    a = p.parse_args()
    jp, jr, jt = [json.loads(Path(f).read_text()) for f in [a.payload, a.result, a.trace]]
    pp, rp, tp, ip = [pin(f) for f in [a.payload, a.result, a.trace, a.preview]]
    assert jr['release'] == '0.4.8.1-spatial-display'
    assert jr['status'] == 'COMPLETE_CURATED_SPATIAL_DISPLAY_EXPORT_NOT_FIELD_VALIDATION'
    assert jr['synthetic_fixture_count'] == 19 and jr['original_inputs_unchanged']
    assert jr['curated_payload_pin']['sha256'] == pp['sha256']
    assert jr['curated_payload_pin']['bytes'] == pp['bytes']
    assert pp['sha256'] == 'cfb7a32a03b0d5075f42cbed0bca3cdf39b96f92bc4b38ca4b7484536aabdd06'
    assert jp['source_report_sha256'] == jt['source_report_sha256']
    assert jp['source_cache_sha256'] == jt['source_cache_sha256']
    assert jp['source_original_public_export_flags_preserved']
    assert not jp['source_corpus_public_export_allowed'] and not jp['source_cache_public_export_allowed']
    assert not any(jr[k] for k in ['MRST_executed', 'new_simulation_executed', 'ML_retrained', 'field_validation'])
    assert jp['grid_shape'] == [64, 118, 9]
    times = [0, 21600, 43200, 64800, 86400]
    assert jp['selected_times_seconds'] == times
    present = np.asarray(jp['source_present'], dtype=bool)
    pv = np.asarray(jp['target_pore_volume_m3'], dtype=float)
    n = 67968
    assert len(present) == len(pv) == n
    assert np.all(np.isfinite(pv)) and np.all(pv[present] > 0)
    g = jp['geometry']
    ids = np.asarray(g['target_ids'])
    xyz = np.asarray(g['local_xyz_metres'])
    assert np.array_equal(ids, np.flatnonzero(present) + 1)
    assert xyz.shape == (len(ids), 3) and np.all(np.isfinite(xyz))
    assert not g['reference_footprint_registration_verified']
    assert not g['world_crs'] and not g['vertical_datum']
    coordinate = dict(zip(ids.tolist(), xyz.tolist()))
    union = set()
    max_value = max_error = 0
    audit = []
    for f, tf in zip(jp['families'], jt['families']):
        assert (f['id'], f['role'], f['profile'], f['rate']) == (tf['id'], tf['role'], tf['profile'], tf['rate'])
        assert [q['t'] for q in f['frames']] == times
        by_time = {q['t']: q for q in tf['frames']}
        for fr in f['frames']:
            old = by_time[fr['t']]
            decoded = {}
            stats = {}
            for name, old_prefix in [('computed','native'),('learned','learned'),('reference','baseline')]:
                values = decoded[name] = decode(fr[name], present)
                union.update(fr[name]['nonzero_target_ids'])
                if fr[name]['available']:
                    mean = float(np.dot(pv[present], values[present]) / pv[present].sum())
                    peak = float(np.max(values[present]))
                    assert math.isclose(mean, fr[name+'_mean'], rel_tol=4e-14, abs_tol=1e-24)
                    assert math.isclose(mean, old[old_prefix+'_mean'], rel_tol=4e-14, abs_tol=1e-24)
                    assert math.isclose(peak, old[old_prefix+'_max'], rel_tol=4e-14, abs_tol=1e-24)
                    max_value = max(max_value, peak)
                    stats[name] = {'positive_targets': int(np.count_nonzero(values[present])), 'mean': mean, 'maximum': peak}
            diff = decoded['learned'] - decoded['computed']
            rmse = float(np.sqrt(np.dot(pv[present], diff[present]**2) / pv[present].sum()))
            assert math.isclose(rmse, old['learned_target_RMSE'], rel_tol=4e-14, abs_tol=1e-24)
            max_error = max(max_error, float(np.max(np.abs(diff[present]))))
            matches = [q for q in jr['frame_audits'] if q['family']==f['id'] and q['t']==fr['t']]
            assert len(matches)==1 and matches[0]['frozen_replay_max_difference']==0
            assert matches[0]['weighted_means_match_received_scalar_export'] and matches[0]['all_sparse_values_exact_roundtrip']
            audit.append({'family':f['id'], 't':fr['t'], 'fields':stats, 'weighted_RMSE':rmse})
    assert len(audit)==45 and len(jr['frame_audits'])==45
    # Sparse IDs remain one based. Copy all positive values exactly, including
    # values too small to look bright. There is no visual-value threshold.
    union = sorted(union)
    context_ids = [1+i+64*j+7552*k for k in range(9) for j in range(0,118,8) for i in range(0,64,8)]
    context_ids = [i for i in context_ids if i in coordinate and i not in set(union)]
    unique_ids = sorted(set(union+context_ids))
    payload = {
        'schema':'gg.exhibition-spatial-projection.v1', 'release':'0.16.0',
        'source_payload_sha256':pp['sha256'], 'source_result_sha256':rp['sha256'],
        'source_report_sha256':jp['source_report_sha256'], 'source_trace_sha256':tp['sha256'],
        'source_model_sha256':jp['source_model_sha256'], 'source_cache_sha256':jp['source_cache_sha256'],
        'source_build_sha256':jp['source_build_sha256'],
        'separately_curated_public_display':True,
        'original_corpus_public_export_allowed':False, 'original_cache_public_export_allowed':False,
        'full_corpus_published':False, 'full_cache_published':False, 'trained_weights_published':False,
        'field_validation':False, 'reference_registration_verified':False,
        'units':'dimensionless', 'target_kind':jp['target_kind'], 'grid_shape':jp['grid_shape'],
        'target_count':n, 'source_present_count':int(present.sum()),
        'source_missing_target_ids':(np.flatnonzero(~present)+1).tolist(),
        'target_id_rule':jp['target_id_rule'], 'zero_rule':jp['zero_rule'],
        'selected_times_seconds':times, 'between_selected_frames':'UNAVAILABLE_NO_SPATIAL_INTERPOLATION',
        'positions':{'target_ids':unique_ids,'local_xyz_metres':[coordinate[i] for i in unique_ids],
                     'positive_union_target_ids':union,'context_target_ids':context_ids,
                     'context_sampling':'EVERY_EIGHTH_I_AND_J_PER_LAYER; CONTEXT_ONLY_NOT_MISSING_DATA',
                     'kind':g['kind'],'world_crs':None,'vertical_datum':None,
                     'z_role':g['z_role'],'reference_footprint_registration_verified':False},
        'scales':{'value_transform':'log10(1 + 1e9 * value)',
                  'value_maximum':max_value,'error_absolute_maximum':max_error,
                  'scale_scope':'FIXED_ACROSS_ALL_45_FRAMES_AND_THREE_FIELDS',
                  'horizontal_metres_per_unit':1000,'vertical_exaggeration':4},
        'families':jp['families'], 'source_notice':jp['source_notice'], 'source_terms':jp['source_terms']
    }
    out = 'window.GG_SPATIAL_DATA='+json.dumps(payload,separators=(',',':'),allow_nan=False)+';\n'
    Path('dist/spatial-data.js').write_text(out)
    # Decode fixtures independently establish missing/zero/abstention semantics.
    fixture = {'available':True,'missing_reason':'','nonzero_target_ids':[1],'nonzero_values':[.25]}
    d = decode(fixture,np.array([True,False,True]));assert d[0]==.25 and np.isnan(d[1]) and d[2]==0
    d = decode({'available':False,'missing_reason':'OUTSIDE_DOMAIN','nonzero_target_ids':[],'nonzero_values':[]},np.array([True,True]))
    assert np.all(np.isnan(d))
    preview_match = ip['sha256']==jr['model_preview_pin']['sha256'] and ip['bytes']==jr['model_preview_pin']['bytes']
    report = {'schema':'gg.spatial-integration-audit.v1','date':'2026-10-16','all_numeric_checks_pass':True,
        'received_payload':pp,'received_result':rp,'received_scalar_trace':tp,
        'received_preview':ip,'preview_matches_native_output_bytes':preview_match,
        'preview_scope':'VISUAL_REFERENCE_ONLY; RECEIVED_PNG_HAS_DIFFERENT_BYTES_FROM_NATIVE_PIN',
        'original_private_flags_preserved':True,'original_files_modified':False,
        'source_positions_not_registered_to_reference_outlines':True,
        'frames_verified':45,'fields_verified':135,'positive_union_targets':len(union),
        'public_projection':pin('dist/spatial-data.js'),'position_quantization':False,
        'values_quantized_or_clipped':False,'temporal_or_spatial_interpolation':False,
        'simulation_or_training_here':False,'independent_field_validation':False,
        'frame_audits':audit}
    Path('checks/spatial-integration-audit.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps({k:report[k] for k in ['all_numeric_checks_pass','frames_verified','fields_verified','positive_union_targets','preview_matches_native_output_bytes','public_projection']}))

if __name__=='__main__':main()
