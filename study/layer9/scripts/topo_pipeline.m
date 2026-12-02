%TOPO_PIPELINE Run the topography study unattended:
%   matlab -batch "cd('<scripts>'); topo_pipeline"
setenv('L9_RESULTS', 'results_topo'); TP_P = l9_paths();
if ~exist(fullfile(TP_P.results, 'ensemble_design.mat'), 'file'), make_design_topo; end
TP_STEPS = {'run_ensemble', 'topo_calibrate'};
for TP_I = 1:numel(TP_STEPS)
    setenv('L9_RESULTS', 'results_topo');
    try, TP_TXT = evalc(TP_STEPS{TP_I}); catch TP_E, TP_TXT = ['FAILED: ' getReport(TP_E, 'extended', 'hyperlinks', 'off')]; end
    TP_F = fopen(fullfile(TP_P.results, ['pipeline_' TP_STEPS{TP_I} '.txt']), 'w'); fprintf(TP_F, '%s', TP_TXT); fclose(TP_F);
    TP_F = fopen(fullfile(TP_P.results, 'ensemble_log.txt'), 'a'); fprintf(TP_F, 'step %s finished\n', TP_STEPS{TP_I}); fclose(TP_F);
end
TP_F = fopen(fullfile(TP_P.results, 'ensemble_log.txt'), 'a'); fprintf(TP_F, 'TOPO PIPELINE COMPLETE\n'); fclose(TP_F);
