%MAKE_DESIGN_CHAN Design of the channel study (results_chan/).
% The seismic shows the CO2 crossing the saddle through a strip 100-200 m
% wide. This design replaces the broad uplift by a narrow north-south strip of
% uplift (a ridge in the top surface) whose easting, northern end, height and
% width are uncertain; it starts at northing 6,471.5 km, north of the entry
% point. The prior box comes from the 2001-2006 surveys only. Permeability
% now extends down to 0.1, as the previous posterior sat at its lower edge.
setenv('L9_RESULTS', 'results_chan'); p = l9_paths();
names = {'rho', 'kmult', 'tiltN', 'chanA', 'chanX', 'chanY1', 'chanW', 'chanY0', 'pmult', 'relief', 'qmult'};
lb = [400 log(0.1) -5  0 438700 6472300  40];
ub = [800 log(4)   15 30 439200 6473800 200];
islog = [false true false false false false false];
rng(20261205); N = 160; d = numel(lb); u = zeros(N, d);
for j = 1:d, u(:, j) = (randperm(N)' - rand(N, 1)) / N; end
X = lb + (ub - lb) .* u; X(:, islog) = exp(X(:, islog));
X = [X, 6471500 * ones(N, 1), ones(N, 3)];
X = [695.89 1 0 0 438950 6473000 100 6471500 1 1 1; X];
nvar = d;
save(fullfile(p.results, 'ensemble_design.mat'), 'X', 'names', 'lb', 'ub', 'islog', 'nvar');
fprintf('%d runs written to %s\n', size(X, 1), p.results);
