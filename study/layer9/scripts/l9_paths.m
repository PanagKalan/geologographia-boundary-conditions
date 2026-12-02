function p = l9_paths()
%L9_PATHS Folders of the Layer 9 study and MRST start-up.
p.base    = fileparts(fileparts(mfilename('fullpath')));
p.data    = fullfile(p.base, 'data');
p.results = fullfile(p.base, 'results');
r = getenv('L9_RESULTS');                     % optional: a second study writes to its own folder
if ~isempty(r), p.results = fullfile(p.base, r); end
if ~exist(p.results, 'dir'), mkdir(p.results); end
p.figures = fullfile(p.base, 'figures');
p.mrst    = fullfile(getenv('USERPROFILE'), 'Downloads', 'mrst-2026a', 'MRST-2026a');
if ~exist('mrstModule', 'file')
    run(fullfile(p.mrst, 'startup.m'));
end
mrstDataDirectory(p.data);
mrstModule add co2lab-ve co2lab-common ad-core ad-props deckformat coarsegrid upscaling incomp libgeometry
end
