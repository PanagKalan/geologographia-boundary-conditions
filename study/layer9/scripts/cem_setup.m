function C = cem_setup()
%CEM_SETUP Settings of the direct calibrations with the simulator.
% L9_CEM = 'grid' (default, results_cem/): CO2 density, log permeability
% multiplier and nine Gaussian modes (300 m wide, 3 x 3 grid with 500 m
% spacing around the entry point, +/-12 m).
% L9_CEM = 'aligned' (results_cem_aligned/): density range widened to 250-800 kg/m3, a
% 4 x 4 grid of modes shifted south over the main body (450 m spacing,
% +/-15 m), and one mode shaped like the 2006 seismic footprint (smoothed
% over 150 m), i.e. aligned with what the last calibration survey shows.
% Both keep the ridge of the channel study at its posterior median and use
% the mean of (1 - IoU) on 2001, 2004 and 2006 as the objective.
v = getenv('L9_CEM'); if isempty(v), v = 'grid'; end
C.version = v; C.cal = [2001 2004 2006]; C.alpha = 0.7;
C.fixed = struct('pmult', 1, 'relief', 1, 'qmult', 1, 'tiltN', 10.5361, 'chanA', 25.9195, ...
    'chanX', 438895, 'chanY0', 6471500, 'chanY1', 6473170, 'chanW', 81.1096);
C.extraF = [];
switch v
    case 'grid'
        C.folder = 'results_cem';
        [gx, gy] = meshgrid([438100 438600 439100], [6470700 6471200 6471700]);
        C.rbfX = gx(:)'; C.rbfY = gy(:)'; C.rbfS = 300; nm = 9; amp = 12;
        C.mu0 = [519 log(0.53) zeros(1, nm)]; C.sd0 = [80 0.4 6 * ones(1, nm)];
        C.lb = [400 log(0.1) -amp * ones(1, nm)]; C.ub = [800 log(4) amp * ones(1, nm)];
        C.lambda = 12; C.elite = 4; C.ngen = 16; C.useFoot = false;
    case 'aligned'
        C.folder = 'results_cem_aligned';
        [gx, gy] = meshgrid(437900 + 450 * (0:3), 6470200 + 450 * (0:3));
        C.rbfX = gx(:)'; C.rbfY = gy(:)'; C.rbfS = 300; nm = 16; amp = 15;
        setenv('L9_RESULTS', ''); p = l9_paths(); g = load(fullfile(p.data, 'layer9_grid.mat'));
        q = load(fullfile(p.results, 'seismic_footprints.mat')); f = q.out([q.out.year] == 2006).foot;
        xy = g.Gt.cells.centroids(:, 1:2); sm = zeros(size(f));
        for i = 1:numel(f)                                      % 150 m Gaussian smoothing of the footprint
            w = exp(-sum((xy - xy(i, :)).^2, 2) / (2 * 150^2)); w(w < 1e-3) = 0; sm(i) = sum(w .* f) / sum(w);
        end
        C.extraF = scatteredInterpolant(xy(:, 1), xy(:, 2), sm, 'linear', 'nearest');
        C.mu0 = [450 log(0.46) zeros(1, nm) 0]; C.sd0 = [100 0.4 6 * ones(1, nm) 6];
        C.lb = [250 log(0.1) -amp * ones(1, nm) -15]; C.ub = [800 log(4) amp * ones(1, nm) 15];
        C.lambda = 16; C.elite = 5; C.ngen = 18; C.useFoot = true;
end
C.nm = nm;
C.names = [{'rho', 'logk'}, arrayfun(@(k) sprintf('a%d', k), 1:nm, 'UniformOutput', false)];
if C.useFoot, C.names{end + 1} = 'aFoot'; end
end
