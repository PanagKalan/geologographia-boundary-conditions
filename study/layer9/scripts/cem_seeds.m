%CEM_SEEDS Repeat the reference calibration (L9_CEM = prior) with three other
% random seeds, one after the other, to give the forecast scores a spread:
%   matlab -batch "cd('<scripts>'); cem_seeds"
setenv('L9_CEM', 'prior');
for SEED_K = 1:3
    setenv('L9_SEED', num2str(SEED_K)); cem_pipeline; pause(30);
end
setenv('L9_SEED', ''); setenv('L9_CEM', '');
