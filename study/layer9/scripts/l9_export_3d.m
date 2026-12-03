%L9_EXPORT_3D Export for the artwork's 3D plate: the top of Layer 9 on its 50 m
% grid, as given by the 2019 benchmark and as adjusted by the reference
% calibration (L9_CEM = prior), and the calibrated CO2 column height for every
% year 1999-2010 (0.1 m steps), plus the yearly inflow to Layer 9 used by the model.
setenv('L9_RESULTS', ''); setenv('L9_SEED', ''); setenv('L9_CEM', 'prior');
p = l9_paths(); evalc('S = l9_setup();'); evalc('C = cem_setup();');
e0 = load(fullfile(p.base, 'results_cem_prior', 'eval_13_01.mat'));
prm = cem_prm(C, e0.th);
d = struct('relief', 1, 'tiltN', 0, 'tiltE', 0, 'bumpA', 0, 'bumpX', 0, 'bumpY', 0, 'bumpS', 1, ...
           'chanA', 0, 'chanX', 0, 'chanY0', 0, 'chanY1', 0, 'chanW', 1, 'rbfA', [], 'rbfX', [], 'rbfY', [], 'rbfS', 1, 'extraA', 0, 'extraF', []);
fn = fieldnames(d); for k = 1:numel(fn), if ~isfield(prm, fn{k}), prm.(fn{k}) = d.(fn{k}); end, end
Gt = S.Gt; z0 = Gt.cells.z; c = Gt.cells.centroids; zm = mean(z0);
z = zm + prm.relief * (z0 - zm);
x0c = mean(c(:, 1)); y0c = mean(c(:, 2));
dz = -prm.tiltN * (c(:, 2) - y0c) / 1e3 - prm.tiltE * (c(:, 1) - x0c) / 1e3 ...
     - prm.bumpA * exp(-((c(:, 1) - prm.bumpX).^2 + (c(:, 2) - prm.bumpY).^2) / (2 * prm.bumpS^2)) ...
     - prm.chanA * exp(-(c(:, 1) - prm.chanX).^2 / (2 * prm.chanW^2)) .* exp(-max(0, max(prm.chanY0 - c(:, 2), c(:, 2) - prm.chanY1)).^2 / (2 * prm.chanW^2));
u = zeros(size(c, 1), 1);
for k = 1:numel(prm.rbfA), u = u + prm.rbfA(k) * exp(-((c(:, 1) - prm.rbfX(k)).^2 + (c(:, 2) - prm.rbfY(k)).^2) / (2 * prm.rbfS^2)); end
if ~isempty(prm.extraF) && prm.extraA ~= 0, u = u + prm.extraA * prm.extraF(c(:, 1), c(:, 2)); end
zc = z + dz - u;
xy = c(:, 1:2); x0 = min(xy(:, 1)); y0 = min(xy(:, 2));
ix = round((xy(:, 1) - x0) / 50); iy = round((xy(:, 2) - y0) / 50); nx = max(ix) + 1; ny = max(iy) + 1; k = iy * nx + ix + 1;
rast = @(v) accumarray(k, double(v), [nx * ny, 1]); act = rast(ones(size(k)));
F = struct('grid', struct('x0', x0, 'y0', y0, 'dx', 50, 'nx', nx, 'ny', ny), 'years', S.years(:)');
F.active = matlab.net.base64encode(uint8(act));
zr = min(z0); F.z_ref = zr;                                             % metres below sea level, positive down
F.top_benchmark = matlab.net.base64encode(typecast(uint16(round(rast(z0 - zr) * 10)), 'uint8'));   % 0.1 m above z_ref
F.top_calibrated = matlab.net.base64encode(typecast(uint16(round(rast(zc - zr) * 10)), 'uint8'));
F.calibrated_h = cell(1, numel(S.years));
for j = 1:numel(S.years), F.calibrated_h{j} = matlab.net.base64encode(uint8(min(255, round(rast(e0.h(:, j)) * 10)))); end
F.calibrated_km2 = arrayfun(@(j) sum(S.cellArea(e0.h(:, j) > 0.5)) / 1e6, 1:numel(S.years));
F.max_h = max(e0.h(:)); F.dz_range = [min(zc - z0), max(zc - z0)];
F.inflow_Mt = S.massRate(:)' * 365.25 * 86400 / 1e9;
F.rho = e0.th(1); F.injection_point = [mean(xy(S.wellCell, 1)), mean(xy(S.wellCell, 2))];
fid = fopen(fullfile(p.results, 'field3d_export.json'), 'w'); fprintf(fid, '%s', jsonencode(F)); fclose(fid);
fprintf('nx %d ny %d active %d, z %.1f-%.1f m, dz %.1f..%.1f m, hmax %.1f m, rho %.0f\n', nx, ny, sum(act), min(z0), max(z0), F.dz_range, F.max_h, F.rho);
fprintf('km2 %s\ninflow Mt/yr %s\n', mat2str(F.calibrated_km2, 3), mat2str(F.inflow_Mt, 3));
