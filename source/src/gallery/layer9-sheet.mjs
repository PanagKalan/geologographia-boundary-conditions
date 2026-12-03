// LOGOS on the visitor's sheet: Layer 9 in plan, one survey year at a time.
// Filled cells: the seismic footprint (interpreted). Line: the simulation
// calibrated on 2001–2006 (computed). Dashed: the 2006 footprint carried
// forward (the simplest forecast). Values come from field-data.js unchanged.
export const LAYER9_SHEET_SCOPE='LAYER9_FOOTPRINT_AND_CALIBRATED_SIMULATION_IN_PLAN_NOT_A_SAFETY_MAP';
export const SHEET_YEARS=Object.freeze([1999,2001,2004,2006,2008,2010]);
export const LATER_SURVEYS=Object.freeze([2013,2016,2020]);// surveyed, not public
const VIEW={x0:437550,x1:439850,y0:6469800,y1:6474100};
const cache=new WeakMap();
const decode=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
function masks(F){
 if(cache.has(F))return cache.get(F);
 const m={seis:F.footprint.map(decode),amp:F.amplitude.map(decode),cal:F.calibrated_mask.map(decode)};cache.set(F,m);return m;
}
export const layer9Data=()=>globalThis.window?.GG_FIELD||globalThis.GG_FIELD||null;
export function sheetYear(o){return SHEET_YEARS.includes(o?.year)?o.year:2010;}
// the year of the sheet being painted, for the shared ink painter.
let paintingYear=2010;
export function setSheetYear(o){paintingYear=sheetYear(o);}
export const currentSheetYear=()=>paintingYear;
export function layer9Facts(F,year){
 const j=F.years.indexOf(year),forecast=F.forecast_years.includes(year);
 return{year,role:year===1999?'first survey':forecast?'forecast year':'calibration year',footprint_km2:F.area_km2.seismic[j],simulation_km2:F.area_km2.calibrated[j],
  overlap:F.overlap.calibrated[j],persistence:forecast?F.overlap.persistence[String(year)]:null,range:forecast?F.forecast_range[String(year)]:null};
}
// fit the plan into a box, keeping metres square.
function frame(box,pad){const k=Math.min((box.w-2*pad)/(VIEW.x1-VIEW.x0),(box.h-2*pad)/(VIEW.y1-VIEW.y0)),ox=box.x+(box.w-k*(VIEW.x1-VIEW.x0))/2,oy=box.y+(box.h-k*(VIEW.y1-VIEW.y0))/2;return{k,X:x=>ox+(x-VIEW.x0)*k,Y:y=>oy+(VIEW.y1-y)*k,ox,oy,w:k*(VIEW.x1-VIEW.x0),h:k*(VIEW.y1-VIEW.y0)};}
function outline(c,F,mask,G,colour,dash,width){
 const g=F.grid,half=g.dx/2;c.save();c.strokeStyle=colour;c.lineWidth=width;c.setLineDash(dash);c.beginPath();
 for(let iy=0;iy<g.ny;iy++)for(let ix=0;ix<g.nx;ix++){if(!mask[iy*g.nx+ix])continue;const cx=g.x0+ix*g.dx,cy=g.y0+iy*g.dx;
  const e=(jx,jy,x1,y1,x2,y2)=>{if(!(jx>=0&&jy>=0&&jx<g.nx&&jy<g.ny&&mask[jy*g.nx+jx])){c.moveTo(G.X(x1),G.Y(y1));c.lineTo(G.X(x2),G.Y(y2));}};
  e(ix-1,iy,cx-half,cy-half,cx-half,cy+half);e(ix+1,iy,cx+half,cy-half,cx+half,cy+half);e(ix,iy-1,cx-half,cy-half,cx+half,cy-half);e(ix,iy+1,cx-half,cy+half,cx+half,cy+half);}
 c.stroke();c.restore();
}
// palette: {ink, muted, interpreted, computed, authored, paper}
export function paintLayer9Plan(c,box,{year=2010,palette,show={footprint:true,simulation:true,persistence:true},pad=6,scale=true,label=true,font='Manrope, Arial, sans-serif'}={}){
 const F=layer9Data();if(!F)return{available:false,reason:'LAYER9_DATA_MISSING'};
 const m=masks(F),j=F.years.indexOf(year),g=F.grid,G=frame(box,pad),s=g.dx*G.k;
 c.save();c.beginPath();c.rect(G.ox,G.oy,G.w,G.h);c.clip();
 if(show.footprint){for(let iy=0;iy<g.ny;iy++)for(let ix=0;ix<g.nx;ix++){const i=iy*g.nx+ix;if(!m.seis[j][i])continue;const x=g.x0+ix*g.dx,y=g.y0+iy*g.dx;
  c.fillStyle=palette.interpreted;c.globalAlpha=.28+.5*Math.min(1,m.amp[j][i]*F.amplitude_scale/14);c.fillRect(G.X(x-g.dx/2),G.Y(y+g.dx/2),s+.4,s+.4);}c.globalAlpha=1;}
 if(show.persistence&&year>2006)outline(c,F,m.seis[F.years.indexOf(2006)],G,palette.authored,[Math.max(3,s*.9),Math.max(2,s*.5)],Math.max(1,s*.28));
 if(show.simulation)outline(c,F,m.cal[j],G,palette.computed,[],Math.max(1,s*.3));
 c.restore();
 const [px,py]=F.injection_point,ix=G.X(px),iy=G.Y(py),r=Math.max(3,s*.9);c.save();c.strokeStyle=palette.ink;c.lineWidth=1;c.beginPath();c.moveTo(ix-r,iy);c.lineTo(ix+r,iy);c.moveTo(ix,iy-r);c.lineTo(ix,iy+r);c.stroke();c.restore();
 if(scale&&G.w>60){const fs=Math.max(8,Math.min(12,G.w/16));c.save();c.fillStyle=palette.ink;c.font=fs+'px '+font;c.textAlign='left';c.fillRect(G.ox+3,G.oy+G.h-6,500*G.k,1.2);c.fillText('500 m',G.ox+3,G.oy+G.h-9);c.restore();}
 if(label&&G.w>60){const fs=Math.max(8,Math.min(12,G.w/16));c.save();c.fillStyle=palette.muted;c.font=fs+'px '+font;c.textAlign='left';c.fillText(String(year),G.ox+3,G.oy+fs+2);c.restore();}
 return{available:true,year,plan:{x:G.ox,y:G.oy,w:G.w,h:G.h},...layer9Facts(F,year)};
}
// the survey years as a strip, with the later surveys that exist but are not public.
export function paintSurveyStrip(c,{x,y,w},{year=2010,palette,size=11,font='Manrope, Arial, sans-serif'}={}){
 const x0=x,x1=x+w*.74,yr=v=>x0+(x1-x0)*(v-1994)/(2010-1994),vEnd=x+w;
 c.save();c.strokeStyle=palette.ink;c.lineWidth=1;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
 c.font=size+'px '+font;c.textAlign='center';
 for(const v of [1994,...SHEET_YEARS]){const now=v===year,xx=yr(v);c.fillStyle=now?palette.computed:palette.paper;c.strokeStyle=palette.ink;c.beginPath();c.arc(xx,y,now?4.4:3,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=now?palette.ink:palette.muted;c.fillText(String(v),xx,y+size*1.7);}
 // VOID: surveyed after 2010, not public. Hatched, never drawn as data.
 const vx=x1+8;c.strokeStyle=palette.void||palette.muted;c.globalAlpha=.65;c.lineWidth=.8;c.beginPath();c.rect(vx,y-5,vEnd-vx,10);c.stroke();c.save();c.beginPath();c.rect(vx,y-5,vEnd-vx,10);c.clip();c.beginPath();for(let xx=vx-10;xx<vEnd;xx+=7){c.moveTo(xx,y+5);c.lineTo(xx+10,y-5);}c.stroke();c.restore();c.globalAlpha=1;
 c.fillStyle=palette.muted;c.textAlign='left';c.fillText(LATER_SURVEYS.join(' · ')+' · not public',vx,y+size*1.7);
 c.restore();return{x0,x1,void_from:vx};
}
export function layer9Caption(year){
 const F=layer9Data();if(!F)return'';const f=layer9Facts(F,year);
 return year+' · '+f.role+'. Seismic footprint '+f.footprint_km2.toFixed(2)+' km²; calibrated simulation '+f.simulation_km2.toFixed(2)+' km²; overlap '+f.overlap.toFixed(2)+(f.persistence!==null?' (the 2006 map: '+f.persistence.toFixed(2)+')':'')+'.';
}
export const LAYER9_NOTES=Object.freeze({
 void:'VOID / Surveyed in 2013, 2016 and 2020; public only to 2010. Nothing later is drawn.',
 test:'Field test, Layer 9: forecast overlap 2008 0.47–0.50 against 0.69 for the 2006 map; 2010 0.47–0.52 against 0.48. Overlap compares areas, not tonnes.',
 data:'The Sleipner Group / Equinor (2020), Sleipner 4D Seismic Dataset (doi:10.11582/2020.00005) and Sleipner 2019 Benchmark Model (doi:10.11582/2020.00004), CO2DataShare. Adapted; no endorsement.',
 coords:'The footprint and the simulation share the benchmark grid (50 m cells). The world drawing and the nine outlines are separate accounts, not registered to it.'
});
