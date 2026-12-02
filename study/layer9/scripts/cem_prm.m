function prm = cem_prm(C, th)
%CEM_PRM Simulator parameters for one candidate of a direct calibration.
prm = C.fixed; prm.rho = th(1); prm.kmult = exp(th(2)); prm.rbfA = th(3:2 + C.nm);
prm.rbfX = C.rbfX; prm.rbfY = C.rbfY; prm.rbfS = C.rbfS;
if C.useFoot, prm.extraA = th(3 + C.nm); prm.extraF = C.extraF; end
end
