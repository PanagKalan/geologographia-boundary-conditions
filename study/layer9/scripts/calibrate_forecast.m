%CALIBRATE_FORECAST Calibrate on the 2001, 2004 and 2006 thickness maps only,
% then forecast 2010 and score the forecast against the observed 2010 map and
% the interpreted 2010 outline. The 2010 data are not used for calibration.
%   1. Ensemble ranking: misfit of each simulated run against 2001-2006.
%   2. Surrogate ABC: a PCA-GP emulator of the four maps is trained on the
%      ensemble; 20,000 prior samples are scored; the best 1% form an
%      approximate posterior.
%   3. Forecast: posterior-mean 2010 map and an exceedance probability map.
% The 10 best posterior samples are written to results/posterior_check.mat for
% verification with the simulator (verify_posterior.m, run in the background).
p = l9_paths(); evalc('S = l9_setup();'); E = l9_load_ensemble();
A = S.cellArea; thr = 0.5; n = numel(E.ids); yi = @(y) find(S.years == y);
cal = [2001 2004 2006]; jc = arrayfun(@(y) find(S.obsYears == y), cal);
misfit = @(h3) mean(arrayfun(@(j) 1 - iouOf(h3(:, j), S.obsH(:, jc(j)), A, thr), 1:3));

%% 1. Ensemble ranking
R = struct();
J = zeros(n, 1);
for r = 1:n, J(r) = misfit(E.H(:, arrayfun(yi, cal), r)); end
[~, o] = sort(J); top = o(1:min(10, n));
f10 = @(h) iouOf(h, S.obsH(:, S.obsYears == 2010), A, thr);
fo  = @(h) iouOf(h, double(S.outline2010), A, thr);
best = E.H(:, yi(2010), top(1)); ensMean = mean(E.H(:, yi(2010), top), 3);
ref = find(E.isRef, 1);
R.reference   = [f10(E.H(:, yi(2010), ref)), fo(E.H(:, yi(2010), ref))];
R.rank_best   = [f10(best), fo(best)];
R.rank_top10  = [f10(ensMean), fo(ensMean)];
R.oracle_best = max(arrayfun(@(r) f10(E.H(:, yi(2010), r)), 1:n));   % uses 2010: upper bound only

%% 2. Surrogate ABC
Y = zeros(n, S.Gt.cells.num * 4);
for r = 1:n, Y(r, :) = reshape(E.H(:, arrayfun(yi, [cal 2010]), r), 1, []); end
gp = l9_gp(E.X, Y, 12);
lb = [400 log(0.5) 0.6 0.7 0.8]; ub = [800 log(8) 1.1 1.3 1.2];   % kmult prior 0.5-8 (1-16 D), see make_design.m
rng(7); N = 20000; U = lb + (ub - lb) .* rand(N, 5); U(:, 2) = exp(U(:, 2));
Jp = zeros(N, 1); nc = S.Gt.cells.num; blk = 500;
for b = 1:blk:N
    k = b:min(b + blk - 1, N); P = max(gp.predict(U(k, :)), 0);
    for i = 1:numel(k), Jp(k(i)) = misfit(reshape(P(i, 1:3 * nc), nc, 3)); end
end
[~, oa] = sort(Jp); acc = oa(1:round(0.01 * N)); post = U(acc, :);
P10 = zeros(nc, numel(acc));
for b = 1:blk:numel(acc)
    k = b:min(b + blk - 1, numel(acc)); Pk = max(gp.predict(post(k, :)), 0); P10(:, k) = Pk(:, 3 * nc + 1:end)';
end
pmean = mean(P10, 2); pexc = mean(P10 > thr, 2);
R.abc_mean = [f10(pmean), fo(pmean)];
R.abc_p50  = [f10(double(pexc >= 0.5) * (thr + 1)), fo(double(pexc >= 0.5) * (thr + 1))];

q = @(v) [prctile_simple(v, 5), median(v), prctile_simple(v, 95)];
fprintf('\nCalibration on 2001-2006; forecast scored against 2010 (IoU vs 2010 map / vs 2010 outline)\n');
fn = fieldnames(R); for k = 1:numel(fn), fprintf('  %-12s %s\n', fn{k}, mat2str(R.(fn{k}), 3)); end
fprintf('\nApproximate posterior (5%% / median / 95%%), prior ranges in brackets\n');
pr = {'[400 800]', '[0.5 8]', '[0.6 1.1]', '[0.7 1.3]', '[0.8 1.2]'};
for k = 1:5, fprintf('  %-7s %s  %s\n', E.names{k}, mat2str(q(post(:, k)), 3), pr{k}); end
fprintf('  best ranked runs: %s\n', mat2str(E.ids(top)'));

save(fullfile(p.results, 'calibration.mat'), 'J', 'top', 'U', 'Jp', 'acc', 'post', 'pmean', 'pexc', 'R', 'thr');
check = post(1:10, :); save(fullfile(p.results, 'posterior_check.mat'), 'check');
s = struct('calibration_years', cal, 'forecast_year', 2010, 'threshold_m', thr, 'results_iou_map_outline', R, ...
    'posterior_p05_p50_p95', cell2struct(arrayfun(@(k) q(post(:, k)), 1:5, 'UniformOutput', false), E.names, 2));
fid = fopen(fullfile(p.results, 'calibration_summary.json'), 'w'); fprintf(fid, '%s', jsonencode(s, 'PrettyPrint', true)); fclose(fid);

function v = prctile_simple(x, pc)
x = sort(x(:)); v = x(max(1, min(numel(x), round(pc / 100 * numel(x)))));
end

function v = iouOf(h, o, A, thr)
m = l9_metrics(h, o, A, thr); v = m.iou;
end
