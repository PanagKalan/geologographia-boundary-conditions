%L9_SEISMIC_TEST Score the models against the footprints picked from the 4D
% seismic (l9_seismic_maps.m), including 2008, which no calibration used.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); A = S.cellArea; thr = 0.5;
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
years = [sv.year]; yi = @(y) find(S.years == y);
io = @(h, f) l9_metrics(double(h > thr), double(f), A, 0.5).iou;
score = @(H) arrayfun(@(k) io(H(:, yi(years(k))), sv(k).foot), 1:numel(years));
M = struct();
r1 = load(fullfile(p.results, 'runs', 'run_001.mat')); M.reference = score(double(r1.h));
v = load(fullfile(p.results, 'posterior_verified.mat'));
M.global_posterior_median = median(cell2mat(arrayfun(@(i) score(v.H(:, :, i)), (1:size(v.H, 3))', 'UniformOutput', false)), 1);
studies = {'results_topo', 'topo'; 'results_chan', 'channel'};
for st = 1:size(studies, 1)
    tf = fullfile(p.base, studies{st, 1}, 'topo_calibration.mat');
    if ~exist(tf, 'file'), continue; end
    t = load(tf);
    M.([studies{st, 2} '_posterior_median']) = median(cell2mat(arrayfun(@(i) score(t.Hv(:, :, i)), (1:size(t.Hv, 3))', 'UniformOutput', false)), 1);
    rb = load(fullfile(p.base, studies{st, 1}, 'runs', sprintf('run_%03d.mat', t.T.rank_best_run)));
    M.([studies{st, 2} '_rank_best']) = score(double(rb.h));
end
k6 = find(years == 2006); k8 = find(years == 2008); k10 = find(years == 2010);
M.persistence_2006 = nan(1, numel(years)); M.persistence_2006(k8) = l9_metrics(double(sv(k6).foot), double(sv(k8).foot), A, 0.5).iou;
M.persistence_2006(k10) = l9_metrics(double(sv(k6).foot), double(sv(k10).foot), A, 0.5).iou;
M.years = years; M.seismic_area_km2 = [sv.area_km2]; M.seismic_vs_published_iou = [sv.iou];
fn = fieldnames(M); fprintf('%-26s %s\n', 'years', mat2str(years));
for k = 1:numel(fn), if ~strcmp(fn{k}, 'years'), fprintf('%-26s %s\n', fn{k}, mat2str(M.(fn{k}), 2)); end, end
fid = fopen(fullfile(p.results, 'seismic_test.json'), 'w'); fprintf(fid, '%s', jsonencode(M, 'PrettyPrint', true)); fclose(fid);
% Figure: seismic footprints with published maps
xy = S.Gt.cells.centroids(:, 1:2) / 1e3; [gx, gy] = meshgrid(min(xy(:, 1)):0.05:max(xy(:, 1)), min(xy(:, 2)):0.05:max(xy(:, 2)));
G = @(v) griddata(xy(:, 1), xy(:, 2), double(v), gx, gy, 'nearest');
f = figure('Visible', 'off', 'Position', [0 0 1500 520]); tl = tiledlayout(1, numel(years), 'TileSpacing', 'compact');
for k = 1:numel(years)
    nexttile; imagesc(gx(1, :), gy(:, 1), G(min(sv(k).amp, 12)), [0 12]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); axis([437 440.2 6469.2 6475]); hold on;
    contour(gx, gy, G(sv(k).foot), [0.5 0.5], 'w-', 'LineWidth', 1);
    j = find(S.obsYears == years(k)); if ~isempty(j), contour(gx, gy, G(S.obsH(:, j) > thr), [0.5 0.5], 'r-', 'LineWidth', 1); end
    title(sprintf('%d', years(k)));
end
cb = colorbar; cb.Layout.Tile = 'east'; cb.Label.String = 'RMS difference / median';
title(tl, 'Layer 9 from 4D seismic (white: picked footprint; red: published map)'); xlabel(tl, 'Easting (km)'); ylabel(tl, 'Northing (km)');
exportgraphics(f, fullfile(p.figures, 'fig5_seismic_footprints.png'), 'Resolution', 200); close(f);
