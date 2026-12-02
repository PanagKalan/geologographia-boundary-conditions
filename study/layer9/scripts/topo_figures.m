%TOPO_FIGURES Figures 6 and 7: reference and topography-calibrated simulations
% against the seismic footprints, and the calibrated correction of the top
% surface, for the broad-uplift study (results_topo) and the channel study
% (results_chan).
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); thr = 0.5;
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
r1 = load(fullfile(p.results, 'runs', 'run_001.mat'));
xy = S.Gt.cells.centroids(:, 1:2); xk = xy / 1e3; yi = @(y) find(S.years == y);
[gx, gy] = meshgrid(min(xk(:, 1)):0.05:max(xk(:, 1)), min(xk(:, 2)):0.05:max(xk(:, 2)));
G = @(v) griddata(xk(:, 1), xk(:, 2), double(v), gx, gy, 'nearest');
studies = {'results_topo', 'fig6_topography_calibration.png', 'broad uplift'; 'results_chan', 'fig7_channel_calibration.png', 'narrow ridge'};
for st = 1:size(studies, 1)
    tf = fullfile(p.base, studies{st, 1}, 'topo_calibration.mat'); if ~exist(tf, 'file'), continue; end
    t = load(tf); d = load(fullfile(p.base, studies{st, 1}, 'ensemble_design.mat'));
    pm = median(t.postX, 1); prm = cell2struct(num2cell([pm, d.X(1, d.nvar + 1:end)]), d.names, 2);
    dz = topo_dz(prm, xy);
    yrs = [2004 2008 2010]; f = figure('Visible', 'off', 'Position', [0 0 1500 560]); tl = tiledlayout(1, 4, 'TileSpacing', 'compact');
    for k = 1:3
        nexttile; j = find([sv.year] == yrs(k));
        imagesc(gx(1, :), gy(:, 1), G(sv(j).foot), [0 1.6]); colormap(gca, [1 1 1; 0.75 0.75 0.75]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); hold on;
        contour(gx, gy, G(double(r1.h(:, yi(yrs(k)))) > thr), [0.5 0.5], 'b-', 'LineWidth', 1.2);
        contour(gx, gy, G(t.Hv(:, yi(yrs(k)), 1) > thr), [0.5 0.5], 'r-', 'LineWidth', 1.2);
        axis([437.5 440 6469.5 6474.5]); title(sprintf('%d', yrs(k)));
    end
    nexttile; imagesc(gx(1, :), gy(:, 1), G(-dz), [-5 30]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); axis([437.5 440 6469.5 6474.5]);
    cb = colorbar; cb.Label.String = 'Uplift of the top surface (m)'; title('Correction (posterior median)');
    title(tl, sprintf('Grey: seismic footprint; blue: reference run; red: %s, calibrated on 2001-2006', studies{st, 3}));
    xlabel(tl, 'Easting (km)'); ylabel(tl, 'Northing (km)');
    exportgraphics(f, fullfile(p.figures, studies{st, 2}), 'Resolution', 200); close(f);
    fprintf('%s posterior median: %s\n', studies{st, 1}, mat2str(pm, 6));
end

function dz = topo_dz(prm, c)
% Same correction as in l9_run.m.
d = struct('tiltN', 0, 'tiltE', 0, 'bumpA', 0, 'bumpX', 0, 'bumpY', 0, 'bumpS', 1, 'chanA', 0, 'chanX', 0, 'chanY0', 0, 'chanY1', 0, 'chanW', 1);
fn = fieldnames(d); for k = 1:numel(fn), if ~isfield(prm, fn{k}), prm.(fn{k}) = d.(fn{k}); end, end
x0 = mean(c(:, 1)); y0 = mean(c(:, 2));
dz = -prm.tiltN * (c(:, 2) - y0) / 1e3 - prm.tiltE * (c(:, 1) - x0) / 1e3 ...
     - prm.bumpA * exp(-((c(:, 1) - prm.bumpX).^2 + (c(:, 2) - prm.bumpY).^2) / (2 * prm.bumpS^2)) ...
     - prm.chanA * exp(-(c(:, 1) - prm.chanX).^2 / (2 * prm.chanW^2)) ...
       .* exp(-max(0, max(prm.chanY0 - c(:, 2), c(:, 2) - prm.chanY1)).^2 / (2 * prm.chanW^2));
end
