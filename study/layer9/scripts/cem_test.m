%CEM_TEST Score the direct calibration (final mean and best candidate)
% against the published maps and the seismic footprints, including 2008.
setenv('L9_RESULTS', ''); p = l9_paths(); evalc('S = l9_setup();'); A = S.cellArea; C = cem_setup();
q = load(fullfile(p.results, 'seismic_footprints.mat')); sv = q.out(~strcmp({q.out.processing}, 'p07') | [q.out.year] ~= 2001);
rc = fullfile(p.base, C.folder); H = load(fullfile(rc, 'cem_history.mat')); ng = C.ngen + 1;
iou = @(h, o) l9_metrics(double(h), double(o), A, 0.5).iou; yi = @(y) find(S.years == y);
R = struct(); lab = {'mean', 'best'};
for k = 1:2
    e = load(fullfile(rc, sprintf('eval_%02d_%02d.mat', ng, k))); h = double(e.h);
    R.([lab{k} '_published']) = [arrayfun(@(j) iou(h(:, yi(S.obsYears(j))) > 0.5, S.obsH(:, j) > 0.5), 1:4), iou(h(:, yi(2010)) > 0.5, S.outline2010)];
    R.([lab{k} '_seismic']) = arrayfun(@(j) iou(h(:, yi(sv(j).year)) > 0.5, sv(j).foot), 1:numel(sv));
    R.([lab{k} '_params']) = cell2struct(num2cell([e.th(1), exp(e.th(2)), e.th(3:end)]), [{'rho', 'kmult'}, C.names(3:end)], 2);
    R.([lab{k} '_J']) = e.J;
    R.([lab{k} '_area_ratio_published']) = arrayfun(@(j) sum(A(h(:, yi(S.obsYears(j))) > 0.5)) / sum(A(S.obsH(:, j) > 0.5)), 1:4);
end
R.seismic_years = [sv.year]; R.best_J_by_generation = [H.hist.best]; R.n_evaluations = numel(H.allJ);
disp(jsonencode(R, 'PrettyPrint', true));
fid = fopen(fullfile(rc, 'cem_summary.json'), 'w'); fprintf(fid, '%s', jsonencode(R, 'PrettyPrint', true)); fclose(fid);
