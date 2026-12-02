%RUN_PIPELINE_AFTER Run the remaining ensemble rows, then the analysis, the
% calibration/forecast test, the simulator check of the posterior and the
% figures. Each step writes its console output to results/pipeline_<step>.txt.
% (Launch only when no other ensemble process is running.)
PIPE_STEPS = {'run_ensemble', 'analyse_ensemble', 'calibrate_forecast', 'verify_posterior', 'make_figures'};
for PIPE_I = 1:numel(PIPE_STEPS)
    PIPE_NAME = PIPE_STEPS{PIPE_I};
    try
        PIPE_TXT = evalc(PIPE_NAME);
    catch PIPE_ERR
        PIPE_TXT = sprintf('FAILED: %s\n%s', PIPE_ERR.message, getReport(PIPE_ERR, 'extended', 'hyperlinks', 'off'));
    end
    PIPE_P = l9_paths();
    PIPE_FID = fopen(fullfile(PIPE_P.results, ['pipeline_' PIPE_NAME '.txt']), 'w'); fprintf(PIPE_FID, '%s', PIPE_TXT); fclose(PIPE_FID);
    PIPE_FID = fopen(fullfile(PIPE_P.results, 'ensemble_log.txt'), 'a');
    fprintf(PIPE_FID, '%s pipeline step %s finished\n', char(datetime('now', 'Format', 'yyyy-MM-dd HH:mm:ss')), PIPE_NAME); fclose(PIPE_FID);
end
PIPE_FID = fopen(fullfile(PIPE_P.results, 'ensemble_log.txt'), 'a'); fprintf(PIPE_FID, 'PIPELINE COMPLETE\n'); fclose(PIPE_FID);
