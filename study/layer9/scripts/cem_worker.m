function cem_worker(id, nw)
%CEM_WORKER Evaluates the candidates of the direct calibration (version from
% L9_CEM) assigned to worker id (of nw), until the master writes cem_done.flag.
C = cem_setup(); setenv('L9_RESULTS', C.folder); p = l9_paths(); evalc('S = l9_setup();');
A = S.cellArea; jc = arrayfun(@(y) find(S.obsYears == y), C.cal); yc = arrayfun(@(y) find(S.years == y), C.cal);
while ~exist(fullfile(p.results, 'cem_done.flag'), 'file')
    g = dir(fullfile(p.results, 'gen_*.mat')); busy = false;
    for k = 1:numel(g)
        try, G = load(fullfile(g(k).folder, g(k).name)); catch, continue; end; gi = G.gen;
        for i = id:nw:size(G.cand, 1)
            f = fullfile(p.results, sprintf('eval_%02d_%02d.mat', gi, i));
            if exist(f, 'file'), continue; end
            busy = true; th = G.cand(i, :); t0 = tic;
            try
                evalc('out = l9_run(S, cem_prm(C, th));'); h = single(out.h);
                io = arrayfun(@(j) iouOf(out.h(:, yc(j)), S.obsH(:, jc(j)), A), 1:numel(jc)); J = mean(1 - io); ok = true;
                if ~isempty(C.penalty)                          % prior on density and plume area
                    simA = arrayfun(@(j) sum(A(out.h(:, yc(j)) > 0.5)), 1:numel(jc)); obsA = arrayfun(@(j) sum(A(S.obsH(:, jc(j)) > 0.5)), 1:numel(jc));
                    J = J + C.penalty(th, simA, obsA);
                end
            catch e
                h = []; io = nan(1, numel(jc)); J = Inf; ok = false; fprintf('%s\n', e.message);
            end
            secs = toc(t0); save(f, 'th', 'J', 'io', 'h', 'ok', 'secs');
        end
    end
    if ~busy, pause(5); end
end
end

function v = iouOf(h, o, A)
m = l9_metrics(h, o, A, 0.5); v = m.iou;
end
