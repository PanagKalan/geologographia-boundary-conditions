%TOPO_CALIBRATE Calibration on 2001-2006 and forecast of 2010 for a topography
% study (folder from L9_STUDY, default results_topo), with the procedure of
% calibrate_forecast.m, followed by a simulator check of the ten best
% posterior samples.
study = getenv('L9_STUDY'); if isempty(study), study = 'results_topo'; end
setenv('L9_RESULTS', study); p = l9_paths(); evalc('S = l9_setup();'); E = l9_load_ensemble();
d = load(fullfile(p.results, 'ensemble_design.mat')); nv = d.nvar;
A = S.cellArea; thr = 0.5; n = numel(E.ids); yi = @(y) find(S.years == y); nc = S.Gt.cells.num;
cal = [2001 2004 2006]; jc = arrayfun(@(y) find(S.obsYears == y), cal);
io = @(h, o) iouOf(h, o, A, thr);
misfit = @(h3) mean(arrayfun(@(j) 1 - io(h3(:, j), S.obsH(:, jc(j))), 1:3));
f10 = @(h) io(h, S.obsH(:, S.obsYears == 2010)); fo = @(h) io(h, double(S.outline2010));
T = struct();
% Simulator against observations
I = zeros(n, 4); for r = 1:n, for j = 1:4, I(r, j) = io(E.H(:, yi(S.obsYears(j)), r), S.obsH(:, j)); end, end
ref = find(E.isRef, 1);
T.iou_reference = I(ref, :); T.iou_median = median(I, 1); T.iou_best_each_year = max(I, [], 1);
% 1. Ranking on 2001-2006
J = zeros(n, 1); for r = 1:n, J(r) = misfit(E.H(:, arrayfun(yi, cal), r)); end
[~, o] = sort(J); top = o(1:10);
T.forecast_reference = [f10(E.H(:, yi(2010), ref)), fo(E.H(:, yi(2010), ref))];
T.forecast_rank_best = [f10(E.H(:, yi(2010), top(1))), fo(E.H(:, yi(2010), top(1)))];
T.forecast_rank_top10 = [f10(mean(E.H(:, yi(2010), top), 3)), fo(mean(E.H(:, yi(2010), top), 3))];
T.oracle_best_2010 = max(I(:, 4));
T.rank_best_run = E.ids(top(1)); T.rank_best_params = cell2struct(num2cell(E.X(top(1), 1:nv)), d.names(1:nv), 2);
T.rank_best_iou_by_year = I(top(1), :);
% 2. Surrogate ABC
tx = @(X) [X(:, 1), log(X(:, 2)), X(:, 3:nv)];
Y = zeros(n, nc * 4); for r = 1:n, Y(r, :) = reshape(E.H(:, arrayfun(yi, [cal 2010]), r), 1, []); end
gp = l9_gp(tx(E.X(:, 1:nv)), Y, 12);
rng(7); Ns = 20000; U = d.lb + (d.ub - d.lb) .* rand(Ns, nv);      % in transformed space (log kmult)
Jp = zeros(Ns, 1); blk = 500;
for b = 1:blk:Ns
    k = b:min(b + blk - 1, Ns); P = max(gp.predict(U(k, :)), 0);
    for i = 1:numel(k), Jp(k(i)) = misfit(reshape(P(i, 1:3 * nc), nc, 3)); end
end
[~, oa] = sort(Jp); acc = oa(1:round(0.01 * Ns)); post = U(acc, :);
P10 = max(gp.predict(post), 0); P10 = P10(:, 3 * nc + 1:end)';
pmean = mean(P10, 2); pexc = mean(P10 > thr, 2);
T.forecast_abc_mean = [f10(pmean), fo(pmean)];
postX = post; postX(:, 2) = exp(postX(:, 2));
q = @(v) [prctile_simple(v, 5), median(v), prctile_simple(v, 95)];
for k = 1:nv, T.posterior.(d.names{k}) = q(postX(:, k)); end
% 3. Simulator check of the ten best posterior samples
V = nan(10, 5); Hv = zeros(nc, numel(S.years), 10);
for i = 1:10
    prm = cell2struct(num2cell([postX(i, :), d.X(1, nv + 1:end)]), d.names, 2);
    try
        evalc('out = l9_run(S, prm);'); Hv(:, :, i) = out.h;
        for j = 1:4, V(i, j) = io(out.h(:, yi(S.obsYears(j))), S.obsH(:, j)); end
        V(i, 5) = fo(out.h(:, yi(2010)));
    catch e
        fprintf('check %d failed: %s\n', i, e.message);
    end
end
T.verified_median_iou = median(V, 1, 'omitnan');
T.verified_vs_surrogate_2010 = [median(V(:, 4), 'omitnan'), median(arrayfun(@(i) f10(P10(:, i)), 1:10))];
save(fullfile(p.results, 'topo_calibration.mat'), 'I', 'J', 'top', 'U', 'Jp', 'acc', 'post', 'postX', 'pmean', 'pexc', 'V', 'Hv', 'T');
fid = fopen(fullfile(p.results, 'topo_summary.json'), 'w'); fprintf(fid, '%s', jsonencode(T, 'PrettyPrint', true)); fclose(fid);
disp(jsonencode(T, 'PrettyPrint', true));

function v = iouOf(h, o, A, thr)
m = l9_metrics(h, o, A, thr); v = m.iou;
end
function v = prctile_simple(x, pc)
x = sort(x(:)); v = x(max(1, min(numel(x), round(pc / 100 * numel(x)))));
end
