function out = l9_run(S, prm)
%L9_RUN One vertical-equilibrium simulation of Layer 9, 1999-2010.
% prm fields: rho (CO2 density at reservoir conditions, kg/m3), kmult
% (permeability multiplier), pmult (porosity multiplier), relief (vertical
% scaling of top-surface relief about its mean), qmult (inflow multiplier).
% Returns CO2 column height at mid-year of each year 1999-2010.
Gt = S.Gt; rock2D = S.rock2D;
zm = mean(Gt.cells.z);
Gt.cells.z = zm + prm.relief * (Gt.cells.z - zm);
Gt.faces.z = zm + prm.relief * (Gt.faces.z - zm);
rock2D.perm = rock2D.perm * prm.kmult;
rock2D.poro = rock2D.poro * prm.pmult;

init.pressure = Gt.cells.z * norm(gravity) * S.rho_w;
init.s = repmat([1 0], Gt.cells.num, 1); init.sGmax = init.s(:, 2); init.rs = 0 * init.sGmax;
refp = mean(init.pressure); cw = 4.37e-5 / barsa;
fluid = makeVEFluid(Gt, rock2D, 'sharp_interface_simple', 'reservoirT', S.T, ...
    'wat_mu_ref', S.mu(1), 'co2_mu_ref', S.mu(2), 'wat_rho_ref', S.rho_w, 'co2_rho_ref', prm.rho, ...
    'wat_rho_pvt', [cw, refp], 'co2_rho_pvt', [10 * cw, refp], 'pvMult_p_ref', refp, ...
    'pvMult_fac', 1e-5 / barsa, 'residual', [0 0], 'dissolution', false);
model = CO2VEBlackOilTypeModel(Gt, rock2D, fluid);

bf = find(prod(Gt.faces.neighbors, 2) == 0);
bc = addBC([], bf, 'pressure', Gt.faces.z(bf) * S.rho_w * norm(gravity), 'sat', [1 0]);
ny = numel(S.years); sub = 4;                       % quarterly steps
schedule = struct('control', struct('W', {}, 'bc', {}), 'step', struct('val', [], 'control', []));
for i = 1:ny
    q = S.massRate(i) * prm.qmult / prm.rho;        % volume at reference density: injected mass is preserved
    schedule.control(i).W = addWell([], Gt.parent, rock2D, S.wellCell, 'name', sprintf('Y%d', S.years(i)), ...
        'type', 'rate', 'val', q, 'comp_i', [0 1]);
    schedule.control(i).bc = bc;
end
schedule.step.val = repmat(year / sub, ny * sub, 1);
schedule.step.control = reshape(repmat(1:ny, sub, 1), [], 1);
mrstVerbose off
[~, states] = simulateScheduleAD(init, model, schedule, 'Verbose', false);
states = addHeightData(states, Gt, fluid);
mid = (0:ny - 1) * sub + 2;                          % end of the second quarter of each year
out.h = cell2mat(cellfun(@(s) s.h, states(mid), 'UniformOutput', false)');
out.years = S.years;
out.injectedMass = cumsum(S.massRate * prm.qmult * year) - S.massRate * prm.qmult * year / 2; % kg at mid-year
end
