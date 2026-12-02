%CEM_PIPELINE Start three workers and the master of the direct calibration:
%   matlab -batch "cd('<scripts>'); cem_pipeline"
setenv('L9_RESULTS', 'results_cem'); p = l9_paths(); here = fileparts(mfilename('fullpath'));
exe = fullfile(matlabroot, 'bin', 'matlab.exe');
for w = 1:3
    system(sprintf('start "L9 cem worker %d" /MIN "%s" -logfile "%s" -batch "cd(''%s''); cem_worker(%d, 3)"', ...
        w, exe, fullfile(p.results, sprintf('worker%d.log', w)), here, w));
end
cem_calibrate;
