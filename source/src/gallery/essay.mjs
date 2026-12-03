// Curatorial attention, never a new numerical input.
// one navigation in visiting order. Each entry belongs to one act; the acts head the groups.
export const MOVEMENTS=Object.freeze([
 {id:'surface',act:'geo',name:'Hidden infrastructure',short:'Surface',verb:'Hidden infrastructure and carbon capture and storage',icon:'cutaway'},
 {id:'elsewhere',act:'geo',name:'World archive',short:'Archive',verb:'The world archive of carbon infrastructure',icon:'globe'},
 {id:'ground',act:'geo',name:'Below Sleipner',short:'Descent',verb:'Below the sea at Sleipner',icon:'pore'},
 {id:'outlines',act:'logos',name:'Outlines',short:'Outlines',verb:'The nine interpreted outlines',icon:'plan'},
 {id:'accounts',act:'logos',name:'Models',short:'Models',verb:'The computer model, machine learning, the recorded test and the field test',icon:'compare'},
 {id:'closure',act:'void',name:'After closure',short:'Closure',verb:'What remains when the installation closes',icon:'time'},
 {id:'sheet',act:'graphia',name:'Your map',short:'Map',verb:'Make your map',icon:'sheet'}
]);
export const movementRoute=i=>['opening','atlas','passage','layers','model','coda','ending'][i]||'opening';
export const movementFor=s=>s.route==='opening'?(s.score.chapter===3?5:s.score.chapter>=5?1:0):({atlas:1,passage:2,layers:3,model:4,evaluation:4,ending:6})[s.route]??0;
export function evidenceMargin(s,reading,{R,E,D}){
 const focus=reading.focus,route=s.route;
 if(route==='opening')return s.score.chapter===4?{kind:'A DRAWING OF THE PROCESS',fact:'Natural gas → CO₂ removed → porous rock',limit:'The equipment and connections are schematic. The symbols do not measure flow.',action:'scene',label:'Sources for this process'}:{kind:'A DRAWING, NOT A REAL SITE',fact:s.score.chapter===3?'The platform is removed; the well and the stored CO₂ remain.':'A service used in the city depends on infrastructure elsewhere.',limit:'These drawings have no real location or measured depth.',action:'scene',label:'About this drawing'};
 if(route==='atlas')return{kind:'DATED RECORDS',fact:s.score.thread.length+' of 54 records in your connection',limit:'Locations are approximate and source dates vary. Your connection is your own reading.',action:'record',label:'Read the selected record'};
 if(['passage','layers'].includes(route)){
  const depths=R.layers.map(p=>p.mean_depth_m_bsl),range=Math.min(...depths).toFixed(1)+'–'+Math.max(...depths).toFixed(1)+' m below sea level';
  return{kind:'INTERPRETED OUTLINES',fact:focus==='labour'?'9 outlines / the 2010 plume':range,limit:focus==='residue'?'An outline does not give tonnes or prove permanence.':'Representative average depths. Not matched to the computer model.',action:focus==='residue'?'mass':focus==='labour'?'transformations':'scene',label:focus==='residue'?'Ask this outline for tonnes':focus==='labour'?'How this image was made':'Sources for the depths'};
 }
 if(route==='evaluation'&&s.evaluationPage==='field')return{kind:'THE FIELD TEST',fact:focus==='labour'?'Footprints picked from six surveys / four calibrations':focus==='residue'?'1999–2010 / Layer 9 only':focus==='energy'?'An area of CO₂ is not an energy balance':'Seismic footprints / a simulation calibrated on 2001–2006',limit:focus==='residue'?'Nothing after 2010 is shown. Missing is not zero.':focus==='energy'?'The energy used to separate, transport and inject CO₂ is not in these numbers.':'The 2008 and 2010 surveys were not used in the calibration. A footprint gives an area, not an amount.',action:'methods',label:'Read the model evidence'};
 if(['model','evaluation'].includes(route))return{kind:'THE COMPUTER MODEL',fact:focus==='labour'?'5 training / 2 validation / 2 test cases':focus==='residue'?'0–24 hours / five saved frames':focus==='energy'?'Gas in pore space is not an energy balance':'Three accounts / the same model cells',limit:focus==='labour'?'Training and choosing the model are part of the account. Working conditions are not.':focus==='residue'?'The model has no results after 24 hours. Missing is not zero.':focus==='energy'?'The energy used to separate, transport and inject CO₂ is not in these numbers.':'The calculation, ML and the simpler estimate use the same model cells. None is checked against field measurements.',action:focus==='residue'&&s.score.committed?'future':'methods',label:focus==='residue'&&s.score.committed?'Ask for 48 hours':'Read the model evidence',points:s.score.committed?'One mark = one model cell with gas. Brightness = its model value, on a fixed log scale. Small squares mark the cell positions.':null,value_maximum:D.scales.value_maximum};
 return{kind:'A QUESTION TO CARRY',fact:reading.returning,limit:reading.limit,action:'compose',label:'Make your map'};
}
export const FRAMEWORK=Object.freeze({
 geo:{title:'GEO / the ground',body:'The physical places: everyday infrastructure, the archive of carbon projects and the rock beneath Sleipner where CO₂ is stored. These are the hidden landscapes the visit follows.',label:'Go below Sleipner'},
 logos:{title:'LOGOS / how we know it',body:'How the hidden ground becomes known: interpreted outlines, seismic surveys, computer models and machine learning. Each has its own limits. A convincing image is still an account made under conditions.',label:'Read about the model'},
 graphia:{title:'GRAPHIA / how we draw it',body:'Drawing and mapping make the hidden landscape visible. At the end you compose your own map from the places, the outlines and the model you followed. Your connections are your reading, not mapped pipelines.',label:'Make your map'},
 void:{title:'VOID / where the evidence stops',body:'What the evidence cannot show stays visible as a gap. The model stops at 24 hours. An outline does not give an amount in tonnes. A missing value is not zero.',label:'Ask beyond 24 hours'}
});
