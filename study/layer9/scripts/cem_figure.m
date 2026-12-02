%CEM_FIGURE Figures 8 and 9 (L9_CEM = grid or aligned): a direct calibration (final mean) against the seismic
% footprints, and the total correction of the top surface (tilt, ridge and
% the modes).
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); thr = 0.5; C = cem_setup();
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
r1 = load(fullfile(p.results, 'runs', 'run_001.mat')); e = load(fullfile(p.base, C.folder, sprintf('eval_%02d_01.mat', C.ngen + 1)));
xy = S.Gt.cells.centroids(:, 1:2); xk = xy / 1e3; yi = @(y) find(S.years == y);
[gx, gy] = meshgrid(min(xk(:, 1)):0.05:max(xk(:, 1)), min(xk(:, 2)):0.05:max(xk(:, 2)));
G = @(v) griddata(xk(:, 1), xk(:, 2), double(v), gx, gy, 'nearest');
prm = cem_prm(C, e.th); x0 = mean(xy(:, 1)); y0 = mean(xy(:, 2));
up = prm.tiltN * (xy(:, 2) - y0) / 1e3 ...
     + prm.chanA * exp(-(xy(:, 1) - prm.chanX).^2 / (2 * prm.chanW^2)) .* exp(-max(0, max(prm.chanY0 - xy(:, 2), xy(:, 2) - prm.chanY1)).^2 / (2 * prm.chanW^2));
for k = 1:numel(prm.rbfA), up = up + prm.rbfA(k) * exp(-((xy(:, 1) - prm.rbfX(k)).^2 + (xy(:, 2) - prm.rbfY(k)).^2) / (2 * prm.rbfS^2)); end
if C.useFoot, up = up + prm.extraA * C.extraF(xy(:, 1), xy(:, 2)); end
yrs = [2004 2008 2010]; f = figure('Visible', 'off', 'Position', [0 0 1500 560]); tl = tiledlayout(1, 4, 'TileSpacing', 'compact');
for k = 1:3
    nexttile; j = find([sv.year] == yrs(k));
    imagesc(gx(1, :), gy(:, 1), G(sv(j).foot), [0 1.6]); colormap(gca, [1 1 1; 0.75 0.75 0.75]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); hold on;
    contour(gx, gy, G(double(r1.h(:, yi(yrs(k)))) > thr), [0.5 0.5], 'b-', 'LineWidth', 1.2);
    contour(gx, gy, G(double(e.h(:, yi(yrs(k)))) > thr), [0.5 0.5], 'r-', 'LineWidth', 1.2);
    axis([437.5 440 6469.5 6474.5]); title(sprintf('%d', yrs(k)));
end
nexttile; imagesc(gx(1, :), gy(:, 1), G(up), [-15 30]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); axis([437.5 440 6469.5 6474.5]); hold on;
plot(prm.rbfX / 1e3, prm.rbfY / 1e3, 'k+');
cb = colorbar; cb.Label.String = 'Uplift of the top surface (m)'; title('Calibrated correction');
title(tl, 'Grey: seismic footprint; blue: reference run; red: direct calibration with the simulator (2001-2006 only)');
xlabel(tl, 'Easting (km)'); ylabel(tl, 'Northing (km)');
fn = 'fig8_direct_calibration.png'; if strcmp(C.version, 'aligned'), fn = 'fig9_aligned_calibration.png'; end
if strcmp(C.version, 'path'), fn = 'fig12_path_calibration.png'; end
if strcmp(C.version, 'prior'), fn = 'fig13_prior_calibration.png'; end
exportgraphics(f, fullfile(p.figures, fn), 'Resolution', 200); close(f);
