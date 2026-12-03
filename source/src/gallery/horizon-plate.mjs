import {paintLayer9Plan,paintSurveyStrip,layer9Caption,layer9Facts,layer9Data,sheetYear,LAYER9_NOTES,LAYER9_SHEET_SCOPE} from './layer9-sheet.mjs';
// Dwelling horizon. One speculative section of the visit: the world seen
// from Sleipner, the sea surface, interpreted ground at its representative
// depths, a separate numerical account as exploded model layers with three
// small multiples, and the time of the model. The drawing is authored. Each
// source keeps its own coordinates and values.
import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {paintModelStack,stackFrame,modelLayerOrder,layerSummary,cornerBrackets,formatValue,accountAvailable,MODEL_STACK_SCOPE} from './model-stack.mjs';
import {azimuthalPoint,selectedGeographyScale} from './landscape-plate.mjs';
import {paintFieldGeography,paintGlobeGeography,distanceCircle} from './field-atlas.mjs';
import {Layer9Ground} from './layer9-ground.mjs';
import {targetDistribution} from './atlas-analysis.mjs';
import {fitPaperText} from './counterground.mjs';
import {careReading} from './critical-reading.mjs';
import {referenceHatch} from './reference-study.mjs';
import {paintRegisterGlyph,REGISTERS,REGISTER_ORDER} from './evidence-register.mjs';

// the visitor can turn the world disc around Sleipner, like a paper disc on a pin. Distances
// from Sleipner keep their meaning; only the bearing of north on the paper changes.
let worldTurn=0;export const setHorizonWorldTurn=a=>{worldTurn=Number.isFinite(a)?((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2):0;};export const horizonWorldTurn=()=>worldTurn;
// the globe is turned in three dimensions; it starts centred on Sleipner.
const GLOBE_HOME={lon:1.9,lat:48};let globeView={...GLOBE_HOME};export const setHorizonGlobe=v=>{globeView={lon:((((v?.lon??GLOBE_HOME.lon)+180)%360)+360)%360-180,lat:Math.max(-80,Math.min(80,v?.lat??GLOBE_HOME.lat))};};export const horizonGlobe=()=>({...globeView});export const resetHorizonGlobe=()=>{globeView={...GLOBE_HOME};};
export const HORIZON_SCOPE='VISITOR_DWELLING_HORIZON_SECTION_OF_SEPARATE_EVIDENTIAL_REGISTERS';
const SANS='Manrope, Arial, sans-serif',SERIF='Instrument, Georgia, serif';
export const HORIZON_THEMES=Object.freeze({
 night:Object.freeze({paper:'#05080a',ink:'#e8ece2',muted:'#a3b3ab',line:'#9eafa833',grid:'#b8d4cc12',coast:'#9fc9bd8a',land:'#7da5a012',horizon:'#cbeee4',authored:'#e3b878',interpreted:'#8fd0c4',selected:'#ecc98e',computed:'#ece9dc',learned:'#6bd5cf',reference:'#dfba6d',zero:'#94a49f',lower:'#8bcce2',higher:'#efab83',void:'#8b938d',archival:'#dfe9cf',composed:'#c9e36f',glow:.11}),
 paper:Object.freeze({paper:'#ece9e1',ink:'#16191c',muted:'#4f5459',line:'#1f3fae2e',grid:'#1f3fae12',coast:'#1f3fae99',land:'#1f3fae0d',horizon:'#1f3fae',authored:'#9a5a12',interpreted:'#1f3fae',selected:'#9a5a12',computed:'#16191c',learned:'#1f3fae',reference:'#7a6418',zero:'#7d8287',lower:'#1f3fae',higher:'#b0391f',void:'#7d8287',archival:'#16191c',composed:'#1f3fae',glow:.06})
});
export const MULTIPLE_PLAIN=Object.freeze({computed:'the full calculation',learned:'the machine-learning result',reference:'the simpler estimate',error:'where ML differs'});
export const ACCOUNT_NAMES=Object.freeze({computed:'COMPUTED',learned:'ML',reference:'SIMPLER',error:'ML − COMPUTED'});
export const HORIZON_BREAK_M=790;
export const HORIZON_DEPTH_FLOOR_M=1045;
export const HORIZON_TIMES=Object.freeze([0,21600,43200,64800,86400]);

// Every region is reserved before drawing, so type never shares a baseline
// with another account. Portrait flows downward; landscape keeps a caption column.
export function horizonLayout(w,h,{print=false,count=0,emphasis='model',words=false,response=false}={}){
 const portrait=w<700||w<1000&&h>w,small=portrait&&w<700;
 if(portrait){
  const m=Math.max(18,w*.045),fs=small?13.5:20,cap=Math.max(9.5,fs-3.5),head=small?58:74,questionH=small?150:220,R=Math.min(w*.40,w/2-m),skyY=head+questionH,disc={cx:w/2,cy:skyY+cap*3.4+R,r:R},horizonY=skyY+cap*3.4+2*R+cap*2.6;
  const groundH=Math.max(small?300:470,w*(emphasis==='ground'?.92:.80)),ladderW=small?fs*4.4:fs*5.2,modelTop=horizonY+groundH+cap*3.4,modelW=w-2*m-ladderW,modelH=Math.max(small?250:420,modelW*(emphasis==='model'?1.02:.90)),model={x:m,y:modelTop,w:modelW,h:modelH},ladder={x:m+modelW,y:modelTop,w:ladderW,h:modelH},multiples={x:m,y:modelTop+modelH+cap*3.2,w:w-2*m,h:(w-2*m)/3*.86+cap*4},caption={x:m,y:multiples.y+multiples.h+cap,w:w-2*m,h:small?124:138};
  const time={x:m,y:caption.y+caption.h+cap,w:w-2*m,h:cap*9.8},relation={x:m,y:time.y+time.h+cap,w:w-2*m,h:words?(small?128:150):0},reflection={x:m,y:relation.y+relation.h+(words?cap:0),w:w-2*m,h:small?140:170},cols=w>=340?2:1,row=small?58:72,index={x:m,y:reflection.y+reflection.h+cap,w:w-2*m,h:Math.max(row,Math.ceil(count/cols)*row)},legend={x:m,y:index.y+index.h+cap,w:w-2*m,h:small?92:104},footer={x:m,y:legend.y+legend.h,w:w-2*m,h:(small?58:66)+(print?(small?340:310):0)};
  return{width:w,height:h,margin:m,fs,cap,portrait,small,short:false,print,inscription:{x:m,y:head,w:w-2*m,h:questionH-12},disc,atlas:{x:disc.cx-R,y:disc.cy-R,w:2*R,h:2*R},elsewhere:{x:m,y:skyY,w:w-2*m,h:cap*2},horizonY,ground:{x:m,y:horizonY,w:w-2*m,h:groundH},layers:{x:m,y:horizonY,w:w-2*m,h:groundH},rulerX:m+(small?44:62),model,ladder,multiples,caption,time,relation,reflection,index,legend,footer,cols,row,imageRight:w-m,required_height:Math.ceil(footer.y+footer.h)};
 }
 const m=Math.max(22,w*.028),fs=Math.max(12.5,Math.min(18,w/92)),cap=Math.max(9.5,fs-3.5),short=!print&&h<560,head=short?40:print?64:48,footH=short?34:print?58:52,notesH=print?(w>=1400?190:220):0,timeH=short?48:print?96:74,colW=w*(short?.30:.28),colX=w-colW-m,imageRight=colX-m*1.4,groundBottom=h-footH-notesH-timeH,top=head+(short?4:10),avail=Math.max(60,groundBottom-top);
 const skyFrac=emphasis==='relation'?.56:emphasis==='ground'?.44:.53,horizonY=top+avail*skyFrac,R=Math.max(22,Math.min((horizonY-top)/2-cap*.4,w*.16)),cx=Math.max(m+R+w*.03,w*.24),groundH=groundBottom-horizonY,rulerX=m+(short?50:74);
 const ladderW=short?fs*4.8:fs*5.6,modelW=Math.max(70,Math.min(w*(emphasis==='model'?.23:.20),(imageRight-cx)*.56)),model={x:imageRight-ladderW-modelW,y:horizonY+groundH*(short?.16:.13),w:modelW,h:groundH*(short?.80:.84)},ladder={x:model.x+modelW,y:model.y,w:ladderW,h:model.h};
 const cols=2,row=short?fs*1.55:fs*2.55,inscription={x:colX,y:head,w:colW,h:short?Math.max(70,(groundBottom-head)*.34):Math.max(110,(groundBottom-head)*.25)},index={x:colX,y:0,w:colW,h:Math.max(row,Math.ceil(count/cols)*row)};index.y=groundBottom-index.h;
 const free=Math.max(40,index.y-(inscription.y+inscription.h)-cap*2),relation={x:colX,y:inscription.y+inscription.h+cap,w:colW,h:words?free*.30:0},caption={x:colX,y:relation.y+relation.h+(words?cap*.8:0),w:colW,h:free*.34},multiples={x:colX,y:caption.y+caption.h+cap,w:colW,h:short?0:Math.min(colW/3*.8+cap*4,free*.36)},reflection={x:colX,y:multiples.y+multiples.h+cap*.8,w:colW,h:print?Math.max(0,index.y-cap*1.6-(multiples.y+multiples.h+cap*.8)):0};
 return{width:w,height:h,margin:m,fs,cap,portrait:false,small:false,short,print,inscription,disc:{cx,cy:horizonY-R-cap*.4,r:R},atlas:{x:cx-R,y:horizonY-2*R-cap*.4,w:2*R,h:2*R},elsewhere:{x:cx+R+fs*1.2,y:Math.max(top,horizonY-2*R-cap*.4),w:Math.max(80,imageRight-(cx+R+fs*1.2)),h:cap*5},band:(()=>{const x=cx+R+fs*1.6,y=Math.max(top,horizonY-2*R-cap*.4)+cap*5.8,h=horizonY-cap*5.2-y;return{x,y,w:Math.max(0,imageRight-x),h:Math.max(0,h)};})(),horizonY,ground:{x:m,y:horizonY,w:imageRight-m,h:groundH},layers:{x:rulerX,y:horizonY,w:model.x-rulerX,h:groundH},rulerX,model,ladder,multiples,caption,time:{x:m,y:groundBottom,w:w-m,h:timeH},relation,reflection,index,legend:{x:w*(short?.36:.44),y:h-footH-notesH,w:w*(short?.64:.56)-m,h:footH},footer:{x:m,y:h-footH-notesH,w:w-2*m,h:footH+notesH},cols,row,imageRight,required_height:h};
}

// SLEIPNER IN SECTION / a schematic drawn to depth: sea, overburden, the mudstone seal, the
// Utsira Sand with its nine CO₂ layers and the injection point. Depths from the sources in
// FACT_CHECK.md section A; widths are not to scale.
function paintSleipnerSection(c,d,b,{cap,fs,t,depths,label}){
 const top=b.y+cap*2.2,bot=b.y+b.h-cap*.4,y=z=>top+(bot-top)*(z<=80?z/80*.12:z<=700?.12+(z-80)/620*.2:.32+(z-700)/400*.68),x0=b.x,size0=Math.max(8.5,cap-1.5);c.font=`${size0}px Inter, sans-serif`;const tw=c.measureText('L9 · 802 M · UNDER THE SEAL').width*1.14+cap*1.2,x1=b.x+Math.max(b.w*.3,Math.min(b.w*.62,b.w-tw)),wx=x0+(x1-x0)*.42;
 label('section-kicker','SLEIPNER / IN SECTION',b.x,b.y+cap,cap,t.muted);
 c.save();
 c.fillStyle=t.interpreted;c.globalAlpha=.13;c.fillRect(x0,y(0),x1-x0,y(80)-y(0));c.globalAlpha=1;
 c.strokeStyle=t.interpreted;c.lineWidth=.8;c.beginPath();for(let x=x0;x<=x1;x+=4)c.lineTo(x,y(0)+Math.sin(x*.25)*1.2);c.stroke();
 c.strokeStyle=t.line;c.setLineDash([2,3]);for(let z=200;z<700;z+=100){c.beginPath();c.moveTo(x0,y(z));c.lineTo(x1,y(z));c.stroke();}c.setLineDash([]);
 c.fillStyle=t.muted;c.globalAlpha=.35;c.fillRect(x0,y(700),x1-x0,y(800)-y(700));c.globalAlpha=1;
 c.fillStyle=t.reference;c.globalAlpha=.08;c.fillRect(x0,y(800),x1-x0,y(1100)-y(800));c.globalAlpha=1;
 for(let i=0;i<220;i++){const px=x0+((i*53)%997)/997*(x1-x0),pz=800+((i*131)%991)/991*300;c.fillStyle=t.muted;c.globalAlpha=.25;c.fillRect(px,y(pz),1,1);}c.globalAlpha=1;
 for(const L of depths){const yy=y(L.mean_depth_m_bsl),half=(x1-x0)*(L.id==='L9'?.36:.16+.12*Math.abs(Math.sin(L.number)));c.strokeStyle=L.id==='L9'?t.authored:t.reference;c.lineWidth=L.id==='L9'?1.8:1.1;c.beginPath();c.moveTo(wx-half*.4,yy);c.lineTo(wx+half,yy);c.stroke();}
 c.strokeStyle=t.ink;c.lineWidth=1.1;c.beginPath();c.moveTo(wx,y(0)-cap*.9);c.lineTo(wx,y(1012));c.stroke();
 c.fillStyle=t.ink;c.fillRect(wx-7,y(0)-cap*1.4,14,cap*.5);c.beginPath();c.arc(wx,y(1012),2.6,0,Math.PI*2);c.fill();
 const size=Math.max(8.5,cap-1.5),lx=x1+cap*.8;
 const tag=(txt,z,col)=>{d.line(c,x1+2,y(z),lx-3,y(z),t.line,.6);label('section-tag',txt,lx,y(z)+size*.35,size,col||t.muted);};
 tag('SEA · 80 M',40,t.interpreted);tag('OVERBURDEN · NOT TO SCALE',390);tag('MUDSTONE SEAL',735);tag('L9 · 802 M · UNDER THE SEAL',806,t.authored);tag('UTSIRA SAND · 9 LAYERS',915,t.reference);tag('INJECTION · 1,012 M',1012,t.ink);
 c.restore();
 return{x:b.x,y:b.y,w:b.w,h:b.h,scope:'SCHEMATIC_SECTION_DEPTHS_TO_SCALE_WIDTHS_NOT'};
}
// LAYER 9 / THE COMPUTED ACCOUNT: the relief of plate 9 and the yearly areas of footprint and simulation.
let ground3d=null;
function groundImage(F,year,w,h,tone){
 if(typeof document==='undefined'||!F?.yearly)return null;
 try{if(!ground3d){const cv=document.createElement('canvas');ground3d=new Layer9Ground(F,{canvas:cv,readout:{textContent:''}});}
  ground3d.size={width:w,height:h};ground3d.bare=true;ground3d.year=year;ground3d.render(false);return ground3d.canvas;}catch(e){return null;}
}
function paintLayer9Data(c,d,b,{cap,fs,t,year,label}){
 const F=typeof window!=='undefined'?window.GG_FIELD:null;if(!F)return null;
 label('data-kicker','LAYER 9 / AREA BY YEAR',b.x,b.y+cap,cap,t.muted);
 const room=b.h>=150&&b.w>=380,gw=room?Math.min(b.w*.44,b.h*1.25):0,gh=b.h-cap*1.6,img=room?groundImage(F,Math.min(2010,Math.max(1999,year)),gw,gh,t):null;
 if(img){c.save();c.globalAlpha=.95;c.drawImage(img,b.x,b.y+cap*1.4,gw,gh);c.restore();}
 // yearly areas: footprint (survey years) against the calibrated simulation (every year).
 const cx=b.x+(gw?gw+cap*1.2:cap*.4),cw=b.x+b.w-cx,ct=b.y+cap*4,ch=b.h-cap*6.2,Y=F.yearly,years=Y.years,max=1.8,X=yr=>cx+(yr-1999)/11*cw,V=v=>ct+ch-v/max*ch;
 if(cw<80||ch<40)return{x:b.x,y:b.y,w:b.w,h:b.h};
 c.save();c.fillStyle=t.authored;c.globalAlpha=.08;c.fillRect(X(2007),ct,X(2010)+4-X(2007),ch);c.globalAlpha=1;
 c.strokeStyle=t.line;c.lineWidth=.6;for(const v of [0,.5,1,1.5]){c.beginPath();c.moveTo(cx,V(v));c.lineTo(cx+cw,V(v));c.stroke();}
 c.strokeStyle=t.computed;c.lineWidth=1.4;c.beginPath();years.forEach((yr,i)=>{const px=X(yr),py=V(Y.area_km2[i]);i?c.lineTo(px,py):c.moveTo(px,py);});c.stroke();
 c.fillStyle=t.interpreted;F.years.forEach((yr,j)=>{c.beginPath();c.arc(X(yr),V(F.area_km2.seismic[j]),3,0,Math.PI*2);c.fill();});
 c.strokeStyle=t.authored;c.lineWidth=1.2;c.beginPath();c.moveTo(X(year),ct);c.lineTo(X(year),ct+ch);c.stroke();c.restore();
 const size=Math.max(8.5,cap-1.5);
 label('data-axis','KM²',cx,ct-size*.5,size,t.muted);for(const yr of [1999,2004,2010])label('data-axis',String(yr),X(yr)-size*1.2,ct+ch+size*1.4,size,t.muted);
 label('data-axis','FORECAST',X(2007)+2,ct+ch-size*.4,size,t.authored);
 const ky=b.y+cap*2.5;c.font=`${size}px Inter, sans-serif`;const k2=cx+c.measureText('FOOTPRINT').width*1.15+size*2.2;c.fillStyle=t.interpreted;c.beginPath();c.arc(cx+3,ky-size*.35,2.6,0,Math.PI*2);c.fill();label('data-key','FOOTPRINT',cx+9,ky,size,t.muted);
 c.strokeStyle=t.computed;c.lineWidth=1.4;c.beginPath();c.moveTo(k2,ky-size*.35);c.lineTo(k2+10,ky-size*.35);c.stroke();label('data-key','SIMULATION',k2+14,ky,size,t.muted);
 return{x:b.x,y:b.y,w:b.w,h:b.h,scope:'LAYER9_RELIEF_AND_YEARLY_AREAS_FROM_FIELD_DATA'};
}

export function horizonSurfaceSize(width,{count=0,print=false,words=true,response=true,emphasis='model',portrait=false}={}){
 if(width>=700&&!portrait)return{width,height:print?Math.round(width*.86)+Math.max(0,count-6)*24:Math.round(width*.70),print};
 return{width,height:horizonLayout(width,4000,{print,count,words,response,emphasis}).required_height,print};
}

function smallCaps(c,d,s,x,y,size,colour,align='left'){c.font=size+'px '+SANS;const width=c.measureText(s).width;d.text(c,s,align==='right'?x-width:align==='center'?x-width/2:x,y,size,SANS,colour);return{x:align==='right'?x-width:align==='center'?x-width/2:x,y:y-size,width,height:size*1.25};}
function glowLine(c,points,colour,width,glow,dash=null){
 for(const [k,a]of [[6,glow*.5],[3,glow],[1,.92]]){c.save();c.globalAlpha=a;c.strokeStyle=colour;c.lineWidth=width*k;c.lineCap='round';c.setLineDash(k===1&&dash?dash:[]);c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();c.restore();}
}
// Depth on paper: a broken vertical scale keeps every mean depth exact while the
// unrepresented upper column is compressed. The break is drawn and declared.
export function horizonDepthScale(horizonY,groundH,{breakM=HORIZON_BREAK_M,floorM=HORIZON_DEPTH_FLOOR_M}={}){
 const upper=groundH*.14,gap=groundH*.07,lower=groundH*.68,y=d=>d<=breakM?horizonY+upper*Math.max(0,d)/breakM:horizonY+upper+gap+lower*(Math.min(d,floorM)-breakM)/(floorM-breakM);
 return{y,break_y:horizonY+upper+gap*.5,upper_px:upper,lower_px:lower,break_m:breakM,floor_m:floorM,scope:'BROKEN_GRAPHIC_DEPTH_SCALE_EXACT_MEAN_DEPTHS_NOT_A_SURVEYED_SECTION'};
}
export function horizonStack(R,o,{cx,halfWidth,scale,sliceH}){
 const layers=[...R.layers].sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl).slice(0,o.referenceCount??9),co=Math.cos(o.angle??-.45),si=Math.sin(o.angle??-.45);
 const all=layers.flatMap(l=>l.rings.flat()),us=all.map(([x,z])=>x*co-z*si),vs=all.map(([x,z])=>x*si+z*co),uMid=(Math.min(...us)+Math.max(...us))/2,vMid=(Math.min(...vs)+Math.max(...vs))/2,uSpan=Math.max(...us)-Math.min(...us)||1,vSpan=Math.max(...vs)-Math.min(...vs)||1;
 const sx=2*halfWidth/uSpan,sy=Math.min(sx*(.06+.7*(o.spread??.55)),sliceH*1.8/vSpan);
 return{layers,project:([x,z],depth)=>({x:cx+(x*co-z*si-uMid)*sx,y:scale.y(depth)+(x*si+z*co-vMid)*sy}),sx,sy};
}

export function paintDwellingHorizon(c,o,data,{width:w,height:h,print=false},draw){
 if(![w,h].every(n=>Number.isFinite(n)&&n>0))throw Error('INVALID_HORIZON_VIEWPORT');
 const {D,S,R,E,A,W,visit}=data,tone=o.horizonTone==='paper'?'paper':'night',t=HORIZON_THEMES[tone],composition=visitComposition(visit,A),relationText=composition.relation_text||'',response=o.response||'',l=horizonLayout(w,h,{print,count:composition.places.length,emphasis:o.emphasis,words:!!relationText,response:!!response}),{margin:m,fs,cap,portrait:p,small}=l;
 const d={...draw,text:(ctx,s,x,y,size,face,colour)=>draw.text(ctx,s,x,y,size,face,colour||t.ink),line:(ctx,x,y,xx,yy,colour,width)=>draw.line(ctx,x,y,xx,yy,colour||t.line,width)};
 const textReports=[],labels=[],sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,data),mainKind=!o.modelAccount||o.modelAccount==='comparison'?'computed':o.modelAccount,others=['computed','learned','reference','error'].filter(k=>k!==mainKind).slice(0,3),shown=[mainKind,...others],accounts=shown.map(k=>[k,ACCOUNT_NAMES[k]]),modelBoxes=[],targetPoints=[],markReports=[],registersDrawn=new Set(),capInk=t.muted,order=modelLayerOrder(D,S);
 const label=(kind,s,x,y,size,colour,align)=>{const r=smallCaps(c,d,s,x,y,size,colour,align);labels.push({kind,text:s,...r});return r;};
 // the time strip and its VOID label are located once, so other labels can keep clear of them.
 const timeGeometry=(()=>{const tl=l.time,ty=p?tl.y+cap*4.4:tl.y+tl.h*.54,x0=tl.x+(p?0:fs*7.8),x24=p?w-m-fs*7.5:Math.min(l.imageRight*.84,x0+w*.36),vx=x24+12,vy=ty-cap*1.3,text=composition.has_future_request?(small?'VOID / A LATER SURVEY REQUESTED':'VOID / A LATER SURVEY REQUESTED · NOT PUBLIC'):(small?'VOID / AFTER 2010':'VOID / SURVEYED AFTER 2010, NOT PUBLIC');c.font=cap+'px '+SANS;const tw=c.measureText(text).width,lx=p?Math.max(tl.x+cap*1.45,Math.min(vx+cap*1.45,w-m-tw)):vx+cap*1.45;return{tl,ty,x0,x24,vx,vy,text,label:{x:lx-cap*1.2,y:vy-cap,width:tw+cap*1.2,height:cap*1.25}};})();
 const overlaps=(a,b,pad=2)=>a.x<b.x+b.width+pad&&b.x<a.x+a.width+pad&&a.y<b.y+b.height+pad&&b.y<a.y+a.height+pad;
 c.save();c.fillStyle=t.paper;c.fillRect(0,0,w,h);

 // A fine survey grid belongs to the drawing surface, not to any dataset.
 c.save();c.strokeStyle=t.grid;c.lineWidth=.6;c.beginPath();const step=p?22:26;for(let x=m;x<=l.imageRight+.1;x+=step){c.moveTo(x,l.horizonY);c.lineTo(x,l.ground.y+l.ground.h);}for(let y=l.horizonY;y<=l.ground.y+l.ground.h+.1;y+=step){c.moveTo(m,y);c.lineTo(l.imageRight,y);}c.stroke();c.restore();

 // Header and the carried question.
 if(small){d.text(c,'GeoLogoGraphia',m,26,19,SERIF,t.ink);label('header','BOUNDARY CONDITIONS',m,41,11,capInk);}
 else{const hs=Math.max(20,fs*1.55);c.font=hs+'px '+SERIF;d.text(c,'GeoLogoGraphia',m,30,hs,SERIF,t.ink);const tw=c.measureText('GeoLogoGraphia').width;label('header','BOUNDARY CONDITIONS · YOUR CARTOGRAPHY',m+tw+14,28,Math.max(10,fs-3),capInk);if(!l.short)label('header','PANAGIOTIS KALANTZIS / 2026',w-m,26,Math.max(10,fs-3),capInk,'right');}
 const q=l.inscription;label('kicker',small?'GRAPHIA / SHEET 05':'GRAPHIA / SHEET 05 / A SPECULATIVE SECTION OF THE VISIT',q.x,q.y+cap,cap,capInk);
 const questionReport=fitPaperText(c,d,o.question||composition.question,{x:q.x,y:q.y+cap+10,w:q.w,h:q.h-cap-10},{size:small?30:p?46:l.short?22:print?40:32,min:small?20:p?26:l.short?13:18,face:SERIF,leading:1.08,colour:t.ink});textReports.push({kind:'question',...questionReport});
 // The caption column flows from the measured question; portrait keeps reserved regions.
 let sectionBox=null,dataBox=null;
 const showIndex=p||l.short,indexTop=showIndex?l.index.y:l.index.y+l.index.h;
 const quiet={...d,text(){}},col=p?null:(()=>{const top=questionReport.y+questionReport.height+cap*2,bottom=indexTop-cap*1.6;let y=top,relation=null;if(relationText){const probe=fitPaperText(c,quiet,relationText,{x:q.x,y:y+cap+8,w:q.w,h:Math.max(cap*2,(bottom-top)*.26)},{size:fs+1,min:10.5,face:SERIF,leading:1.22});relation={x:q.x,y,w:q.w,h:cap+8+probe.height+2};y+=relation.h+cap*1.5;}const rest=Math.max(cap*6,bottom-y),multiH0=l.short?0:Math.min(q.w/3*.8+cap*4,rest*.36),captionH=Math.max(cap*5,Math.min(print?cap*15:cap*10.5,rest-multiH0-(print?rest*.22:0)-cap)),accH=l.short?0:cap*17,multiH=l.short||print?multiH0:0,caption={x:q.x,y,w:q.w,h:captionH},multiples={x:q.x,y:caption.y+caption.h+cap,w:q.w,h:multiH},ry=multiples.y+multiples.h+cap*1.2,reflection={x:q.x,y:bottom,w:q.w,h:0};return{relation:relation||{x:q.x,y,w:q.w,h:0},caption,multiples,reflection};})(),regions=col||{relation:l.relation,caption:l.caption,multiples:l.multiples,reflection:l.reflection};

 // 01 ELSEWHERE / the archive as a globe that the visitor can turn. Rings of equal
 // great-circle distance from Sleipner stay true as the globe turns.
 const disc=l.disc;
 c.save();c.strokeStyle=t.horizon;c.lineWidth=.8;for(const [k,a]of [[1.07,t.glow*1.1],[1.15,t.glow*.75],[1.26,t.glow*.45]]){c.globalAlpha=a;c.beginPath();c.arc(disc.cx,disc.cy,disc.r*k,Math.PI*1.02,Math.PI*1.98);c.stroke();}c.restore();
 const turned=paintGlobeGeography(c,{A,W,composition,o,box:{x:disc.cx-disc.r,y:disc.cy-disc.r,w:disc.r*2,h:disc.r*2},fs:Math.max(10,fs-1),draw:d,theme:t,view:globeView}),geography={...turned,globe_view:{...globeView}};
 const sleipner=turned.centre,ringReports=[];
 c.save();c.beginPath();c.arc(disc.cx,disc.cy,disc.r,0,Math.PI*2);c.clip();c.strokeStyle=t.horizon;c.lineWidth=.6;c.setLineDash([2,4]);
 const centreRecord=A.records.find(p=>/sleipner/i.test(p.name))||{lon:1.9,lat:58.4};
 for(const km of [2000,5000,10000]){const pts=distanceCircle(centreRecord,km).map(turned.project);c.globalAlpha=.42;c.beginPath();let on=false,best=null;for(const q of pts){if(!q.front){on=false;continue;}if(on)c.lineTo(q.x,q.y);else{c.moveTo(q.x,q.y);on=true;}if(!best||q.y>best.y)best=q;}c.stroke();if(best)ringReports.push({km,x:best.x,y:best.y});}
 c.setLineDash([1,3]);if(sleipner.front)for(const point of geography.points){c.globalAlpha=point.front?.55:.2;c.strokeStyle=point.colour;c.beginPath();c.moveTo(sleipner.x,sleipner.y);c.lineTo(point.x,point.y);c.stroke();}c.restore();
 if(disc.r>=90){const size=Math.max(8.5,cap-1.5);for(const r of ringReports)if(r.y<disc.cy+disc.r-size)label('distance-ring',r.km.toLocaleString('en-GB')+' km',r.x+3,r.y-3,size,capInk);}
 if(sleipner.front){c.save();c.strokeStyle=t.authored;c.lineWidth=1.2;c.beginPath();c.arc(sleipner.x,sleipner.y,4.5,0,Math.PI*2);c.stroke();c.restore();}
 for(const point of geography.points){c.save();for(const [r,a]of [[12,t.glow*.6],[7,t.glow*1.4]]){c.globalAlpha=a;c.fillStyle=point.colour;c.beginPath();c.arc(point.x,point.y,r,0,Math.PI*2);c.fill();}c.restore();}
 registersDrawn.add('archival');if(geography.points.length)registersDrawn.add('composed');
 {const e=l.elsewhere;paintRegisterGlyph(c,'archival',e.x+cap*.55,e.y+cap*.62,cap*1.15,t.archival);label('elsewhere','01  ELSEWHERE / THE WORLD FROM SLEIPNER',e.x+cap*1.45,e.y+cap,cap,t.ink);
 if(!p&&l.band&&l.band.h>cap*9&&l.band.w>cap*24){const b=l.band,gap=cap*2,sw=Math.min(b.w*.46,Math.max(cap*22,b.h*1.3));
  sectionBox=paintSleipnerSection(c,d,{x:b.x,y:b.y,w:sw,h:b.h},{cap,fs,t,depths:[...R.layers],label});
  dataBox=paintLayer9Data(c,d,{x:b.x+sw+gap,y:b.y,w:b.w-sw-gap,h:b.h},{cap,fs,t,year:sheetYear(o),label});}
  if(p&&!composition.places.length)label('empty','No places kept: an open geography.',e.x+cap*1.45,e.y+cap*2.5,cap,capInk);
  if(!p)textReports.push({kind:'elsewhere-note',...fitPaperText(c,d,(composition.places.length?'':'No places kept: an open geography. ')+'A globe you can turn: drag it. Faint marks are on the far side. Rings: 2,000, 5,000 and 10,000 km from Sleipner. Approximate locations; dated sources.',{x:e.x,y:e.y+cap*1.5,w:e.w,h:e.h-cap*1.5},{size:cap,min:9,leading:1.32,colour:capInk})});}

 // INFRASTRUCTURAL / the sea surface at Sleipner.
 const hy=l.horizonY;glowLine(c,[{x:0,y:hy},{x:p?w:l.imageRight+m*.7,y:hy}],t.horizon,1.1,t.glow);
 if(p){label('surface','SEA SURFACE / SLEIPNER',m,hy-cap*.7,cap,t.ink);label('infrastructural',small?'CO₂ SEPARATED FROM PRODUCED GAS':'INFRASTRUCTURAL · CO₂ SEPARATED FROM PRODUCED NATURAL GAS',w-m,hy+cap*1.55,cap,capInk,'right');}
 else{label('surface','SEA SURFACE / SLEIPNER, NORWEGIAN NORTH SEA',l.imageRight,hy-cap*2.05,cap,t.ink,'right');label('infrastructural','INFRASTRUCTURAL · CO₂ SEPARATED FROM PRODUCED NATURAL GAS',l.imageRight,hy-cap*.7,cap,capInk,'right');}

 // GEOLOGICAL / exact interpreted rings at representative mean depths.
 const scale=horizonDepthScale(hy,l.ground.h),rulerX=l.rulerX,axisX=disc.cx,stackHalf=p?Math.max(30,Math.min(axisX-rulerX-16,w-m-axisX)):Math.max(30,Math.min(axisX-rulerX-20,l.model.x-axisX-34)),geom=horizonStack(R,o,{cx:axisX,halfWidth:stackHalf,scale,sliceH:l.ground.h*.19});
 const polygons=[],selectedId=composition.reference_layer_read;
 for(const layer of [...geom.layers].reverse()){
  const chosen=layer.id===selectedId,colour=chosen?t.selected:t.interpreted;c.save();c.beginPath();
  for(const ring of layer.rings){const ps=ring.map(pt=>geom.project(pt,layer.mean_depth_m_bsl));ps.forEach((pt,i)=>i?c.lineTo(pt.x,pt.y):c.moveTo(pt.x,pt.y));c.closePath();polygons.push({id:layer.id,points:ps});}
  c.globalAlpha=chosen?.22:.075;c.fillStyle=colour;c.fill('evenodd');c.globalAlpha=chosen?.95:.66;c.strokeStyle=colour;c.lineWidth=chosen?1.5:.8;c.stroke();
  if(chosen){c.globalAlpha=.34;c.lineWidth=.5;c.beginPath();for(const seg of referenceHatch(layer.rings,30).segments){const [a,b]=seg.map(pt=>geom.project(pt,layer.mean_depth_m_bsl));c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);}c.stroke();}
  c.restore();
 }
 registersDrawn.add('interpreted');
 {const chosen=polygons.filter(v=>v.id===selectedId).flatMap(v=>v.points);if(chosen.length){const xs=chosen.map(v=>v.x),ys=chosen.map(v=>v.y),bx={x:Math.min(...xs)-5,y:Math.min(...ys)-5,w:Math.max(...xs)-Math.min(...xs)+10,h:Math.max(...ys)-Math.min(...ys)+10},layer=geom.layers.find(v=>v.id===selectedId);cornerBrackets(c,bx,t.selected,{size:7,width:1,alpha:.9});
  const tag=selectedId+' · '+layer.mean_depth_m_bsl.toFixed(1)+' M BSL · YOUR READING';c.font=Math.max(9,cap-1)+'px '+SANS;const tw=c.measureText(tag).width,tx=Math.max(l.rulerX+8,Math.min(bx.x+bx.w-tw,(p?w-m:l.model.x-8)-tw));label('selected-tag',tag,tx,bx.y+bx.h+Math.max(9,cap-1)+4,Math.max(9,cap-1),t.selected);}}
 // A fixed depth register: evenly spaced labels with straight leaders to exact ticks.
 const depths=geom.layers.map(v=>({id:v.id,mean_depth_m_bsl:v.mean_depth_m_bsl})),regTop=scale.y(HORIZON_BREAK_M)+fs*.5,regBottom=scale.y(HORIZON_DEPTH_FLOOR_M)-fs*.1,regStep=depths.length>1?(regBottom-regTop)/(depths.length-1):0,labelSize=Math.max(9.5,fs-(small?3:2.5));
 d.line(c,rulerX,hy,rulerX,scale.break_y-4,t.line,.8);d.line(c,rulerX,scale.break_y+4,rulerX,scale.y(HORIZON_DEPTH_FLOOR_M),t.line,.8);
 for(const k of [-1,1])d.line(c,rulerX-5,scale.break_y+k*3-2,rulerX+5,scale.break_y+k*3+2,t.muted,.8);
 label('depth','0 m',rulerX-7,hy+cap*1.25,cap,capInk,'right');
 for(const [i,v]of depths.entries()){
  const yy=scale.y(v.mean_depth_m_bsl),ly=regTop+i*regStep,chosen=v.id===selectedId,colour=chosen?t.selected:capInk;d.line(c,rulerX-3,yy,rulerX+5,yy,chosen?t.selected:t.interpreted,1);
  c.save();c.globalAlpha=.5;d.line(c,rulerX-7,ly-labelSize*.32,rulerX-3,yy,colour,.6);c.restore();
  label('depth',v.id+' '+v.mean_depth_m_bsl.toFixed(1),rulerX-9,ly,labelSize,colour,'right');
 }
 label('depth','m bsl',rulerX-9,regBottom+labelSize*1.55,Math.max(9,labelSize-1),capInk,'right');
 if(!small&&!l.short){const tagBox=labels.find(v=>v.kind==='selected-tag'),gx=rulerX+16+cap*1.45,gy=Math.max(hy+cap*1.15,Math.min(hy+l.ground.h*.085,tagBox?tagBox.y-cap*.3-2:Infinity)),full='02  NINE OUTLINES / 2010';c.font=cap+'px '+SANS;
  // the depth range is already on the ruler; it is dropped here if it would run into the reading tag.
  const clash=tagBox&&gx+c.measureText(full).width>tagBox.x-4&&gy+cap*.3>tagBox.y,s=full;paintRegisterGlyph(c,'interpreted',rulerX+16+cap*.55,gy-cap*.36,cap*1.15,t.interpreted);label('geological',s,gx,gy,cap,capInk);}

 // The authored axis: from the centre of the world drawing to the deepest
 // footprint. It is not a well path, a plume or a measured migration.
 const bottomY=scale.y(depths.at(-1).mean_depth_m_bsl);
 // no drawn connector: the globe and the store below it are read side by side.

 // LOGOS / Layer 9 in plan: the seismic footprint, the calibrated simulation and the
 // 2006 footprint carried forward. Its coordinates are the benchmark grid, not the outlines.
 const year=sheetYear(o),F=layer9Data(),mb=l.model,pal={ink:t.ink,muted:capInk,interpreted:t.interpreted,computed:t.computed,authored:t.authored,paper:t.paper,void:t.void};
 c.save();c.globalAlpha=t.glow*.5;c.fillStyle=t.horizon;c.fillRect(mb.x,mb.y,mb.w,mb.h);c.restore();c.save();c.fillStyle=t.paper;c.globalAlpha=.9;c.fillRect(mb.x+1,mb.y+1,mb.w-2,mb.h-2);c.restore();
 const carried=o.modelAccount||'comparison',show={comparison:{footprint:true,simulation:true,persistence:true},computed:{footprint:true,simulation:false,persistence:false},learned:{footprint:false,simulation:true,persistence:false},reference:{footprint:false,simulation:false,persistence:true}}[carried]||{footprint:true,simulation:true,persistence:true};
 const main=paintLayer9Plan(c,mb,{year,palette:pal,show,pad:Math.max(8,fs*.6),font:SANS});markReports.push(main);modelBoxes.push({...mb,kind:'layer9',role:'main'});
 cornerBrackets(c,mb,t.horizon,{size:Math.max(8,fs*.75),width:1,alpha:.85});registersDrawn.add('computed');registersDrawn.add('interpreted');
 // the ladder reads the overlap of each survey year.
 const lad=l.ladder,ladderReport=[];
 if(F){const ys=F.years,ladderTop=mb.y+cap*2.4,ladderBottom=mb.y+mb.h-cap*1.4,stepY=(ladderBottom-ladderTop)/(ys.length-1);label('ladder-head','YEAR · OVERLAP',lad.x+6,mb.y+cap*1.05,cap,capInk);
  for(const [i,y]of ys.entries()){const f=layer9Facts(F,y),ly=ladderTop+i*stepY,now=y===year;label('ladder',y+'  '+f.overlap.toFixed(2)+(f.persistence!==null?' / '+f.persistence.toFixed(2):''),lad.x+6,ly,Math.max(9,cap-.5),now?t.ink:capInk);ladderReport.push(f);}
  label('ladder-foot','simulation / 2006 map',lad.x+6,mb.y+mb.h+cap*.2,Math.max(9,cap-1),capInk);}
 {const from={x:axisX+5,y:bottomY},to=p?{x:mb.x+mb.w*.3,y:mb.y}:{x:mb.x,y:mb.y+mb.h*.78},ctrl=p?{x:axisX-mb.w*.2,y:(from.y+to.y)/2}:{x:(from.x+to.x)/2,y:Math.max(from.y,to.y)+l.ground.h*.05};c.save();c.globalAlpha=.72;c.strokeStyle=t.authored;c.lineWidth=.8;c.setLineDash([2,5]);c.beginPath();c.moveTo(from.x,from.y);c.quadraticCurveTo(ctrl.x,ctrl.y,to.x,to.y);c.stroke();c.restore();}
 {const top=mb.y-cap*(p?1.2:.9),s=(l.short?'03  ':'03  LAYER 9 / ')+year+' · '+(F?layer9Facts(F,year).role.toUpperCase():'');paintRegisterGlyph(c,'computed',mb.x+cap*.55,top-cap*.36,cap*1.15,t.computed);label('model',s,mb.x+cap*1.45,top,cap,t.ink);
  const accountText=({computed:'SEISMIC FOOTPRINT ONLY',learned:'CALIBRATED SIMULATION ONLY',reference:'THE 2006 MAP ONLY'})[o.modelAccount]||(l.short?'FOOTPRINT · SIMULATION':'SEISMIC FOOTPRINT · CALIBRATED SIMULATION · THE 2006 MAP');c.font=cap+'px '+SANS;
  const box=s=>({x:mb.x,y:mb.y+mb.h+cap*1.55-cap,width:c.measureText(s).width,height:cap*1.25}),txt=overlaps(box(accountText),timeGeometry.label)?'LAYER 9':accountText,accountY=overlaps(box(txt),timeGeometry.label)?mb.y+mb.h-cap*.45:mb.y+mb.h+cap*1.55;
  label('account',txt,mb.x+(accountY<mb.y+mb.h?cap*.5:0),accountY,cap,t.ink);}
 // three small multiples: the same year, one account each.
 const mr=regions.multiples,multiples=[];
 if(mr&&mr.h>cap*5){const gap=Math.max(8,fs*.7),bw=(mr.w-gap*2)/3,bh=mr.h-cap*(mr.h>cap*8?4.9:3.6);
  const views=[['SEISMIC FOOTPRINT',{footprint:true,simulation:false,persistence:false},'where the echoes changed'],['SIMULATION',{footprint:false,simulation:true,persistence:false},'calibrated on 2001–2006'],['THE 2006 MAP',{footprint:false,simulation:false,persistence:true},'the simplest forecast']];
  for(const [i,[name,show,plain]]of views.entries()){const b={x:mr.x+i*(bw+gap),y:mr.y+cap*1.7,w:bw,h:bh};label('multiple',name,b.x,mr.y+cap,cap,i===0?t.interpreted:i===1?t.computed:t.authored);c.save();c.globalAlpha=t.glow*.4;c.fillStyle=t.horizon;c.fillRect(b.x,b.y,b.w,b.h);c.restore();
   const r=paintLayer9Plan(c,b,{year:i===2?Math.max(2006,year):year,palette:pal,show,pad:4,scale:false,label:false,font:SANS});markReports.push(r);modelBoxes.push({...b,kind:name,role:'multiple'});cornerBrackets(c,b,t.horizon,{size:5,width:.8,alpha:.7});
   {const size=Math.max(9,cap-1.5);c.font=size+'px '+SANS;if(mr.h>cap*8&&c.measureText(plain).width<=b.w+gap*.9)label('multiple-plain',plain,b.x,b.y+b.h+cap*1.3,size,t.ink);}multiples.push({name,box:b});}}
 {const b=regions.caption,lines='Filled: the seismic footprint. Line: the simulation, calibrated on 2001–2006 only. Dashed: the 2006 footprint, unchanged. '+layer9Caption(year);
  if(!l.short)label('caption-kicker','04  THE FIELD TEST',b.x,b.y+cap,cap,capInk);
  const note=l.short?{y:b.y-cap*.6,height:0}:fitPaperText(c,d,lines,{x:b.x,y:b.y+cap+6,w:b.w,h:Math.max(cap*2.6,b.h*.66-cap)},{size:Math.max(10.5,fs-2.5),min:9,leading:1.3,colour:capInk});if(!l.short)textReports.push({kind:'model-note',...note});
  textReports.push({kind:'test-finding',...fitPaperText(c,d,'Calibrated, the simulation did not forecast the plume better than the last survey: level in 2010, behind in 2008.',{x:b.x,y:note.y+note.height+cap*.6,w:b.w,h:Math.max(cap*2.6,Math.min(cap*5.5,b.y+b.h-(note.y+note.height+cap*.6)))},{size:Math.max(11,fs-1.5),min:9.5,face:SERIF,leading:1.22,colour:t.ink})});}

 // 06 THE ACCOUNT / stored against emitted on the same installation, 2023, and the climate scale.
 let accountBox=null;
 if(!p&&!l.short){const top=Math.max(...[regions.multiples,regions.caption].filter(Boolean).map(r=>r.y+r.h))+cap*1.6,bottom=indexTop-cap*1.4,bx=regions.caption.x,bw=regions.caption.w;
  if(bottom-top>=cap*7.5){const accBottom=Math.min(bottom,top+cap*9.2);accountBox={x:bx,y:top,w:bw,h:accBottom-top};label('account-kicker','06  THE ACCOUNT / SLEIPNER, 2023',bx,top+cap,cap,capInk);
   const rows=[['stored',106000,t.interpreted],['emitted by its turbines',658000,t.authored]],max=658000,barX=bx,barW=bw*.5,rowH=Math.min(cap*2.4,(Math.min(bottom,top+cap*9.2)-top-cap*4.6)/2);
   rows.forEach(([name,v,colour],i)=>{const y=top+cap*2.1+i*rowH,len=Math.max(2,barW*v/max);c.save();c.fillStyle=colour;c.globalAlpha=.85;c.fillRect(barX,y,len,Math.max(3,rowH*.32));c.restore();
    const size=Math.max(9.5,cap-1);d.text(c,v.toLocaleString('en-GB')+' t',barX+len+6,y+Math.max(3,rowH*.32),size,SANS,t.ink);c.font=size+'px '+SANS;d.text(c,name.toUpperCase(),barX+len+6+c.measureText(v.toLocaleString('en-GB')+' t  ').width,y+Math.max(3,rowH*.32),size-1,SANS,capInk);});
   const accR=fitPaperText(c,d,'Stored is not avoided: the platform emitted more than six times what was stored. All CO₂ stored 1996–2011 equals about three hours of world fossil emissions.',{x:bx,y:top+cap*2.1+rowH*2+cap*.4,w:bw,h:Math.max(cap*2.4,accBottom-(top+cap*2.1+rowH*2+cap*.4))},{size:Math.max(10.5,fs-2.5),min:9,leading:1.3,colour:t.ink});textReports.push({kind:'account',...accR});accountBox.h=Math.max(accountBox.h,accR.y+accR.height-top);}}
 // 07 READING / the theory the visit carried, ending on the question of dwelling.
 let readingBox=null;
 if(accountBox){const top=accountBox.y+accountBox.h+cap*1.4,bottom=indexTop-cap*.8,bx=accountBox.x,bw=accountBox.w;
  if(bottom-top>=cap*6){readingBox={x:bx,y:top,w:bw,h:bottom-top};label('reading-kicker','07  READING / HOW THE STORE IS KNOWN',bx,top+cap,cap,capInk);
   const lines=[['LEFEBVRE','The store is conceived space: drawn, calculated, adjusted until it agrees.'],['BARAD','The instrument decides what becomes visible. The public surveys stop in 2010.'],['HARAWAY','Someone has to stay with the trouble after the platform has gone.']];
   let y=top+cap*2;const size=Math.max(10,fs-3);
   for(const [who,line] of lines){if(y>bottom-size*2)break;label('reading-who',who,bx,y+size*.9,Math.max(8.5,cap-1.5),t.authored);const r=fitPaperText(c,d,line,{x:bx+cap*6.2,y,w:bw-cap*6.2,h:size*2.7},{size,min:9,leading:1.25,colour:t.ink});textReports.push({kind:'reading',...r});y+=Math.max(size*1.6,r.height||size*1.4)+size*.55;}
  }}
 // TEMPORAL / the public surveys, 1994–2010, and the surveys that exist but are not public.
 const {tl,ty,x0,x24}=timeGeometry;
 if(p)label('time','05  SEISMIC SURVEYS / 1994–2010',tl.x,tl.y+cap*1.2,cap,t.ink);else{label('time','05  SURVEYS',tl.x,ty-cap*.25,cap,t.ink);label('time','public, 1994–2010',tl.x,ty+cap*1.2,cap,capInk);}
 {const xr=v=>x0+(x24-x0)*(v-1994)/16;d.line(c,x0,ty,x24,ty,t.ink,1);
  for(const v of [1994,1999,2001,2004,2006,2008,2010]){const x=xr(v),now=v===year;c.save();c.strokeStyle=t.ink;c.fillStyle=now?t.computed:t.paper;c.lineWidth=1;c.beginPath();c.arc(x,ty,now?4.6:3.2,0,Math.PI*2);c.fill();c.stroke();c.restore();if(!small||[1994,2001,2006,2010].includes(v))label('time',String(v).slice(small?2:0),x,ty+cap*1.95,cap,now?t.ink:capInk,'center');}}
 const vx=x24+12,vEnd=w+2;c.save();c.strokeStyle=t.void;c.globalAlpha=.6;c.lineWidth=.8;c.beginPath();c.rect(vx,ty-5,vEnd-vx,10);c.stroke();c.beginPath();c.rect(vx,ty-5,vEnd-vx,10);c.clip();c.beginPath();for(let x=vx-10;x<vEnd;x+=7){c.moveTo(x,ty+5);c.lineTo(x+10,ty-5);}c.stroke();c.restore();registersDrawn.add('void');
 {const vy=timeGeometry.vy,s=timeGeometry.text;if(p){c.font=cap+'px '+SANS;const tw=c.measureText(s).width,lx=Math.max(tl.x+cap*1.45,Math.min(vx+cap*1.45,w-m-tw));paintRegisterGlyph(c,'void',lx-cap*.9,vy-cap*.36,cap*1.15,t.void);label('void',s,lx,vy,cap,t.ink);}else{paintRegisterGlyph(c,'void',vx+cap*.55,vy-cap*.36,cap*1.15,t.void);label('void',s,vx+cap*1.45,vy,cap,t.ink);}
  const tt='TEMPORAL · THE PUBLIC RECORD ENDS. RESPONSIBILITY DOES NOT.';if(p)label('temporal',small?'TEMPORAL · THE RECORD ENDS; RESPONSIBILITY DOES NOT':tt,tl.x,ty+cap*4.1,cap,capInk);else{c.font=cap+'px '+SANS;const tw=c.measureText(tt).width,vw=c.measureText(s).width;if(w-m-tw>vx+cap*1.45+vw+fs*2)label('temporal',tt,w-m,vy,cap,capInk,'right');else label('temporal',tt,vx+fs,ty+cap*2.1,cap,capInk);}}

 // Words carried by the visitor.
 if(relationText&&regions.relation.h){const b=regions.relation;paintRegisterGlyph(c,'composed',b.x+cap*.55,b.y+cap*.64,cap*1.15,t.composed);label('relation-kicker','YOUR RELATION',b.x+cap*1.45,b.y+cap,cap,capInk);textReports.push({kind:'relation',...fitPaperText(c,d,relationText,{x:b.x,y:b.y+cap+8,w:b.w,h:b.h-cap-8},{size:p?fs+3:fs+1,min:10.5,face:SERIF,leading:1.22,colour:t.ink})});}
 if(regions.reflection.h>cap*3){const b=regions.reflection,s=response||careReading(o.care).outside;label('reflection-kicker',response?'AFTER LOOKING':'WHAT THE IMAGE LEAVES OPEN',b.x,b.y+cap,cap,capInk);textReports.push({kind:response?'response':'care-limit',...fitPaperText(c,d,s,{x:b.x,y:b.y+cap+8,w:b.w,h:b.h-cap-8},{size:p?fs:fs-1.5,min:10,leading:1.34,colour:capInk})});}
 if(showIndex)for(const [i,place]of composition.places.entries()){
  const cw=l.index.w/l.cols,x=l.index.x+i%l.cols*cw,y=l.index.y+Math.floor(i/l.cols)*l.row;c.fillStyle=place.colour;c.beginPath();c.arc(x+3,y+fs*.62,3,0,Math.PI*2);c.fill();label('place-ordinal',String(place.ordinal).padStart(2,'0'),x+11,y+fs,cap,capInk);
  const rr=fitPaperText(c,d,place.name,{x:x+32,y,w:cw-40,h:l.short?l.row-2:l.row-cap*1.75},{size:l.short?Math.min(fs,12):fs,min:10,face:SERIF,leading:1.08,colour:t.ink});textReports.push({kind:'place',id:place.id,...rr});if(!l.short)label('place-country',place.country||'',x+32,y+rr.height+cap+2,cap,capInk);
 }

 // Footer: the closing line and the key to the registers on this sheet.
 const f=l.footer;d.line(c,m,f.y+2,w-m,f.y+2,t.line,.8);
 textReports.push({kind:'closing-line',...fitPaperText(c,d,'What leaves our sight still occupies a place.',{x:m,y:f.y+8,w:p?w-2*m:w*.42,h:p?44:l.short?26:40},{size:small?21:p?28:l.short?16:25,min:small?16:13,face:SERIF,leading:1.1,colour:t.ink})});
 const legendKinds=REGISTER_ORDER.filter(k=>registersDrawn.has(k)),legend=[];
 {const lg=p?{x:m,y:l.legend.y+cap*2.6,w:w-2*m}:{x:l.legend.x,y:f.y+(l.short?20:26),w:l.legend.w};let x=lg.x,y=lg.y;
  if(p)label('legend-kicker','HOW THIS SHEET KNOWS THE GROUND',m,l.legend.y+cap,cap,capInk);
  for(const kind of legendKinds){const name=REGISTERS[kind].short;c.font=cap+'px '+SANS;const ww=cap*1.5+c.measureText(name).width;if(x+ww>lg.x+lg.w+.1&&x>lg.x){x=lg.x;y+=cap*2.1;}paintRegisterGlyph(c,kind,x+cap*.55,y-cap*.36,cap*1.15,t[kind]);label('legend',name,x+cap*1.45,y,cap,capInk);legend.push({kind,x,y,width:ww});x+=ww+fs*1.05;}}
 const notes=[LAYER9_NOTES.void,LAYER9_NOTES.coords,'Depth scale broken at '+HORIZON_BREAK_M+' m; footprints sit at exact representative mean depths. Horizon, axis, frames, brackets and connector are authored drawing.','Relations are authored, not transport links. The mesh is a drawing pattern.',LAYER9_NOTES.test,'Panagiotis Kalantzis / 2026 · '+LAYER9_NOTES.data];
 if(print){notes.push('Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Full study: github.com/PanagKalan/geologographia-boundary-conditions');let y=f.y+(p?60:l.short?40:62);for(const s of notes){const rr=fitPaperText(c,d,s,{x:m,y,w:f.w,h:Math.max(12,h-y-4)},{size:p?Math.max(11,fs-3):Math.max(11,fs-4),min:9.5,leading:1.28,colour:capInk});textReports.push({kind:'source',...rr});y+=rr.height+4;}}
 c.restore();
 return{layout:{...l,relation:regions.relation,caption:regions.caption,multiples:regions.multiples,reflection:regions.reflection,account:accountBox,reading:readingBox,section:sectionBox,data:dataBox},drawing:geography,groundPolygons:polygons,reference_depths:depths,depth_scale:{break_m:HORIZON_BREAK_M,floor_m:HORIZON_DEPTH_FLOOR_M,scope:scale.scope},modelBoxes,targetPoints,markReports,distributionReports:[],layer9:{year,ladder:ladderReport,scope:LAYER9_SHEET_SCOPE},textReports,labels,legend,registers:legendKinds,scope:HORIZON_SCOPE,revision:65,tone,
  print_index:composition.places.map(v=>({ordinal:v.ordinal,name:v.name,country:v.country,source_label:v.source_label})),notes:print?notes:[],source_values_changed:false,
  graphic_meaning:'AUTHORED_SECTION_OF_SEPARATE_ARCHIVAL_INTERPRETED_AND_NUMERICAL_ACCOUNTS_NOT_A_REGISTERED_SUBSURFACE_MODEL'};
}
