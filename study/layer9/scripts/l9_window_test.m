%L9_WINDOW_TEST Does the south-western part of the seismic footprint belong to
% Layer 9? The footprints of l9_seismic_maps.m are recomputed in windows that
% start 0 to 40 ms below the top of the Sand Wedge (the study uses 16 ms; the
% top of the Utsira Formation, under the thick shale, lies about 29 m deeper).
% If the south-western signal grows with depth, it more likely comes from
% Layer 8. The calibrated model (L9_CEM = aligned) and the reference run are
% then scored at several thickness thresholds: if the model holds thin CO2 in
% the south-west, the 0.5 m threshold hides it.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();');
sd = fullfile(p.data, 'seismic4d'); vd = fullfile(p.data, 'Sleipner2019', 'velocities_trends_surfaces', 'velocities_trends_surfaces', 'data');
xy = S.Gt.cells.centroids(:, 1:2); A = S.cellArea;
[zS, gx, gy] = l9_zmap(fullfile(vd, 'DepthSurfaces_Grid', 'TopSW'));
[v1, vx, vy] = l9_zmap(fullfile(vd, 'HUM_Interval_Velocity_Trends', '1994_MSL_TopSW_Trend'));
[GX, GY] = meshgrid(gx, gy); V1 = interp2(vx, vy, v1, GX, GY);
Ftw = griddedInterpolant({gy, gx}, 2000 * zS ./ V1, 'linear', 'nearest');
wd = 16; kthr = 4; offs = 0:8:40;                    % window width and threshold as in the study
find1 = @(n) fullfile(dir(fullfile(sd, '**', n)).folder, n);
surveys = {2004 '04p07ful.sgy' '94p07ful.sgy'; 2006 '06p07ful.sgy' '94p07ful.sgy'; ...
           2008 '08p08ful.sgy' '94p08ful.sgy'; 2010 '10p10ful' '94p10ful'};
reg.south_west = xy(:, 2) < 6470900 & xy(:, 1) < 438800;
reg.main_body = xy(:, 2) >= 6470900 & xy(:, 2) < 6472000;
reg.north = xy(:, 2) >= 6472500;
rn = fieldnames(reg); ny = size(surveys, 1); no = numel(offs);
amp = zeros(size(xy, 1), ny, no, 'single'); area = zeros(ny, no, numel(rn)); mamp = area;
w0 = [800 1060];
for k = 1:ny
    fm = find1(surveys{k, 2}); fb = find1(surveys{k, 3});
    H = l9_segy(fb, 'headers'); ii = round(w0 / (H.dt / 1000)) + 1; t = ((ii(1):ii(2)) - 1) * H.dt / 1000;
    D = l9_segy(fm, 'window', ii(1), ii(2)) - l9_segy(fb, 'window', ii(1), ii(2)); tSW = Ftw(H.y, H.x);
    for o = 1:no
        v = zeros(H.ntr, 1);
        for j = 1:H.ntr, q = t >= tSW(j) + offs(o) & t <= tSW(j) + offs(o) + wd; v(j) = sqrt(mean(D(q, j).^2)); end
        F = scatteredInterpolant(H.x, H.y, v, 'nearest'); a = F(xy(:, 1), xy(:, 2)); a = a / median(a);
        amp(:, k, o) = a;
        for r = 1:numel(rn), c = reg.(rn{r}); area(k, o, r) = sum(A(c & a > kthr)) / 1e6; mamp(k, o, r) = mean(a(c)); end
    end
    fprintf('%d done\n', surveys{k, 1});
end
% Models at several thickness thresholds, against the study's footprints (16 ms)
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
C = cem_setup_aligned(); e = load(fullfile(p.base, C.folder, sprintf('eval_%02d_01.mat', C.ngen + 1)));
r1 = load(fullfile(p.results, 'runs', 'run_001.mat'));
models = {'aligned', double(e.h); 'reference', double(r1.h)}; thr = [0.05 0.1 0.25 0.5 1];
yrs = [surveys{:, 1}]; R = struct('years', yrs, 'offsets_ms', offs, 'regions', {rn'}, 'thresholds_m', thr);
for r = 1:numel(rn)
    R.(['seismic_area_km2_' rn{r}]) = area(:, :, r); R.(['seismic_mean_amp_' rn{r}]) = mamp(:, :, r);
end
for m = 1:size(models, 1)
    h = models{m, 2}; iou = zeros(ny, numel(thr)); sw = iou; hmax = zeros(ny, 1);
    for k = 1:ny
        hy = h(:, S.years == yrs(k)); f = sv([sv.year] == yrs(k)).foot;
        for i = 1:numel(thr)
            iou(k, i) = l9_metrics(double(hy > thr(i)), double(f), A, 0.5).iou;
            sw(k, i) = sum(A(reg.south_west & hy > thr(i))) / 1e6;
        end
        hmax(k) = max(hy(reg.south_west));
    end
    R.([models{m, 1} '_iou']) = iou; R.([models{m, 1} '_sw_area_km2']) = sw; R.([models{m, 1} '_sw_max_h_m']) = hmax;
end
R.seismic_sw_area_km2_study = arrayfun(@(y) sum(A(reg.south_west & sv([sv.year] == y).foot)) / 1e6, yrs);
save(fullfile(p.results, 'window_test.mat'), 'amp', 'R', 'reg');
fid = fopen(fullfile(p.results, 'window_test.json'), 'w'); fprintf(fid, '%s', jsonencode(R, 'PrettyPrint', true)); fclose(fid);
% Figure: 2008 and 2010 amplitude for each window start, and the calibrated model
xk = xy / 1e3; [gxx, gyy] = meshgrid(min(xk(:, 1)):0.05:max(xk(:, 1)), min(xk(:, 2)):0.05:max(xk(:, 2)));
G = @(v) griddata(xk(:, 1), xk(:, 2), double(v), gxx, gyy, 'nearest');
f = figure('Visible', 'off', 'Position', [0 0 1800 640]); tl = tiledlayout(2, no + 1, 'TileSpacing', 'compact');
for row = 1:2
    k = find(yrs == 2006 + 2 * row);
    for o = 1:no
        nexttile; imagesc(gxx(1, :), gyy(:, 1), G(min(amp(:, k, o), 12)), [0 12]); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); hold on;
        contour(gxx, gyy, G(amp(:, k, o) > kthr), [0.5 0.5], 'w-'); plot([437.5 438.8 438.8], [6470.9 6470.9 6469.5], 'm--');
        axis([437.5 440 6469.5 6474.5]); title(sprintf('%d, +%d ms', yrs(k), offs(o)));
    end
    nexttile; hy = models{1, 2}(:, S.years == yrs(k)); imagesc(gxx(1, :), gyy(:, 1), G(log10(max(hy, 0.01))), [-2 1]);
    set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); hold on; contour(gxx, gyy, G(sv([sv.year] == yrs(k)).foot), [0.5 0.5], 'w-');
    plot([437.5 438.8 438.8], [6470.9 6470.9 6469.5], 'm--'); axis([437.5 440 6469.5 6474.5]); title(sprintf('%d model, log_{10} h (m)', yrs(k)));
end
title(tl, 'RMS difference / median in 16 ms windows starting below the top of the Sand Wedge; magenta: south-western area');
xlabel(tl, 'Easting (km)'); ylabel(tl, 'Northing (km)');
exportgraphics(f, fullfile(p.figures, 'fig10_window_test.png'), 'Resolution', 170); close(f);
fid = fopen(fullfile(p.results, 'window_test.done'), 'w'); fclose(fid);

function C = cem_setup_aligned()
old = getenv('L9_CEM'); setenv('L9_CEM', 'aligned'); C = cem_setup(); setenv('L9_CEM', old);
end
