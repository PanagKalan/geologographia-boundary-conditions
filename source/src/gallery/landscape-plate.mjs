import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';

const paper='#eeeadd',ink='#293f3c',muted='#59695d',serif='Instrument, Georgia, serif';
const colours={computed:'#79412d',learned:'#3f6255',reference:'#636037',error:'#416574'};
// Spherical azimuthal equidistant projection. The archive locator is its centre;
// this display does not supply surveyed distances, wells or storage footprints.
export function azimuthalPoint(place,centre){
 if(![place.lon,place.lat,centre.lon,centre.lat].every(Number.isFinite))return null;
 const rad=Math.PI/180,phi=place.lat*rad,p0=centre.lat*rad,dl=(place.lon-centre.lon)*rad;
 const cos=Math.max(-1,Math.min(1,Math.sin(p0)*Math.sin(phi)+Math.cos(p0)*Math.cos(phi)*Math.cos(dl))),angle=Math.acos(cos);
 if(Math.PI-angle<1e-7)return null;
 const k=angle<1e-8?1:angle/Math.sin(angle);
 return{x:k*Math.cos(phi)*Math.sin(dl)/Math.PI,y:-k*(Math.cos(p0)*Math.sin(phi)-Math.sin(p0)*Math.cos(phi)*Math.cos(dl))/Math.PI};
}
export function palimpsestLayout(w,h,emphasis='model'){
 // Reserve real type space before placing the drawings. The title and question
 // used to share baselines with section labels and the credit on short screens.
 const phone=w<700||w<1000&&h/w>1.2,m=phone?Math.max(18,w*.035):Math.max(25,w*.028),head=phone?(w>700?165:126):h<600?108:174,foot=phone?(w>700?320:260):h<600?172:240,body=Math.max(100,h-head-foot);
 if(phone){const ah=body*.42,gh=body*.22,mh=body*.36;return{width:w,height:h,margin:m,portrait:true,atlas:{x:m,y:head,w:w-2*m,h:ah},layers:{x:m,y:head+ah,w:w-2*m,h:gh},model:{x:m,y:head+ah+gh,w:w-2*m,h:mh},inscription:{x:m,y:h-foot,w:w-2*m,h:foot-65}};}
 const tall=h/w>.85,left=w*(emphasis==='relation'?.55:emphasis==='ground'?.51:.45);
 return{width:w,height:h,margin:m,portrait:false,atlas:{x:m,y:head,w:left-m,h:body*.94},layers:{x:left*.50,y:head+body*.50,w:left*.56,h:body*.46},model:{x:left+w*.025,y:head,w:w-left-m-w*.025,h:body},inscription:{x:m,y:h-foot,w:w-2*m,h:foot-55}};
}
function path(c,ps){c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));}
export function selectedGeographyScale(A,composition){
 const centre=A.records.find(p=>/sleipner/i.test(p.name))||{lon:1.9,lat:58.4},extent=Math.max(.001,...composition.places.map(p=>{const q=azimuthalPoint(p,centre);return q?Math.hypot(q.x,q.y):1;}));
 return composition.places.length?Math.min(3.4,.84/extent):1;
}
function geographyLabels(points,box,fs){
 const pad=fs*.8,lo={x:box.x+pad,y:box.y+fs},hi={x:box.x+box.w-2*pad,y:Math.max(box.y+fs,box.y+box.h-27)},labels=[];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),grid=[];
 for(let y=lo.y;y<=hi.y+.01;y+=fs*1.65)for(let x=lo.x;x<=hi.x+.01;x+=fs*1.7)grid.push({x,y});
 for(const p of points){
  const nearby=[{x:p.x+8,y:p.y-8},{x:p.x-fs*1.5,y:p.y-8},{x:p.x+8,y:p.y+fs*1.5},{x:p.x-fs*1.5,y:p.y+fs*1.5}].map(q=>({x:clamp(q.x,lo.x,hi.x),y:clamp(q.y,lo.y,hi.y)}));
  const choices=[...nearby,...grid],score=q=>Math.hypot(q.x-p.x,q.y-p.y)+labels.reduce((n,a)=>n+(Math.abs(a.x-q.x)<fs*1.6&&Math.abs(a.y-q.y)<fs*1.5?10000:0),0),best=choices.sort((a,b)=>score(a)-score(b))[0];
  labels.push({...best,id:p.id,ordinal:p.ordinal,rect:{x:best.x-fs*.5,y:best.y-fs,w:fs*1.7,h:fs*1.5}});
 }return labels;
}
export function printGeography(c,{A,W,composition,o,box,fs,draw,viewScale=1}){
 const centre=A.records.find(p=>/sleipner/i.test(p.name))||{lon:1.9,lat:58.4},r=Math.max(12,Math.min(box.w*.49,(box.h-36)*.49)),cx=box.x+box.w*.5,cy=box.y+box.h*.5+5;
 const project=p=>{const q=azimuthalPoint(p,centre);return q?{x:cx+q.x*r*viewScale,y:cy+q.y*r*viewScale}:null;};
 c.save();c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.clip();
 // Fine graticule and coastlines belong to the geography, not the model.
 c.strokeStyle='#5069582b';c.lineWidth=.6;
 const curve=values=>{c.beginPath();let previous=null;for(const p of values){const q=project(p);if(!q){previous=null;continue;}if(previous&&Math.hypot(q.x-previous.x,q.y-previous.y)<r*.3)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);previous=q;}c.stroke();};
 for(let lon=-180;lon<180;lon+=30)curve(Array.from({length:91},(_,i)=>({lon,lat:-90+i*2})));
 for(let lat=-60;lat<=60;lat+=30)curve(Array.from({length:181},(_,i)=>({lon:-180+i*2,lat})));
 for(const ring of W||[]){const ps=ring.map(([lon,lat])=>project({lon,lat}));if(ps.some(p=>!p))continue;const contiguous=ps.every((p,i)=>!i||Math.hypot(p.x-ps[i-1].x,p.y-ps[i-1].y)<r*.3);path(c,ps);if(contiguous){c.closePath();c.fillStyle='#788a6c38';c.fill();}c.strokeStyle='#526c598a';c.lineWidth=.75;c.stroke();}
 const selected=new Map(composition.places.map(p=>[p.id,p]));
 for(const p of A.records){if(selected.has(p.id))continue;const q=project(p);if(q){c.fillStyle='#54705d88';c.beginPath();c.arc(q.x,q.y,1.4,0,Math.PI*2);c.fill();}}
 c.restore();c.strokeStyle='#4c665d66';c.lineWidth=.8;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
 const points=composition.places.flatMap(p=>{const q=project(p);return q?[{...p,...q,selected:true}]:[];}),byId=new Map(points.map(p=>[p.id,p])),curves=[];
 for(const edge of composition.relations){const a=byId.get(edge.from),b=byId.get(edge.to);if(!a||!b)continue;const key=edge.from+'>'+edge.to,bend=o.relationBends?.[key]??o.relationBend??.55,dx=b.x-a.x,dy=b.y-a.y,length=Math.max(1,Math.hypot(dx,dy)),lift=Math.min(r*.8,length*.55)*bend,control={x:(a.x+b.x)/2-dy/length*lift,y:(a.y+b.y)/2+dx/length*lift};
  c.save();c.strokeStyle=a.colour;c.lineWidth=2;if((o.lens||composition.reading_lens)==='labour')c.setLineDash([3,5]);c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(control.x,control.y,b.x,b.y);c.stroke();
  if((o.lens||composition.reading_lens)==='residue'){c.globalAlpha=.36;c.lineWidth=1;c.beginPath();c.moveTo(a.x,a.y+5);c.quadraticCurveTo(control.x,control.y+5,b.x,b.y+5);c.stroke();}c.restore();curves.push({a,b,control,key,...edge});
 }
 // Numbers sit beside the selected coordinates, without dark marker outlines.
 const labels=geographyLabels(points,box,fs);for(const [i,p]of points.entries()){const {x,y}=labels[i];c.fillStyle=p.colour;c.beginPath();c.arc(p.x,p.y,3.8,0,Math.PI*2);c.fill();c.strokeStyle=p.colour;c.lineWidth=.7;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x+4,y-4);c.stroke();c.fillStyle=paper;c.beginPath();c.arc(x+4,y-4,fs*.65,0,Math.PI*2);c.fill();draw.text(c,String(p.ordinal),x,y,fs,undefined,ink);}
 const q=project(centre);c.strokeStyle=muted;c.lineWidth=.8;c.beginPath();c.arc(q.x,q.y,4,0,Math.PI*2);c.stroke();draw.text(c,'SLEIPNER',cx-28,box.y+box.h-3,Math.max(10,fs-2),undefined,muted);
 return{points,curves,labels,box,centre:{lon:centre.lon,lat:centre.lat},projection:'SPHERICAL_AZIMUTHAL_EQUIDISTANT_CENTRED_ON_ARCHIVAL_SLEIPNER',magnification:viewScale};
}
export function engravedGround(c,R,o,b,fs,draw){
 const layers=[...R.layers].sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl).slice(0,o.referenceCount),co=Math.cos(o.angle),si=Math.sin(o.angle),raw=layers.map((l,j)=>({l,j,rings:l.rings.map(r=>r.map(([x,y])=>({x:x*co-y*si+j*o.spread*.17,y:(x*si+y*co)*.32+j*o.spread*.1+(l.mean_depth_m_bsl-900)*.0018})))})),all=raw.flatMap(l=>l.rings.flat()),xs=all.map(p=>p.x),ys=all.map(p=>p.y),lo={x:Math.min(...xs),y:Math.min(...ys)},hi={x:Math.max(...xs),y:Math.max(...ys)},scale=Math.min(b.w*.92/(hi.x-lo.x||1),Math.max(1,b.h-12)/(hi.y-lo.y||1));
 const point=p=>({x:b.x+b.w*.48+(p.x-(hi.x+lo.x)/2)*scale,y:b.y+b.h*.5+(p.y-(hi.y+lo.y)/2)*scale});
 for(const item of raw.slice().reverse())for(const ring of item.rings){const ps=ring.map(point);c.save();path(c,ps);c.closePath();c.fillStyle=item.j%2?'#e6e2d4':'#f1ede1';c.fill();c.clip();c.strokeStyle='#59665328';c.lineWidth=.65;for(let x=b.x-b.h;x<b.x+b.w+b.h;x+=6){c.beginPath();c.moveTo(x,b.y+b.h);c.lineTo(x+b.h,b.y);c.stroke();}c.restore();path(c,ps);c.closePath();c.strokeStyle='#425a4ac0';c.lineWidth=.85;c.stroke();}
 
 return layers.map(l=>({id:l.id,mean_depth_m_bsl:l.mean_depth_m_bsl}));
}
export function paintLandscapePlate(c,o,data,{width:w,height:full,print=false},draw){
 const {D,R,S,E,A,W,visit}=data,composition=visitComposition(visit,A),indexHeight=print?((w<1000?660:480)+(composition.relation_text?120:0)):0,h=full-indexHeight,l=palimpsestLayout(w,h,o.emphasis),phone=l.portrait,compact=!phone&&h<600,fs=phone?(w>700?18:13):w>1450?17:14,m=l.margin,sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data);
 c.save();c.fillStyle=paper;c.fillRect(0,0,w,full);
 draw.text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',m,phone?22:25,phone?10:fs-2,undefined,muted);
 const title=phone?(w>700?44:31):compact?34:Math.min(57,w*.035);
 if(compact)draw.text(c,'What leaves our sight still occupies a place.',m,67,title,serif,ink);
 else{draw.text(c,'What leaves our sight',m,phone?65:78,title,serif,ink);draw.text(c,'still occupies a place.',m,phone?96:78+title,title,serif,ink);}
 if(!phone&&!compact){draw.text(c,'A VISITOR-COMPOSED PALIMPSEST',w*.61,35,fs-2,undefined,muted);draw.text(c,(o.lens||composition.reading_lens||'open').toUpperCase()+' / '+(composition.process_focus||'HIDDEN LANDSCAPES').toUpperCase(),w*.61,62,fs-2,undefined,muted);}
 const a=l.atlas;draw.text(c,'GEO / DISTANT PLACES',a.x,a.y+13,fs-2,undefined,muted);
 const drawing=printGeography(c,{A,W,composition,o,box:{...a,y:a.y+16,h:a.h-16},fs,draw});
 const g=l.layers;const depths=engravedGround(c,R,o,{...g,h:Math.max(30,g.h-30)},fs,draw);
 draw.text(c,'Interpreted / 802–1034 m bsl',g.x,g.y+g.h-18,Math.max(10,fs-2),undefined,muted);draw.text(c,depths.map(l=>l.id).join(' / '),g.x,g.y+g.h-3,Math.max(10,fs-3),undefined,muted);
 const b=l.model,head=compact?40:48,tail=compact?70:78,boxes=[],targetPoints=[],markReports=[],list=artworkAccounts(o.modelAccount||'comparison');
 draw.text(c,'LOGOS / '+o.family+' / '+(sample.family?.role||'UNEXPORTED')+' / '+o.time/3600+' MODEL h'+(o.example?' / CURATED EXAMPLE':''),b.x,b.y+13,fs-2,undefined,muted);
 // A shared-camera overprint, with small declared ink registration offsets.
 // Every positive source value remains a mark; present zeros are still flecks.
 const bx={x:b.x,y:b.y+head,w:b.w,h:Math.max(24,b.h-head-tail)},shift=list.length>1?Math.min(10,b.w*.025):0;
 for(const [i,[kind,label]]of list.entries()){
  const offset=list.length>1?(i-1)*shift:0,box={...bx,x:bx.x+offset,y:bx.y-offset*.6};
  const report=carbonMarks(c,{D,S,sample,kind,box,kept},draw);report.print_registration_offset_pixels=[offset,-offset*.6];markReports.push(report);targetPoints.push(...report.targets);boxes.push({...box,kind});
  const xx=b.x+i*b.w/list.length;c.fillStyle=colours[kind];c.beginPath();c.arc(xx+4,b.y+33,3,0,Math.PI*2);c.fill();draw.text(c,label,xx+13,b.y+37,Math.max(10,fs-1),undefined,colours[kind]);
 }
 const legendY=b.y+b.h-tail+17;
 draw.text(c,o.modelAccount==='error'?'Hollow blue: ML lower / filled rust: ML higher':'One mark / one nonzero PV-weighted model target',b.x,legendY,Math.max(10,fs-1),undefined,muted);
 draw.text(c,'Value / radius & opacity / fixed log scale',b.x,legendY+fs+4,Math.max(10,fs-1),undefined,muted);
 if(!compact)draw.text(c,'0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / dimensionless',b.x,legendY+2*(fs+4),Math.max(10,fs-1),undefined,muted);
 const q=l.inscription;draw.line(c,m,q.y-6,w-m,q.y-6,'#53675470',.7);
 draw.text(c,'GRAPHIA / '+(o.lens||composition.reading_lens||'OPEN').toUpperCase()+' / A QUESTION TO CARRY',q.x,q.y+16,fs-2,undefined,muted);
 draw.boundedLines(c,o.question||composition.question,q.x,q.y+48,phone?q.w:q.w*.62,phone?3:compact?2:3,phone?27:compact?25:36,phone?30:compact?29:40,serif);
 if(!phone){const x=q.x+q.w*.67;draw.boundedLines(c,composition.relation_text||o.response||'The geographic relation, interpreted ground and model remain separate accounts. Their arrangement is speculative; no future field is invented.',x,q.y+30,q.w*.33,compact?3:4,fs-1,fs+5);}
 else if(composition.relation_text||o.response)draw.boundedLines(c,composition.relation_text||o.response,q.x,q.y+155,q.w,3,fs,fs+5);
 const footer=h-(phone?57:32);draw.text(c,'Panagiotis Kalantzis / 2026'+(phone?'':' · '+(composition.has_future_request?'48 h requested / unavailable.':'Recorded fields end at 24 h.')),m,footer,phone?10:fs-2,undefined,muted);
 if(phone){draw.text(c,composition.has_future_request?'48 h requested / unavailable.':'Recorded fields end at 24 h.',m,footer+14,10,undefined,muted);draw.boundedLines(c,'Separate spatial registers. Authored relations, not CO₂ routes. Model overprint offsets are graphic.',m,footer+29,w-2*m,2,9,12);}else draw.text(c,'Separate spatial registers / authored relations, not CO₂ routes. Model overprint offsets are graphic.',m,footer+19,fs-3,undefined,muted);
 if(print){
  const y=h+27,cols=w<1000?2:4,gap=24,cw=(w-2*m-gap*(cols-1))/cols;draw.line(c,m,y-6,w-m,y-6,'#53675470',.7);draw.text(c,'THE NEGATIVE ATLAS / SELECTED PLACES AND ARCHIVE DATES',m,y+20,fs,undefined,muted);
  if(composition.relation_text)draw.boundedLines(c,composition.relation_text,m,y+58,w-2*m,w<1000?3:2,fs+5,fs+10,serif);
  const relationSpace=composition.relation_text?(w<1000?112:82):0;
  for(const [i,p]of composition.places.entries()){const x=m+(i%cols)*(cw+gap),yy=y+58+relationSpace+Math.floor(i/cols)*77;c.fillStyle=p.colour;c.beginPath();c.arc(x+4,yy-4,4,0,Math.PI*2);c.fill();draw.text(c,String(p.ordinal),x+15,yy,fs,undefined,ink);draw.boundedLines(c,p.name,x+39,yy,cw-39,2,fs+3,fs+6,serif);draw.text(c,p.country+' / '+p.source_label,x+39,yy+43,fs-3,undefined,muted);}
  if(o.response)draw.boundedLines(c,'After looking: '+o.response,m,y+65+relationSpace+Math.ceil(composition.places.length/cols)*77,w-2*m,4,fs,fs+6);
  const sy=full-92;draw.text(c,'Sleipner-centred spherical azimuthal equidistant geography / approximate archival locators.',m,sy,fs-3,undefined,muted);
  draw.text(c,'The Sleipner Group, Reference Dataset 2019 · Adapted · Ground/model registration unverified.',m,sy+22,fs-3,undefined,muted);
  draw.text(c,'TEST relative L1: simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'%. Model agreement, not field validation.',m,sy+44,fs-3,undefined,muted);
  draw.text(c,'Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Complete values and provenance: evidence JSON.',m,sy+66,fs-4,undefined,muted);
 }
 c.restore();return{layout:l,drawing,modelBoxes:boxes,targetPoints,markReports,reference_depths:depths,scope:'VISITOR_COMPOSED_GEOGRAPHIC_GEOLOGICAL_PALIMPSEST',emphasis:o.emphasis,model_account:o.modelAccount,source_values_changed:false,graphic_meaning:'SEPARATE_SPATIAL_ACCOUNTS_WITH_DECLARED_GRAPHIC_INK_REGISTRATION_NOT_CO2_MASS_FLOW_OR_FUTURE'};
}
