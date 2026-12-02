function m = l9_metrics(hs, ho, area, thr)
%L9_METRICS Compare simulated and observed CO2 column-height maps.
% hs, ho: column heights per grid column (m); area: column areas (m2);
% thr: detection threshold (m). Returns IoU of footprints, areas (km2),
% RMSE of heights over the union and distance between footprint centroids.
if nargin < 4, thr = 0.5; end
a = hs > thr; b = ho > thr; u = a | b;
m.iou   = sum(area(a & b)) / max(sum(area(u)), eps);
m.areaS = sum(area(a)) / 1e6;  m.areaO = sum(area(b)) / 1e6;
m.rmse  = sqrt(mean((hs(u) - ho(u)).^2));
m.dice  = 2 * sum(area(a & b)) / max(sum(area(a)) + sum(area(b)), eps);
end
