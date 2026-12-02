function [Z, x, y] = l9_zmap(file)
%L9_ZMAP Read a ZMAP+ grid as exported by RMS. Z is ny-by-nx with y
% increasing down the rows; null values are NaN.
L = splitlines(fileread(file)); L = L(~startsWith(strtrim(L), '!') & ~startsWith(strtrim(L), '+'));
h = find(startsWith(strtrim(L), '@'), 2);
a = sscanf(strrep(L{h(1) + 1}, ',', ' '), '%f'); nul = a(2);
b = sscanf(strrep(L{h(1) + 2}, ',', ' '), '%f'); ny = b(1); nx = b(2);
x = linspace(b(3), b(4), nx); y = linspace(b(5), b(6), ny);
v = sscanf(strjoin(L(h(2) + 1:end), ' '), '%f');
Z = reshape(v(1:nx * ny), ny, nx); Z = flipud(Z); Z(Z == nul) = NaN;
end
