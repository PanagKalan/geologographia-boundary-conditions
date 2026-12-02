%L9_WINDOW_SCORES Forecast scores for 2008 and 2010 with the footprints
% restricted in two ways (after l9_window_test): (a) outside the south-western
% area, and (b) only where the 16 ms window is at least as strong as the window
% 40 ms below the top of the Sand Wedge, i.e. where the signal is shallow.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); A = S.cellArea;
W = load(fullfile(p.results, 'window_test.mat')); q = load(fullfile(p.results, 'seismic_footprints.mat'));
sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001); yrs = W.R.years;
ff = @(y) sv([sv.year] == y).foot; sh = @(y) double(W.amp(:, yrs == y, W.R.offsets_ms == 16)) >= double(W.amp(:, yrs == y, W.R.offsets_ms == 40));
iou = @(a, b) l9_metrics(double(a), double(b), A, 0.5).iou; out = ~W.reg.south_west;
e2 = load(fullfile(p.base, 'results_cem_aligned', 'eval_19_01.mat')); e1 = load(fullfile(p.base, 'results_cem', 'eval_17_01.mat'));
r1 = load(fullfile(p.results, 'runs', 'run_001.mat'));
mods = {'aligned', double(e2.h); 'grid', double(e1.h); 'reference', double(r1.h)}; R = struct('years', [2008 2010]);
for m = 1:size(mods, 1)
    v = zeros(3, 2);
    for k = 1:2
        y = R.years(k); h = mods{m, 2}(:, S.years == y) > 0.5;
        v(:, k) = [iou(h, ff(y)); iou(h & out, ff(y) & out); iou(h, ff(y) & sh(y))];
    end
    R.(mods{m, 1}) = v;
end
v = zeros(3, 2);
for k = 1:2
    y = R.years(k); v(:, k) = [iou(ff(2006), ff(y)); iou(ff(2006) & out, ff(y) & out); iou(ff(2006) & sh(2006), ff(y) & sh(y))];
end
R.persistence = v; R.rows = {'full footprint', 'outside south-west', 'shallow-dominated'};
R.footprint_km2 = arrayfun(@(y) sum(A(ff(y))) / 1e6, yrs); R.south_west_km2 = arrayfun(@(y) sum(A(ff(y) & W.reg.south_west)) / 1e6, yrs);
R.deep_dominated_km2 = arrayfun(@(y) sum(A(ff(y) & ~sh(y))) / 1e6, yrs); R.footprint_years = yrs;
disp(jsonencode(R, 'PrettyPrint', true));
fid = fopen(fullfile(p.results, 'window_scores.json'), 'w'); fprintf(fid, '%s', jsonencode(R, 'PrettyPrint', true)); fclose(fid);
