%L9_LAYER8_TEST Layer 9 footprints with the signal from Layer 8 removed, and
% where the 2008 forecast loses against persistence.
% A second footprint is picked in the same way as in l9_seismic_maps.m, but in
% a window that follows the top of the Utsira Formation (top of Layer 8, under
% the thick shale), using the 2019 depth grid and the 1994 interval-velocity
% trend between the two surfaces. A cell of the Layer 9 footprint is kept
% unless Layer 8 is picked there and is stronger. The models and persistence
% are then scored against these footprints. Last, the 2008 and 2010 errors of
% the best calibration and of persistence, against the study's footprints, are
% split into misses and false alarms by area.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();');
sd = fullfile(p.data, 'seismic4d'); vd = fullfile(p.data, 'Sleipner2019', 'velocities_trends_surfaces', 'velocities_trends_surfaces', 'data');
xy = S.Gt.cells.centroids(:, 1:2); A = S.cellArea;
[zS, gx, gy] = l9_zmap(fullfile(vd, 'DepthSurfaces_Grid', 'TopSW'));
[zU, ux, uy] = l9_zmap(fullfile(vd, 'DepthSurfaces_Grid', 'TopUtsiraFm'));
[v1, vx, vy] = l9_zmap(fullfile(vd, 'HUM_Interval_Velocity_Trends', '1994_MSL_TopSW_Trend'));
[v2, wx, wy] = l9_zmap(fullfile(vd, 'HUM_Interval_Velocity_Trends', '1994_TopSW_TopUtsiraFm_Trend'));
[GX, GY] = meshgrid(gx, gy); V1 = interp2(vx, vy, v1, GX, GY); V2 = interp2(wx, wy, v2, GX, GY); zU = interp2(ux, uy, zU, GX, GY);
tS = 2000 * zS ./ V1; tU = tS + 2000 * (zU - zS) ./ V2;
Ftw = griddedInterpolant({gy, gx}, tS, 'linear', 'nearest'); Ftu = griddedInterpolant({gy, gx}, tU, 'linear', 'nearest');
q = load(fullfile(p.results, 'seismic_footprints.mat')); sh0 = q.sh0; wd = q.wd; kthr = q.kthr;
sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001); yrs = [sv.year];
find1 = @(n) fullfile(dir(fullfile(sd, '**', n)).folder, n);
surveys = {1999 '99p01ful.sgy' '94p01ful.sgy'; 2001 '01p01ful.sgy' '94p01ful.sgy'; 2004 '04p07ful.sgy' '94p07ful.sgy'; ...
           2006 '06p07ful.sgy' '94p07ful.sgy'; 2008 '08p08ful.sgy' '94p08ful.sgy'; 2010 '10p10ful' '94p10ful'};
w0 = [800 1100]; ny = numel(yrs); aS = zeros(numel(A), ny, 'single'); aU = aS; dT = zeros(ny, 1);
for k = 1:ny
    H = l9_segy(find1(surveys{k, 3}), 'headers'); ii = round(w0 / (H.dt / 1000)) + 1; t = ((ii(1):ii(2)) - 1) * H.dt / 1000;
    D = l9_segy(find1(surveys{k, 2}), 'window', ii(1), ii(2)) - l9_segy(find1(surveys{k, 3}), 'window', ii(1), ii(2));
    t1 = Ftw(H.y, H.x) + sh0; t2 = Ftu(H.y, H.x) + sh0; dT(k) = median(t2 - t1); vS = zeros(H.ntr, 1); vU = vS;
    for j = 1:H.ntr
        vS(j) = sqrt(mean(D(t >= t1(j) & t <= t1(j) + wd, j).^2)); vU(j) = sqrt(mean(D(t >= t2(j) & t <= t2(j) + wd, j).^2));
    end
    F = scatteredInterpolant(H.x, H.y, vS, 'nearest'); a = F(xy(:, 1), xy(:, 2)); aS(:, k) = a / median(a);
    F = scatteredInterpolant(H.x, H.y, vU, 'nearest'); a = F(xy(:, 1), xy(:, 2)); aU(:, k) = a / median(a);
    fprintf('%d: Layer 8 window %.1f ms below the Layer 9 window\n', yrs(k), dT(k));
end
f9 = false(numel(A), ny); f8 = f9; clean = f9;
for k = 1:ny
    f9(:, k) = sv(k).foot; f8(:, k) = aU(:, k) > kthr; clean(:, k) = f9(:, k) & ~(f8(:, k) & aU(:, k) > aS(:, k));
end
iou = @(a, b) l9_metrics(double(a), double(b), A, 0.5).iou; yi = @(y) find(S.years == y);
e2 = load(fullfile(p.base, 'results_cem_aligned', 'eval_19_01.mat')); e1 = load(fullfile(p.base, 'results_cem', 'eval_17_01.mat'));
r1 = load(fullfile(p.results, 'runs', 'run_001.mat'));
mods = {'reference', double(r1.h); 'grid', double(e1.h); 'aligned', double(e2.h)};
R = struct('years', yrs, 'layer8_window_offset_ms', dT', 'footprint_km2', sum(A .* f9) / 1e6, ...
    'layer8_km2', sum(A .* f8) / 1e6, 'clean_km2', sum(A .* clean) / 1e6);
R.published_vs_clean_iou = nan(1, ny); R.published_vs_full_iou = nan(1, ny);
for k = 1:ny
    j = find(S.obsYears == yrs(k));
    if ~isempty(j), R.published_vs_clean_iou(k) = iou(S.obsH(:, j) > 0.5, clean(:, k)); R.published_vs_full_iou(k) = iou(S.obsH(:, j) > 0.5, f9(:, k)); end
end
for m = 1:size(mods, 1)
    R.([mods{m, 1} '_full']) = arrayfun(@(k) iou(mods{m, 2}(:, yi(yrs(k))) > 0.5, f9(:, k)), 1:ny);
    R.([mods{m, 1} '_clean']) = arrayfun(@(k) iou(mods{m, 2}(:, yi(yrs(k))) > 0.5, clean(:, k)), 1:ny);
end
k6 = find(yrs == 2006); R.persistence_full = nan(1, ny); R.persistence_clean = nan(1, ny);
for y = [2008 2010]
    k = find(yrs == y); R.persistence_full(k) = iou(f9(:, k6), f9(:, k)); R.persistence_clean(k) = iou(clean(:, k6), clean(:, k));
end
% Errors by area, against the study's footprints
reg = {'north of 6472.5 km', xy(:, 2) >= 6472500; 'path 6472-6472.5 km', xy(:, 2) >= 6472000 & xy(:, 2) < 6472500; ...
       'main body, west of 438.6 km', xy(:, 2) >= 6470900 & xy(:, 2) < 6472000 & xy(:, 1) < 438600; ...
       'main body, east of 438.6 km', xy(:, 2) >= 6470900 & xy(:, 2) < 6472000 & xy(:, 1) >= 438600; ...
       'south of 6470.9 km', xy(:, 2) < 6470900};
km = @(c) sum(A(c)) / 1e6; hp = f9(:, k6);
for y = [2008 2010]
    obs = f9(:, yrs == y); hm = mods{3, 2}(:, yi(y)) > 0.5; E = struct('area', {reg(:, 1)'});
    E.model_miss_km2 = cellfun(@(c) km(c & obs & ~hm), reg(:, 2))'; E.model_false_km2 = cellfun(@(c) km(c & ~obs & hm), reg(:, 2))';
    E.persistence_miss_km2 = cellfun(@(c) km(c & obs & ~hp), reg(:, 2))'; E.persistence_false_km2 = cellfun(@(c) km(c & ~obs & hp), reg(:, 2))';
    E.observed_km2 = cellfun(@(c) km(c & obs), reg(:, 2))'; R.(sprintf('errors_%d', y)) = E;
end
obs = f9(:, yrs == 2008); hm = mods{3, 2}(:, yi(2008)) > 0.5;
disp(jsonencode(R, 'PrettyPrint', true));
save(fullfile(p.results, 'layer8_test.mat'), 'aS', 'aU', 'f8', 'clean', 'R');
fid = fopen(fullfile(p.results, 'layer8_test.json'), 'w'); fprintf(fid, '%s', jsonencode(R, 'PrettyPrint', true)); fclose(fid);
% Figure: footprints for 2008 and 2010, and the 2008 errors
xk = xy / 1e3; [gxx, gyy] = meshgrid(min(xk(:, 1)):0.05:max(xk(:, 1)), min(xk(:, 2)):0.05:max(xk(:, 2)));
G = @(v) griddata(xk(:, 1), xk(:, 2), double(v), gxx, gyy, 'nearest'); ax = [437.5 440 6469.5 6474.5];
f = figure('Visible', 'off', 'Position', [0 0 1600 560]); tl = tiledlayout(1, 4, 'TileSpacing', 'compact');
for y = [2008 2010]
    k = find(yrs == y); nexttile; c = f9(:, k) + (f9(:, k) & ~clean(:, k)) + 3 * (f8(:, k) & ~f9(:, k));
    imagesc(gxx(1, :), gyy(:, 1), G(c), [0 3]); colormap(gca, [1 1 1; 0.6 0.6 0.6; 0.85 0.3 0.3; 0.7 0.8 1]);
    set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); axis(ax); title(sprintf('%d: Layer 9 kept (grey), removed (red), Layer 8 only (blue)', y), 'FontSize', 8);
end
cm = [1 1 1; 0.6 0.6 0.6; 0.9 0.3 0.3; 0.3 0.5 0.9]; names = {'calibration', 'persistence'};
for m = 1:2
    nexttile; h = hm; if m == 2, h = hp; end
    c = 1 * (obs & h) + 2 * (obs & ~h) + 3 * (~obs & h);
    imagesc(gxx(1, :), gyy(:, 1), G(c), [0 3]); colormap(gca, cm); set(gca, 'YDir', 'normal', 'DataAspectRatio', [1 1 1]); axis(ax);
    title(sprintf('2008, %s: hit (grey), miss (red), false (blue)', names{m}), 'FontSize', 8);
end
xlabel(tl, 'Easting (km)'); ylabel(tl, 'Northing (km)');
exportgraphics(f, fullfile(p.figures, 'fig11_layer8_and_2008_errors.png'), 'Resolution', 170); close(f);
fid = fopen(fullfile(p.results, 'layer8_test.done'), 'w'); fclose(fid);
