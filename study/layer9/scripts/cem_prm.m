function prm = cem_prm(C, th)
%CEM_PRM Simulator parameters for one candidate of the direct calibration.
prm = C.fixed; prm.rho = th(1); prm.kmult = exp(th(2)); prm.rbfA = th(3:end);
prm.rbfX = C.rbfX; prm.rbfY = C.rbfY; prm.rbfS = C.rbfS;
end
