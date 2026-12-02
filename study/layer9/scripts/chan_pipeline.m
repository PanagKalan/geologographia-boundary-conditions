%CHAN_PIPELINE Run the channel study unattended:
%   matlab -batch "cd('<scripts>'); chan_pipeline"
setenv('L9_STUDY', 'results_chan'); setenv('L9_RESULTS', 'results_chan'); CP_P = l9_paths();
if ~exist(fullfile(CP_P.results, 'ensemble_design.mat'), 'file'), make_design_chan; end
CP_STEPS = {'run_ensemble', 'topo_calibrate'};
for CP_I = 1:numel(CP_STEPS)
    setenv('L9_STUDY', 'results_chan'); setenv('L9_RESULTS', 'results_chan');
    try, CP_TXT = evalc(CP_STEPS{CP_I}); catch CP_E, CP_TXT = ['FAILED: ' getReport(CP_E, 'extended', 'hyperlinks', 'off')]; end
    CP_F = fopen(fullfile(CP_P.results, ['pipeline_' CP_STEPS{CP_I} '.txt']), 'w'); fprintf(CP_F, '%s', CP_TXT); fclose(CP_F);
    CP_F = fopen(fullfile(CP_P.results, 'ensemble_log.txt'), 'a'); fprintf(CP_F, 'step %s finished\n', CP_STEPS{CP_I}); fclose(CP_F);
end
CP_F = fopen(fullfile(CP_P.results, 'ensemble_log.txt'), 'a'); fprintf(CP_F, 'CHAN PIPELINE COMPLETE\n'); fclose(CP_F);
