import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {careReading} from './critical-reading.mjs';
import {printGeography,engravedGround} from './landscape-plate.mjs';

const paper='#eeeadd',ink='#293f3c',muted='#59695d',serif='Instrument, Georgia, serif';
const inks={computed:'#79412d',learned:'#3f6255',reference:'#636037',error:'#416574'};

// These rectangles arrange independent accounts on paper. Their overlap is a
// compositional choice and supplies no geographic registration between sources.
export function speculativeLayout(w,h,emphasis='model'){
 const portrait=w<700||(w<1000&&h/w>1.25),m=portrait?Math.max(20,w*.035):Math.max(28,w*.025),short=!portrait&&h<620;
 const head=portrait?(w<700?132:165):short?84:115,foot=portrait?330:short?145:190,body=Math.max(120,h-head-foot);
 if(portrait){
  const order=emphasis==='relation'?['atlas','model','layers']:emphasis==='ground'?['layers','atlas','model']:['atlas','layers','model'];
  const ratios={atlas:emphasis==='relation'?.40:.34,layers:emphasis==='ground'?.34:.23};ratios.model=1-ratios.atlas-ratios.layers;
  const regions={};let y=head;
  for(const key of order){const hh=body*ratios[key];regions[key]={x:m,y,w:w-2*m,h:hh};y+=hh;}
  return{width:w,height:h,margin:m,portrait,short,...regions,inscription:{x:m,y:h-foot+15,w:w-2*m,h:foot-80}};
 }
 if(short){
  const gap=24,usable=w-2*m-2*gap,weights=emphasis==='relation'?[.40,.25,.35]:emphasis==='ground'?[.28,.38,.34]:[.30,.25,.45],regions={};let x=m;
  for(const [i,key]of ['atlas','layers','model'].entries()){const ww=usable*weights[i];regions[key]={x,y:head,w:ww,h:body};x+=ww+gap;}
  return{width:w,height:h,margin:m,portrait,short,...regions,inscription:{x:m,y:h-foot+12,w:w-2*m,h:foot-65}};
 }
 const split=emphasis==='relation'?.54:emphasis==='ground'?.47:.46;
 return{width:w,height:h,margin:m,portrait,short,
  atlas:{x:m,y:head,w:w*split-m,h:body*.88},
  layers:{x:w*.21,y:head+body*(short?.50:.63),w:w*(emphasis==='ground'?.27:.235),h:body*(short?.45:.32)},
  model:{x:w*(split+.025),y:head,w:w*(.975-split)-m,h:body},
  inscription:{x:m,y:h-foot+12,w:w-2*m,h:foot-65}};
}

export function paintSpeculativePlate(c,o,data,{width:w,height:full,print=false},draw){
 const {D,R,S,E,A,W,visit}=data,composition=visitComposition(visit,A),columns=w<1000?2:4;
 const indexHeight=print?150+Math.ceil(Math.max(1,composition.places.length)/columns)*72+(o.response?90:0):0;
 const h=full-indexHeight,l=speculativeLayout(w,h,o.emphasis),phone=l.portrait,short=l.short,m=l.margin;
 const fs=phone?(w<700?14:17):short?12:Math.max(13,Math.min(17,w/95));
 const sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data),lens=o.lens||composition.reading_lens||'open',care=careReading(o.care);
 c.save();c.fillStyle=paper;c.fillRect(0,0,w,full);
 draw.text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',m,phone?23:26,phone?Math.max(10,fs-3):fs-2,undefined,muted);
 const title=phone?(w<700?32:47):short?Math.min(31,w*.032):Math.min(49,w*.034);
 if(phone){draw.text(c,'What leaves our sight',m,phone&&w<700?67:82,title,serif,ink);draw.text(c,'still occupies a place.',m,phone&&w<700?100:128,title,serif,ink);}
 else draw.text(c,'What leaves our sight still occupies a place.',m,short?65:81,title,serif,ink);
 if(!phone&&w>1100)draw.text(c,(lens==='open'?'AN OPEN READING':lens.toUpperCase())+' / '+care.label.toUpperCase(),w*.68,26,fs-2,undefined,muted);

 if(phone)draw.text(c,care.label,m,l.atlas.y-10,Math.max(11,fs-2),undefined,muted);
 const a=l.atlas;
 draw.text(c,'GEO / PLACES HELD IN RELATION',a.x,a.y+15,fs-1,undefined,muted);
 const drawing=printGeography(c,{A,W,composition,o,box:{x:a.x,y:a.y+21,w:a.w,h:Math.max(40,a.h-22)},fs,draw});
 const placeLine=composition.places.length?composition.places.length+' '+(composition.places.length===1?'place':'places')+' / '+Math.max(0,composition.places.length-1)+' authored '+(composition.places.length===2?'relation':'relations'):'A geographic relation remains open.';
 draw.boundedLines(c,placeLine,a.x,a.y+a.h-12,phone?a.w:Math.max(120,l.layers.x-a.x-18),2,fs,fs+4,undefined);

 const g=l.layers,depths=engravedGround(c,R,o,{...g,y:g.y+3,h:Math.max(25,g.h-52)},fs,draw);
 const depthRange=Math.min(...depths.map(p=>p.mean_depth_m_bsl)).toFixed(1)+'–'+Math.max(...depths.map(p=>p.mean_depth_m_bsl)).toFixed(1)+' m bsl';
 draw.text(c,o.referenceCount+' interpreted outlines',g.x,g.y+g.h-34,Math.max(12,fs-2),undefined,muted);
 draw.text(c,depths.map(p=>p.id).join('/'),g.x,g.y+g.h-18,Math.max(12,fs-3),undefined,muted);
 draw.text(c,depthRange,g.x,g.y+g.h-2,Math.max(12,fs-3),undefined,muted);

 const b=l.model,list=artworkAccounts(o.modelAccount||'comparison'),head=phone?48:44,tail=phone?90:short?66:86;
 draw.text(c,'LOGOS / '+o.family+' / '+(sample.family?.role||'UNEXPORTED')+' / '+o.time/3600+' MODEL h'+(o.example?' / CURATED EXAMPLE':''),b.x,b.y+15,fs-1,undefined,muted);
 const modelBoxes=[],markReports=[],targetPoints=[],bx={x:b.x,y:b.y+head,w:b.w,h:Math.max(24,b.h-head-tail)};
 const shift=list.length>1?Math.min(9,b.w*.018):0;
 for(const [i,[kind,label]]of list.entries()){
  const offset=list.length>1?(i-1)*shift:0,box={...bx,x:bx.x+offset,y:bx.y-offset*.6};
  const report=carbonMarks(c,{D,S,sample,kind,box,kept},draw);report.print_registration_offset_pixels=[offset,-offset*.6];
  markReports.push(report);targetPoints.push(...report.targets.filter(p=>p.x>=box.x&&p.x<=box.x+box.w&&p.y>=box.y&&p.y<=box.y+box.h));modelBoxes.push({...box,kind});
  const xx=b.x+i*b.w/list.length;c.fillStyle=inks[kind];c.beginPath();c.arc(xx+3,b.y+32,3,0,Math.PI*2);c.fill();draw.text(c,label,xx+12,b.y+36,Math.max(10,fs-2),undefined,inks[kind]);
 }
 const yy=b.y+b.h-tail+16;
 draw.text(c,o.modelAccount==='error'?'○ ML lower / ● ML higher':'One mark / one nonzero numerical target',b.x,yy,fs-1,undefined,muted);
 draw.text(c,'Radius & opacity / fixed log scale / floor 0.32',b.x,yy+fs+5,Math.max(10,fs-2),undefined,muted);
 draw.text(c,'0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / dimensionless',b.x,yy+2*(fs+5),Math.max(10,fs-2),undefined,muted);
 if(!short)draw.text(c,'Grey flecks / present zero at an exported position',b.x,yy+3*(fs+5),Math.max(10,fs-3),undefined,muted);

 const q=l.inscription;draw.line(c,m,q.y-5,w-m,q.y-5,'#53675470',.7);
 draw.text(c,'GRAPHIA / THE RELATION I KEEP',q.x,q.y+16,fs-2,undefined,muted);
 const question=String(o.question||composition.question||'What remains unresolved?');
 if(phone){
  draw.boundedLines(c,question,q.x,q.y+50,q.w,5,w<700?27:36,w<700?30:40,serif);
  draw.boundedLines(c,composition.relation_text||o.response||'Separate spatial accounts, held together by a question.',q.x,q.y+195,q.w,3,fs,fs+5);
 }else{
  draw.boundedLines(c,question,q.x,q.y+54,q.w*.61,short?2:3,short?25:36,short?29:39,serif);
  draw.boundedLines(c,composition.relation_text||o.response||care.outside,q.x+q.w*.67,q.y+28,q.w*.33,short?3:4,fs,fs+5);
 }
 const fy=h-(phone?49:30);
 draw.text(c,'Panagiotis Kalantzis / 2026'+(phone?'':' · Authored relations, not carbon routes. Separate spatial accounts.'),m,fy,phone?Math.max(12,fs-3):fs-2,undefined,muted);
 draw.text(c,'VOID / '+(composition.has_future_request?'48 h requested. No supported image.':phone?'Beyond 24 h: no field supplied.':'Recorded fields end at 24 h. No later field supplied.'),m,fy+(phone?17:19),phone?Math.max(12,fs-3):fs-2,undefined,muted);
 if(print){
  const y=h+19,gap=26,cw=(w-2*m-gap*(columns-1))/columns;
  draw.line(c,m,y-5,w-m,y-5,'#53675470',.7);draw.text(c,'ARCHIVE / PLACES, DATES AND EVIDENCE',m,y+17,fs,undefined,muted);
  for(const [i,p]of composition.places.entries()){
   const x=m+(i%columns)*(cw+gap),yy=y+48+Math.floor(i/columns)*72;c.fillStyle=p.colour;c.beginPath();c.arc(x+3,yy-4,4,0,Math.PI*2);c.fill();draw.text(c,String(p.ordinal),x+14,yy,fs,undefined,ink);
   draw.boundedLines(c,p.name,x+37,yy,cw-37,2,fs+3,fs+5,serif);draw.text(c,p.country+' / '+p.source_label,x+37,yy+40,fs-3,undefined,muted);
  }
  if(o.response)draw.boundedLines(c,'After looking: '+o.response,m,y+50+Math.ceil(Math.max(1,composition.places.length)/columns)*72,w-2*m,3,fs,fs+6);
  draw.text(c,'The Sleipner Group, Reference Dataset 2019 · Adapted · Ground/model registration unverified.',m,full-67,fs-3,undefined,muted);
  draw.text(c,'TEST relative L1 / simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'% · Model agreement, not field validation.',m,full-46,fs-3,undefined,muted);
  draw.text(c,'Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf',m,full-25,fs-4,undefined,muted);
  draw.text(c,'Exact values, source hashes and the full inscription accompany the evidence JSON.',m,full-9,fs-4,undefined,muted);
 }
 c.restore();return{layout:l,drawing,modelBoxes,targetPoints,markReports,reference_depths:depths,scope:'VISITOR_COMPOSED_GEOGRAPHIC_GEOLOGICAL_PALIMPSEST',revision:51,emphasis:o.emphasis,model_account:o.modelAccount,source_values_changed:false,graphic_meaning:'SEPARATE_SPATIAL_ACCOUNTS_WITH_DECLARED_GRAPHIC_INK_REGISTRATION_NOT_CO2_MASS_FLOW_OR_FUTURE'};
}
