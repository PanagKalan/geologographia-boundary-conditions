%START_ENSEMBLE_BACKGROUND Launch run_ensemble in a separate MATLAB process.
here = fileparts(mfilename('fullpath'));
logf = fullfile(fileparts(here), 'results', 'matlab_batch.log');
exe = fullfile(matlabroot, 'bin', 'matlab.exe');
cmd = sprintf('start "Layer9 ensemble" /MIN "%s" -logfile "%s" -batch "cd(''%s''); run_ensemble"', exe, logf, here);
system(cmd);
fprintf('Started: %s\n', cmd);
