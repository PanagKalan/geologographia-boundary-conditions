%TOPO_FIGURES Figure 6: reference and topography-calibrated simulations against
% the seismic footprints, and the calibrated correction of the top surface.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); thr = 0.5;
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
t = load(fullfile(p.base, 'results_topo', 'topo_calibration.mat')); r1 = load(fullfile(p.results, 'runs', 'run_001.mat'));
xy = S.Gt.cells.centroids(:, 1:2); xk = xy / 1e3; yi = @(y) find(S.years == y);
[gx, gy] = meshgrid(min(xk(:, 1)):0.05:max(xk(:, 1)), min(xk(:, 2)):0.05:max(xk(:, 2)));
G = @(v) griddata(xk(:, 1), xk(:, 2), double(v), gx, gy, 'nearest');
pm = median(t.postX, 1);                                   % posterior median of the correction
x0 = mean(xy(:, 1)); y0 = mean(xy(:, 2));
dz = -pm(3) * (xy(:, 2) - y0) / 1e3 - pm(4) * exp(-((xy(:, 1) - pm(5)).^2 + (xy(:, 2) - pm(6)).^2) / (2 * pm(7)^2));
yrs = [2004 2008 2010]; f = figure('Visible', 'off', 'Position', [0 0 1500 560]); tl = tiledlayout(1, 4, 'TileSpacing', 'compact');
for k = 1:3
    nexttile; j = find([sv.year] == yrs(k));
    imagesc(gx(1, :), gy(:, 1), G(sv(j).foot), [0 1.6]); colormap(gca, [1 1 1; 0.75 0.75 0.75]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); hold on;
    contour(gx, gy, G(double(r1.h(:, yi(yrs(k)))) > thr), [0.5 0.5], 'b-', 'LineWidth', 1.2);
    contour(gx, gy, G(t.Hv(:, yi(yrs(k)), 1) > thr), [0.5 0.5], 'r-', 'LineWidth', 1.2);
    axis([437.5 440 6469.5 6474.5]); title(sprintf('%d', yrs(k)));
end
nexttile; imagesc(gx(1, :), gy(:, 1), G(-dz), [-5 30]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); axis([437.5 440 6469.5 6474.5]);
cb = colorbar; cb.Label.String = 'Uplift of the top surface (m)'; title('Calibrated correction (posterior median)');
title(tl, 'Grey: seismic footprint; blue: reference run; red: topography-calibrated run (calibrated on 2001-2006)');
xlabel(tl, 'Easting (km)'); ylabel(tl, 'Northing (km)');
exportgraphics(f, fullfile(p.figures, 'fig6_topography_calibration.png'), 'Resolution', 200); close(f);
fprintf('posterior median correction: tiltN %.1f m/km, uplift %.1f m at (%.0f, %.0f), width %.0f m\n', pm(3), pm(4), pm(5), pm(6), pm(7));
