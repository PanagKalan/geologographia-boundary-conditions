%L9_SEISMIC_MAPS Layer 9 footprints from the Sleipner 4D seismic cubes.
% For each monitor survey, the full-stack difference to the 1994 baseline of
% the same processing is taken in a window that follows the top of the Sand
% Wedge (top of Layer 9). The window position is the two-way time of that
% surface from the 2019 depth grid and interval-velocity trend, plus a bulk
% shift. The bulk shift and window width were chosen on the 2001 survey only
% (2001 processing) against the published 2001 map; the other processings are
% tied to it by cross-correlating their 1994 baselines. Footprint: RMS
% difference above 4 times the median over the model area.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();');
sd = fullfile(p.data, 'seismic4d'); vd = fullfile(p.data, 'Sleipner2019', 'velocities_trends_surfaces', 'velocities_trends_surfaces', 'data');
xy = S.Gt.cells.centroids(:, 1:2); A = S.cellArea;
[zS, gx, gy] = l9_zmap(fullfile(vd, 'DepthSurfaces_Grid', 'TopSW'));
[v1, vx, vy] = l9_zmap(fullfile(vd, 'HUM_Interval_Velocity_Trends', '1994_MSL_TopSW_Trend'));
[GX, GY] = meshgrid(gx, gy); V1 = interp2(vx, vy, v1, GX, GY);
Ftw = griddedInterpolant({gy, gx}, 2000 * zS ./ V1, 'linear', 'nearest');
sh0 = 16; wd = 16; kthr = 4;                       % chosen on 2001 (p01) only
find1 = @(n) fullfile(dir(fullfile(sd, '**', n)).folder, n);
surveys = {1999 '99p01ful.sgy' '94p01ful.sgy'; 2001 '01p01ful.sgy' '94p01ful.sgy'; 2001 '01p07ful.sgy' '94p07ful.sgy'; ...
           2004 '04p07ful.sgy' '94p07ful.sgy'; 2006 '06p07ful.sgy' '94p07ful.sgy'; 2008 '08p08ful.sgy' '94p08ful.sgy'; ...
           2010 '10p10ful' '94p10ful'};
% Reference baseline (p01) near the injection point
w0 = [800 1040];                                     % ms window read from every cube
Hr = l9_segy(find1('94p01ful.sgy'), 'headers'); ir = round(w0 / (Hr.dt / 1000)) + 1;
Br = l9_segy(find1('94p01ful.sgy'), 'window', ir(1), ir(2)); near = hypot(Hr.x - 438535, Hr.y - 6471230) < 600;
refTr = Br(:, near); refX = Hr.x(near); refY = Hr.y(near);
shift = containers.Map(); out = struct('year', {}, 'processing', {}, 'amp', {}, 'foot', {}, 'iou', {}, 'area_km2', {}, 'iou_outline', {});
for k = 1:size(surveys, 1)
    fm = find1(surveys{k, 2}); fb = find1(surveys{k, 3}); proc = surveys{k, 3}(3:5);
    H = l9_segy(fb, 'headers'); ii = round(w0 / (H.dt / 1000)) + 1; t = ((ii(1):ii(2)) - 1) * H.dt / 1000;
    B = l9_segy(fb, 'window', ii(1), ii(2)); M = l9_segy(fm, 'window', ii(1), ii(2));
    if ~isKey(shift, proc)                           % tie this processing to p01 by its 1994 baseline
        Fi = scatteredInterpolant(H.x, H.y, (1:H.ntr)', 'nearest'); j = Fi(refX, refY);
        lags = -20:2:20; c = zeros(size(lags));
        for q = 1:numel(lags), c(q) = sum(sum(refTr(11:end - 10, :) .* B((11:size(refTr, 1) - 10) + lags(q) / 2, j))); end
        [~, m] = max(c); shift(proc) = lags(m);
    end
    tSW = Ftw(H.y, H.x) + sh0 + shift(proc); D = M - B; v = zeros(H.ntr, 1);
    for j = 1:H.ntr, q = t >= tSW(j) & t <= tSW(j) + wd; v(j) = sqrt(mean(D(q, j).^2)); end
    F = scatteredInterpolant(H.x, H.y, v, 'nearest'); a = F(xy(:, 1), xy(:, 2)); a = a / median(a);
    o = struct('year', surveys{k, 1}, 'processing', proc, 'amp', single(a), 'foot', a > kthr, 'iou', NaN, 'area_km2', sum(A(a > kthr)) / 1e6, 'iou_outline', NaN);
    jo = find(S.obsYears == o.year);
    if ~isempty(jo), m = l9_metrics(double(o.foot), double(S.obsH(:, jo) > 0.5), A, 0.5); o.iou = m.iou; end
    if o.year == 2010, m = l9_metrics(double(o.foot), double(S.outline2010), A, 0.5); o.iou_outline = m.iou; end
    out(end + 1) = o; %#ok<SAGROW>
    fprintf('%d (%s): shift %+d ms, area %.2f km2, IoU with published map %.2f\n', o.year, proc, shift(proc), o.area_km2, o.iou);
end
save(fullfile(p.results, 'seismic_footprints.mat'), 'out', 'sh0', 'wd', 'kthr');
