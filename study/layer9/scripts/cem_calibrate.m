%CEM_CALIBRATE Master of the direct calibration (see cem_setup.m). Writes
% each generation's candidates, waits for the workers (cem_worker.m), keeps
% the best quarter and moves the sampling distribution towards it. The
% 2008 and 2010 data are not used. At the end it scores the final mean and
% the best evaluated candidate against all surveys.
C = cem_setup(); setenv('L9_RESULTS', C.folder); p = l9_paths(); rng(20261206 + C.seed);
mu = C.mu0; sd = C.sd0; hist = struct('gen', {}, 'mu', {}, 'sd', {}, 'J', {}, 'best', {});
lg = fullfile(p.results, 'cem_log.txt');
for gi = 1:C.ngen
    cand = mu + sd .* randn(C.lambda, numel(mu)); cand(1, :) = mu;
    cand = min(max(cand, C.lb), C.ub);
    gen = gi; save(fullfile(p.results, sprintf('gen_%02d.mat', gi)), 'cand', 'gen');
    J = nan(C.lambda, 1);
    while any(isnan(J))
        for i = find(isnan(J))'
            f = fullfile(p.results, sprintf('eval_%02d_%02d.mat', gi, i));
            if exist(f, 'file'), pause(1); r = load(f, 'J'); J(i) = r.J; end
        end
        if any(isnan(J)), pause(5); end
    end
    [~, o] = sort(J); e = cand(o(1:C.elite), :);
    mu = (1 - C.alpha) * mu + C.alpha * mean(e, 1);
    sd = max((1 - C.alpha) * sd + C.alpha * std(e, 0, 1), 0.05 * C.sd0);
    hist(gi) = struct('gen', gi, 'mu', mu, 'sd', sd, 'J', J', 'best', min(J));
    fid = fopen(lg, 'a'); fprintf(fid, '%s gen %02d best %.3f median %.3f mean-candidate %.3f\n', ...
        char(datetime('now', 'Format', 'HH:mm:ss')), gi, min(J), median(J), J(1)); fclose(fid);
end
% Final candidates: the mean and the best evaluation over all generations
allJ = []; allT = []; allF = {};
ev = dir(fullfile(p.results, 'eval_*.mat'));
for k = 1:numel(ev), r = load(fullfile(ev(k).folder, ev(k).name), 'J', 'th'); allJ(end + 1) = r.J; allT(end + 1, :) = r.th; allF{end + 1} = ev(k).name; end %#ok<SAGROW>
[~, kb] = min(allJ);
gen = C.ngen + 1; cand = [mu; allT(kb, :)]; save(fullfile(p.results, sprintf('gen_%02d.mat', gen)), 'cand', 'gen');
while ~(exist(fullfile(p.results, sprintf('eval_%02d_01.mat', gen)), 'file') && exist(fullfile(p.results, sprintf('eval_%02d_02.mat', gen)), 'file')), pause(5); end
pause(2); fclose(fopen(fullfile(p.results, 'cem_done.flag'), 'w'));
save(fullfile(p.results, 'cem_history.mat'), 'hist', 'mu', 'sd', 'allJ', 'allT', 'allF', 'kb');
fid = fopen(lg, 'a'); fprintf(fid, 'CEM COMPLETE\n'); fclose(fid);
