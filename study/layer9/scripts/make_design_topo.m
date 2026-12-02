%MAKE_DESIGN_TOPO Design of the topography study (results_topo/).
% The first ensemble showed that global parameters cannot move the plume north
% across a saddle in the 2019 top surface. This design adds a low-order
% correction of the top surface: a north-south tilt and a Gaussian uplift whose
% amplitude, position and width are uncertain. Porosity, relief and inflow
% multipliers are fixed at 1. Run 1 repeats the reference run.
setenv('L9_RESULTS', 'results_topo'); p = l9_paths();
names = {'rho', 'kmult', 'tiltN', 'bumpA', 'bumpX', 'bumpY', 'bumpS', 'pmult', 'relief', 'qmult'};
lb = [400 log(0.25) -5  0 438600 6471500 150];
ub = [800 log(4)    15 30 439300 6472600 500];
islog = [false true false false false false false];
rng(20261204); N = 160; d = numel(lb); u = zeros(N, d);
for j = 1:d, u(:, j) = (randperm(N)' - rand(N, 1)) / N; end
X = lb + (ub - lb) .* u; X(:, islog) = exp(X(:, islog));
X = [X, ones(N, 3)];
X = [695.89 1 0 0 438900 6472000 300 1 1 1; X];
nvar = d;
save(fullfile(p.results, 'ensemble_design.mat'), 'X', 'names', 'lb', 'ub', 'islog', 'nvar');
fprintf('%d runs written to %s\n', size(X, 1), p.results);
