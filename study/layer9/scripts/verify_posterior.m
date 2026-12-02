%VERIFY_POSTERIOR Re-run the 10 best surrogate-posterior samples with the
% simulator and score their 2010 maps. Run in the background:
%   matlab -batch "cd('<scripts>'); verify_posterior"
p = l9_paths(); evalc('S = l9_setup();'); c = load(fullfile(p.results, 'posterior_check.mat'));
names = {'rho', 'kmult', 'pmult', 'relief', 'qmult'}; A = S.cellArea; thr = 0.5;
H = zeros(S.Gt.cells.num, numel(S.years), size(c.check, 1)); iou = nan(size(c.check, 1), 5);
for i = 1:size(c.check, 1)
    prm = cell2struct(num2cell(c.check(i, :)), names, 2);
    try
        evalc('out = l9_run(S, prm);'); H(:, :, i) = out.h;
        for j = 1:4, m = l9_metrics(out.h(:, S.years == S.obsYears(j)), S.obsH(:, j), A, thr); iou(i, j) = m.iou; end
        m = l9_metrics(out.h(:, S.years == 2010), double(S.outline2010), A, thr); iou(i, 5) = m.iou;
    catch e
        fprintf('sample %d failed: %s\n', i, e.message);
    end
end
save(fullfile(p.results, 'posterior_verified.mat'), 'H', 'iou');
fid = fopen(fullfile(p.results, 'ensemble_log.txt'), 'a'); fprintf(fid, '%s posterior verification DONE\n', datestr(now, 31)); fclose(fid);
