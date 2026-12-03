%CEM_PIPELINE Start three workers and the master of a direct calibration:
%   matlab -batch "setenv('L9_CEM', 'aligned'); cd('<scripts>'); cem_pipeline"
C = cem_setup(); setenv('L9_RESULTS', C.folder); p = l9_paths(); here = fileparts(mfilename('fullpath'));
exe = fullfile(matlabroot, 'bin', 'matlab.exe'); if ~exist(p.results, 'dir'), mkdir(p.results); end
for w = 1:3
    system(sprintf('start "L9 cem worker %d" /MIN "%s" -logfile "%s" -batch "setenv(''L9_CEM'', ''%s''); setenv(''L9_SEED'', ''%s''); cd(''%s''); cem_worker(%d, 3)"', ...
        w, exe, fullfile(p.results, sprintf('worker%d.log', w)), C.version, getenv('L9_SEED'), here, w));
    pause(20);                                              % staggered: MRST start-up reads a shared settings file
end
cem_calibrate;
