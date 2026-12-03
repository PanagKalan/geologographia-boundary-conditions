import {paintLayer9Plan,currentSheetYear} from './layer9-sheet.mjs';
import {paintAtlasReading} from './composition-reading.mjs';
import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {careReading} from './critical-reading.mjs';

const ink='#283b38',muted='#5c6b60',paper='#eeeadd';
export function carbonLayout(w,h,emphasis='model'){
 const portrait=w/h<1.08,m=portrait?20:30,gap=portrait?22:28,head=portrait?128:h<600?76:128,foot=portrait?295:h<600?122:200,body=Math.max(100,h-head-foot);
 if(portrait){const usable=body-gap*2,small=usable*.24,big=usable*.52,order=emphasis==='relation'?['atlas','model','layers']:emphasis==='ground'?['layers','model','atlas']:['model','atlas','layers'];let y=head;const r={};for(const key of order){const hh=key===({'relation':'atlas','ground':'layers','model':'model'}[emphasis])?big:small;r[key]={x:m,y,w:w-2*m,h:hh};y+=hh+gap;}return{width:w,height:h,margin:m,portrait,atlas:r.atlas,layers:r.layers,model:r.model,inscription:{x:m,y:h-foot+8,w:w-2*m,h:foot-75}};}
 if(h<600){const usable=w-2*m-2*gap,primary=({model:'model',relation:'atlas',ground:'layers'})[emphasis]||'model',order=['atlas','layers','model'],regions={};let x=m;for(const key of order){const ww=usable*(key===primary?.44:.28);regions[key]={x,y:head,w:ww,h:body};x+=ww+gap;}return{width:w,height:h,margin:m,portrait,...regions,inscription:{x:m,y:h-foot+8,w:w-2*m,h:foot-65}};}
 const side=Math.min(420,w*.34),left={x:m,y:head,w:side-m-gap,h:(body-gap)*.48},lower={...left,y:head+(body-gap)*.48+gap,h:(body-gap)*.52},large={x:side,y:head,w:w-side-m,h:body};
 const regions=emphasis==='relation'?{atlas:large,model:lower,layers:left}:emphasis==='ground'?{layers:large,atlas:left,model:lower}:{model:large,atlas:left,layers:lower};
 return{width:w,height:h,margin:m,portrait,...regions,inscription:{x:m,y:h-foot+8,w:w-2*m,h:foot-65}};
}
const accounts=kind=>kind==='comparison'?[['computed','COMPUTED'],['learned','ML'],['reference','SIMPLER']]:[[kind==='learned'?'learned':kind==='reference'?'reference':kind==='error'?'error':'computed',({computed:'COMPUTED',learned:'ML',reference:'SIMPLER ESTIMATE',error:'ML − COMPUTED'})[kind]||'COMPUTED']];
// Layer 9 replaces the numerical model day on every sheet: one account per ink.
// computed → the seismic footprint, learned → the calibrated simulation, reference → the 2006 map.
const LAYER9_INK={computed:'#2f8f82',learned:'#c45a3c',reference:'#c9a23a',error:'#c45a3c'};
export function carbonMarks(c,{kind,box,palette=null},draw){
 const show=kind==='computed'?{footprint:true,simulation:false,persistence:false}:kind==='reference'?{footprint:false,simulation:false,persistence:true}:{footprint:false,simulation:true,persistence:false};
 const ink=palette?.[kind]||LAYER9_INK[kind]||LAYER9_INK.computed,pal={ink:palette?.ink||ink,muted:palette?.muted||'#7d8287',interpreted:ink,computed:ink,authored:ink,paper:palette?.paper||'#ece9e1'};
 const year=currentSheetYear(),r=paintLayer9Plan(c,box,{year:kind==='reference'?Math.max(2008,year):year,palette:pal,show,pad:6,scale:kind==='computed',label:false});
 return{...r,kind,marks:[],targets:[]};
}
export function carbonMarksModelDay(c,{D,S,sample,kind,box,kept=null,palette=null,pose={yaw:-.55,pitch:.42,zoom:1,whole:false}},draw){
 const fieldAvailable=sample.available&&(kind==='error'?sample.frame.computed.available&&sample.frame.learned.available:sample.frame[kind]?.available);if(!fieldAvailable){draw.text(c,'No spatial field supplied',box.x+12,box.y+box.h/2,16);return{marks:[],targets:[],available:false,missing_reason:sample.missing_reason||'ACCOUNT_NOT_EXPORTED'};}
 const positions=S.positionMap(D),projection=S.frameProjection(D,box.w,box.h,pose),points=S.pointsFor(D,sample.frame,kind),nonzero=new Set(points.map(p=>p.id)),maximum=kind==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum;
 const targets=[],marks=[],radius=Math.max(1.15,Math.min(1.8,Math.min(box.w,box.h)/200));
 c.save();c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();
 // Dots for present zeros carry no positive saturation. No values are sampled away.
 for(const id of D.positions.target_ids){if(D.source_missing_target_ids.includes(id))continue;const p=projection.point(positions.get(id)),q={id,x:box.x+p.x,y:box.y+p.y,kind};targets.push(q);if(!nonzero.has(id)){c.globalAlpha=.18;c.fillStyle=palette?.zero||muted;c.fillRect(q.x-.4,q.y-.4,.8,.8);}}
 for(const mark of points){const p=projection.point(positions.get(mark.id)),strength=S.luminance(Math.abs(mark.value),maximum),x=box.x+p.x,y=box.y+p.y,r=radius*(.7+strength*1.55),colour=kind==='error'?(mark.value<0?'#416574':'#8c3f26'):kind==='learned'?'#3f6255':kind==='reference'?'#636037':'#79412d';
  const actualColour=palette?(kind==='error'?(mark.value<0?palette.lower:palette.higher):palette[kind]):colour;c.strokeStyle=actualColour;c.fillStyle=actualColour;c.globalAlpha=.32+.68*strength;c.lineWidth=.8;c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(kind==='error'&&mark.value<0)c.stroke();else c.fill();marks.push({...mark,x,y,kind,radius:r});
 }
 c.globalAlpha=1;
 if(sample.frame.t===0)draw.text(c,'Present targets = 0',box.x+14,box.y+box.h*.52,16,undefined,muted);
 if(kept?.available&&kept.position.available){const p=projection.point(kept.position.local_xyz_metres),x=box.x+p.x,y=box.y+p.y;c.strokeStyle=palette?.ink||ink;c.lineWidth=1.1;c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.stroke();for(const d of [-1,1]){draw.line(c,x+d*9,y,x+d*15,y,palette?.ink||ink,1);draw.line(c,x,y+d*9,x,y+d*15,palette?.ink||ink,1);}}
 c.restore();return{available:true,marks,targets,maximum,pose:{...pose},radius_range:[radius*.7,radius*2.25],nonzero_count:points.length,source_values_changed:false};
}
export function paintCarbonPlate(c,o,data,{width:w,height:fullHeight,print=false},draw){
 const indexHeight=print?(w<1000?430:280):0,h=fullHeight-indexHeight;
 const {D,R,S,E,A,W,visit}=data,{text,line,boundedLines,referenceSheets}=draw,l=carbonLayout(w,h,o.emphasis||'model'),small=l.portrait,compact=!small&&h<600,composition=visitComposition(visit,A),sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data),care=careReading(o.care),m=l.margin;
 const fs=small?13:compact?13:15,serif='Instrument, Georgia, serif';c.save();c.fillStyle=paper;c.fillRect(0,0,w,fullHeight);
 text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',m,small?20:24,small?10:12,undefined,muted);
 const title=small?30:compact?31:44;if(compact)text(c,'What leaves our sight still occupies a place.',m,55,title,serif,ink);else{text(c,'What leaves our sight',m,small?56:68,title,serif,ink);text(c,'still occupies a place.',m,small?88:110,title,serif,ink);}
 if(!small&&!compact){text(c,'A CARBON IMPRESSION',w*.62,45,12,undefined,muted);text(c,care.title,w*.62,78,26,serif,ink);}
 const a=l.atlas;line(c,a.x,a.y,a.x+a.w,a.y,'#60746655',.7);text(c,'GEO / PLACES HELD IN RELATION',a.x,a.y+20,fs,undefined,muted);
 const map={x:a.x,y:a.y+30,w:a.w,h:Math.max(32,a.h-64)};c.save();c.translate(map.x,map.y);const drawing=paintAtlasReading(c,{A,W,visit,options:o},{width:map.w,height:map.h},{artwork:true});c.restore();const offset=p=>({...p,x:p.x+map.x,y:p.y+map.y});drawing.points=drawing.points.filter(p=>p.selected).map(offset);drawing.curves=drawing.curves.map(p=>({...p,a:offset(p.a),b:offset(p.b),control:offset(p.control)}));
 boundedLines(c,composition.places.map(p=>p.ordinal+' '+p.name+' / '+p.country).join(' · ')||'No places selected. A relation is still open.',a.x,a.y+a.h-11,a.w,small?2:compact?1:2,fs,fs+5);
 const g=l.layers;line(c,g.x,g.y,g.x+g.w,g.y,'#60746655',.7);text(c,'GEO / INTERPRETED GROUND',g.x,g.y+20,fs,undefined,muted);referenceSheets(c,R,o,{x:g.x,y:g.y+30,w:g.w,h:Math.max(35,g.h-57)},true,'artwork');text(c,o.referenceCount+' outlines · '+Math.min(...R.layers.map(p=>p.mean_depth_m_bsl)).toFixed(1)+'–'+Math.max(...R.layers.map(p=>p.mean_depth_m_bsl)).toFixed(1)+' m bsl',g.x,g.y+g.h-6,small?12:fs,undefined,muted);
 const b=l.model;line(c,b.x,b.y,b.x+b.w,b.y,'#60746655',.7);text(c,'GRAPHIA / A PRINT OF MODEL TARGETS',b.x,b.y+20,fs,undefined,muted);
 text(c,('Layer 9 / '+sheetYear(o)+' / '+(layer9Data()?layer9Facts(layer9Data(),sheetYear(o)).role:'')),b.x,b.y+41,fs,undefined,muted);
 const list=accounts(o.modelAccount||'computed'),modelBoxes=[],targetPoints=[],markReports=[];
 const footer=small?91:compact?41:84,stack=small&&list.length>1;
 for(const [i,[kind,label]] of list.entries()){
  const gap=18,box=stack?{x:b.x,y:b.y+67+i*(Math.max(40,b.h-67-footer))/list.length,w:b.w,h:Math.max(24,(b.h-67-footer)/list.length-23)}:{x:b.x+i*b.w/list.length,y:b.y+70,w:b.w/list.length-(list.length>1?gap:0),h:Math.max(24,b.h-70-footer)};
  text(c,label,box.x,box.y-8,small?12:fs,undefined,muted);const report=carbonMarks(c,{D,S,sample,kind,box,kept},draw);markReports.push(report);targetPoints.push(...report.targets);modelBoxes.push({...box,kind});
 }
 const yy=b.y+b.h-footer+15; text(c,compact&&o.modelAccount==='error'?'Hollow blue: ML lower · filled rust: ML higher':'One mark = one nonzero PV-weighted target.',b.x,yy,small?12:compact?12:fs,undefined,muted);
 text(c,compact?'Value / fixed log radius & opacity · '+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(2):'Value / radius & opacity / fixed logarithmic scale',b.x,yy+(small?18:compact?17:21),small?12:compact?11:fs,undefined,muted);
 if(!compact){text(c,'Layer 9 / 50 m cells, benchmark grid',b.x,yy+(small?36:42),small?12:fs,undefined,muted);if(o.modelAccount==='error')text(c,'Hollow blue: ML lower · filled rust: ML higher',b.x,yy+(small?54:63),small?12:fs,undefined,muted);else text(c,'Grey flecks: present zero at an exported position.',b.x,yy+(small?54:63),small?12:fs,undefined,muted);}
 const q=l.inscription;line(c,q.x,q.y-4,w-m,q.y-4,'#60746666',.7);text(c,'LOGOS / WHAT I KEEP IN VIEW',q.x,q.y+17,small?11:12,undefined,muted);
 const qw=small?q.w:q.w*.53,qs=small?25:compact?21:30;boundedLines(c,o.question||care.question,q.x,q.y+(compact?43:48),qw,compact?1:2,qs,qs+3,serif);
 const xx=small?q.x:q.x+q.w*.58,yy2=small?q.y+112:q.y+18,ww=small?q.w:q.w*.42;
 if(o.response)boundedLines(c,o.response,xx,yy2+17,ww,small?4:compact?1:4,fs,fs+5);
 else boundedLines(c,care.outside,xx,yy2+17,ww,small?3:compact?2:2,fs,fs+5);
 const end=small?q.y+q.h-12:q.y+q.h+5; text(c,'VOID / '+(LAYER9_NOTES.void),xx,end,small?12:fs,undefined,muted);
 text(c,LAYER9_NOTES.test,q.x,q.y+q.h+(small?8:compact?21:23),small?10.5:12,undefined,muted);
 text(c,small?'Panagiotis Kalantzis / 2026 · Visitor-authored relations.':'Panagiotis Kalantzis / 2026 · Relations are visitor-authored, not carbon routes.',m,h-(small?40:23),small?9:11,undefined,muted);
 text(c,small?'The Sleipner Group, Reference Dataset 2019 · Adapted.':'The Sleipner Group, Reference Dataset 2019 · Adapted · Ground/model alignment unverified.',m,h-(small?25:8),small?8.5:10,undefined,muted);
 text(c,(small?'':'Terms: ')+'co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf',small?m:w*.58,h-(small?9:23),small?8:compact?9:10,undefined,muted);
 if(print){
  const top=h+22,columns=w<1000?2:4,gap=26,cw=(w-2*m-gap*(columns-1))/columns,rowHeight=75;line(c,m,top,w-m,top,'#60746666',.7);text(c,'THE NEGATIVE ATLAS / YOUR SELECTED PLACES',m,top+28,13,undefined,muted);
  for(const [i,p]of composition.places.entries()){const x=m+(i%columns)*(cw+gap),y=top+61+Math.floor(i/columns)*rowHeight;c.fillStyle=p.colour;c.beginPath();c.arc(x+5,y-5,5,0,Math.PI*2);c.fill();text(c,String(p.ordinal).padStart(2,'0'),x+18,y,14,undefined,ink);boundedLines(c,p.name,x+45,y,cw-45,2,17,20,serif);text(c,p.country+' / archive '+p.source_label,x+45,y+43,12,undefined,muted);}
  if(!composition.places.length)text(c,'No archival places selected. No relation has been assigned.',m,top+62,16,serif,ink);
  const bottom=fullHeight-48;text(c,'RELATION / '+(composition.places.length>1?composition.places.map(p=>p.ordinal).join(' to '):'Open')+' · Visitor-authored; no transfer of CO2 is claimed.',m,bottom,13,undefined,muted);text(c,'Ground '+R.source_file_sha256.slice(0,16)+' · Model '+D.source_model_sha256.slice(0,16)+' · Exact fields, sources and the complete inscription accompany the evidence JSON.',m,bottom+23,w<1000?10:12,undefined,muted);
 }
 c.restore();return{layout:l,drawing,modelBoxes,targetPoints,markReports,print_index:print?composition.places.map(p=>({ordinal:p.ordinal,name:p.name,country:p.country,source_label:p.source_label})):null,scope:'RESPONSIVE_VISITOR_COMPOSED_CARBON_IMPRESSION',emphasis:o.emphasis||'model',model_account:o.modelAccount||'computed',source_values_changed:false,graphic_meaning:'EXACT_TARGET_POSITIONS_LOG_VALUE_RADIUS_AND_OPACITY_NOT_MOLECULES_MASS_OR_FLOW'};
}
