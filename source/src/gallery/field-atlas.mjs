import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {careReading} from './critical-reading.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {targetDistribution} from './atlas-analysis.mjs';
import {fitPaperText} from './counterground.mjs';
import {azimuthalPoint,selectedGeographyScale} from './landscape-plate.mjs';
import {relationCurve} from './hybrid-cartography.mjs';
import {referenceHatch} from './reference-study.mjs';

export const FIELD_ATLAS_SCOPE='VISITOR_FIELD_ATLAS_OF_SEPARATE_EVIDENTIAL_REGISTERS';
const SERIF='Instrument, Georgia, serif',SANS='Manrope, Arial, sans-serif';
export const FIELD_ATLAS_THEMES=Object.freeze({
 paper:{paper:'#eeeadd',ink:'#253e39',muted:'#596e62',line:'#536b592e',coast:'#526d6070',land:'#788c7320',computed:'#9b4934',learned:'#277a75',reference:'#9d842d',zero:'#65746c',lower:'#367b9a',higher:'#b24b30'},
 night:{paper:'#080d10',ink:'#e2e8dd',muted:'#a6b5ad',line:'#9eafa826',coast:'#a5c9bd70',land:'#7da5a012',computed:'#e4e4d3',learned:'#6bd5cf',reference:'#dfba6d',zero:'#94a49f',lower:'#8bcce2',higher:'#efab83'}
});

export function fieldAtlasLayout(w,h,{print=false,count=0,emphasis='model'}={}){
 const portrait=w<700||w<1000&&h>w,m=portrait?Math.max(19,w*.045):Math.max(24,w*.029),fs=portrait?(w<700?15:22):Math.max(14,Math.min(20,w/90)),cols=portrait?(print?2:1):4,indexRow=portrait?(print?82:66):print?66:49,indexH=Math.max(indexRow,Math.ceil(count/cols)*indexRow),footerH=portrait?(w<700?380:print?282:280):print?230:53;
 if(portrait){
  const header=portrait&&w<700?48:60,questionH=w<700?232:258,relationH=w<700?165:172,reflectionH=w<700?202:190,gap=36,body=Math.max(620,h-header-questionH-relationH-reflectionH-indexH-footerH-gap*3-30),weights={atlas:.27,layers:.25,model:.48},primary=({relation:'atlas',ground:'layers',model:'model'})[emphasis]||'model';
  weights[primary]+=.08;for(const key of ['atlas','layers','model'])if(key!==primary)weights[key]-=.04;
  const order=primary==='model'?['model','atlas','layers']:primary==='layers'?['layers','atlas','model']:['atlas','layers','model'],regions={};let y=header+questionH;
  for(const key of order){const hh=body*weights[key];regions[key]={x:m,y,w:w-2*m,h:hh};y+=hh+gap;}
  const relation={x:m,y:y-10,w:w-2*m,h:relationH},reflection={x:m,y:relation.y+relation.h+12,w:w-2*m,h:reflectionH},index={x:m,y:reflection.y+reflection.h+12,w:w-2*m,h:indexH};
  return{width:w,height:h,margin:m,fs,portrait,short:false,...regions,inscription:{x:m,y:header,w:w-2*m,h:questionH-18},relation,reflection,index,footer:{x:m,y:h-footerH,w:w-2*m,h:footerH},cols,indexRow};
 }
 const short=h<560,head=short?43:print?65:45,questionH=short?0:print?168:90,relationH=short?0:print?72:50,bodyStart=head+questionH,bodyEnd=h-footerH-indexH-relationH-12,body=Math.max(130,bodyEnd-bodyStart),left=emphasis==='model'?.34:emphasis==='ground'?.34:.57,rightX=left*w+m,sideW=left*w-m*1.5,main={x:rightX,y:bodyStart,w:w-rightX-m,h:body};
 let atlas,layers,model;
 if(emphasis==='ground'){layers=main;atlas={x:m,y:bodyStart,w:sideW,h:body*.53};model={x:m,y:bodyStart+body*.55,w:sideW,h:body*.45};}
 else if(emphasis==='relation'){atlas={x:m,y:bodyStart,w:sideW,h:body*.98};layers={x:rightX,y:bodyStart,w:main.w,h:body*.40};model={x:rightX,y:bodyStart+body*.43,w:main.w,h:body*.57};}
 else{model=main;atlas={x:m,y:bodyStart,w:sideW,h:body*.57};layers={x:m,y:bodyStart+body*.60,w:sideW,h:body*.40};}
 const inscription=short?{x:m,y:head,w:w*.235-m,h:body*.60}:{x:m,y:head,w:w*.72,h:questionH-16};
 if(short){const questionW=w*.235,centre=w*.50;atlas={x:questionW,y:head,w:w*.26,h:body*.53};layers={x:questionW,y:head+body*.56,w:w*.26,h:body*.44};model={x:centre+m*.5,y:head,w:w-centre-m*1.5,h:body};}
 return{width:w,height:h,margin:m,fs,portrait,short,atlas,layers,model,inscription,relation:short?{x:m,y:head+body*.64,w:w*.235-m,h:body*.34}:{x:m,y:bodyEnd+8,w:w-2*m,h:relationH-8},reflection:print?{x:w*.75,y:head,w:w*.25-m,h:questionH-12}:null,index:{x:m,y:h-footerH-indexH,w:w-2*m,h:indexH},footer:{x:m,y:h-footerH,w:w-2*m,h:footerH},cols,indexRow};
}
function path(c,points,close=false){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(close)c.closePath();}
function themeDrawing(draw,t){return{...draw,text:(c,s,x,y,size,face,colour)=>draw.text(c,s,x,y,size,face,colour||t.ink),line:(c,x,y,xx,yy,colour,width)=>draw.line(c,x,y,xx,yy,colour||t.line,width)};}

export function paintFieldGeography(c,{A,W,composition,o,box,fs,draw,theme:t}){
 const centre=A.records.find(p=>/sleipner/i.test(p.name))||{lon:1.9,lat:58.4},r=Math.max(8,Math.min(box.w,box.h)*.46),cx=box.x+box.w*.5,cy=box.y+box.h*.5,scale=selectedGeographyScale(A,composition),project=p=>{const q=azimuthalPoint(p,centre);return q?{x:cx+q.x*r*scale,y:cy+q.y*r*scale}:null;};
 c.save();c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.clip();
 const curve=ps=>{c.beginPath();let previous=null;for(const p of ps){const q=project(p);if(!q){previous=null;continue;}if(previous&&Math.hypot(q.x-previous.x,q.y-previous.y)<r*.35)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);previous=q;}c.stroke();};
 c.strokeStyle=t.line;c.lineWidth=.6;for(let lat=-60;lat<=60;lat+=30)curve(Array.from({length:181},(_,i)=>({lon:-180+i*2,lat})));for(let lon=-180;lon<180;lon+=30)curve(Array.from({length:91},(_,i)=>({lon,lat:-90+i*2})));
 for(const ring of W||[]){const ps=ring.map(([lon,lat])=>project({lon,lat}));if(ps.some(p=>!p))continue;const contiguous=ps.every((p,i)=>!i||Math.hypot(p.x-ps[i-1].x,p.y-ps[i-1].y)<r*.35);path(c,ps,contiguous);if(contiguous){c.fillStyle=t.land;c.fill();}c.strokeStyle=t.coast;c.lineWidth=.65;c.stroke();}
 const selected=new Map(composition.places.map(p=>[p.id,p]));for(const p of A.records){if(selected.has(p.id))continue;const q=project(p);if(q){c.globalAlpha=.38;c.fillStyle=t.muted;c.fillRect(q.x-.6,q.y-.6,1.2,1.2);}}c.globalAlpha=1;c.restore();
 c.strokeStyle=t.line;c.lineWidth=.8;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
 const points=composition.places.map(p=>({...p,...project(p),selected:true})),curves=[],labels=[];
 for(const edge of composition.relations){const a=points.find(p=>p.id===edge.from),b=points.find(p=>p.id===edge.to);if(!a||!b)continue;const key=edge.from+'>'+edge.to,curve=relationCurve(a,b,o.relationBends?.[key]??o.relationBend??.55);c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(curve.control.x,curve.control.y,b.x,b.y);c.strokeStyle=a.colour;c.lineWidth=1.6;c.stroke();curves.push({...curve,key,from:a.id,to:b.id});}
 for(const p of points){c.fillStyle=p.colour;c.beginPath();c.arc(p.x,p.y,3.5,0,Math.PI*2);c.fill();let a=p.ordinal*2.4,q;for(let i=0;i<18;i++){q={x:p.x+Math.cos(a)*(12+i*.8),y:p.y+Math.sin(a)*(12+i*.8)};if(labels.every(v=>Math.hypot(v.x-q.x,v.y-q.y)>fs*1.6))break;a+=.6;}q.x=Math.max(box.x+fs,Math.min(box.x+box.w-fs,q.x));q.y=Math.max(box.y+fs,Math.min(box.y+box.h-fs,q.y));labels.push(q);draw.line(c,p.x,p.y,q.x,q.y,t.coast,.6);c.fillStyle=t.paper;c.beginPath();c.arc(q.x,q.y,fs*.64,0,Math.PI*2);c.fill();draw.text(c,String(p.ordinal),q.x-fs*.24,q.y+fs*.32,fs*.85,SANS,t.ink);}
 return{points,curves,scope:'APPROXIMATE_ARCHIVE_LOCATORS_WITH_VISITOR_AUTHORED_RELATIONS_NOT_CO2_FLOW'};
}
export function paintFieldGround(c,R,o,box,t,selected=null){
 const source=[...R.layers].sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl).slice(0,o.referenceCount),co=Math.cos(o.angle),si=Math.sin(o.angle),raw=([x,z],depth)=>({x:(x*co-z*si)*2,y:-(900-depth)*.018*(.7+o.spread*.6)+(x*si+z*co)*.56}),all=source.flatMap(l=>l.rings.flat().map(p=>raw(p,l.mean_depth_m_bsl))),xs=all.map(p=>p.x),ys=all.map(p=>p.y),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)],scale=Math.min((box.w-12)/(hi[0]-lo[0]||1),(box.h-8)/(hi[1]-lo[1]||1)),project=p=>({x:box.x+box.w*.5+(p.x-(lo[0]+hi[0])/2)*scale,y:box.y+box.h*.5+(p.y-(lo[1]+hi[1])/2)*scale}),polygons=[];
 c.save();for(const layer of [...source].reverse()){
  const chosen=layer.id===selected;c.beginPath();for(const ring of layer.rings){const ps=ring.map(p=>project(raw(p,layer.mean_depth_m_bsl)));ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();polygons.push({id:layer.id,points:ps});}c.fillStyle=chosen?t.reference+'25':t.land;c.fill('evenodd');c.strokeStyle=chosen?t.reference:t.coast;c.lineWidth=chosen?1.5:.85;c.stroke();
  c.globalAlpha=chosen?.42:.15;c.strokeStyle=chosen?t.reference:t.ink;c.lineWidth=.5;c.beginPath();for(const seg of referenceHatch(layer.rings,32).segments){const [a,b]=seg.map(p=>project(raw(p,layer.mean_depth_m_bsl)));c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);}c.stroke();c.globalAlpha=1;
 }c.restore();return{polygons,depths:source.map(l=>({id:l.id,mean_depth_m_bsl:l.mean_depth_m_bsl})),scope:'EXACT_INTERPRETED_RINGS_IN_AUTHORED_SECTION_DRAWING_NOT_VOLUME'};
}

function distributions(c,{D,S,sample,accounts,box,t,fs,draw}){
 const reports=accounts.map(([kind])=>({kind,...targetDistribution(D,S,sample,kind)})),max=Math.max(1,...reports.flatMap(r=>r.counts)),gap=15,cw=(box.w-gap*(reports.length-1))/reports.length;
 for(const [j,r]of reports.entries()){
  const x=box.x+j*(cw+gap),base=box.y+box.h-fs*1.5,barH=Math.max(8,box.h-fs*3.5);draw.text(c,accounts[j][1],x,box.y+fs,fs-1,SANS,t[r.kind]||t.ink);
  if(!r.available){draw.text(c,'Unavailable',x,base,fs-1,SANS,t.muted);continue;}
  const step=cw/r.counts.length;c.fillStyle=t[r.kind]||t.ink;for(const [i,n]of r.counts.entries())if(n)c.fillRect(x+i*step,base-n/max*barH,Math.max(.8,step-1),n/max*barH);
  draw.line(c,x,base,x+cw,base,t.line,.7);draw.text(c,r.positive+' / '+r.zero,x,base+fs+3,fs-2,SANS,t.muted);
 }return{reports,shared_count_max:max,scope:'COUNTS_AT_EXPORTED_POSITIONS_IN_FIXED_LOG_VALUE_BINS_NOT_MASS'};
}

export function paintFieldAtlas(c,o,data,{width:w,height:h,print=false},draw){
 if(![w,h].every(n=>Number.isFinite(n)&&n>0))throw Error('INVALID_FIELD_ATLAS_VIEWPORT');
 const {A,W,R,D,S,E,visit}=data,t=FIELD_ATLAS_THEMES[o.paperTone||'paper'],d=themeDrawing(draw,t),composition=visitComposition(visit,A),l=fieldAtlasLayout(w,h,{print,count:composition.places.length,emphasis:o.emphasis}),{margin:m,fs,portrait:p}=l,sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data),accounts=artworkAccounts(o.modelAccount||'comparison'),textReports=[],modelBoxes=[],targetPoints=[],markReports=[];
 c.save();c.fillStyle=t.paper;c.fillRect(0,0,w,h);
 if(p&&w<700){d.text(c,'GEOLOGO-GRAPHIA',m,24,fs-2,SANS,t.ink);d.text(c,'BOUNDARY CONDITIONS',m,42,fs-3,SANS,t.muted);}else d.text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',m,p?27:28,Math.max(11,fs-1),SANS,t.ink);
 if(!p)d.text(c,'PANAGIOTIS KALANTZIS / 2026',w-m-260,28,Math.max(10,fs-2),SANS,t.muted);
 const q=l.inscription;d.text(c,'GRAPHIA / '+(o.lens||composition.reading_lens||'open').toUpperCase()+(composition.process_focus?' · '+composition.process_focus.toUpperCase():''),q.x,q.y+fs,fs-2,SANS,t.muted);
 textReports.push({kind:'question',...fitPaperText(c,d,o.question||composition.question,{x:q.x,y:q.y+fs+14,w:q.w,h:q.h-fs-14},{size:p?(w<700?32:54):l.short?29:print?49:37,min:p?24:l.short?17:23,leading:1.09,face:SERIF,colour:t.ink})});
 const a=l.atlas;d.text(c,'GEO / ELSEWHERE',a.x,a.y+fs,fs-1,SANS,t.muted);const drawing=paintFieldGeography(c,{A,W,composition,o,box:{x:a.x,y:a.y+fs*1.8,w:a.w,h:a.h-fs*3.3},fs,draw:d,theme:t});d.text(c,'Archival locators / authored relations',a.x,a.y+a.h,fs-2,SANS,t.muted);
 const g=l.layers;d.text(c,'INTERPRETED / BENEATH SLEIPNER',g.x,g.y+fs,fs-1,SANS,t.muted);const ground=paintFieldGround(c,R,o,{x:g.x,y:g.y+fs*2,w:g.w,h:g.h-fs*4.5},t,composition.reference_layer_read);
 d.text(c,ground.depths.map(l=>l.id).join(' · '),g.x,g.y+g.h-fs,fs-2,SANS,t.muted);d.text(c,ground.depths[0].mean_depth_m_bsl.toFixed(1)+'–'+ground.depths.at(-1).mean_depth_m_bsl.toFixed(1)+(p&&w<700?' m bsl / mean depths':' m bsl / graphic unfolding'),g.x,g.y+g.h,fs-2,SANS,t.muted);
 const b=l.model,head=fs*(p&&w<700?4.2:3.1),legendH=l.short?58:p?110:print?114:63,distH=l.short?0:p?105:print?132:72,field={x:b.x+8,y:b.y+head,w:b.w-16,h:Math.max(35,b.h-head-legendH-distH)},ink=(o.inkSeparation??.4)*Math.min(25,b.w*.045),pose={yaw:o.fieldYaw??-.55,pitch:o.fieldPitch??.76,zoom:1,whole:false};
 d.text(c,'LOGOS / THE NUMERICAL IMAGE',b.x,b.y+fs,fs-1,SANS,t.muted);d.text(c,o.family+' / '+o.time/3600+' model h / '+(sample.family?.role||'UNEXPORTED')+(o.example&&!(p&&w<700)?' / CURATED EXAMPLE':''),b.x,b.y+fs*2.5,fs-1,SANS,t.muted);if(p&&w<700&&o.example)d.text(c,'CURATED EXAMPLE',b.x,b.y+fs*3.8,fs-2,SANS,t.muted);
 // Printed registration offsets are explicit graphic choices. All accounts
 // use the same camera, coordinate ordering and fixed source value scale.
 for(const [i,[kind]]of accounts.entries()){
  const shift=accounts.length>1?(i-(accounts.length-1)/2)*ink:0,box={...field,x:field.x+shift,y:field.y-shift*.25},report=carbonMarks(c,{D,S,sample,kind,box,kept,palette:t,pose},d);report.print_registration_offset_pixels=[shift,-shift*.25];markReports.push(report);modelBoxes.push({...box,kind});targetPoints.push(...report.targets);
 }
 const yy=field.y+field.h+fs*1.2;d.text(c,o.modelAccount==='error'?'○ ML lower / ● ML higher':p&&w<700?'One mark / one nonzero target':'One mark / one nonzero numerical target',b.x,yy,fs-1,SANS,t.muted);
 d.text(c,p&&w<700?'Log radius & opacity / grey: zero':'Fixed log radius & opacity / grey: present zero',b.x,yy+fs*1.45,fs-2,SANS,t.muted);
 if(!l.short){d.text(c,'0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / dimensionless'+(!p?' · graphic ink offsets':''),b.x,yy+fs*2.8,fs-2,SANS,t.muted);if(p||print)d.text(c,accounts.length>1?(p&&w<700?'Graphic offsets / fixed coordinates.':'Ink offsets are graphic. Coordinates and values stay fixed.'):(p&&w<700?'Exact positions / no interpolation.':'Exact exported positions. No interpolated surface.'),b.x,yy+fs*4.15,fs-2,SANS,t.muted);}
 else for(const [i,[kind,label]]of accounts.entries())d.text(c,label,b.x+i*b.w/accounts.length,yy+fs*2.9,fs-2,SANS,t[kind]||t.ink);
 if(distH)d.text(c,p&&w<700?'Log bins / counts: nonzero · zero':'Log-value bins / counts: nonzero · zero',b.x,b.y+b.h-distH+fs*.8,fs-2,SANS,t.muted);
 const distribution=distH?distributions(c,{D,S,sample,accounts,box:{x:b.x,y:b.y+b.h-distH+fs*1.5,w:b.w,h:distH-fs*1.5-6},t,fs,draw:d}):{reports:accounts.map(([kind])=>({kind,...targetDistribution(D,S,sample,kind)})),scope:'COUNTS_AVAILABLE_IN_EVIDENCE_AND_FULL_PRINT'};
 const r=l.relation;d.text(c,'YOUR RELATION',r.x,r.y+fs,fs-2,SANS,t.muted);textReports.push({kind:'relation',...fitPaperText(c,d,composition.relation_text||'No written relation has been kept.',{x:r.x,y:r.y+fs+6,w:r.w,h:r.h-fs-6},{size:p?fs+2:fs+1,min:11,face:SERIF,colour:t.ink,leading:1.25})});
 if(l.reflection){const f=l.reflection;d.text(c,'AFTER LOOKING',f.x,f.y+fs,fs-2,SANS,t.muted);textReports.push({kind:o.response?'response':'care-limit',...fitPaperText(c,d,o.response||careReading(o.care).outside,{x:f.x,y:f.y+fs+8,w:f.w,h:f.h-fs-8},{size:p?fs+1:fs-1,min:11,colour:t.muted,leading:1.4})});}
 for(const [i,place]of composition.places.entries()){
  const x=l.index.x+i%l.cols*l.index.w/l.cols,y=l.index.y+Math.floor(i/l.cols)*l.indexRow,cw=l.index.w/l.cols;c.fillStyle=place.colour;c.beginPath();c.arc(x+4,y+fs*.6,3,0,Math.PI*2);c.fill();d.text(c,String(place.ordinal).padStart(2,'0'),x+14,y+fs,fs-2,SANS,t.muted);
  const name=fitPaperText(c,d,place.name,{x:x+39,y,w:cw-49,h:l.indexRow-fs*1.5},{size:fs+(print?1:0),min:11,face:SERIF,colour:t.ink,leading:1.12});textReports.push({kind:'place',id:place.id,...name});d.text(c,place.country,x+39,y+name.height+fs+2,fs-2,SANS,t.muted);
 }
 if(!composition.places.length)d.text(c,'No places kept / an open geography',l.index.x,l.index.y+fs,fs,SANS,t.muted);
 const f=l.footer;d.line(c,m,f.y+3,w-m,f.y+3,t.line,.8);if(p&&w<700)textReports.push({kind:'closing-line',...fitPaperText(c,d,'What leaves our sight still occupies a place.',{x:m,y:f.y+9,w:w-2*m,h:48},{size:fs+5,min:17,face:SERIF,colour:t.ink,leading:1.1})});else d.text(c,'What leaves our sight still occupies a place.',m,f.y+fs+15,p?fs+5:l.short?18:28,SERIF,t.ink);
 const limit=composition.has_future_request?'VOID / 48 h requested. No supported image.':'VOID / Recorded fields end at 24 h. The later life of storage remains outside this experiment.';
 if(print||p){
  const notes=[limit,'Separate coordinates: geography, interpreted ground and numerical model.','The mesh is a drawing pattern. Relations are authored, not transport links.','TEST relative L1: simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'% · Model agreement, not field validation.','Panagiotis Kalantzis / 2026 · The Sleipner Group, Reference Dataset 2019 · Adapted material.'];
  if(print)notes.push('Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Complete values: evidence JSON');let y=f.y+fs*2.7+18;
  for(const note of notes){const rr=fitPaperText(c,d,note,{x:m,y,w:w-2*m,h:h-y-6},{size:p?fs-2:fs-2,min:10,leading:1.3,colour:t.muted});textReports.push({kind:'source',...rr});y+=rr.height+6;}
 }else{d.text(c,'Separate spatial accounts / visitor-authored montage',w*.62,f.y+fs+15,fs-2,SANS,t.muted);}
 c.restore();return{layout:l,drawing,modelBoxes,targetPoints,markReports,distributionReports:distribution.reports,groundPolygons:ground.polygons,reference_depths:ground.depths,textReports,print_index:composition.places.map(p=>({ordinal:p.ordinal,name:p.name,country:p.country,source_label:p.source_label})),scope:FIELD_ATLAS_SCOPE,revision:61,paper_tone:o.paperTone||'paper',emphasis:o.emphasis,model_account:o.modelAccount,source_values_changed:false,graphic_meaning:'EXACT_TARGET_IMPRINT_WITH_SEPARATE_INTERPRETED_FOOTPRINTS_AND_VISITOR_GEOGRAPHIC_RELATION_NOT_A_REGISTERED_CO2_FLOW_FIELD'};
}
