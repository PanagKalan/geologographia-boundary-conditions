%MAKE_DESIGN Latin-hypercube design of the uncertain Layer 9 parameters.
% Ranges: CO2 density 400-800 kg/m3 (IEAGHG benchmark 760; Equinor 2019 model
% 695.9; seafloor gravity 2002-2005 about 530 +/- 65, Nooner et al. 2007;
% gravity 2002-2009 about 720, Alnes et al. 2011 and Zumberge 2011, OSTI 1038534;
% history match about 475-478, Nilsen et al., arXiv:1712.08652);
% permeability multiplier 0.5-4 (log-uniform, base 2 D); porosity multiplier
% 0.6-1.1 (base 0.36); top-surface relief scaling 0.7-1.3 (depth-conversion
% uncertainty); inflow multiplier 0.8-1.2 (share of CO2 reaching Layer 9).
p = l9_paths();
rng(20261202);
N = 150; u = lhsdesign_simple(N, 5);
names = {'rho', 'kmult', 'pmult', 'relief', 'qmult'};
X = [400 + 400 * u(:, 1), exp(log(0.5) + (log(4) - log(0.5)) * u(:, 2)), ...
     0.6 + 0.5 * u(:, 3), 0.7 + 0.6 * u(:, 4), 0.8 + 0.4 * u(:, 5)];
X = [695.89 1 1 1 1; X];                            % run 1: benchmark reference
% Extension (rows 152-201): the Layer 9 history match of Nilsen et al. gives
% 11-13 D, above this design's 8 D ceiling, so 50 further LHS points sample
% kmult 4-8 (8-16 D) with the other ranges unchanged.
rng(20261203); Ne = 50; ue = lhsdesign_simple(Ne, 5);
Xe = [400 + 400 * ue(:, 1), exp(log(4) + (log(8) - log(4)) * ue(:, 2)), ...
      0.6 + 0.5 * ue(:, 3), 0.7 + 0.6 * ue(:, 4), 0.8 + 0.4 * ue(:, 5)];
X = [X; Xe];
save(fullfile(p.results, 'ensemble_design.mat'), 'X', 'names');
fprintf('Design: %d runs (run 1 = reference)\n', size(X, 1));

function u = lhsdesign_simple(n, d)
u = zeros(n, d);
for j = 1:d
    u(:, j) = (randperm(n)' - rand(n, 1)) / n;
end
end
