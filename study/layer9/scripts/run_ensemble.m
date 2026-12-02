%RUN_ENSEMBLE Runs every design point not yet simulated; safe to restart.
p = l9_paths();
evalc('S = l9_setup();');
d = load(fullfile(p.results, 'ensemble_design.mat'));
rd = fullfile(p.results, 'runs'); if ~exist(rd, 'dir'), mkdir(rd); end
for i = 1:size(d.X, 1)
    f = fullfile(rd, sprintf('run_%03d.mat', i));
    if exist(f, 'file')
        r = load(f, 'ok'); if r.ok, continue; end
    end
    prm = cell2struct(num2cell(d.X(i, :)), d.names, 2);
    t = tic;
    try
        evalc('out = l9_run(S, prm);'); h = single(out.h); ok = true; msg = '';
    catch e
        h = []; ok = false; msg = e.message;
    end
    secs = toc(t);
    save(f, 'h', 'prm', 'ok', 'msg', 'secs');
    fid = fopen(fullfile(p.results, 'ensemble_log.txt'), 'a');
    fprintf(fid, '%s run %03d ok=%d %.0f s %s\n', datestr(now, 31), i, ok, secs, msg); fclose(fid);
end
fid = fopen(fullfile(p.results, 'ensemble_log.txt'), 'a'); fprintf(fid, 'DONE\n'); fclose(fid);
