import {visitComposition,ATTENTION} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
const ink='#27332e',muted='#626e62',paper='#eeeadd',serif='Instrument, Georgia, serif';
export function geographicPoint(place,box){
 if(!Number.isFinite(place.lon)||!Number.isFinite(place.lat)||Math.abs(place.lon)>180||Math.abs(place.lat)>90)return null;
 return{x:box.x+(place.lon+180)/360*box.w,y:box.y+(90-place.lat)/180*box.h};
}
export function relationCurve(a,b,bend=.55){
 const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1;
 return{a,b,control:{x:(a.x+b.x)/2-dy/length*Math.min(150,length*.3)*bend,y:(a.y+b.y)/2-dx/length*Math.min(150,length*.3)*bend}};
}
export function paintHybrid(c,o,data,{line,text,lines,boundedLines,referenceSheets,field}){
 const {D,R,S,E,A=null,visit=null}=data,W=2400,H=1700,composition=visitComposition(visit,A),lens=o.lens||composition.reading_lens||'open',process=composition.process_focus;
 const sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,{D,S,visit}),places=composition.places;
 c.save();c.fillStyle=paper;c.fillRect(0,0,W,H);
 // Sparse construction lines are part of the print, not a simulation or data texture.
 for(let x=95;x<=2305;x+=110.5)line(c,x,270,x,785,'#7d87731a',.7);
 for(const [x,y]of [[49,49],[2351,49],[49,1651],[2351,1651]]){line(c,x-10,y,x+10,y,muted,.7);line(c,x,y-10,x,y+10,muted,.7);}
 text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',95,85,16,undefined,ink);
 text(c,'A VISITOR-COMPOSED SPECULATIVE CARTOGRAPHY',1510,85,16,undefined,ink);
 text(c,'Elsewhere is part of here.',90,195,103,serif,ink);
 text(c,lens==='open'?'An open reading.':({energy:'Energy / its material trace.',labour:'Labour / those who keep looking.',residue:'Residue / a later life.'})[lens],1570,165,35,serif,muted);
 text(c,'01 / PLACES AND THE RELATIONS YOU DREW',95,246,15,undefined,ink);
 line(c,95,262,2305,262,ink,1);
 const box={x:120,y:285,w:1390,h:455},world=data.W||globalThis.window?.GG_WORLD||[];
 c.save();c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();
 for(let lat=-60;lat<=60;lat+=30){const y=geographicPoint({lon:0,lat},box).y;line(c,box.x,y,box.x+box.w,y,'#88917c44',.65);}
 for(let lon=-180;lon<=180;lon+=60){const x=geographicPoint({lon,lat:0},box).x;line(c,x,box.y,x,box.y+box.h,'#88917c44',.65);}
 for(const ring of world){if(ring.length<4||Math.max(...ring.map(p=>p[0]))-Math.min(...ring.map(p=>p[0]))>210)continue;
  c.beginPath();ring.forEach(([lon,lat],i)=>{const p=geographicPoint({lon,lat},box);if(p)(i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));});c.closePath();c.fillStyle='#75857324';c.fill();c.strokeStyle='#64755f99';c.lineWidth=.65;c.stroke();
 }
 // Each selected locator is copied from the archive. Curve bend is an authored mark.
 const positions=new Map(places.map(p=>[p.id,geographicPoint(p,box)]).filter(([,p])=>p));
 composition.relations.forEach((edge,i)=>{
  const a=positions.get(edge.from),b=positions.get(edge.to);if(!a||!b)return;
  const curve=relationCurve(a,b,o.relationBends?.[edge.from+'>'+edge.to]??o.relationBend??.55),key=places.find(p=>p.id===edge.from);
  c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(curve.control.x,curve.control.y,b.x,b.y);c.strokeStyle=ink;c.lineWidth=1.8;c.stroke();
  c.save();if(lens==='labour')c.setLineDash([3,8]);
  c.beginPath();c.moveTo(a.x,a.y+3);c.quadraticCurveTo(curve.control.x,curve.control.y+3,b.x,b.y+3);c.strokeStyle=key?.colour||ink;c.lineWidth=3;c.stroke();c.restore();
  if(lens==='residue'){c.save();c.globalAlpha=.35;c.beginPath();c.moveTo(a.x,a.y+11);c.quadraticCurveTo(curve.control.x,curve.control.y+11,b.x,b.y+11);c.strokeStyle=key?.colour||ink;c.lineWidth=1.5;c.stroke();c.restore();}
 });
 for(const p of places){const q=positions.get(p.id);if(!q)continue;c.beginPath();c.arc(q.x,q.y,9,0,Math.PI*2);c.fillStyle=p.colour;c.fill();c.strokeStyle=ink;c.lineWidth=1.2;c.stroke();
  const offset=(p.ordinal%4)*14,dx=p.ordinal%2?22:-28,dy=-20-offset;line(c,q.x,q.y,q.x+dx,q.y+dy,ink,.75);c.fillStyle=paper;c.beginPath();c.arc(q.x+dx,q.y+dy,11,0,Math.PI*2);c.fill();text(c,String(p.ordinal),q.x+dx-4,q.y+dy+4,11,undefined,ink);
 }
 c.restore();
 if(!world.length)text(c,'Coastline context unavailable / selected archive coordinates retained',120,775,13,undefined,muted);
 if(lens!=='open')text(c,'ATTENTION TO '+lens.toUpperCase(),1590,246,13,undefined,muted);
 if(process){
  const py=places.length>6?749:666;text(c,'A PROCESS YOU KEPT / '+process.toUpperCase(),1590,py,13,undefined,muted);
  ['Separate','Transport','Inject','Monitor'].forEach((name,i)=>{const x=1600+i*180,y=py+23;if(i<3)line(c,x,y,x+180,y,'#6a766366',1);c.beginPath();c.arc(x,y,name===process?7:4,0,Math.PI*2);c.fillStyle=name===process?ink:paper;c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();text(c,name,x-10,y+28,13,undefined,name===process?ink:muted);});
 }
 text(c,'EQUIRECTANGULAR DRAWING / ARCHIVAL LOCATORS',120,770,12,undefined,muted);
 text(c,'Lines compose a relation. They are not pipelines or measured carbon flows.',120,798,16,undefined,ink);
 // A numbered index avoids colliding labels in dense regions of the world drawing.
 text(c,places.length?places.length+' PLACES / '+composition.relations.length+' COMPOSED RELATIONS':'NO PLACES KEPT / NO RELATION ASSIGNED',1590,305,14,undefined,muted);
 const visible=places.slice(0,8),step=Math.min(53,390/Math.max(1,visible.length));
 visible.forEach((p,i)=>{const y=343+i*step;c.fillStyle=p.colour;c.fillRect(1590,y-20,29,29);text(c,String(p.ordinal),1598,y+1,14,undefined,ink);boundedLines(c,p.name,1635,y,650,1,22,26,serif);text(c,p.country||'Archive country unavailable',1635,y+22,12,undefined,muted);});
 if(places.length>8)text(c,'+'+(places.length-8)+' places retained in the geographic drawing and research record',1590,785,13,undefined,muted);
 if(!places.length)lines(c,'Select places in the globe to inscribe your own geography here.',1590,360,650,33,42,serif,muted);
 line(c,95,821,2305,821,ink,1);
 text(c,'02 / INTERPRETED GROUND',95,853,15,undefined,ink);text(c,'03 / A MODEL AND ITS LEARNED DOUBLE',1200,853,15,undefined,ink);
 text(c,o.referenceCount+' cut-paper references / '+Math.round(o.spread*100)+'% authored unfolding'+(composition.reference_layer_read?' / read '+composition.reference_layer_read:''),95,883,14,undefined,muted);
 text(c,o.family+' / '+(sample.family?.role||'UNEXPORTED')+' / '+o.time/3600+' MODEL HOURS'+(o.example?' / EXAMPLE':''),1200,883,14,undefined,muted);
 referenceSheets(c,R,o,{x:100,y:900,w:1010,h:370});
 line(c,1150,839,1150,1290,'#7f8a7777',.8);
 for(const [i,kind,label]of [[0,'computed','01  PHYSICS MODEL'],[1,'learned','02  MACHINE LEARNING'],[2,'error','03  DIFFERENCE']]){
  const x=1200+i*365;text(c,label,x,916,14,undefined,ink);
  if(sample.available)text(c,S.pointsFor(D,sample.frame,kind).length+' nonzero targets',x,938,11,undefined,muted);
  field(c,D,S,sample,kind,{x,y:950,w:335,h:300},kept,{floor:.32,radius:2.4});
  if(kept.available){const value=kind==='error'?kept.values_at_map_time.signed_error:kept.values_at_map_time[kind].value;text(c,'Target '+kept.target_id+' / '+(value===null||value===undefined?'unavailable':value===0?'0':value.toExponential(3)),x,1274,12,undefined,muted);}
 }
 text(c,'Representative mean depths / authored paper separation / no CO₂ mass',100,1292,13,undefined,muted);
 text(c,'Dimensionless targets / fixed log brightness / ○ ML lower · ● ML higher',1200,1292,13,undefined,muted);
 text(c,'Brightness and point count are not CO₂ density. No density (kg/m³) supplied.',1200,1311,10,undefined,muted);
 line(c,95,1316,2305,1316,ink,1);
 text(c,'TWO REGISTERS / NO VERIFIED SPATIAL ALIGNMENT BETWEEN THEM',95,1344,13,undefined,ink);
 boundedLines(c,o.question||'An unanswered question remains.',95,1406,1520,2,46,49,serif);
 if(o.response)boundedLines(c,'After looking: '+o.response,95,1528,1520,2,16,22);
 else if(ATTENTION[lens])text(c,ATTENTION[lens].title,95,1528,18,undefined,muted);
 c.fillStyle=ink;c.fillRect(1695,1365,610,190);
 text(c,'VOID / '+(composition.has_future_request?'YOUR 48 h REQUEST':'24 h / THE EXPERIMENT ENDS HERE'),1720,1400,15,undefined,paper);
 text(c,composition.has_future_request?'OUTSIDE_TRAINED_TIME_DOMAIN':'No later prediction supplied.',1720,1441,18,'monospace',paper);
 text(c,process?'KEPT PROCESS / '+process.toUpperCase():'A limit belongs to the image.',1720,1488,process?15:28,process?undefined:serif,paper);
 text(c,process?'A reading focus, not a model parameter.':'No future request recorded.',1720,1527,14,undefined,paper);
 // The process focus is a trace in the key, not an invented transported quantity.
 line(c,95,1576,2305,1576,ink,1);
 text(c,'Panagiotis Kalantzis / GeoLogo-Graphia: Boundary Conditions / 2026',95,1608,15,undefined,ink);
 text(c,'Conditional experiment / not a field forecast, risk map or storage certificate',1200,1608,14,undefined,muted);
 text(c,'The Sleipner Group / Equinor, Sleipner 2019 Benchmark Model, doi:10.11582/2020.00004. Adapted; no endorsement.',95,1636,13,undefined,muted);
 text(c,'Model '+D.source_model_sha256.slice(0,16)+'… / reference '+R.source_file_sha256.slice(0,16)+'…',1200,1636,13,'monospace',muted);
 text(c,'Dataset terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf',95,1658,11,undefined,muted);
 c.restore();
 return{places_drawn:positions.size,relations_drawn:composition.relations.filter(e=>positions.has(e.from)&&positions.has(e.to)).length};
}
