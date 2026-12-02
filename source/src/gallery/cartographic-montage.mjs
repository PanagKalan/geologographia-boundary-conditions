import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {paintFieldGeography,paintFieldGround,FIELD_ATLAS_THEMES} from './field-atlas.mjs';
import {targetDistribution} from './atlas-analysis.mjs';
import {fitPaperText} from './counterground.mjs';
import {careReading} from './critical-reading.mjs';

export const MONTAGE_SCOPE='VISITOR_AUTHORED_CARTOGRAPHIC_MONTAGE_OF_SEPARATE_ACCOUNTS';
const SANS='Manrope, Arial, sans-serif',SERIF='Instrument, Georgia, serif';

export function montageLayout(w,h,{print=false,count=0,emphasis='model',overlap=.55,words=false,response=false}={}){
 const portrait=w<700||w<1000&&h>w,m=portrait?Math.max(20,w*.045):Math.max(26,w*.033),small=portrait&&w<700,fs=small?14:portrait?21:Math.max(14,Math.min(19,w/96)),short=!portrait&&h<560;
 const header=small?245:portrait?270:short?52:print?(response?335:240):156,foot=small?335:portrait?310:print?225:short?44:62,cols=portrait?(print?2:1):4,row=portrait?(print?82:70):print?72:short?50:52,indexH=Math.max(row,Math.ceil(count/cols)*row),legendH=small?205:portrait?330:short?80:print?155:96,wordsH=portrait?(words?130:0)+(response?145:64)+28:0;
 const bodyEnd=h-foot-indexH-legendH-wordsH-12,body={x:m,y:header,w:w-2*m,h:Math.max(small?465:90,bodyEnd-header)},k=Math.max(0,Math.min(1,overlap)),focus=emphasis;
 let atlas,layers,model;
 if(portrait){
  atlas={x:m-body.w*.02,y:header+12,w:body.w*(focus==='relation'?.98:.84),h:Math.min(body.w*(focus==='relation'?1.05:.94),body.h*.56)};
  model={x:m+body.w*(.15-k*.09),y:header+body.h*(focus==='model'?.16:.28),w:body.w*(focus==='model'?.91:.82),h:body.h*(focus==='model'?.69:.57)};
  layers={x:m-body.w*.01,y:header+body.h*(.57-k*.05),w:body.w*(focus==='ground'?1:.86),h:body.h*(focus==='ground'?.51:.43)};
 }else{
  atlas={x:m-body.w*.035,y:header-body.h*.035,w:body.w*(focus==='relation'?.65:.57),h:body.h*(focus==='relation'?1.14:1.04)};
  model={x:m+body.w*(.44-k*.14),y:header-body.h*.025,w:body.w*(focus==='model'?.72:.65),h:body.h*(focus==='model'?1.02:.91)};
  layers={x:m+body.w*(.17+k*.10),y:header+body.h*(.39-k*.05),w:body.w*(focus==='ground'?.69:.59),h:body.h*(focus==='ground'?.66:.60)};
 }
 if(short){atlas={x:w*.23,y:header,w:w*.36,h:body.h*.94};model={x:w*.49,y:header,w:w*.48,h:body.h*.94};layers={x:w*.35,y:header+body.h*.37,w:w*.39,h:body.h*.62};}
 const inscription={x:m,y:small?62:48,w:portrait?body.w:body.w*(short?.20:.66),h:short?body.h*.82:header-(small?77:64)},relation=portrait?{x:m,y:bodyEnd+legendH+12,w:body.w,h:words?130:0}:{x:w*.735,y:short?4:55,w:w*.265-m,h:short?90:print&&response?135:header-66},reflection=portrait?{x:m,y:relation.y+relation.h+12,w:body.w,h:response?145:64}:print?{x:w*.735,y:215,w:w*.265-m,h:115}:null;
 return{width:w,height:h,margin:m,fs,portrait,small,short,body,atlas,layers,model,inscription,relation,reflection,legend:{x:m,y:bodyEnd+10,w:body.w,h:legendH-12},index:{x:m,y:h-foot-indexH,w:body.w,h:indexH},footer:{x:m,y:h-foot,w:body.w,h:foot},cols,row};
}

function label(c,d,text,x,y,fs,t,colour=t.muted){d.text(c,text,x,y,fs,SANS,colour);}
function seam(c,points,colour,width=1){c.beginPath();c.moveTo(points[0].x,points[0].y);c.bezierCurveTo(points[1].x,points[1].y,points[2].x,points[2].y,points[3].x,points[3].y);c.strokeStyle=colour;c.lineWidth=width;c.stroke();}

export function paintCartographicMontage(c,o,data,{width:w,height:h,print=false},draw){
 if(![w,h].every(n=>Number.isFinite(n)&&n>0))throw Error('INVALID_MONTAGE_VIEWPORT');
 const {D,S,R,E,A,W,visit}=data,composition=visitComposition(visit,A),t=FIELD_ATLAS_THEMES[o.paperTone||'paper'],relation=composition.relation_text||'',response=o.response||'',l=montageLayout(w,h,{print,count:composition.places.length,emphasis:o.emphasis,overlap:o.montageOverlap??.55,words:!!relation,response:!!response}),{margin:m,fs,portrait:p,small}=l;
 const d={...draw,text:(ctx,s,x,y,size,face,colour)=>draw.text(ctx,s,x,y,size,face,colour||t.ink)},reports=[],kept=cartographicPoint(o,data),sample=S.sample(D,o.family,o.time),accounts=artworkAccounts(o.modelAccount||'comparison'),modelBoxes=[],targetPoints=[],markReports=[];
 c.save();c.fillStyle=t.paper;c.fillRect(0,0,w,h);
 if(small){label(c,d,'GEOLOGO-GRAPHIA',m,24,12,t,t.ink);label(c,d,'BOUNDARY CONDITIONS',m,42,11,t);}else{label(c,d,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',m,26,fs-2,t,t.ink);if(!l.short)label(c,d,'PANAGIOTIS KALANTZIS / 2026',w-m-238,26,fs-3,t);}
 label(c,d,(o.lens||composition.reading_lens||'open').toUpperCase()+' / A CARTOGRAPHY OF THE VISIT',l.inscription.x,l.inscription.y+fs,fs-2,t);
 reports.push({kind:'question',...fitPaperText(c,d,o.question||composition.question,{x:l.inscription.x,y:l.inscription.y+fs+12,w:l.inscription.w,h:l.inscription.h-fs-12},{size:small?31:p?48:l.short?30:print?48:39,min:small?22:p?26:l.short?16:24,face:SERIF,leading:1.08,colour:t.ink})});

 // Three source drawings share the paper. Their coordinates do not share a CRS.
 const a=l.atlas;const geography=paintFieldGeography(c,{A,W,composition,o,box:a,fs,draw:d,theme:{...t,coast:o.paperTone==='night'?'#a5c9bdb0':'#355c49b0',land:o.paperTone==='night'?'#7da5a023':'#788c732a'}});
 const ground=paintFieldGround(c,R,o,l.layers,{...t,coast:o.paperTone==='night'?'#a5c9bdb0':'#466f58bb'},composition.reference_layer_read);
 const ink=(o.inkSeparation??.4)*Math.min(28,l.model.w*.05),pose={yaw:o.fieldYaw??-.55,pitch:o.fieldPitch??.76,zoom:1,whole:false};
 for(const [i,[kind]]of accounts.entries()){
  const shift=accounts.length>1?(i-(accounts.length-1)/2)*ink:0,box={...l.model,x:l.model.x+shift,y:l.model.y-shift*.25};
  const r=carbonMarks(c,{D,S,sample,kind,box,kept,palette:{...t,computed:o.paperTone==='night'?'#eeeadd':'#853d2b',learned:o.paperTone==='night'?'#6bd5cf':'#126e68',reference:o.paperTone==='night'?'#dfba6d':'#8a7020'},pose},d);r.print_registration_offset_pixels=[shift,-shift*.25];markReports.push(r);targetPoints.push(...r.targets);modelBoxes.push({...box,kind});
 }
 // A visitor-authored bridge joins drawings on paper, never sites or carbon flows.
 const bridges=[];if(geography.points.length>1){
  const start=geography.points.at(-1),g={x:l.layers.x+l.layers.w*.42,y:l.layers.y+l.layers.h*.55},end={x:l.model.x+l.model.w*.62,y:l.model.y+l.model.h*.76},colour=start.colour;
  c.save();c.globalAlpha=.48;c.setLineDash((o.lens||composition.reading_lens)==='labour'?[3,5]:(o.lens||composition.reading_lens)==='residue'?[1,5]:[]);
  for(const ps of [[start,{x:g.x-w*.11,y:start.y},{x:g.x-w*.12,y:g.y},g],[g,{x:g.x+w*.09,y:g.y+h*.05},{x:end.x-w*.1,y:end.y+h*.045},end]]){seam(c,ps,colour,print?1.6:1);bridges.push(ps);}
  c.restore();
 }
 const selected=ground.depths.find(v=>v.id===composition.reference_layer_read),sourceCaptions=[
  {title:'01 / GEO',text:composition.places.length+' archival '+(composition.places.length===1?'place':'places')+' / authored relations'},
  {title:'02 / INTERPRETED',text:(selected?selected.id+' · '+selected.mean_depth_m_bsl.toFixed(1)+' m bsl / ':o.referenceCount+' outlines / ')+'representative depths'},
  {title:'03 / LOGOS',text:o.family+' / '+o.time/3600+' model h / '+(sample.family?.role||'UNEXPORTED')+(o.example?' / supplied example':'')}
 ];
 const legend=l.legend,cw=p?legend.w:legend.w/3;
 for(const [i,v]of sourceCaptions.entries()){
  const x=p?legend.x:legend.x+i*cw,y=legend.y+(p?i*Math.max(42,fs*3.6):0);label(c,d,v.title,x,y+fs,fs-2,t,t.ink);
  reports.push({kind:'account-caption',...fitPaperText(c,d,v.text,{x,y:y+fs+5,w:cw-(p?0:22),h:p?28:30},{size:fs-2,min:11,leading:1.2,colour:t.muted})});
 }
 const ky=legend.y+(p?Math.max(142,fs*10.8+8):l.short?48:59),font=small?12:fs-2;
 label(c,d,o.modelAccount==='error'?'Hollow blue: ML lower. Filled warm: ML higher.':l.short?'Fixed log radius & opacity / grey: zero':'Radius & opacity: fixed log value. Grey: present zero.',legend.x,ky,font,t);
 const scale=(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3);label(c,d,'0–'+scale+' / dimensionless',legend.x,ky+font*1.5,font,t);
 {let x=p?legend.x:legend.x+legend.w*.57;const yy=p?ky+font*3:ky;for(const [kind,name]of accounts){label(c,d,name,x,yy,font,t,t[kind]||t.ink);x+=p?legend.w/accounts.length:legend.w*.14;}}
 if(relation){label(c,d,'YOUR RELATION',l.relation.x,l.relation.y+fs,fs-2,t);reports.push({kind:'relation',...fitPaperText(c,d,relation,{x:l.relation.x,y:l.relation.y+fs+10,w:l.relation.w,h:l.relation.h-fs-10},{size:p?fs+2:fs+1,min:11,face:SERIF,leading:1.22,colour:t.ink})});}
 if(l.reflection){const b=l.reflection,text=response||careReading(o.care).outside;label(c,d,response?'AFTER LOOKING':'WHAT THE IMAGE LEAVES OPEN',b.x,b.y+fs,fs-2,t);reports.push({kind:response?'response':'care-limit',...fitPaperText(c,d,text,{x:b.x,y:b.y+fs+9,w:b.w,h:b.h-fs-9},{size:p?fs:fs-2,min:11,leading:1.32,colour:t.muted})});}
 for(const [i,place]of composition.places.entries()){
  const cw=l.index.w/l.cols,x=l.index.x+i%l.cols*cw,y=l.index.y+Math.floor(i/l.cols)*l.row;c.fillStyle=place.colour;c.beginPath();c.arc(x+3,y+fs*.6,3,0,Math.PI*2);c.fill();label(c,d,String(place.ordinal).padStart(2,'0'),x+14,y+fs,fs-2,t);
  const rr=fitPaperText(c,d,place.name,{x:x+39,y,w:cw-48,h:l.row-fs*1.6},{size:fs,min:11,face:SERIF,leading:1.12,colour:t.ink});reports.push({kind:'place',id:place.id,...rr});label(c,d,place.country,x+39,y+rr.height+fs,fs-2,t);
 }
 const f=l.footer;c.strokeStyle=t.line;c.lineWidth=.8;c.beginPath();c.moveTo(m,f.y);c.lineTo(w-m,f.y);c.stroke();
 reports.push({kind:'closing-line',...fitPaperText(c,d,'What leaves our sight still occupies a place.',{x:m,y:f.y+10,w:p?f.w:f.w*.60,h:p?50:42},{size:small?22:p?30:29,min:small?18:22,face:SERIF,leading:1.1,colour:t.ink})});
 if(print||p){
  const notes=[composition.has_future_request?'VOID / 48 h requested. No exported image.':'VOID / Five exported frames end at 24 h. The later life of storage remains open.','Graphic montage / separate geographic, interpreted and numerical coordinates.','Mesh: drawing pattern. Lines: authored relations, not transport links.','TEST relative L1: simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'% / agreement with a calculation.','Panagiotis Kalantzis / 2026 · The Sleipner Group, Reference Dataset 2019 · Adapted material.'];
  if(print)notes.push('Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Complete values: evidence JSON');let y=f.y+(small?68:66);
  for(const s of notes){const rr=fitPaperText(c,d,s,{x:m,y,w:f.w,h:h-y-5},{size:small?12:p?fs-2:fs-3,min:10,leading:1.25,colour:t.muted});reports.push({kind:'source',...rr});y+=rr.height+6;}
 }else{if(l.short)label(c,d,'PANAGIOTIS KALANTZIS / 2026',w*.65,f.y+14,fs-3,t);label(c,d,'Graphic montage / separate coordinates',w*.65,f.y+32,fs-2,t);}
 c.restore();return{layout:l,drawing:geography,groundPolygons:ground.polygons,reference_depths:ground.depths,modelBoxes,targetPoints,markReports,distributionReports:accounts.map(([kind])=>({kind,...targetDistribution(D,S,sample,kind)})),textReports:reports,bridges,bridge_scope:'VISITOR_AUTHORED_CONNECTION_BETWEEN_DRAWINGS_NOT_GEOLOGICAL_REGISTRATION_OR_TRANSPORT',scope:MONTAGE_SCOPE,revision:62,paper_tone:o.paperTone||'paper',print_index:composition.places.map(v=>({ordinal:v.ordinal,name:v.name,country:v.country,source_label:v.source_label})),source_values_changed:false};
}
