function out = l9_segy(file, what, varargin)
%L9_SEGY Minimal SEG-Y reader (big-endian, IBM or IEEE floats).
%   H = l9_segy(file, 'headers')          ns, dt, format, ntr and per-trace
%       coordinates (CDP X/Y with scalar), inline and crossline.
%   A = l9_segy(file, 'window', i0, i1)  samples i0..i1 (1-based) of every
%       trace, as an (i1-i0+1)-by-ntr matrix.
fid = fopen(file, 'r', 'ieee-be'); c = onCleanup(@() fclose(fid));
fseek(fid, 3216, 'bof'); dt = fread(fid, 1, 'int16');
fseek(fid, 3220, 'bof'); ns = fread(fid, 1, 'int16');
fseek(fid, 3224, 'bof'); fmt = fread(fid, 1, 'int16');
info = dir(file); tl = 240 + 4 * ns; ntr = floor((info.bytes - 3600) / tl);
switch what
    case 'headers'
        rd = @(off, typ, nb) readfield(fid, ntr, tl, off, typ, nb);
        sc = rd(70, 'int16', 2); sc(sc == 0) = 1; f = ones(size(sc)); f(sc > 0) = sc(sc > 0); f(sc < 0) = 1 ./ abs(sc(sc < 0));
        out = struct('ns', ns, 'dt', dt, 'format', fmt, 'ntr', ntr, ...
            'x', rd(180, 'int32', 4) .* f, 'y', rd(184, 'int32', 4) .* f, ...
            'il', rd(188, 'int32', 4), 'xl', rd(192, 'int32', 4));
    case 'window'
        i0 = varargin{1}; i1 = varargin{2}; nw = i1 - i0 + 1;
        fseek(fid, 3600 + 240 + 4 * (i0 - 1), 'bof');
        u = fread(fid, [nw, ntr], sprintf('%d*uint32=>uint32', nw), tl - 4 * nw);
        if fmt == 1
            s = double(bitshift(u, -31)); e = double(bitand(bitshift(u, -24), uint32(127)));
            m = double(bitand(u, uint32(16777215))) / 2^24;
            out = (1 - 2 * s) .* m .* 16 .^ (e - 64);
        else
            out = double(typecast(u(:), 'single')); out = reshape(out, nw, ntr);
        end
end
end

function v = readfield(fid, ntr, tl, off, typ, nb)
fseek(fid, 3600 + off, 'bof'); v = fread(fid, ntr, typ, tl - nb);
end
