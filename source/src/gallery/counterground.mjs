import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {careReading} from './critical-reading.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {printGeography,selectedGeographyScale} from './landscape-plate.mjs';

const PAPER='#eeeadd',INK='#233e38',MUTED='#52685a',SERIF='Instrument, Georgia, serif',SANS='Manrope, Arial, sans-serif';
const INKS={computed:'#97533a',learned:'#356e67',reference:'#8c7f43',error:'#416574'};
export const COUNTERGROUND_SCOPE='VISITOR_COUNTERGROUND_OF_SEPARATE_SPATIAL_ACCOUNTS';

// These are paper coordinates. Different source registers never acquire a
// shared CRS, physical scale, volume or new carbon quantity through this layout.
export function countergroundLayout(w,h,{print=false,count=0,emphasis='relation'}={}){
 const portrait=w<700||w<1000&&h>w,m=portrait?Math.max(19,w*.05):w*.032;
 if(portrait){
  const fs=w<700?14:21,head=50,qh=w<700?244:340,relationH=w<700?154:180,reflectionH=w<700?190:230,foot=print?330:260,indexH=Math.max(62,Math.ceil(count/(print?2:1))*(print?91:63)),body=h-head-qh-relationH-reflectionH-indexH-foot-36,gap=26;
  const primary=({relation:'atlas',ground:'layers',model:'model'})[emphasis]||'atlas',order=primary==='model'?['model','atlas','layers']:primary==='layers'?['layers','atlas','model']:['atlas','layers','model'],weights={atlas:.32,layers:.27,model:.41};weights[primary]+=.13;for(const key of order)if(key!==primary)weights[key]-=.065;
  let y=head+qh;const regions={};for(const key of order){const hh=Math.max(110,(body-gap*2)*weights[key]);regions[key]={x:m,y,w:w-2*m,h:hh};y+=hh+gap;}
  return{width:w,height:h,margin:m,portrait,fs,atlas:regions.atlas,layers:regions.layers,model:regions.model,inscription:{x:m,y:head,w:w-2*m,h:qh},relation:{x:m,y:head+qh+body+10,w:w-2*m,h:relationH},reflection:{x:m,y:h-foot-indexH-reflectionH,w:w-2*m,h:reflectionH},index:{x:m,y:h-foot-indexH,w:w-2*m,h:indexH},footer:{x:m,y:h-foot,w:w-2*m,h:foot}};
 }
 const short=h<560,head=44,foot=print?270:70,indexH=Math.max(print?84:54,Math.ceil(count/4)*(print?84:54)),body=h-head-indexH-foot-18,fs=short?12:Math.max(13,Math.min(18,w/96)),left=w*.225,base={x:left,y:head,w:w*.49,h:body};
 const atlas=emphasis==='ground'?{...base,w:w*.37,h:body*.52}:emphasis==='model'?{...base,w:w*.29,h:body*.56}:{...base,h:body*.98};
 const layers=emphasis==='ground'?{x:left,y:head+body*.22,w:w*.49,h:body*.76}:emphasis==='model'?{x:left,y:head+body*.59,w:w*.27,h:body*.39}:{x:left,y:head+body*.59,w:w*.49,h:body*.40};
 const modelX=emphasis==='model'?w*.535:w*.735;
 return{width:w,height:h,margin:m,portrait:false,short,fs,atlas,layers,model:{x:modelX,y:head,w:w-modelX-m,h:body},inscription:{x:m,y:head+3,w:left-m-w*.027,h:body*.52},relation:{x:m,y:head+body*.55,w:left-m-w*.025,h:body*.20},reflection:{x:m,y:head+body*.78,w:left-m-w*.025,h:body*.20},index:{x:m,y:h-foot-indexH,w:w-2*m,h:indexH},footer:{x:m,y:h-foot,w:w-2*m,h:foot}};
}

export function fitPaperText(c,draw,value,box,{size=18,leading=1.35,min=11,face=SANS,colour=INK}={}){
 const words=String(value||'').trim().split(/\s+/),wrap=font=>{c.font=font+'px '+face;const rows=[];let row='';for(const word of words){if(!word)continue;if(row&&c.measureText(row+' '+word).width<=box.w){row+=' '+word;continue;}if(row){rows.push(row);row='';}for(const letter of word){if(row&&c.measureText(row+letter).width>box.w){rows.push(row);row='';}row+=letter;}}if(row)rows.push(row);return rows;};
 let font=size,rows=wrap(font);while(rows.length*font*leading>box.h&&font>min){font-=.5;rows=wrap(font);}
 for(const [i,row]of rows.entries())draw.text(c,row,box.x,box.y+font+i*font*leading,font,face,colour);
 return{rows,size:font,lineHeight:font*leading,x:box.x,y:box.y,width:box.w,height:rows.length*font*leading,truncated:false};
}
function path(c,points){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();}
export function etchedGround(c,R,o,b){
 const layers=[...R.layers].sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl).slice(0,o.referenceCount),co=Math.cos(o.angle),si=Math.sin(o.angle),raw=layers.map((layer,i)=>({layer,i,rings:layer.rings.map(ring=>ring.map(([x,y])=>({x:x*co-y*si+i*o.spread*.12,y:(x*si+y*co)*.38+i*o.spread*.16+(layer.mean_depth_m_bsl-900)*.0014})))})),all=raw.flatMap(item=>item.rings.flat()),xs=all.map(p=>p.x),ys=all.map(p=>p.y),lo={x:Math.min(...xs),y:Math.min(...ys)},hi={x:Math.max(...xs),y:Math.max(...ys)},scale=Math.min((b.w-12)/(hi.x-lo.x||1),(b.h-16)/(hi.y-lo.y||1)),point=p=>({x:b.x+b.w*.5+(p.x-(lo.x+hi.x)/2)*scale,y:b.y+b.h*.5+(p.y-(lo.y+hi.y)/2)*scale}),polygons=[];
 for(const item of raw.slice().reverse())for(const ring of item.rings){
  const ps=ring.map(point),thickness=Math.max(2,Math.min(5,b.w*.005));
  c.save();c.translate(2,thickness);path(c,ps);c.fillStyle='#50614c24';c.fill();c.restore();
  path(c,ps);c.fillStyle=item.i%2?'#e4e2d1':'#f1eddf';c.fill();c.save();c.clip();c.strokeStyle='#344f3d33';c.lineWidth=.65;const gap=Math.max(4,b.w/125);for(let x=b.x-b.h;x<b.x+b.w+b.h;x+=gap){c.beginPath();c.moveTo(x,b.y+b.h);c.lineTo(x+b.h*.72,b.y);c.stroke();}c.restore();
  path(c,ps);c.strokeStyle='#365541c7';c.lineWidth=1; c.stroke();polygons.push({id:item.layer.id,points:ps});
 }
 return{polygons,depths:layers.map(l=>({id:l.id,mean_depth_m_bsl:l.mean_depth_m_bsl})),scope:'ENGRAVED_CUT_PAPER_OF_EXACT_INTERPRETED_RINGS_NOT_A_GEOLOGICAL_VOLUME'};
}
export function pointInPaperPolygon(p,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}

export function paintCounterground(c,o,data,{width:w,height:h,print=false},draw){
 const {A,W,R,D,S,E,visit}=data,composition=visitComposition(visit,A),l=countergroundLayout(w,h,{print,count:composition.places.length,emphasis:o.emphasis}),m=l.margin,fs=l.fs,p=l.portrait,sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data),accounts=artworkAccounts(o.modelAccount||'comparison'),textReports=[],markReports=[],modelBoxes=[],targetPoints=[];
 c.save();c.fillStyle=PAPER;c.fillRect(0,0,w,h);
 draw.text(c,'GEOLOGO-GRAPHIA',m,27,fs+1,SANS,INK);
 if(!p)draw.text(c,'BOUNDARY CONDITIONS / PANAGIOTIS KALANTZIS / 2026',w*.50,27,Math.max(10,fs-2),SANS,MUTED);
 const q=l.inscription,lens=o.lens||composition.reading_lens||'open';
 draw.text(c,'GRAPHIA / '+lens.toUpperCase()+(composition.process_focus?' · '+composition.process_focus.toUpperCase():''),q.x,q.y+fs,fs-2,SANS,MUTED);
 textReports.push({kind:'question',...fitPaperText(c,draw,o.question||composition.question,{x:q.x,y:q.y+fs+14,w:q.w,h:q.h-fs-15},{size:p?(w<700?31:55):l.short?30:Math.min(52,w*.032),min:p?22:l.short?12:22,face:SERIF,leading:1.08})});
 const a=l.atlas,geographicBox={x:a.x,y:a.y+16,w:a.w,h:a.h-22};
 c.save();if(o.emphasis==='ground')c.globalAlpha=.48;const drawing=printGeography(c,{A,W,composition,o,box:geographicBox,fs,draw,viewScale:selectedGeographyScale(A,composition)});c.restore();
 draw.text(c,'GEO / A RELATION BETWEEN PLACES',a.x,a.y+fs,Math.max(10,fs-2),SANS,MUTED);
 const g=l.layers,ground=etchedGround(c,R,o,{x:g.x,y:g.y+(p?24:4),w:g.w,h:g.h-(p?47:29)});
 draw.text(c,'INTERPRETED / '+ground.depths.map(x=>x.id).join(' · '),g.x,g.y+g.h-12,Math.max(10,fs-2),SANS,MUTED);
 draw.text(c,ground.depths.at(0).mean_depth_m_bsl.toFixed(1)+'–'+ground.depths.at(-1).mean_depth_m_bsl.toFixed(1)+' m below sea level',g.x,g.y+g.h+3,Math.max(10,fs-2),SANS,MUTED);
 const b=l.model,head=fs*3.6,tail=p?108:l.short?88:115,spread=accounts.length>1?Math.min(48,b.w*.12)*(o.inkSeparation??.4):0,field={x:b.x+spread,y:b.y+head,w:b.w-2*spread,h:Math.max(40,b.h-head-tail)};
 draw.text(c,'LOGOS / THE NUMERICAL IMPRINT',b.x,b.y+fs,Math.max(10,fs-2),SANS,MUTED);
 draw.text(c,o.family+' / '+o.time/3600+' h / '+(sample.family?.role||'UNEXPORTED')+(o.example?' / CURATED EXAMPLE':''),b.x,b.y+fs*2.5,Math.max(10,fs-2),SANS,MUTED);
 for(const [i,[kind,label]]of accounts.entries()){
  const offset=accounts.length>1?(i-1)*spread:0,box={...field,x:field.x+offset,y:field.y-offset*.25},report=carbonMarks(c,{D,S,sample,kind,box,kept},draw);report.print_registration_offset_pixels=[offset,-offset*.25];markReports.push(report);targetPoints.push(...report.targets);modelBoxes.push({...box,kind});
  const xx=b.x+i*b.w/accounts.length,yy=b.y+b.h-tail+12;draw.line(c,xx,yy,xx+20,yy,INKS[kind],2);draw.text(c,label,xx,yy+fs+2,Math.max(10,fs-2),SANS,INKS[kind]);
 }
 const legendY=b.y+b.h-tail+fs*2+20;
 draw.text(c,o.modelAccount==='error'?'○ ML lower / ● ML higher':'One coloured mark / one nonzero target',b.x,legendY,Math.max(10,fs-2),SANS,MUTED);
 draw.text(c,'Log radius & opacity · floor .32; grey = zero',b.x,legendY+fs+4,Math.max(10,fs-2),SANS,MUTED);
 if(!l.short)draw.text(c,'0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / dimensionless',b.x,legendY+2*(fs+4),Math.max(10,fs-2),SANS,MUTED);
 const relation=composition.relation_text||'A relation between these places remains open.',r=l.relation;
 textReports.push({kind:'relation',...fitPaperText(c,draw,l.short&&!print?'Your relation accompanies the places.':relation,r,{size:p?fs+2:fs+3,min:10,face:SERIF,leading:1.3})});
 if(p){const f=l.reflection;draw.line(c,m,f.y-12,w-m,f.y-12,'#4f665344',.7);draw.text(c,'AFTER LOOKING',m,f.y+fs,fs-2,SANS,MUTED);textReports.push({kind:o.response?'response':'limit',...fitPaperText(c,draw,o.response||careReading(o.care).outside,{x:m,y:f.y+fs+12,w:f.w,h:f.h-fs-20},{size:fs+1,min:12,leading:1.4,colour:MUTED})});}
 // The complete visitor index is part of the artwork, rather than a tiny key.
 const ix=l.index,cols=p?(print?2:1):4,cw=ix.w/cols,rh=p?(print?91:63):print?84:54;
 for(const [i,place]of composition.places.entries()){
  const x=ix.x+i%cols*cw,y=ix.y+Math.floor(i/cols)*rh;c.fillStyle=place.colour;c.beginPath();c.arc(x+3,y+12,3,0,Math.PI*2);c.fill();draw.text(c,String(place.ordinal).padStart(2,'0'),x+13,y+fs,fs-2,SANS,MUTED);
  const name=fitPaperText(c,draw,place.name,{x:x+38,y,w:cw-47,h:rh-20},{size:fs+(print?2:0),min:11,face:SERIF,leading:1.2});textReports.push({kind:'place',id:place.id,...name});
  draw.text(c,place.country+(print?' / '+place.source_label:''),x+38,y+name.height+fs+2,Math.max(10,fs-2),SANS,MUTED);
 }
 if(!composition.places.length)draw.text(c,'No places kept / an open geography',ix.x,ix.y+fs,fs,SANS,MUTED);
 const f=l.footer;draw.line(c,m,f.y+2,w-m,f.y+2,'#4f665344',.7);fitPaperText(c,draw,'What leaves our sight still occupies a place.',{x:m,y:f.y+8,w:f.w,h:38},{size:p?fs+5:l.short?22:29,min:15,face:SERIF,leading:1.1});
 const limit=composition.has_future_request?'VOID / 48 h requested; no supported image.':'VOID / The recorded model day ends at 24 h.';
 draw.text(c,limit,m,f.y+fs+43,Math.max(10,fs-2),SANS,MUTED);
 if(!p&&!print)draw.text(c,'Authored montage / separate coordinates',w*.62,f.y+fs+43,Math.max(10,fs-2),SANS,MUTED);
 if(!p&&(!l.short||print)&&o.response)textReports.push({kind:'response',...fitPaperText(c,draw,o.response,l.reflection,{size:fs-1,min:9,colour:MUTED})});
 if(print)textReports.push({kind:'care-limit',...fitPaperText(c,draw,careReading(o.care).outside,{x:m,y:f.y+76,w:f.w,h:45},{size:fs-3,min:11,colour:MUTED})});
 if(print||p){
  const notes=['Panagiotis Kalantzis / 2026 · Authored relations, not CO₂ routes.','Separate coordinates: geography, interpreted ground and model.','The Sleipner Group, Reference Dataset 2019 · Adapted.','TEST L1: simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'% · Model agreement.'];
  if(print)notes.push('Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Complete values: evidence JSON');
  let y=f.y+(print?138:100);for(const note of notes){const report=fitPaperText(c,draw,note,{x:m,y,w:f.w,h:h-y-8},{size:print?Math.max(11,Math.min(15,fs-3)):Math.max(10,fs-3),min:10,colour:MUTED,leading:1.3});textReports.push({kind:'source',...report});y+=report.height+4;}
 }
 c.restore();return{layout:l,drawing,modelBoxes,targetPoints,markReports,groundPolygons:ground.polygons,reference_depths:ground.depths,textReports,print_index:composition.places.map(p=>({ordinal:p.ordinal,name:p.name,country:p.country,source_label:p.source_label})),scope:COUNTERGROUND_SCOPE,revision:59,emphasis:o.emphasis,model_account:o.modelAccount,ink_separation:o.inkSeparation??.4,source_values_changed:false,graphic_meaning:'ARTIST_ARRANGED_GEOGRAPHY_INTERPRETED_CUT_AND_EXACT_TARGET_IMPRINT_NO_SPATIAL_REGISTRATION_OR_FLOW'};
}
