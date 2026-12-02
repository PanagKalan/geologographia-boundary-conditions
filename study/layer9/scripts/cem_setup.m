function C = cem_setup()
%CEM_SETUP Settings of the direct calibration (results_cem/): a cross-entropy
% search with the simulator itself, no surrogate. Unknowns: CO2 density,
% log permeability multiplier and nine Gaussian modes (300 m wide, on a
% 3 x 3 grid with 500 m spacing around the entry point) that raise or lower
% the top surface by up to 12 m. The ridge of the channel study is kept at
% its posterior median. Objective: mean of (1 - IoU) on 2001, 2004 and 2006.
[gx, gy] = meshgrid([438100 438600 439100], [6470700 6471200 6471700]);
C.rbfX = gx(:)'; C.rbfY = gy(:)'; C.rbfS = 300;
C.fixed = struct('pmult', 1, 'relief', 1, 'qmult', 1, 'tiltN', 10.5361, 'chanA', 25.9195, ...
    'chanX', 438895, 'chanY0', 6471500, 'chanY1', 6473170, 'chanW', 81.1096);
C.names = [{'rho', 'logk'}, arrayfun(@(k) sprintf('a%d', k), 1:9, 'UniformOutput', false)];
C.mu0 = [519 log(0.53) zeros(1, 9)]; C.sd0 = [80 0.4 6 * ones(1, 9)];
C.lb = [400 log(0.1) -12 * ones(1, 9)]; C.ub = [800 log(4) 12 * ones(1, 9)];
C.lambda = 12; C.elite = 4; C.ngen = 16; C.alpha = 0.7; C.cal = [2001 2004 2006];
end
