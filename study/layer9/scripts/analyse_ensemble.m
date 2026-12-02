%ANALYSE_ENSEMBLE Simulator versus observations, surrogate versus baselines,
% and a temporal forecast test. Writes results/analysis.mat, results/summary.json
% and figures. Run after run_ensemble.
p = l9_paths(); evalc('S = l9_setup();'); E = l9_load_ensemble();
A = S.cellArea; thr = 0.5; n = numel(E.ids); yi = @(y) find(S.years == y);
fprintf('Completed runs: %d\n', n);

%% A. Simulator against observed thickness maps (2001, 2004, 2006, 2010) and the 2010 outline
iou = zeros(n, 4); rmse = zeros(n, 4); areaS = zeros(n, 4); iouOutline = zeros(n, 1);
for r = 1:n
    for j = 1:4
        m = l9_metrics(E.H(:, yi(S.obsYears(j)), r), S.obsH(:, j), A, thr);
        iou(r, j) = m.iou; rmse(r, j) = m.rmse; areaS(r, j) = m.areaS;
    end
    m = l9_metrics(E.H(:, yi(2010), r), double(S.outline2010), A, thr); iouOutline(r) = m.iou;
end
areaO = arrayfun(@(j) sum(A(S.obsH(:, j) > thr)) / 1e6, 1:4);
ref = find(E.isRef, 1);
fprintf('\nA. Simulator vs observation (IoU, threshold %.1f m)\n', thr);
fprintf('   observed areas (km2): %s\n', mat2str(areaO, 3));
if ~isempty(ref), fprintf('   reference run:  %s | outline 2010 %.2f\n', mat2str(iou(ref, :), 2), iouOutline(ref)); end
fprintf('   ensemble median: %s | outline %.2f\n', mat2str(median(iou), 2), median(iouOutline));
fprintf('   ensemble best:   %s | outline %.2f\n', mat2str(max(iou), 2), max(iouOutline));
sens = zeros(5, 2);
for k = 1:5
    sens(k, 1) = spearman(E.X(:, k), iou(:, 4)); sens(k, 2) = spearman(E.X(:, k), areaS(:, 4));
end
fprintf('   Spearman rank correlation with 2010 IoU / 2010 area:\n');
for k = 1:5, fprintf('     %-7s %+.2f / %+.2f\n', E.names{k}, sens(k, 1), sens(k, 2)); end

%% B. Emulating the simulator: 2010 map from parameters (10-fold cross-validation)
rng(1); fold = mod(randperm(n), 10) + 1;
methods = {'analytical', 'nearest', 'knn5', 'pca_gp'};
mu_w = S.mu(1); mu_c = S.mu(2); Hl = S.Gt.cells.H(S.wellCell);
xc = S.Gt.cells.centroids(:, 1:2); dW = sqrt(sum((xc - xc(S.wellCell, :)).^2, 2));
cumM = cumsum(S.massRate * year) - S.massRate * year / 2;   % kg at mid-year
cv = struct(); for mth = methods, cv.(mth{1}) = nan(n, 3); end
Y = squeeze(E.H(:, yi(2010), :))';
for f = 1:10
    te = find(fold == f); tr = find(fold ~= f);
    Z = (E.X - mean(E.X(tr, :))) ./ std(E.X(tr, :));
    gp = l9_gp(E.X(tr, :), Y(tr, :), 10);
    pg = max(gp.predict(E.X(te, :)), 0);
    for t = 1:numel(te)
        r = te(t); x = E.X(r, :); ys = Y(r, :)';
        % Nordbotten & Celia (2006) radial solution, viscous-dominated limit
        V = cumM(yi(2010)) * x(5) / x(1); phi = 0.36 * x(3);
        rmax = sqrt((mu_w / mu_c) * V / (pi * Hl * phi));
        ha = zeros(size(ys)); in = dW <= rmax; ha(in) = V / (phi * sum(A(in)));
        [~, o] = sort(sum((Z(tr, :) - Z(r, :)).^2, 2));
        preds = {ha, Y(tr(o(1)), :)', mean(Y(tr(o(1:min(5, end))), :), 1)', pg(t, :)'};
        for k = 1:4
            m = l9_metrics(preds{k}, ys, A, thr);
            cv.(methods{k})(r, :) = [m.iou, m.rmse, (m.areaS - m.areaO) / max(m.areaO, eps)];
        end
    end
end
fprintf('\nB. Emulating the simulator, 2010 map from parameters (10-fold CV, median over runs)\n');
fprintf('   %-11s IoU    RMSE(m)  area error\n', 'method');
for k = 1:4, c = cv.(methods{k}); fprintf('   %-11s %.3f  %.2f     %+.0f%%\n', methods{k}, median(c(:, 1)), median(c(:, 2)), 100 * median(c(:, 3))); end

%% C. Forecasting in time: train on 1999-2006, predict 2010 for unseen runs
tf = struct('persistence', nan(n, 2), 'mass_scaled', nan(n, 2), 'pca_gp_time', nan(n, 2));
tTrain = arrayfun(yi, [2000 2002 2004 2006]);
for f = 1:10
    te = find(fold == f); tr = find(fold ~= f);
    rs = RandStream('mt19937ar', 'Seed', f); tr = tr(randperm(rs, numel(tr), min(60, numel(tr))));  % 60 runs x 4 years keeps the GP tractable
    Xt = []; Yt = [];
    for r = tr
        for k = tTrain, Xt = [Xt; E.X(r, :), S.years(k)]; Yt = [Yt; E.H(:, k, r)']; end %#ok<AGROW>
    end
    gp = l9_gp(Xt, Yt, 10, 400);
    for r = te
        ys = E.H(:, yi(2010), r); h06 = E.H(:, yi(2006), r);
        preds = {h06, h06 * cumM(yi(2010)) / cumM(yi(2006)), max(gp.predict([E.X(r, :), 2010])', 0)};
        nm = fieldnames(tf);
        for k = 1:3, m = l9_metrics(preds{k}, ys, A, thr); tf.(nm{k})(r, :) = [m.iou, m.rmse]; end
    end
end
fprintf('\nC. Forecasting 2010 from 1999-2006 (unseen runs; median IoU / RMSE)\n');
nm = fieldnames(tf); for k = 1:3, fprintf('   %-12s %.3f / %.2f m\n', nm{k}, median(tf.(nm{k})(:, 1)), median(tf.(nm{k})(:, 2))); end

save(fullfile(p.results, 'analysis.mat'), 'iou', 'rmse', 'areaS', 'areaO', 'iouOutline', 'sens', 'cv', 'tf', 'thr', 'fold');
s = struct('runs', n, 'threshold_m', thr, 'observed_area_km2', areaO, ...
    'simulator_vs_obs', struct('reference', iou(max(ref, 1), :), 'median', median(iou), 'best', max(iou)), ...
    'emulation_2010_median_iou', structfun(@(c) median(c(:, 1)), cv, 'UniformOutput', false), ...
    'forecast_2010_median_iou', structfun(@(c) median(c(:, 1)), tf, 'UniformOutput', false));
fid = fopen(fullfile(p.results, 'summary.json'), 'w'); fprintf(fid, '%s', jsonencode(s, 'PrettyPrint', true)); fclose(fid);

function rho = spearman(a, b)
ra = tiedrank_simple(a); rb = tiedrank_simple(b);
c = corrcoef(ra, rb); rho = c(1, 2);
end
function r = tiedrank_simple(x)
[~, o] = sort(x); r = zeros(size(x)); r(o) = 1:numel(x);
end
