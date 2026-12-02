function out = l9_run(S, prm)
%L9_RUN One vertical-equilibrium simulation of Layer 9, 1999-2010.
% prm fields: rho (CO2 density at reservoir conditions, kg/m3), kmult
% (permeability multiplier), pmult (porosity multiplier), relief (vertical
% scaling of top-surface relief about its mean), qmult (inflow multiplier).
% Optional topographic correction: tiltN, tiltE (m per km; positive raises the
% surface towards north/east), bumpA (m uplift of a Gaussian of width bumpS,
% in m, centred at bumpX, bumpY); chanA (m uplift along a north-south strip of
% Gaussian half-width chanW at easting chanX, between northings chanY0 and
% chanY1, tapering off beyond its ends); rbfA, rbfX, rbfY, rbfS (vectors: m uplift of
% Gaussian modes of width rbfS centred at rbfX, rbfY); extraA, extraF (m uplift times a
% field given as an interpolant of easting and northing); pathK (permeability
% multiplier along the ridge strip, with Gaussian half-width pathW in m).
% Returns CO2 column height at mid-year of each year 1999-2010.
Gt = S.Gt; rock2D = S.rock2D;
zm = mean(Gt.cells.z);
Gt.cells.z = zm + prm.relief * (Gt.cells.z - zm);
Gt.faces.z = zm + prm.relief * (Gt.faces.z - zm);
d = struct('tiltN', 0, 'tiltE', 0, 'bumpA', 0, 'bumpX', 0, 'bumpY', 0, 'bumpS', 1, ...
           'chanA', 0, 'chanX', 0, 'chanY0', 0, 'chanY1', 0, 'chanW', 1, ...
           'rbfA', [], 'rbfX', [], 'rbfY', [], 'rbfS', 1, 'extraA', 0, 'extraF', [], ...
           'pathK', 1, 'pathW', 1);
fn = fieldnames(d); for k = 1:numel(fn), if ~isfield(prm, fn{k}), prm.(fn{k}) = d.(fn{k}); end, end
x0 = mean(Gt.cells.centroids(:, 1)); y0 = mean(Gt.cells.centroids(:, 2));
dz = @(c) -prm.tiltN * (c(:, 2) - y0) / 1e3 - prm.tiltE * (c(:, 1) - x0) / 1e3 ...
          - prm.bumpA * exp(-((c(:, 1) - prm.bumpX).^2 + (c(:, 2) - prm.bumpY).^2) / (2 * prm.bumpS^2)) ...
          - prm.chanA * exp(-(c(:, 1) - prm.chanX).^2 / (2 * prm.chanW^2)) ...
            .* exp(-max(0, max(prm.chanY0 - c(:, 2), c(:, 2) - prm.chanY1)).^2 / (2 * prm.chanW^2));
rbf = @(c) modes(c, prm);
Gt.cells.z = Gt.cells.z + dz(Gt.cells.centroids) - rbf(Gt.cells.centroids);
Gt.faces.z = Gt.faces.z + dz(Gt.faces.centroids) - rbf(Gt.faces.centroids);
if prm.pathK ~= 1                                       % higher permeability along the path
    c = Gt.cells.centroids;
    w = exp(-(c(:, 1) - prm.chanX).^2 / (2 * prm.pathW^2)) .* exp(-max(0, max(prm.chanY0 - c(:, 2), c(:, 2) - prm.chanY1)).^2 / (2 * prm.pathW^2));
    rock2D.perm = rock2D.perm .* (1 + (prm.pathK - 1) * w);
end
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

function u = modes(c, prm)
u = zeros(size(c, 1), 1);
for k = 1:numel(prm.rbfA)
    u = u + prm.rbfA(k) * exp(-((c(:, 1) - prm.rbfX(k)).^2 + (c(:, 2) - prm.rbfY(k)).^2) / (2 * prm.rbfS^2));
end
if ~isempty(prm.extraF) && prm.extraA ~= 0, u = u + prm.extraA * prm.extraF(c(:, 1), c(:, 2)); end
end
