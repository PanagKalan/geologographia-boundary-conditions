%MAKE_FIGURES Figures for the Layer 9 study (PNG, 200 dpi) in figures/.
p = l9_paths(); evalc('S = l9_setup();'); E = l9_load_ensemble();
a = load(fullfile(p.results, 'analysis.mat')); thr = 0.5;
xy = S.Gt.cells.centroids(:, 1:2) / 1e3; yi = @(y) find(S.years == y); ref = find(E.isRef, 1);
[gx, gy] = meshgrid(min(xy(:, 1)):0.05:max(xy(:, 1)), min(xy(:, 2)):0.05:max(xy(:, 2)));
G = @(v) griddata(xy(:, 1), xy(:, 2), double(v), gx, gy, 'nearest') .* inhull(gx, gy, xy);
show = @(v, cl) imagesc(gx(1, :), gy(:, 1), G(v), cl);
lim = [437 440.2 6469.2 6475]; fmt = @() set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]);
% 1. Observed and reference-simulated thickness
f = figure('Visible', 'off', 'Position', [0 0 1400 700]); t = tiledlayout(2, 4, 'TileSpacing', 'compact');
for j = 1:4, nexttile; show(S.obsH(:, j), [0 15]); fmt(); axis(lim); title(sprintf('Observed %d', S.obsYears(j))); end
for j = 1:4, nexttile; show(E.H(:, yi(S.obsYears(j)), ref), [0 15]); fmt(); axis(lim); title(sprintf('Simulated %d (reference)', S.obsYears(j))); end
cb = colorbar; cb.Layout.Tile = 'east'; cb.Label.String = 'CO_2 column height (m)';
xlabel(t, 'Easting (km, UTM 31N)'); ylabel(t, 'Northing (km)');
exportgraphics(f, fullfile(p.figures, 'fig1_observed_vs_reference.png'), 'Resolution', 200); close(f);
% 2. Ensemble fit by year
f = figure('Visible', 'off', 'Position', [0 0 700 450]); hold on;
for j = 1:4
    v = sort(a.iou(:, j)); q = v(max(1, round([0.05 0.25 0.5 0.75 0.95] * numel(v))));
    plot([j j], q([1 5]), 'k-'); rectangle('Position', [j - 0.2, q(2), 0.4, max(q(4) - q(2), eps)]);
    hm = plot([j - 0.2 j + 0.2], [q(3) q(3)], 'k-', 'LineWidth', 2);
end
hr = plot(1:4, a.iou(ref, :), 'r-o', 'LineWidth', 1.5);
xlim([0.5 4.5]); xticks(1:4); xticklabels(string(S.obsYears)); ylim([0 1]);
ylabel('IoU with observed footprint (h > 0.5 m)'); xlabel('Survey year');
legend([hm hr], {sprintf('ensemble of %d runs (median, IQR, 5-95%%)', size(a.iou, 1)), 'reference run'}, 'Location', 'northeast');
exportgraphics(f, fullfile(p.figures, 'fig2_ensemble_fit_by_year.png'), 'Resolution', 200); close(f);
% 3. Calibrated forecast for 2010
c = load(fullfile(p.results, 'calibration.mat'));
f = figure('Visible', 'off', 'Position', [0 0 1300 480]); t = tiledlayout(1, 3, 'TileSpacing', 'compact');
nexttile; show(S.obsH(:, 4), [0 15]); fmt(); axis(lim); title('Observed 2010'); colorbar;
nexttile; show(c.pmean, [0 15]); fmt(); axis(lim); title('Forecast 2010 (posterior mean)'); colorbar;
nexttile; show(c.pexc, [0 1]); fmt(); axis(lim); title('Forecast P(h > 0.5 m), 2010'); colorbar;
xlabel(t, 'Easting (km)'); ylabel(t, 'Northing (km)'); title(t, 'Calibrated on 2001-2006 only');
exportgraphics(f, fullfile(p.figures, 'fig3_forecast_2010.png'), 'Resolution', 200); close(f);
% 4. Caprock topography and the 2010 footprints
z = S.Gt.cells.z; f = figure('Visible', 'off', 'Position', [0 0 1200 560]); t = tiledlayout(1, 2, 'TileSpacing', 'compact');
nexttile; show(z, [770 840]); fmt(); axis(lim); hold on; colormap(gca, flipud(parula));
contour(gx, gy, G(S.obsH(:, 4) > thr), [0.5 0.5], 'k-', 'LineWidth', 1.5);
contour(gx, gy, G(E.H(:, yi(2010), ref) > thr), [0.5 0.5], 'r-', 'LineWidth', 1.5);
plot(xy(S.wellCell, 1), xy(S.wellCell, 2), 'w^', 'MarkerFaceColor', 'w'); plot([438.9 438.9], [6469.2 6475], 'w--');
cb = colorbar; cb.Label.String = 'Top of Layer 9 (m below sea level)'; title('Top surface; black: observed 2010, red: simulated 2010');
nexttile; sel = abs(xy(:, 1) - 438.9) < 0.04; [yy, k] = sort(xy(sel, 2)); zz = z(sel); plot(yy, zz(k), 'k-', 'LineWidth', 1.2);
set(gca, 'YDir', 'reverse'); xlabel('Northing (km) along easting 438.9 km'); ylabel('Depth (m)'); grid on; xlim([6469.2 6475]);
title('North-south section of the top surface');
exportgraphics(f, fullfile(p.figures, 'fig4_topography_section.png'), 'Resolution', 200); close(f);
fprintf('Figures written to %s\n', p.figures);

function m = inhull(gx, gy, xy)
k = convhull(xy(:, 1), xy(:, 2)); m = double(inpolygon(gx, gy, xy(k, 1), xy(k, 2))); m(m == 0) = NaN;
end
