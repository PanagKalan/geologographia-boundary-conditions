%BE_EXTRACT_TRACES Real echoes for "Boundary Echoes".
% Reads the 2010 time-lapse processing of the Sleipner 4D seismic dataset
% (Equinor 2020, doi:10.11582/2020.00005): the 1994 baseline (94p10ful) and
% the 2010 monitor (10p10ful), processed together so that their amplitudes
% are comparable. Writes:
%   traces_1994.i16, traces_2010.i16  one full-stack trace every 100 m,
%                                     0 to 1.4 s two-way time, int16 with one
%                                     global scale shared by both years
%   maps.json                         RMS amplitude maps (25 m) in the
%                                     Utsira window, 1994, 2010 and difference
%   traces.json                       geometry, sampling, scale and provenance
% Nothing is filtered, gained per trace or interpolated: every audio trace is
% one recorded full-stack trace.
here = fileparts(mfilename('fullpath'));
addpath(here);
sd = fullfile(here, '..', '..', 'Layer9_Study', 'data', 'seismic4d');
out = fullfile(here, '..', 'export'); if ~exist(out, 'dir'), mkdir(out); end
fb = fullfile(sd, '2010 processing', 'data', '94p10ful');
fm = fullfile(sd, '2010 Time-lapse processing', 'data', '10p10ful');
H = l9_segy(fb, 'headers'); Hm = l9_segy(fm, 'headers');
assert(isequal(H.x, Hm.x) && isequal(H.y, Hm.y), 'surveys not co-located');
dt = H.dt / 1e6; tmax = 1.4; ns = round(tmax / dt);           % samples 1..ns -> 0 .. 1.398 s
B = l9_segy(fb, 'window', 1, ns); M = l9_segy(fm, 'window', 1, ns);
il = H.il; xl = H.xl; ils = unique(il); xls = unique(xl);
% one recorded trace every 8th inline and crossline (100 m)
keep = mod(il - ils(1), 8) == 0 & mod(xl - xls(1), 8) == 0;
k = find(keep); [~, o] = sortrows([il(k) xl(k)]); k = k(o);
scale = 32000 / max(abs([B(:, k); M(:, k)]), [], 'all');
f1 = fullfile(out, 'traces_1994.i16'); fid = fopen(f1, 'w', 'ieee-le'); fwrite(fid, int16(round(B(:, k) * scale)), 'int16'); fclose(fid);
f2 = fullfile(out, 'traces_2010.i16'); fid = fopen(f2, 'w', 'ieee-le'); fwrite(fid, int16(round(M(:, k) * scale)), 'int16'); fclose(fid);
% RMS maps in a fixed Utsira window, on every 2nd inline/crossline (25 m)
t = (0:ns - 1)' * dt; win = t >= 0.80 & t <= 1.10;
r = @(A) sqrt(mean(A(win, :) .^ 2, 1))';
rb = r(B); rm = r(M); rd = r(M - B);
m2 = mod(il - ils(1), 2) == 0 & mod(xl - xls(1), 2) == 0; j = find(m2); [~, o] = sortrows([il(j) xl(j)]); j = j(o);
nil2 = numel(unique(il(j))); nxl2 = numel(unique(xl(j)));
% difference energy against time near the injection point (to check the window)
near = hypot(H.x - 438535, H.y - 6471230) < 400;
prof = sqrt(mean((M(:, near) - B(:, near)) .^ 2, 2));
% shallow control: the two years should match above the store
sh = t >= 0.30 & t <= 0.70; ctrl = [sqrt(mean(B(sh, :) .^ 2, 'all')) sqrt(mean(M(sh, :) .^ 2, 'all'))];
meta = struct('schema', 'gg.boundary-echoes.traces.v1', ...
    'source', 'Equinor (2020). Sleipner 4D Seismic Dataset. CO2DataShare. doi:10.11582/2020.00005', ...
    'files', struct('baseline', '94p10ful', 'monitor', '10p10ful', 'processing', '2010 time-lapse processing'), ...
    'crs', 'ED50 / UTM zone 31N', 'dt_s', dt, 'ns', ns, 't0_s', 0, ...
    'n_traces', numel(k), 'spacing_m', 100, 'n_inline', numel(unique(il(k))), 'n_crossline', numel(unique(xl(k))), ...
    'x', round(H.x(k)', 1), 'y', round(H.y(k)', 1), 'inline', il(k)', 'crossline', xl(k)', ...
    'int16_scale', scale, 'amplitude_unit', 'full-stack amplitude, arbitrary units, one scale for both years', ...
    'shallow_control_rms_0p3_0p7s', ctrl, 'difference_rms_profile_near_injection', round(prof', 4), ...
    'processing_applied', 'none: decimation to every 8th inline and crossline, time window 0-1.4 s, int16 quantisation');
fid = fopen(fullfile(out, 'traces.json'), 'w'); fwrite(fid, jsonencode(meta)); fclose(fid);
maps = struct('schema', 'gg.boundary-echoes.maps.v1', 'window_s', [0.80 1.10], 'spacing_m', 25, ...
    'n_inline', nil2, 'n_crossline', nxl2, 'x', round(H.x(j)', 1), 'y', round(H.y(j)', 1), ...
    'rms_1994', round(rb(j)' * scale), 'rms_2010', round(rm(j)' * scale), 'rms_difference', round(rd(j)' * scale));
fid = fopen(fullfile(out, 'maps.json'), 'w'); fwrite(fid, jsonencode(maps)); fclose(fid);
fprintf('traces %d (%d x %d), ns %d, dt %.4f s, scale %.4g\n', numel(k), meta.n_inline, meta.n_crossline, ns, dt, scale);
fprintf('shallow control rms 1994 %.4g 2010 %.4g\n', ctrl);
[~, pk] = max(prof); fprintf('difference energy peaks at %.3f s near injection\n', t(pk));
