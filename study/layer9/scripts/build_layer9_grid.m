%BUILD_LAYER9_GRID Layer 9 (Sand Wedge) of the Sleipner 2019 Benchmark Model
% as a vertical-equilibrium top-surface grid.
% Source: Equinor (2020), Sleipner 2019 Benchmark Model, doi:10.11582/2020.00004
% Layers of the benchmark grid (MRST model-io/sleipner): caprock k = 1-10,
% Sand Wedge L9 k = 11-31, Thick Shale k = 32-47.
p = l9_paths();
f = fullfile(p.data, 'Sleipner2019', 'Sleipner_Reference_Model_2019_Grid', 'data', 'Sleipner_Reference_Model.grdecl');
t0 = tic;
grdecl = readGRDECL(f);
lines = reshape(grdecl.COORD, 6, []); grdecl.COORD = lines(:); clear lines
fn = fopen(f); gr = readGRID(fn, fileparts(f), initializeDeck()); fclose(fn);
grdecl.MAPAXES = gr.GRID.MAPAXES; clear gr
coords = reshape(grdecl.COORD, 3, [])';
coords(:, 1:2) = mapAxes(coords(:, 1:2), grdecl.MAPAXES);
grdecl.COORD = reshape(coords', [], 1); clear coords
fprintf('Read grid in %.0f s; cartDims %s\n', toc(t0), mat2str(grdecl.cartDims));

L9 = cutGrdecl(grdecl, [1 grdecl.cartDims(1); 1 grdecl.cartDims(2); 11 31]);
clear grdecl
G = processGRDECL(L9);
if numel(G) > 1, [~, i] = max(arrayfun(@(g) g.cells.num, G)); G = G(i); end
G = computeGeometry(G);
rock = grdecl2Rock(L9, G.cells.indexMap);
rock.perm = convertFrom(rock.perm(:, 1), milli*darcy);
Gt = topSurfaceGrid(G);
rock2D = averageRock(rock, Gt);
fprintf('L9: %d cells, %d columns; porosity %.3f; permeability %.2f D\n', ...
    G.cells.num, Gt.cells.num, mean(rock.poro), mean(rock.perm)/darcy);
fprintf('Top depth: %.1f - %.1f m\n', min(Gt.cells.z), max(Gt.cells.z));
save(fullfile(p.data, 'layer9_grid.mat'), 'G', 'Gt', 'rock', 'rock2D', '-v7.3');
fprintf('Saved layer9_grid.mat (%.0f s total)\n', toc(t0));
