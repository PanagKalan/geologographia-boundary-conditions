%BE_EXTRACT_CUBE Reflection volume around the Utsira Sand for the flashes.
% Same source as be_extract_traces.m (2010 time-lapse processing, 94p10ful and
% 10p10ful). Keeps one full-stack trace every 50 m (every 4th inline and
% crossline) and the samples from 0.760 to 1.140 s two-way time, for both years,
% with one int16 scale shared by both. Writes cube_1994.i16, cube_2010.i16 and
% cube.json to ../export. The envelope and the 8-bit packing are done in
% prepare_web_data.py. Nothing else is applied.
here = fileparts(mfilename('fullpath')); addpath(here);
sd = fullfile(here, '..', '..', 'Layer9_Study', 'data', 'seismic4d');
out = fullfile(here, '..', 'export'); if ~exist(out, 'dir'), mkdir(out); end
fb = fullfile(sd, '2010 processing', 'data', '94p10ful');
fm = fullfile(sd, '2010 Time-lapse processing', 'data', '10p10ful');
H = l9_segy(fb, 'headers'); dt = H.dt / 1e6;
i0 = round(0.760 / dt) + 1; i1 = round(1.140 / dt) + 1;          % 1-based samples
B = l9_segy(fb, 'window', i0, i1); M = l9_segy(fm, 'window', i0, i1);
il = H.il; xl = H.xl; ils = unique(il); xls = unique(xl);
keep = mod(il - ils(1), 4) == 0 & mod(xl - xls(1), 4) == 0;
k = find(keep); [~, o] = sortrows([il(k) xl(k)]); k = k(o);
scale = 32000 / max(abs([B(:, k); M(:, k)]), [], 'all');
fid = fopen(fullfile(out, 'cube_1994.i16'), 'w', 'ieee-le'); fwrite(fid, int16(round(B(:, k) * scale)), 'int16'); fclose(fid);
fid = fopen(fullfile(out, 'cube_2010.i16'), 'w', 'ieee-le'); fwrite(fid, int16(round(M(:, k) * scale)), 'int16'); fclose(fid);
meta = struct('schema', 'gg.boundary-echoes.cube.v1', 'files', struct('baseline', '94p10ful', 'monitor', '10p10ful'), ...
    'dt_s', dt, 't0_s', (i0 - 1) * dt, 'ns', i1 - i0 + 1, 'spacing_m', 50, ...
    'n_inline', numel(unique(il(k))), 'n_crossline', numel(unique(xl(k))), ...
    'x', round(H.x(k)', 1), 'y', round(H.y(k)', 1), 'int16_scale', scale, ...
    'order', 'samples of one trace contiguous; traces sorted by inline then crossline');
fid = fopen(fullfile(out, 'cube.json'), 'w'); fwrite(fid, jsonencode(meta)); fclose(fid);
fprintf('cube %d x %d traces, %d samples from %.3f s, scale %.4g\n', meta.n_inline, meta.n_crossline, meta.ns, meta.t0_s, scale);
