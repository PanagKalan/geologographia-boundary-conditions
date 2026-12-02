function model = l9_gp(X, Y, nComp, maxEval)
%L9_GP PCA + Gaussian-process surrogate (no toolbox needed).
% X: n-by-d inputs, Y: n-by-p outputs (one map per row). The maps are
% reduced to nComp principal components; each component is a GP with a
% shared anisotropic squared-exponential kernel whose hyperparameters
% maximise the summed log marginal likelihood (Rasmussen & Williams 2006).
% maxEval (optional, default 1500) caps the hyperparameter search.
if nargin < 4, maxEval = 1500; end
model.mx = mean(X, 1); model.sx = std(X, 0, 1); model.sx(model.sx == 0) = 1;
Z = (X - model.mx) ./ model.sx;
model.my = mean(Y, 1);
[U, Sg, V] = svd(Y - model.my, 'econ');
nComp = min(nComp, size(U, 2));
model.V = V(:, 1:nComp); C = U(:, 1:nComp) * Sg(1:nComp, 1:nComp);
model.cs = std(C, 0, 1); model.cs(model.cs == 0) = 1; C = C ./ model.cs;
d = size(Z, 2);
f = @(t) -sum(arrayfun(@(k) lml(t, Z, C(:, k)), 1:nComp));
t0 = [zeros(1, d), 0, log(0.1)];
opt = optimset('Display', 'off', 'MaxFunEvals', maxEval, 'MaxIter', maxEval);
model.theta = fminsearch(f, t0, opt);
model.Z = Z; model.C = C;
[K, ~] = kern(model.theta, Z, Z);
K = K + exp(2 * model.theta(end)) * eye(size(Z, 1));
model.L = chol(K + 1e-8 * eye(size(K)), 'lower');
model.alpha = model.L' \ (model.L \ C);
model.predict = @(Xq) predict(model, Xq);
end

function y = predict(model, Xq)
Zq = (Xq - model.mx) ./ model.sx;
Ks = kern(model.theta, Zq, model.Z);
C = (Ks * model.alpha) .* model.cs;
y = C * model.V' + model.my;
end

function [K, r2] = kern(t, A, B)
d = size(A, 2); ell = exp(t(1:d)); sf2 = exp(2 * t(d + 1));
A = A ./ ell; B = B ./ ell;
r2 = max(sum(A.^2, 2) + sum(B.^2, 2)' - 2 * (A * B'), 0);
K = sf2 * exp(-0.5 * r2);
end

function v = lml(t, Z, c)
n = size(Z, 1);
K = kern(t, Z, Z) + (exp(2 * t(end)) + 1e-8) * eye(n);
[L, p] = chol(K, 'lower');
if p > 0, v = -1e10; return; end
a = L' \ (L \ c);
v = -0.5 * (c' * a) - sum(log(diag(L))) - 0.5 * n * log(2 * pi);
end
