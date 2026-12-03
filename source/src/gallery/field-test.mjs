// Plate 10, the field test. Layer 9 on its 50 m grid, 1999–2010: the footprint I
// picked from the 4D seismic surveys, the simulation calibrated on 2001–2006 only,
// the first simulation before calibration, and the 2006 footprint carried forward.
// Values come from the frozen export (field-data.js); nothing here is recomputed
// except the overlap shown in the readout, which is checked against the export.
export const FIELD_SCOPE='LAYER9_SEISMIC_FOOTPRINTS_AND_CALIBRATED_SIMULATION_NOT_A_SAFETY_ASSESSMENT';
const VIEW={x0:437550,x1:439850,y0:6469800,y1:6474100};// the plume and its surroundings, 1999–2010
const RAMP=['#1c4f42','#25685a','#358673','#55a58f','#86c7b0','#bdeedd'];// 1999 dark → 2010 light
const COLOURS={seismic:'#8fd0c4',model:'#f0eee5',first:'#f0eee5',persist:'#e3b878',ink:'#d9ddd2',quiet:'#8f9b8f'};
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const fmt=v=>v.toFixed(2);
export function fieldOverlap(a,b){let i=0,u=0;for(let k=0;k<a.length;k++){if(a[k]&&b[k])i++;if(a[k]||b[k])u++;}return u?i/u:0;}
export function validateField(F){
 if(!F||F.schema!=='gg.layer9-field-test.v1')throw Error('FIELD_TEST_DATA_MISSING');
 const n=F.grid.nx*F.grid.ny;
 for(const key of ['footprint','amplitude','calibrated_h','reference_h','calibrated_mask','reference_mask'])
  if(F[key].length!==F.years.length||F[key].some(s=>decode(s).length!==n))throw Error('FIELD_TEST_GRID_MISMATCH');
 return true;
}
export class FieldTest{
 constructor(F,{canvas,years,layers=null,readout,figure,surveysOnly=false,year=2008}){
  validateField(F);this.F=F;this.canvas=canvas;this.readout=readout;this.figure=figure;this.year=year;this.surveysOnly=surveysOnly;this.show=surveysOnly?{model:false,first:false,persist:false}:{model:true,first:false,persist:true};this.hover=null;
  const d=k=>F[k].map(decode);this.seis=d('footprint');this.amp=d('amplitude');this.cal=d('calibrated_mask');this.ref=d('reference_mask');this.calH=d('calibrated_h');
  this.j06=F.years.indexOf(2006);
  // the overlaps shown are recomputed from the masks and must equal the export.
  F.years.forEach((y,j)=>{if(Math.abs(fieldOverlap(this.cal[j],this.seis[j])-F.overlap.calibrated[j])>.0015)throw Error('FIELD_TEST_OVERLAP_MISMATCH');});
  this.yearButtons=[...years.querySelectorAll('button[data-year]')];this.layerButtons=layers?[...layers.querySelectorAll('button[data-layer]')]:[];
  for(const b of this.yearButtons)b.addEventListener('click',()=>{this.year=b.dataset.year==='all'?'all':Number(b.dataset.year);this.render();});
  for(const b of this.layerButtons)b.addEventListener('click',()=>{const k=b.dataset.layer;if(b.disabled)return;this.show[k]=!this.show[k];this.render();});
  canvas.addEventListener('pointermove',e=>{this.hover=this.cellAt(e);this.render(false);});
  canvas.addEventListener('pointerleave',()=>{this.hover=null;this.render(false);});
  canvas.addEventListener('keydown',e=>{const ys=F.years,i=ys.indexOf(this.year);if(e.key==='ArrowRight'||e.key==='ArrowUp'){this.year=ys[Math.min(ys.length-1,i+1)];this.render();e.preventDefault();}else if(e.key==='ArrowLeft'||e.key==='ArrowDown'){this.year=ys[Math.max(0,i-1)];this.render();e.preventDefault();}});
 }
 geometry(){
  const r=this.canvas.getBoundingClientRect(),w=Math.max(120,r.width),h=Math.max(200,r.height),pad=22;
  const k=Math.min((w-2*pad)/(VIEW.x1-VIEW.x0),(h-2*pad-18)/(VIEW.y1-VIEW.y0)),ox=(w-k*(VIEW.x1-VIEW.x0))/2,oy=pad;
  return{w,h,k,X:x=>ox+(x-VIEW.x0)*k,Y:y=>oy+(VIEW.y1-y)*k,ox,oy};
 }
 cellAt(e){
  const r=this.canvas.getBoundingClientRect(),G=this.geometry(),g=this.F.grid;
  const x=VIEW.x0+(e.clientX-r.left-G.ox)/G.k,y=VIEW.y1-(e.clientY-r.top-G.oy)/G.k;
  const ix=Math.round((x-g.x0)/g.dx),iy=Math.round((y-g.y0)/g.dx);
  return ix<0||iy<0||ix>=g.nx||iy>=g.ny||x<VIEW.x0||x>VIEW.x1||y<VIEW.y0||y>VIEW.y1?null:iy*g.nx+ix;
 }
 // cell-edge outline of a mask: the boundary between cells in and out.
 outline(c,mask,G,colour,dash,width){
  const g=this.F.grid,half=g.dx/2;c.save();c.strokeStyle=colour;c.lineWidth=width;c.setLineDash(dash);c.beginPath();
  for(let iy=0;iy<g.ny;iy++)for(let ix=0;ix<g.nx;ix++){
   if(!mask[iy*g.nx+ix])continue;const cx=g.x0+ix*g.dx,cy=g.y0+iy*g.dx;
   const edge=(jx,jy,x1,y1,x2,y2)=>{const inside=jx>=0&&jy>=0&&jx<g.nx&&jy<g.ny&&mask[jy*g.nx+jx];if(!inside){c.moveTo(G.X(x1),G.Y(y1));c.lineTo(G.X(x2),G.Y(y2));}};
   edge(ix-1,iy,cx-half,cy-half,cx-half,cy+half);edge(ix+1,iy,cx+half,cy-half,cx+half,cy+half);
   edge(ix,iy-1,cx-half,cy-half,cx+half,cy-half);edge(ix,iy+1,cx-half,cy+half,cx+half,cy+half);
  }
  c.stroke();c.restore();
 }
 // scale bar (horizontal distance on the map, seen from above) and north.
 furniture(c,G){
  c.fillStyle=COLOURS.ink;c.font='11px Manrope, Arial, sans-serif';c.textAlign='left';
  const bx=G.X(VIEW.x0)+8,by=G.Y(VIEW.y0)-10;c.fillRect(bx,by,500*G.k,1.5);c.fillRect(bx,by-4,1,5);c.fillRect(bx+500*G.k-1,by-4,1,5);c.fillText('500 m across',bx,by-6);
 }
 frame(G){
  const c=this.canvas.getContext('2d');c.strokeStyle='#edf0dc22';c.lineWidth=1;c.strokeRect(G.X(VIEW.x0),G.Y(VIEW.y1),G.k*(VIEW.x1-VIEW.x0),G.k*(VIEW.y1-VIEW.y0));
  for(let y=6470000;y<=6474000;y+=500){c.fillStyle='#edf0dc14';c.fillRect(G.X(VIEW.x0),G.Y(y),G.k*(VIEW.x1-VIEW.x0),1);}
  for(let x=438000;x<=439500;x+=500){c.fillStyle='#edf0dc14';c.fillRect(G.X(x),G.Y(VIEW.y1),1,G.k*(VIEW.y1-VIEW.y0));}
 }
 // every survey at once: 2010 (light) underneath, 1999 (dark) on top, so the map reads as growth rings.
 renderAll(announce=true){
  const F=this.F,G=this.geometry(),dpr=Math.min(2,globalThis.devicePixelRatio||1),cv=this.canvas;
  if(cv.width!==Math.round(G.w*dpr)||cv.height!==Math.round(G.h*dpr)){cv.width=Math.round(G.w*dpr);cv.height=Math.round(G.h*dpr);}
  const c=cv.getContext('2d');if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,G.w,G.h);
  const g=F.grid,s=g.dx*G.k;this.frame(G);
  c.save();c.beginPath();c.rect(G.X(VIEW.x0),G.Y(VIEW.y1),G.k*(VIEW.x1-VIEW.x0),G.k*(VIEW.y1-VIEW.y0));c.clip();
  for(let j=F.years.length-1;j>=0;j--){const seis=this.seis[j];c.fillStyle=RAMP[j];
   for(let iy=0;iy<g.ny;iy++)for(let ix=0;ix<g.nx;ix++){const i=iy*g.nx+ix;if(!seis[i])continue;const x=g.x0+ix*g.dx,y=g.y0+iy*g.dx;if(x<VIEW.x0||x>VIEW.x1||y<VIEW.y0||y>VIEW.y1)continue;c.fillRect(G.X(x-g.dx/2),G.Y(y+g.dx/2),s+.5,s+.5);}}
  c.restore();
  const [px,py]=F.injection_point;c.strokeStyle=COLOURS.ink;c.lineWidth=1.2;c.beginPath();c.moveTo(G.X(px)-5,G.Y(py));c.lineTo(G.X(px)+5,G.Y(py));c.moveTo(G.X(px),G.Y(py)-5);c.lineTo(G.X(px),G.Y(py)+5);c.stroke();
  this.furniture(c,G);
  c.fillStyle=COLOURS.ink;c.textAlign='center';c.fillText('N',G.X(VIEW.x1)-12,G.Y(VIEW.y1)+16);c.beginPath();c.moveTo(G.X(VIEW.x1)-12,G.Y(VIEW.y1)+20);c.lineTo(G.X(VIEW.x1)-12,G.Y(VIEW.y1)+34);c.stroke();
  // year key, dark to light
  c.textAlign='left';c.font='10px Manrope, Arial, sans-serif';const kx=G.X(VIEW.x0)+8,ky=G.Y(VIEW.y1)+12;
  F.years.forEach((y,j)=>{c.fillStyle=RAMP[j];c.fillRect(kx+j*34,ky,30,8);c.fillStyle=COLOURS.quiet;c.fillText(String(y),kx+j*34,ky+20);});
  let text='All six surveys, 1999 (dark) to 2010 (light). The footprint grew from '+fmt(F.area_km2.seismic[0])+' km² in 1999 to '+fmt(F.area_km2.seismic.at(-1))+' km² in 2010.';
  if(this.hover!==null){const i=this.hover,first=F.years.findIndex((y,j)=>this.seis[j][i]);
   text='Cell at '+((g.x0+(i%g.nx)*g.dx)/1000).toFixed(2)+' km E, '+((g.y0+Math.floor(i/g.nx)*g.dx)/1000).toFixed(2)+' km N · '+(first<0?'outside every footprint, 1999–2010':'first in the footprint in '+F.years[first]);
   const ix=i%g.nx,iy=Math.floor(i/g.nx),x=g.x0+ix*g.dx,y=g.y0+iy*g.dx;c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(G.X(x-g.dx/2),G.Y(y+g.dx/2),s,s);}
  for(const b of this.yearButtons)b.setAttribute('aria-pressed',String(b.dataset.year==='all'));
  if(this.readout.textContent!==text)this.readout.textContent=text;
  if(announce)this.canvas.setAttribute('aria-label','Layer 9, all surveys 1999–2010, shaded from dark (earliest) to light (latest). Arrow keys choose a single year.');
  this.onRender?.(this);
 }
 render(announce=true){
  if(this.year==='all'&&this.surveysOnly)return this.renderAll(announce);
  const F=this.F,j=F.years.indexOf(this.year),forecast=F.forecast_years.includes(this.year),canPersist=this.year>2006;
  const G=this.geometry(),dpr=Math.min(2,globalThis.devicePixelRatio||1),cv=this.canvas;
  if(cv.width!==Math.round(G.w*dpr)||cv.height!==Math.round(G.h*dpr)){cv.width=Math.round(G.w*dpr);cv.height=Math.round(G.h*dpr);}
  const c=cv.getContext('2d');if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,G.w,G.h);
  const g=F.grid,s=g.dx*G.k;
  // frame and graticule (kilometres, ED50 / UTM 31N)
  c.strokeStyle='#edf0dc22';c.lineWidth=1;c.strokeRect(G.X(VIEW.x0),G.Y(VIEW.y1),G.k*(VIEW.x1-VIEW.x0),G.k*(VIEW.y1-VIEW.y0));
  c.fillStyle=COLOURS.quiet;c.font='10px Manrope, Arial, sans-serif';
  for(let y=6470000;y<=6474000;y+=500){c.fillStyle='#edf0dc14';c.fillRect(G.X(VIEW.x0),G.Y(y),G.k*(VIEW.x1-VIEW.x0),1);}
  for(let x=438000;x<=439500;x+=500){c.fillStyle='#edf0dc14';c.fillRect(G.X(x),G.Y(VIEW.y1),1,G.k*(VIEW.y1-VIEW.y0));}
  // everything in the frame is clipped to it.
  c.save();c.beginPath();c.rect(G.X(VIEW.x0),G.Y(VIEW.y1),G.k*(VIEW.x1-VIEW.x0),G.k*(VIEW.y1-VIEW.y0));c.clip();
  // seismic footprint: interpreted, shaded by the strength of the change
  const amp=this.amp[j],seis=this.seis[j];
  for(let iy=0;iy<g.ny;iy++)for(let ix=0;ix<g.nx;ix++){const i=iy*g.nx+ix;if(!seis[i])continue;const x=g.x0+ix*g.dx,y=g.y0+iy*g.dx;if(x<VIEW.x0||x>VIEW.x1||y<VIEW.y0||y>VIEW.y1)continue;
   c.fillStyle=COLOURS.seismic;c.globalAlpha=.22+.5*Math.min(1,amp[i]*F.amplitude_scale/14);c.fillRect(G.X(x-g.dx/2),G.Y(y+g.dx/2),s+.5,s+.5);}
  c.globalAlpha=1;
  if(canPersist&&this.show.persist)this.outline(c,this.seis[this.j06],G,COLOURS.persist,[5,3],1.8);
  if(this.show.first)this.outline(c,this.ref[j],G,COLOURS.first+'99',[2,3],1.2);
  if(this.show.model)this.outline(c,this.cal[j],G,COLOURS.model,[],1.8);
  c.restore();
  // injection point, north, scale
  const [px,py]=F.injection_point;c.strokeStyle=COLOURS.ink;c.lineWidth=1.2;c.beginPath();c.moveTo(G.X(px)-5,G.Y(py));c.lineTo(G.X(px)+5,G.Y(py));c.moveTo(G.X(px),G.Y(py)-5);c.lineTo(G.X(px),G.Y(py)+5);c.stroke();
  c.fillStyle=COLOURS.ink;c.font='11px Manrope, Arial, sans-serif';c.textAlign='left';
  this.furniture(c,G);
  c.textAlign='center';c.fillText('N',G.X(VIEW.x1)-12,G.Y(VIEW.y1)+16);c.beginPath();c.moveTo(G.X(VIEW.x1)-12,G.Y(VIEW.y1)+20);c.lineTo(G.X(VIEW.x1)-12,G.Y(VIEW.y1)+34);c.stroke();
  c.textAlign='left';c.fillStyle=COLOURS.quiet;c.font='10px Manrope, Arial, sans-serif';c.fillText(String(this.year)+(this.surveysOnly?' · change since 1994':forecast?' · forecast year':this.year>=2001&&this.year<=2006?' · calibration year':' · first survey'),G.X(VIEW.x0)+8,G.Y(VIEW.y1)+16);
  // hover readout
  if(this.hover!==null){const i=this.hover,ix=i%g.nx,iy=Math.floor(i/g.nx),x=g.x0+ix*g.dx,y=g.y0+iy*g.dx;c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(G.X(x-g.dx/2),G.Y(y+g.dx/2),s,s);}
  // controls and words
  for(const b of this.yearButtons)b.setAttribute('aria-pressed',String(Number(b.dataset.year)===this.year));
  for(const b of this.layerButtons){const k=b.dataset.layer;b.disabled=k==='persist'&&!canPersist;b.setAttribute('aria-pressed',String(!!this.show[k]&&!b.disabled));}
  const A=F.area_km2,o=F.overlap.calibrated[j];
  let text=this.year+': seismic footprint '+fmt(A.seismic[j])+' km², calibrated simulation '+fmt(A.calibrated[j])+' km². Overlap '+fmt(o)+(forecast?' (not used in calibration; the 2006 map, unchanged: '+fmt(F.overlap.persistence[String(this.year)])+').':this.year===1999?'.':' (used in calibration).');
  if(this.surveysOnly)text=this.year+': the seismic footprint of Layer 9 covers '+fmt(A.seismic[j])+' km². Brighter cells: a stronger change in the echoes since 1994.';
  if(this.hover!==null&&this.surveysOnly){const i=this.hover;text='Cell at '+((g.x0+(i%g.nx)*g.dx)/1000).toFixed(2)+' km E, '+((g.y0+Math.floor(i/g.nx)*g.dx)/1000).toFixed(2)+' km N · change in the echoes since 1994: '+(this.seis[j][i]?'×'+(this.amp[j][i]*F.amplitude_scale).toFixed(1)+' its typical level':'below the threshold');}
  else if(this.hover!==null){const i=this.hover,h=this.calH[j][i]*F.h_scale;text='Cell at '+((g.x0+(i%g.nx)*g.dx)/1000).toFixed(2)+' km E, '+((g.y0+Math.floor(i/g.nx)*g.dx)/1000).toFixed(2)+' km N · seismic change '+(this.seis[j][i]?'×'+(this.amp[j][i]*F.amplitude_scale).toFixed(1)+' its typical level':'below the footprint threshold')+' · simulated CO₂ column '+(h>0?h.toFixed(1)+' m':'none');}
  if(this.readout.textContent!==text)this.readout.textContent=text;
  if(announce&&this.surveysOnly)this.canvas.setAttribute('aria-label','Layer 9, '+this.year+'. Filled: the seismic footprint, '+fmt(A.seismic[j])+' km². Arrow keys change the year.');
  else if(announce)this.canvas.setAttribute('aria-label','Layer 9, '+this.year+'. Filled: the seismic footprint. Solid line: the calibrated simulation. '+(canPersist&&this.show.persist?'Dashed amber: the 2006 footprint carried forward. ':'')+'Overlap of the simulation with the seismic footprint: '+fmt(o)+'. Arrow keys change the year.');
  this.onRender?.(this);
 }
}
