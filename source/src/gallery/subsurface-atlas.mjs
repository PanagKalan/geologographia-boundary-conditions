import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {careReading} from './critical-reading.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {carbonMarks} from './carbon-plate.mjs';
import {printGeography,engravedGround,selectedGeographyScale} from './landscape-plate.mjs';

const paper='#eeeadd',ink='#29433c',muted='#596c60',serif='Instrument, Georgia, serif',sans='Manrope, Arial, sans-serif';
const inks={computed:'#97533a',learned:'#356e67',reference:'#8c7f43',error:'#416574'};
export function subsurfaceLayout(w,h,{print=false,count=0,emphasis='relation'}={}){
 const portrait=w<700||w<1000&&h>w,m=portrait?Math.max(19,w*.05):w*.033;
 if(portrait){
  const indexH=print?Math.max(100,Math.ceil(count/2)*86):Math.max(70,count*60),head=45,qh=w<700?380:460,foot=print?180:118,body=h-head-qh-indexH-foot-45,gap=28;
  const atlasH=body*(emphasis==='relation'?.39:.32),groundH=body*(emphasis==='ground'?.33:.25),modelH=body-atlasH-groundH-2*gap;
  return{width:w,height:h,margin:m,portrait,atlas:{x:m,y:head,w:w-2*m,h:atlasH},layers:{x:m,y:head+atlasH+gap,w:w-2*m,h:groundH},model:{x:m,y:head+atlasH+groundH+gap*2,w:w-2*m,h:modelH},inscription:{x:m,y:h-foot-indexH-qh,w:w-2*m,h:qh},index:{x:m,y:h-foot-indexH,w:w-2*m,h:indexH}};
 }
 const compact=h<560;
 if(compact){const head=44,foot=50,indexH=count>4?112:56,body=Math.max(110,h-head-foot-indexH-12);return{width:w,height:h,margin:m,portrait:false,short:true,atlas:{x:w*.27,y:head,w:w*.43,h:body*.95},layers:{x:w*.27,y:head+body*.57,w:w*.43,h:body*.42},model:{x:w*.73,y:head,w:w*.24-m*.4,h:body},inscription:{x:m,y:head,w:w*.21,h:body},index:{x:m,y:h-foot-indexH,w:w-2*m,h:indexH}};}
 const short=h<650,head=44,foot=print?112:58,qh=short?100:Math.min(145,h*.20),indexH=print?Math.ceil(count/4)*84:count>4?112:56,start=head+qh+12,body=Math.max(170,h-start-indexH-foot-18),split=emphasis==='model'?.59:.66,aw=w*split-m*1.5,modelX=w*split+m*.6;
 return{width:w,height:h,margin:m,portrait,short,atlas:{x:m,y:start,w:aw,h:body*.96},layers:{x:m,y:start+body*(emphasis==='ground'?.45:.58),w:w*.58,h:body*(emphasis==='ground'?.54:.41)},model:{x:modelX,y:start,w:w-modelX-m,h:body*.97},inscription:{x:m,y:head,w:w-2*m,h:qh},index:{x:m,y:h-foot-indexH,w:w-2*m,h:indexH}};
}
function wrapped(c,draw,s,x,y,w,maxRows,size,leading,face=sans,colour=ink){
 const ratio=leading/size;let rows=[],font=size;
 const wrap=()=>{c.font=font+'px '+face;const out=[];let row='';for(const word of String(s).split(/\s+/)){if(!word)continue;if(row&&c.measureText(row+' '+word).width<=w){row+=' '+word;continue;}if(row){out.push(row);row='';}for(const ch of word){if(row&&c.measureText(row+ch).width>w){out.push(row);row='';}row+=ch;}}if(row)out.push(row);return out;};
 rows=wrap();while(rows.length>maxRows&&font>10){font-=.5;rows=wrap();}
 const lineHeight=font*ratio;for(const [i,row]of rows.entries())draw.text(c,row,x,y+i*lineHeight,font,face,colour);
 return{rows,size:font,lineHeight,x,y,width:w,height:rows.length*lineHeight,truncated:false};
}
export function paintSubsurfaceAtlas(c,o,data,{width:w,height:h,print=false},draw){
 const {A,W,R,D,S,E,visit}=data,composition=visitComposition(visit,A),l=subsurfaceLayout(w,h,{print,count:composition.places.length,emphasis:o.emphasis}),m=l.margin,p=l.portrait,fs=p?(w<700?13:19):l.short?12:Math.max(13,Math.min(17,w/100)),sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data),care=careReading(o.care),modelBoxes=[],targetPoints=[],markReports=[],textReports=[];
 c.save();c.fillStyle=paper;c.fillRect(0,0,w,h);
 draw.text(c,'GEOLOGO-GRAPHIA',m,p?25:29,fs+2,sans,ink);if(!p)draw.text(c,'BOUNDARY CONDITIONS / PANAGIOTIS KALANTZIS / 2026',w*.46,29,fs-2,sans,muted);
 const a=l.atlas;
 // A geographic plate with generous open paper, not a card or report cell.
 const relation=composition.relation_text||'The relation between these places remains open.',relationHeight=p?Math.min(112,a.h*.26):0;
 const drawing=printGeography(c,{A,W,composition,o,box:{x:a.x,y:a.y+14,w:a.w,h:a.h-22-relationHeight},fs,draw,viewScale:selectedGeographyScale(A,composition)});
 draw.text(c,'01 / ELSEWHERE',a.x,a.y+fs,fs-1,sans,muted);
 if(p)textReports.push({kind:'relation',...wrapped(c,draw,relation,a.x,a.y+a.h-relationHeight+18,a.w,6,fs+1,fs*1.45,serif)});
 else if(!l.short)textReports.push({kind:'relation',...wrapped(c,draw,relation,a.x,a.y+fs*3,a.w*.24,9,fs+1,fs*1.55,serif)});
 const g=l.layers,depths=engravedGround(c,R,o,{x:g.x,y:g.y+22,w:g.w,h:Math.max(35,g.h-29)},fs,draw);
 draw.text(c,'02 / BENEATH SLEIPNER',g.x,g.y+fs,fs-1,sans,muted);
 draw.text(c,depths.map(d=>d.id).join(' · ')+' / '+Math.min(...depths.map(d=>d.mean_depth_m_bsl)).toFixed(1)+'–'+Math.max(...depths.map(d=>d.mean_depth_m_bsl)).toFixed(1)+' m bsl',g.x,g.y+g.h-3,Math.max(10,fs-2),sans,muted);
 const b=l.model,accounts=artworkAccounts(o.modelAccount||'comparison'),header=fs*3.6,tail=p?90:l.short?78:111,box={x:b.x,y:b.y+header,w:b.w,h:Math.max(30,b.h-header-tail)};
 // The blank interval between the two drawings is deliberate: their local
 // coordinates have no verified registration. Overprint shifts are graphic.
 draw.text(c,'03 / THE NUMERICAL IMAGE',b.x,b.y+fs,fs-1,sans,muted);
 draw.text(c,o.family+' / '+o.time/3600+' h / '+(sample.family?.role||'UNEXPORTED')+(o.example?' / CURATED EXAMPLE':''),b.x,b.y+fs*2.5,Math.max(10,fs-2),sans,muted);
 for(const [i,[kind,label]]of accounts.entries()){
  const shift=accounts.length>1?(i-1)*Math.min(13,b.w*.035):0,fieldBox={...box,x:box.x+shift,y:box.y-shift*.6},report=carbonMarks(c,{D,S,sample,kind,box:fieldBox,kept},draw);
  report.print_registration_offset_pixels=[shift,-shift*.6];markReports.push(report);targetPoints.push(...report.targets);modelBoxes.push({...fieldBox,kind});
  const xx=b.x+i*b.w/accounts.length;draw.line(c,xx,b.y+b.h-tail+10,xx+17,b.y+b.h-tail+10,inks[kind],2);draw.text(c,label,xx,b.y+b.h-tail+fs+14,Math.max(10,fs-2),sans,inks[kind]);
 }
 const ly=b.y+b.h-tail+fs*2+21;
 draw.text(c,o.modelAccount==='error'?'○ ML lower / ● ML higher':'One mark / one nonzero numerical target',b.x,ly,Math.max(10,fs-2),sans,muted);
 if(!l.short){draw.text(c,'Fixed log radius & opacity / floor 0.32',b.x,ly+fs+5,Math.max(10,fs-2),sans,muted);draw.text(c,'0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / dimensionless',b.x,ly+(fs+5)*2,Math.max(10,fs-3),sans,muted);}
 const q=l.inscription;if(p)draw.line(c,m,q.y-8,w-m,q.y-8,'#536b5a55',.7);
 draw.text(c,'GRAPHIA / '+(o.lens||composition.reading_lens||'OPEN').toUpperCase()+(composition.process_focus?' · '+composition.process_focus.toUpperCase():''),q.x,q.y+fs,fs-2,sans,muted);
 const questionBlock=wrapped(c,draw,o.question||composition.question,q.x,q.y+fs+(p?48:l.short?42:62),p||l.short?q.w:q.w*.64,p?6:l.short?6:2,p?(w<700?31:48):l.short?29:Math.min(51,w*.035),p?(w<700?36:54):l.short?33:Math.min(55,w*.039),serif);textReports.push({kind:'question',...questionBlock});
 if(l.short)textReports.push({kind:'relation',...wrapped(c,draw,relation,q.x,q.y+60+questionBlock.height,q.w,6,fs,fs*1.4,serif)});
 if(p)textReports.push({kind:o.response?'response':'limit',...wrapped(c,draw,o.response||care.outside,q.x,q.y+(w<700?242:325),q.w,7,fs+1,(fs+1)*1.5,sans,muted)});
 if(!p&&!l.short)textReports.push({kind:o.response?'response':'limit',...wrapped(c,draw,o.response||care.outside,q.x+q.w*.7,q.y+fs+8,q.w*.3,7,fs-1,fs*1.5,sans,muted)});
 const index=l.index,cols=p?(print?2:1):4,cw=index.w/cols,rowHeight=p?(print?86:60):print?84:56;
 for(const [i,place]of composition.places.entries()){
  const x=index.x+i%cols*cw,y=index.y+Math.floor(i/cols)*rowHeight;
  c.fillStyle=place.colour;c.beginPath();c.arc(x+3,y+9,3,0,Math.PI*2);c.fill();draw.text(c,String(place.ordinal).padStart(2,'0'),x+13,y+fs,fs-2,sans,muted);
  const name=wrapped(c,draw,place.name,x+40,y+fs,cw-48,2,fs+(print?1:0),fs*1.25,serif);textReports.push({kind:'place',id:place.id,...name});
  draw.text(c,place.country+(print?' / '+place.source_label:''),x+40,y+fs+name.rows.length*(fs*1.25)+5,Math.max(10,fs-2),sans,muted);
 }
 if(!composition.places.length)draw.text(c,'No archival places kept / an open relation',index.x,index.y+fs,fs,sans,muted);
 const fy=h-(print?100:p?103:40);draw.line(c,m,fy-20,w-m,fy-20,'#536b5a55',.7);
 draw.text(c,'What leaves our sight still occupies a place.',m,fy,p?Math.max(17,fs+2):l.short?20:27,serif,ink);
 const absence=composition.has_future_request?'VOID / 48 h requested; no supported image.':'VOID / Recorded model fields end at 24 h.';
 draw.text(c,absence,m,fy+fs+12,Math.max(10,fs-2),sans,muted);
 if(p)draw.text(c,'Panagiotis Kalantzis / 2026',m,fy+fs*2+24,Math.max(10,fs-2),sans,muted);
 else draw.text(c,'Authored relation / separate spatial accounts',w*.62,fy+fs+12,Math.max(10,fs-2),sans,muted);
 if(print){draw.text(c,'The Sleipner Group, Reference Dataset 2019 · Adapted. Ground/model registration unverified.',m,h-49,Math.max(11,fs-3),sans,muted);draw.text(c,'TEST relative L1: simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'% · Model agreement, not field validation.',m,h-29,Math.max(11,fs-3),sans,muted);draw.text(c,'Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Complete values: evidence JSON',m,h-9,Math.max(10,fs-4),sans,muted);}
 c.restore();return{layout:l,drawing,modelBoxes,targetPoints,markReports,reference_depths:depths,textReports,print_index:composition.places.map(p=>({ordinal:p.ordinal,name:p.name,country:p.country,source_label:p.source_label})),scope:'VISITOR_SUBSURFACE_ATLAS_OF_SEPARATE_ACCOUNTS',revision:58,emphasis:o.emphasis,model_account:o.modelAccount,source_values_changed:false,graphic_meaning:'GEOGRAPHIC_RELATION_AND_INTERPRETED_CUT_WITH_EXACT_NUMERICAL_OVERPRINT_NOT_A_REGISTERED_CARBON_FIELD'};
}
