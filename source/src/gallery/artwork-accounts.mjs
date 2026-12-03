// The accounts a sheet can show, now of Layer 9: the seismic footprint (interpreted),
// the calibrated simulation (computed) and the 2006 footprint carried forward.
export const artworkAccounts=account=>account==='computed'?[['computed','SEISMIC FOOTPRINT']]:account==='learned'?[['learned','SIMULATION']]:account==='reference'?[['reference','THE 2006 MAP']]:account==='error'?[['learned','SIMULATION']]:[['computed','FOOTPRINT'],['learned','SIMULATION'],['reference','2006 MAP']];
