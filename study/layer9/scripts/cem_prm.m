function prm = cem_prm(C, th)
%CEM_PRM Simulator parameters for one candidate of a direct calibration.
if ~isempty(C.base)                                         % 'path': the aligned surface plus new terms
    b = C.baseTh; b(1:2) = th(1:2); b(end) = th(6); prm = cem_prm(C.base, b);
    prm.pathK = exp(th(3)); prm.pathW = th(4);
    prm.rbfA = [prm.rbfA, th(5)]; prm.rbfX = [prm.rbfX, C.eastX]; prm.rbfY = [prm.rbfY, C.eastY];
    return
end
prm = C.fixed; prm.rho = th(1); prm.kmult = exp(th(2)); prm.rbfA = th(3:2 + C.nm);
prm.rbfX = C.rbfX; prm.rbfY = C.rbfY; prm.rbfS = C.rbfS;
if C.useFoot, prm.extraA = th(3 + C.nm); prm.extraF = C.extraF; end
end
