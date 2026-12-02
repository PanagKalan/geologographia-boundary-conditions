import {paintRelationChain,paintTargetDistributions} from './atlas-analysis.mjs';
import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {careReading} from './critical-reading.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {printGeography,engravedGround,selectedGeographyScale} from './landscape-plate.mjs';

const paper='#eeeadd',ink='#293f3c',muted='#59695d',serif='Instrument, Georgia, serif',sans='Manrope, Arial, sans-serif';
const inks={computed:'#79412d',learned:'#3f6255',reference:'#636037',error:'#416574'};
function wrap(c,s,width,size,face){
 c.font=size+'px '+face;const rows=[];let row='';
 for(const word of String(s).split(/\s+/)){
  if(!word)continue;
  if(row&&c.measureText(row+' '+word).width<=width){row+=' '+word;continue;}
  if(row){rows.push(row);row='';}
  for(const letter of word){if(row&&c.measureText(row+letter).width>width){rows.push(row);row='';}row+=letter;}
 }if(row)rows.push(row);return rows;
}
function fitText(c,s,{x,y,w,h},max,min,face=serif){
 let size=max,rows=wrap(c,s,w,size,face);while(size>min&&rows.length*size*1.12>h){size--;rows=wrap(c,s,w,size,face);}
 return{rows,size,lineHeight:size*1.12,x,y,width:w,height:rows.length*size*1.12};
}
function write(c,draw,s,b,max,min,face=serif,colour=ink){const t=fitText(c,s,b,max,min,face);for(const [i,row]of t.rows.entries())draw.text(c,row,b.x,b.y+t.size+i*t.lineHeight,t.size,face,colour);return t;}

// The question is a margin of the drawing, rather than a caption below charts.
// Independent source geometries occupy separate apertures; no registration is implied.
export function inscribedLayout(w,h,emphasis='model',print=false){
 const portrait=w<700||w<1000&&h/w>1.25,m=portrait?Math.max(20,w*.045):Math.max(28,w*.027),short=!portrait&&h<620;
 if(portrait)return{width:w,height:h,margin:m,portrait,short,inscription:{x:m,y:48,w:w-2*m,h:350},index:{x:m,y:240,w:w-2*m,h:140},atlas:{x:m,y:780,w:w-2*m,h:210},layers:{x:m,y:1010,w:w-2*m,h:180},model:{x:m,y:420,w:w-2*m,h:340}};
 const bodyTop=short?35:46,foot=print?118:67,left=w*(short?.28:.265),gap=w*.028,x=left+gap,available=w-x-m,body=Math.max(120,h-bodyTop-foot),primary=({relation:'atlas',ground:'layers',model:'model'})[emphasis]||'model';
 const minorW=available*.345,major={x:x+minorW+gap,y:bodyTop,w:available-minorW-gap,h:body},upper={x,y:bodyTop,w:minorW,h:body*.48},lower={x,y:bodyTop+body*.52,w:minorW,h:body*.48};
 const minor=['atlas','layers','model'].filter(k=>k!==primary),regions={[primary]:major,[minor[0]]:upper,[minor[1]]:lower};
 return{width:w,height:h,margin:m,portrait,short,inscription:{x:m,y:bodyTop+10,w:left-m,h:body-20},index:{x:m,y:bodyTop+body*.52,w:left-m,h:body*.34},...regions};
}

export function paintInscribedAtlas(c,o,data,{width:w,height:h,print=false},draw){
 const {A,W,R,D,S,E,visit}=data,composition=visitComposition(visit,A),care=careReading(o.care),l=inscribedLayout(w,h,o.emphasis,print),m=l.margin,portrait=l.portrait,short=l.short;
 const fs=portrait?(w<700?14:18):short?12:Math.max(13,Math.min(17,w/95)),question=String(o.question||composition.question),relation=composition.relation_text||'A relation remains open between the places on this sheet.';
 const analytical=o.plateStyle==='relations';let relationDiagram=null,distribution=null;
 const textReports=[],printedPlaces=[],sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data);
 c.save();c.fillStyle=paper;c.fillRect(0,0,w,h);
 draw.text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',m,portrait?23:24,Math.max(10,fs-2),sans,muted);
 const left=l.inscription;
 let y=left.y;
 const q=write(c,draw,question,{x:left.x,y,w:left.w,h:portrait?170:short?l.inscription.h*.40:l.inscription.h*.32},portrait?(w<700?37:55):short?34:Math.min(57,w*.043),portrait?26:short?23:32);textReports.push({kind:'question',...q});y+=q.height+(portrait?24:short?15:27);
 draw.text(c,'THE RELATION I KEEP',left.x,y,Math.max(10,fs-2),sans,muted);y+=10;
 const rel=write(c,draw,relation,{x:left.x,y,w:left.w,h:portrait?110:short?75:Math.min(145,l.inscription.h*.20)},portrait?(w<700?21:28):short?18:Math.min(27,w*.021),portrait?16:short?12:16);textReports.push({kind:'relation',...rel});y+=rel.height+22;
 const maxScreen=short?2:4,visible=print?composition.places:composition.places.slice(0,maxScreen),indexTop=y;
 if(!visible.length){draw.text(c,'No places kept yet.',left.x,y+fs,fs,sans,muted);y+=fs+24;}
 for(const p of visible){
  c.fillStyle=p.colour;c.fillRect(left.x,y+3,3,Math.max(29,fs*2));draw.text(c,String(p.ordinal).padStart(2,'0'),left.x+11,y+fs,fs,sans,muted);
  const place=write(c,draw,p.name,{x:left.x+40,y,w:left.w-40,h:50},print?fs+4:fs+2,Math.max(11,fs-1));textReports.push({kind:'place',id:p.id,...place});
  draw.text(c,p.country+(print?' / '+p.source_label:''),left.x+40,y+place.height+fs+1,Math.max(11,fs-2),sans,muted);printedPlaces.push({ordinal:p.ordinal,name:p.name,country:p.country,source_label:p.source_label});y+=place.height+fs+17;
 }
 if(visible.length<composition.places.length){draw.text(c,'+'+(composition.places.length-visible.length)+' places · full index in the export',left.x,y+fs,Math.max(11,fs-1),sans,muted);y+=fs+24;}
 l.index={x:left.x,y:indexTop,w:left.w,h:Math.max(20,y-indexTop)};
 if(portrait){
  const start=y+25,foot=print?240:190,space=Math.max(420,h-start-foot),gap=24,minimum={atlas:analytical?320:250,layers:220,model:analytical?440:340},total=minimum.atlas+minimum.layers+minimum.model,factor=Math.min(1,(space-2*gap)/total),extra=Math.max(0,space-2*gap-total),primary=({relation:'atlas',ground:'layers',model:'model'})[o.emphasis]||'model',order=[primary,...['atlas','layers','model'].filter(k=>k!==primary)];let yy=start;
  for(const [i,key]of order.entries()){const hh=minimum[key]*factor+(i===0?extra:0);l[key]={x:m,y:yy,w:w-2*m,h:hh};yy+=hh+gap;}
  l.inscription={x:m,y:48,w:w-2*m,h:start-48};
 }else if(!short){
  const response=o.response||care.outside,available=left.y+left.h-y-14;
  if(available>70){draw.text(c,o.response?'AFTER LOOKING':'WHAT REMAINS OUTSIDE',left.x,y+fs,Math.max(10,fs-2),sans,muted);y+=fs+12;const r=write(c,draw,response,{x:left.x,y,w:left.w,h:available-fs-12},fs+1,Math.max(12,fs-2),sans,muted);textReports.push({kind:o.response?'response':'limit',...r});}
 }

 const a=l.atlas,geoScale=selectedGeographyScale(A,composition);
 draw.text(c,'GEO / DISTANT PLACES',a.x,a.y+fs,Math.max(11,fs-1),sans,muted);
 const diagramHeight=analytical&&a.h>260?Math.min(180,a.h*.32):0;
 const drawing=printGeography(c,{A,W,composition,o,box:{x:a.x,y:a.y+fs+10,w:a.w,h:Math.max(35,a.h-fs-27-diagramHeight)},fs,draw,viewScale:geoScale});
 if(diagramHeight){draw.text(c,'GRAPHIA / THE SELECTED CHAIN',a.x,a.y+a.h-diagramHeight+fs,Math.max(10,fs-2),sans,muted);relationDiagram=paintRelationChain(c,composition.places,{x:a.x,y:a.y+a.h-diagramHeight+fs+10,w:a.w,h:diagramHeight-fs-18},draw,{size:fs});}
 const g=l.layers,depths=engravedGround(c,R,o,{x:g.x,y:g.y+fs+15,w:g.w,h:Math.max(26,g.h-fs-65)},fs,draw);
 draw.text(c,'GEO / INTERPRETED GROUND',g.x,g.y+fs,Math.max(11,fs-1),sans,muted);
 const range=Math.min(...depths.map(p=>p.mean_depth_m_bsl)).toFixed(1)+'–'+Math.max(...depths.map(p=>p.mean_depth_m_bsl)).toFixed(1)+' m bsl';
 draw.text(c,depths.map(p=>p.id).join(' / '),g.x,g.y+g.h-25,Math.max(11,fs-2),sans,muted);draw.text(c,range,g.x,g.y+g.h-7,Math.max(11,fs-2),sans,muted);

 const b=l.model,accounts=artworkAccounts(o.modelAccount||'comparison'),modelBoxes=[],markReports=[],targetPoints=[],minor=b.w<260,compactModel=short||minor||b.h<300,tail=compactModel?56:98;
 const modelTitle=write(c,draw,'LOGOS / NUMERICAL EXPERIMENT',{x:b.x,y:b.y,w:b.w,h:35},Math.max(11,fs-1),10,sans,muted);
 const modelMeta=write(c,draw,o.family+' / '+(sample.family?.role||'UNEXPORTED')+' / '+o.time/3600+' h'+(o.example?' / CURATED EXAMPLE':''),{x:b.x,y:b.y+modelTitle.height+6,w:b.w,h:30},Math.max(11,fs-2),10,sans,muted);
 const head=modelTitle.height+modelMeta.height+30;
 const histogramHeight=analytical&&b.h>360&&b.w>260?100:0;
 const box={x:b.x,y:b.y+head+12,w:b.w,h:Math.max(24,b.h-head-tail-12-histogramHeight)},shift=accounts.length>1?Math.min(9,b.w*.018):0;
 for(const [i,[kind,label]]of accounts.entries()){
  const offset=accounts.length>1?(i-1)*shift:0,fieldBox={...box,x:box.x+offset,y:box.y-offset*.6},report=carbonMarks(c,{D,S,sample,kind,box:fieldBox,kept},draw);
  report.print_registration_offset_pixels=[offset,-offset*.6];markReports.push(report);targetPoints.push(...report.targets.filter(p=>p.x>=fieldBox.x&&p.x<=fieldBox.x+fieldBox.w&&p.y>=fieldBox.y&&p.y<=fieldBox.y+fieldBox.h));modelBoxes.push({...fieldBox,kind});
  const xx=b.x+i*b.w/accounts.length;c.fillStyle=inks[kind];if(!minor){c.beginPath();c.arc(xx+3,b.y+head-3,2.7,0,Math.PI*2);c.fill();}draw.text(c,minor?({computed:'C',learned:'ML',reference:'S',error:'Δ'})[kind]:label,xx+(minor?0:11),b.y+head,Math.max(10,fs-3),sans,inks[kind]);
 }
 if(histogramHeight){const yy=box.y+box.h+10;draw.text(c,'Nonzero targets by '+(o.modelAccount==='error'?'absolute difference':'value')+' / fixed log bins',b.x,yy,Math.max(10,fs-3),sans,muted);distribution=paintTargetDistributions(c,{D,S,sample,accounts,box:{x:b.x,y:yy+6,w:b.w,h:76},draw,size:Math.max(10,fs-2)});}
 const legendY=b.y+b.h-tail+14;
 draw.text(c,o.modelAccount==='error'?'○ ML lower / ● ML higher':minor?'C computed / ML learned / S simpler':'One mark / one nonzero numerical target',b.x,legendY,Math.max(10,fs-2),sans,muted);
 draw.text(c,minor?'Exact targets / fixed log scale':'Fixed log radius & opacity / floor 0.32',b.x,legendY+fs+5,Math.max(10,fs-2),sans,muted);
 if(!compactModel){draw.text(c,'0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / dimensionless',b.x,legendY+2*(fs+5),Math.max(10,fs-2),sans,muted);draw.text(c,'Grey flecks / present zero at an exported position',b.x,legendY+3*(fs+5),Math.max(10,fs-3),sans,muted);}
 if(portrait){
  const y=h-(print?230:175),r=write(c,draw,o.response||care.outside,{x:m,y,w:w-2*m,h:print?110:80},print?fs+2:fs,Math.max(12,fs-2),sans,muted);textReports.push({kind:o.response?'response':'limit',...r});
 }
 const endY=h-(portrait?(print?100:66):print?91:49);
 draw.line(c,m,endY-14,w-m,endY-14,'#53675455',.7);
 draw.text(c,'What leaves our sight still occupies a place.',m,endY,portrait?Math.max(15,fs):short?18:24,serif,ink);
 const credit='Panagiotis Kalantzis / 2026 · '+care.label;
 if(portrait){const t=write(c,draw,credit,{x:m,y:endY+7,w:w-2*m,h:34},Math.max(11,fs-2),11,sans,muted);textReports.push({kind:'credit',...t});}else draw.text(c,credit,m,endY+23,Math.max(11,fs-2),sans,muted);
 const absence=composition.has_future_request?'VOID / 48 h requested. No supported image.':'VOID / Recorded fields end at 24 h.';
 if(!portrait){draw.text(c,absence,w*.60,endY+3,Math.max(11,fs-2),sans,muted);draw.text(c,'Separate spatial accounts / authored relations, not carbon routes.',w*.60,endY+22,Math.max(10,fs-3),sans,muted);}else if(print)draw.text(c,absence,m,endY+40,Math.max(11,fs-2),sans,muted);
 if(print){
  draw.text(c,'The Sleipner Group, Reference Dataset 2019 · Adapted. Ground/model alignment unverified.',m,h-46,Math.max(11,fs-3),sans,muted);
  draw.text(c,'TEST relative L1 / simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'% · Model agreement, not field validation.',m,h-27,Math.max(11,fs-3),sans,muted);
  draw.text(c,'Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf',m,h-9,Math.max(10,fs-4),sans,muted);
 }
 c.restore();return{layout:l,drawing,modelBoxes,targetPoints,markReports,reference_depths:depths,print_index:printedPlaces,textReports,relationDiagram,distribution,scope:analytical?'VISITOR_ANALYTICAL_ATLAS_OF_SEPARATE_ACCOUNTS':'VISITOR_INSCRIBED_ATLAS_OF_SEPARATE_ACCOUNTS',revision:analytical?56:53,emphasis:o.emphasis,model_account:o.modelAccount,source_values_changed:false,graphic_meaning:'QUESTION_AND_AUTHORED_RELATION_WITH_EXACT_SOURCE_MARKS_NOT_MASS_FLOW_OR_A_REGISTERED_FIELD'};
}
