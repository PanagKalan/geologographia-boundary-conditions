function E = l9_load_ensemble()
%L9_LOAD_ENSEMBLE Collect completed runs: E.X (n-by-5), E.H (cells-by-years-by-n).
p = l9_paths();
d = load(fullfile(p.results, 'ensemble_design.mat'));
f = dir(fullfile(p.results, 'runs', 'run_*.mat'));
ids = []; H = [];
for k = 1:numel(f)
    r = load(fullfile(f(k).folder, f(k).name));
    if ~r.ok, continue; end
    i = sscanf(f(k).name, 'run_%d.mat');
    ids(end + 1) = i; %#ok<AGROW>
    H = cat(3, H, double(r.h));
end
[ids, o] = sort(ids); E.H = H(:, :, o); E.ids = ids(:); E.X = d.X(ids, :); E.names = d.names;
E.isRef = E.ids == 1;
end
