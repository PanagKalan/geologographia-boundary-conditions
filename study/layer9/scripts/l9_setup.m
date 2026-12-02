function S = l9_setup()
%L9_SETUP Shared inputs of the Layer 9 study: grid, rock, injection history,
% fluid constants and observations interpolated to the grid.
p = l9_paths();
addpath(fullfile(p.mrst, 'co2lab', 'co2lab-ve', 'examples', 'helpers', 'calibrateSleipner'));
gravity reset on
g = load(fullfile(p.data, 'layer9_grid.mat'), 'Gt', 'rock2D');
S.Gt = g.Gt; S.rock2D = g.rock2D; S.Gt.dz = zeros(S.Gt.cells.num, 1);

% Injection into Layer 9 (MRST co2lab, Statoil preliminary benchmark data).
% Cumulative masses at 1 January of each year; 1999 is the first year with inflow.
[rho, mu] = getValuesSPE134891();          % benchmark fluid values (Singh et al. 2010)
S.rho_w = rho(1); S.mu = mu;
cumMass = [0;0;18189116;55224840;94930550;144995312;213108192;306958256; ...
           434234570;602626200;819822212;1093511672;1431383646;1841127200];   % kg, 1 Jan 1998 ... 1 Jan 2011
S.years     = (1999:2010)';
S.massRate  = diff(cumMass(2:end)) / year;           % kg/s for 1999 ... 2010

% Entry point of CO2 into Layer 9 (main feeder; Singh et al. 2010, as in MRST)
xy = [4.38516e5, 6.47121e6];
[~, S.wellCell] = min(sum(bsxfun(@minus, S.Gt.cells.centroids(:, 1:2), xy).^2, 2));

% Temperature at the top surface: 7 C at 100 m, 35.6 C/km (as in MRST calibrateSleipner)
S.T = 273.15 + 7 + (S.Gt.cells.z - 100) / 1e3 * 35.6;

% Observations: plume thickness maps (Chadwick & Noy; Furre & Eiken) and the
% 2010 L9 outline of the Sleipner 2019 Benchmark Model.
S.obsYears = [2001 2004 2006 2010];
files = {'ChadwickNoy_2001plume', 'ChadwickNoy_2004plume', 'ChadwickNoy_2006plume', 'FurreEiken_2010plume'};
c = S.Gt.cells.centroids;
S.obsH = zeros(S.Gt.cells.num, numel(files));
for i = 1:numel(files)
    a = load(fullfile(p.data, 'SleipnerPlumes', [files{i} '.mat']));
    S.obsH(:, i) = interp2(a.ya, a.xa, a.H, c(:, 2), c(:, 1), 'linear', 0);
end
S.outline2010 = l9_outline_mask(S.Gt, fullfile(p.data, 'Sleipner2019', 'plume_boundaries', ...
    'Sleipner_Plumes_Boundaries', 'data', 'L9'));
S.cellArea = S.Gt.cells.volumes;
end

function inside = l9_outline_mask(Gt, f)
L = strsplit(fileread(f), newline);
start = find(strcmp(strtrim(L), '@'), 1, 'last');
v = str2num(strjoin(L(start+1:end), newline)); %#ok<ST2NM>
inside = false(Gt.cells.num, 1);
for s = unique(v(:, 4))'
    q = v(v(:, 4) == s, 1:2);
    if size(q, 1) >= 3
        inside = inside | inpolygon(Gt.cells.centroids(:, 1), Gt.cells.centroids(:, 2), q(:, 1), q(:, 2));
    end
end
end
