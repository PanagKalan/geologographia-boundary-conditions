%L9_EXPORT_FIELD Export for the artwork: Layer 9 on its 50 m grid (64 x 118
% cells), for 1999, 2001, 2004, 2006, 2008 and 2010. For each year: the seismic
% footprint and its normalised amplitude, the CO2 column height of the reference
% run and of the reference calibration (L9_CEM = prior, final mean) in 0.2 m
% steps, their footprints at 0.5 m, and the areas. Cells are listed west to east, then south to north.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); A = S.cellArea;
xy = S.Gt.cells.centroids(:, 1:2); x0 = min(xy(:, 1)); y0 = min(xy(:, 2));
ix = round((xy(:, 1) - x0) / 50); iy = round((xy(:, 2) - y0) / 50); nx = max(ix) + 1; ny = max(iy) + 1;
k = iy * nx + ix + 1; assert(numel(unique(k)) == numel(k) && numel(k) == nx * ny);
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
r1 = load(fullfile(p.results, 'runs', 'run_001.mat')); e0 = load(fullfile(p.base, 'results_cem_prior', 'eval_13_01.mat'));
yrs = [sv.year]; rast = @(v) accumarray(k, double(v), [nx * ny, 1]);
q8 = @(v, s) uint8(min(255, round(rast(v) * s)));
F = struct('grid', struct('x0', x0, 'y0', y0, 'dx', 50, 'nx', nx, 'ny', ny, 'crs', 'ED50 / UTM zone 31N (benchmark grid coordinates)'), 'years', yrs);
F.footprint = cell(1, numel(yrs)); F.amplitude = F.footprint; F.reference_h = F.footprint; F.calibrated_h = F.footprint; F.reference_mask = F.footprint; F.calibrated_mask = F.footprint;
for j = 1:numel(yrs)
    y = yrs(j); F.footprint{j} = matlab.net.base64encode(uint8(rast(sv(j).foot)));
    F.amplitude{j} = matlab.net.base64encode(q8(sv(j).amp, 10));
    F.reference_h{j} = matlab.net.base64encode(q8(r1.h(:, S.years == y), 5));      % 0.2 m steps
    F.calibrated_h{j} = matlab.net.base64encode(q8(e0.h(:, S.years == y), 5));
    F.reference_mask{j} = matlab.net.base64encode(uint8(rast(r1.h(:, S.years == y) > 0.5)));   % exact 0.5 m footprints
    F.calibrated_mask{j} = matlab.net.base64encode(uint8(rast(e0.h(:, S.years == y) > 0.5)));
    F.footprint_km2(j) = sum(A(sv(j).foot)) / 1e6;
    F.calibrated_km2(j) = sum(A(e0.h(:, S.years == y) > 0.5)) / 1e6;
    F.reference_km2(j) = sum(A(r1.h(:, S.years == y) > 0.5)) / 1e6;
end
F.injection_point = [mean(xy(S.wellCell, 1)), mean(xy(S.wellCell, 2))];
fid = fopen(fullfile(p.results, 'field_export.json'), 'w'); fprintf(fid, '%s', jsonencode(F)); fclose(fid);
fprintf('nx %d ny %d, %d bytes\n', nx, ny, dir(fullfile(p.results, 'field_export.json')).bytes);
