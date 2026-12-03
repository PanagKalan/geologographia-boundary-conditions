// The computed account: the top of Layer 9 as a turned relief, 1999–2010.
// Depths come from the Sleipner 2019 benchmark grid; the CO₂ column is the
// simulation calibrated on 2001–2006 (field-data.js, "yearly"). The relief is
// drawn with a vertical exaggeration that the caption states; nothing is
// interpolated between years.
export const GROUND_SCOPE='LAYER9_TOP_SURFACE_AND_CALIBRATED_SIMULATION_NOT_A_FORECAST_OR_SAFETY_MAP';
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const u16=s=>{const b=decode(s);return new Uint16Array(b.buffer,b.byteOffset,b.byteLength/2);};
const CROP={ix0:6,ix1:62,iy0:8,iy1:104};// Layer 9 around the plume, 2.8 by 4.8 km
export class Layer9Ground{
 constructor(F,{canvas,readout,onChange=()=>{}}){
  if(!F?.yearly)throw Error('LAYER9_YEARLY_DATA_MISSING');
  const Y=F.yearly,g=F.grid,n=g.nx*g.ny;
  Object.assign(this,{F,Y,g,canvas,readout,onChange});
  this.years=Y.years;this.h=Y.h.map(decode);this.top={benchmark:u16(Y.top_benchmark),calibrated:u16(Y.top_calibrated)};
  if(this.h.some(a=>a.length!==n)||this.top.benchmark.length!==n||this.top.calibrated.length!==n)throw Error('LAYER9_GRID_MISMATCH');
  this.seis=new Map(F.years.map((y,j)=>[y,decode(F.footprint[j])]));
  this.year=2008;this.surface='calibrated';this.showCO2=true;this.showSurvey=true;this.showChange=false;this.yaw=-.62;this.pitch=.86;this.zoom=1;this.vex=8;this.hover=null;this.frame=0;
  this.mean=0;let k=0;for(let iy=CROP.iy0;iy<=CROP.iy1;iy++)for(let ix=CROP.ix0;ix<=CROP.ix1;ix++){this.mean+=this.depth('benchmark',iy*g.nx+ix);k++;}this.mean/=k;
  this.bind();
 }
 depth(surface,i){return this.Y.z_ref_m+this.top[surface][i]*this.Y.top_scale;}
 bind(){
  const cv=this.canvas,pts=new Map();let drag=null,pinch=null;
  cv.style.cursor='grab';
  cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});cv.setPointerCapture?.(e.pointerId);
   if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),zoom:this.zoom};drag=null;}
   else{drag={x:e.clientX,y:e.clientY,yaw:this.yaw,pitch:this.pitch};cv.style.cursor='grabbing';}});
  cv.addEventListener('pointermove',e=>{
   if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch&&pts.size===2){const [a,b]=[...pts.values()];this.zoom=Math.max(.6,Math.min(2.6,pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.d)));this.schedule();return;}
   if(drag){this.yaw=drag.yaw+(e.clientX-drag.x)/220;this.pitch=Math.max(.3,Math.min(1.5,drag.pitch-(e.clientY-drag.y)/260));this.schedule();return;}
   this.hover=this.pick(e);this.schedule(false);
  });
  const end=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size){drag=null;cv.style.cursor='grab';this.render();}};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('pointerleave',()=>{if(!drag){this.hover=null;this.schedule(false);}});
  cv.addEventListener('dblclick',()=>this.resetView());
  cv.addEventListener('keydown',e=>{
   const i=this.years.indexOf(this.year);
   if(e.key==='ArrowLeft'){this.yaw-=.12;}else if(e.key==='ArrowRight'){this.yaw+=.12;}
   else if(e.key==='+'||e.key==='='){this.zoomBy(1.15);e.preventDefault();return;}else if(e.key==='-'){this.zoomBy(1/1.15);e.preventDefault();return;}
   else if(e.key==='0'){this.resetView();e.preventDefault();return;}
   else if(e.key==='ArrowUp'){this.setYear(this.years[Math.min(this.years.length-1,i+1)]);e.preventDefault();return;}
   else if(e.key==='ArrowDown'){this.setYear(this.years[Math.max(0,i-1)]);e.preventDefault();return;}else return;
   e.preventDefault();this.render();
  });
 }
 schedule(announce=true){if(this.frame)return;this.frame=requestAnimationFrame(()=>{this.frame=0;this.render(announce);});}
 zoomBy(f){this.zoom=Math.max(.6,Math.min(2.6,this.zoom*f));this.render();}
 resetView(){this.yaw=-.62;this.pitch=.86;this.zoom=1;this.render();}
 setYear(y){if(!this.years.includes(y))return;this.year=y;this.render();this.onChange(this);}
 set(key,value){this[key]=value;this.render();this.onChange(this);}
 project(G,ix,iy,z){
  const X=(ix-G.cx),Yv=(iy-G.cy),c=Math.cos(this.yaw),s=Math.sin(this.yaw),xr=X*c-Yv*s,yr=X*s+Yv*c;
  const up=yr*Math.sin(this.pitch)+z*Math.cos(this.pitch),far=yr*Math.cos(this.pitch)-z*Math.sin(this.pitch);
  return{x:G.ox+xr*G.k,y:G.oy-up*G.k,far};
 }
 geometry(){
  const r=this.size||this.canvas.getBoundingClientRect(),w=this.size?r.width:Math.max(160,r.width),h=this.size?r.height:Math.max(220,r.height);
  const span=Math.hypot(CROP.ix1-CROP.ix0,CROP.iy1-CROP.iy0);
  return{w,h,cx:(CROP.ix0+CROP.ix1)/2,cy:(CROP.iy0+CROP.iy1)/2,k:Math.min(w,h*1.15)/span*(w<520?.96:1.12)*this.zoom,ox:w/2,oy:h*.54};
 }
 // the height of a cell corner: the mean of the cells that share it.
 corners(surface){
  const key=surface+this.vex;if(this.cornerKey===key)return this.cornerZ;
  const g=this.g,W=g.nx+1,Z=new Float32Array(W*(g.ny+1));
  for(let cy=0;cy<=g.ny;cy++)for(let cx=0;cx<=g.nx;cx++){let s=0,m=0;for(const [dx,dy]of [[-1,-1],[0,-1],[-1,0],[0,0]]){const ix=cx+dx,iy=cy+dy;if(ix<0||iy<0||ix>=g.nx||iy>=g.ny)continue;s+=this.depth(surface,iy*g.nx+ix);m++;}
   Z[cy*W+cx]=-(s/m-this.mean)/g.dx*this.vex;}
  this.cornerKey=key;this.cornerZ=Z;return Z;
 }
 cells(G){
  const g=this.g,W=g.nx+1,Z=this.corners(this.surface),list=[];
  for(let iy=CROP.iy0;iy<=CROP.iy1;iy++)for(let ix=CROP.ix0;ix<=CROP.ix1;ix++){
   const z=[Z[iy*W+ix],Z[iy*W+ix+1],Z[(iy+1)*W+ix+1],Z[(iy+1)*W+ix]];
   const p=[this.project(G,ix-.5,iy-.5,z[0]),this.project(G,ix+.5,iy-.5,z[1]),this.project(G,ix+.5,iy+.5,z[2]),this.project(G,ix-.5,iy+.5,z[3])];
   list.push({i:iy*g.nx+ix,p,far:(p[0].far+p[1].far+p[2].far+p[3].far)/4,dzx:(z[1]+z[2]-z[0]-z[3])/2,dzy:(z[2]+z[3]-z[0]-z[1])/2});
  }
  return list.sort((a,b)=>b.far-a.far);
 }
 pick(e){
  if(!this.last)return null;const r=this.canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  for(let k=this.last.length-1;k>=0;k--){const {p,i}=this.last[k];let inside=false;for(let a=0,b=3;a<4;b=a++){if((p[a].y>y)!==(p[b].y>y)&&x<(p[b].x-p[a].x)*(y-p[a].y)/(p[b].y-p[a].y)+p[a].x)inside=!inside;}if(inside)return i;}
  return null;
 }
 render(announce=true){
  const cv=this.canvas,G=this.geometry(),dpr=Math.min(2,globalThis.devicePixelRatio||1);
  if(cv.width!==Math.round(G.w*dpr)||cv.height!==Math.round(G.h*dpr)){cv.width=Math.round(G.w*dpr);cv.height=Math.round(G.h*dpr);}
  const c=cv.getContext('2d');if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,G.w,G.h);
  const j=this.years.indexOf(this.year),h=this.h[j],seis=this.showSurvey?this.seis.get(this.year):null,list=this.cells(G);this.last=list;
  const L=[-.55,.62,.56];// light from the north-west, above
  for(const q of list){
   const nx=-q.dzx,ny=-q.dzy,nz=1,len=Math.hypot(nx,ny,nz),shade=Math.max(0,(nx*L[0]+ny*L[1]+nz*L[2])/len);
   let r=24+shade*46,gg=34+shade*52,b=38+shade*52;
   if(this.showChange){const d=(this.depth('benchmark',q.i)-this.depth('calibrated',q.i));const t=Math.max(-1,Math.min(1,d/30));
    if(t>0){r+=t*170;gg+=t*80;b+=t*20;}else{b+=-t*150;gg+=-t*50;}}
   if(this.showCO2){const col=h[q.i]*this.Y.h_scale;if(col>.5){const t=Math.min(1,.3+col/16)*(this.showChange?.7:1);r+=(240-r)*t;gg+=(238-gg)*t;b+=(229-b)*t;}}
   if(seis&&seis[q.i]){const t=this.showCO2||this.showChange?.42:.62;r+=(110-r)*t;gg+=(214-gg)*t;b+=(190-b)*t;}
   c.beginPath();c.moveTo(q.p[0].x,q.p[0].y);for(let a=1;a<4;a++)c.lineTo(q.p[a].x,q.p[a].y);c.closePath();
   c.fillStyle=`rgb(${r|0},${gg|0},${b|0})`;c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.6;c.stroke();
   if(q.i===this.hover){c.strokeStyle='#fff';c.lineWidth=1.4;c.stroke();}
  }
  // the injection point, at the depth of the surface above it
  const g=this.g,[px,py]=this.F.injection_point,ix=Math.round((px-g.x0)/g.dx),iy=Math.round((py-g.y0)/g.dx),zi=-(this.depth(this.surface,iy*g.nx+ix)-this.mean)/g.dx*this.vex;
  const a=this.project(G,ix,iy,zi),b=this.project(G,ix,iy,zi+9);c.strokeStyle='#e3b878';c.lineWidth=1.3;c.setLineDash([3,3]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.setLineDash([]);
  if(!this.bare){c.fillStyle='#e3b878';c.font='11px Manrope, Arial, sans-serif';c.textAlign='center';c.fillText('above the injection point',b.x,b.y-6);
  // north arrow and a 500 m bar on the ground plane
  const n0=this.project(G,CROP.ix1-3,CROP.iy1-4,-6),n1=this.project(G,CROP.ix1-3,CROP.iy1+2,-6);c.strokeStyle='#d9ddd2';c.lineWidth=1.2;c.beginPath();c.moveTo(n0.x,n0.y);c.lineTo(n1.x,n1.y);c.stroke();c.fillStyle='#d9ddd2';c.fillText('N',n1.x,n1.y-5);
  const s0=this.project(G,CROP.ix0+2,CROP.iy0+1,-6),s1=this.project(G,CROP.ix0+12,CROP.iy0+1,-6);c.beginPath();c.moveTo(s0.x,s0.y);c.lineTo(s1.x,s1.y);c.stroke();c.fillText('500 m',(s0.x+s1.x)/2,(s0.y+s1.y)/2-6);
  c.textAlign='left';c.fillStyle='#8f9b8f';c.font='10px Manrope, Arial, sans-serif';
  c.fillText(this.year+' · '+(this.surface==='calibrated'?'ground as the calibration needed it':'ground as published')+' · relief ×'+this.vex,10,16);}
  this.readoutText(j,announce);
 }
 readoutText(j,announce){
  const Y=this.Y;let text;
  if(this.hover!==null){const i=this.hover,g=this.g,d0=this.depth('benchmark',i),d1=this.depth('calibrated',i),col=this.h[j][i]*Y.h_scale;
   text='Top of Layer 9 here: '+Math.round(d0)+' m below sea level in the published depth map'+(Math.abs(d1-d0)>=.5?', '+Math.round(d1)+' m as the calibration needed it ('+(d1<d0?'raised ':'lowered ')+Math.abs(d1-d0).toFixed(1)+' m)':'')+'. Simulated CO₂ column in '+this.year+': '+(col>.05?col.toFixed(1)+' m':'none')+'.'+(this.seis.has(this.year)?' Seismic footprint: '+(this.seis.get(this.year)[i]?'yes':'no')+'.':'');}
  else text=this.year+': simulated CO₂ under the caprock covers '+Y.area_km2[j].toFixed(2)+' km² (more than half a metre thick). The model feeds about '+(Y.inflow_Mt[j]).toFixed(2)+' Mt of CO₂ into Layer 9 that year.'+(this.showSurvey?(this.seis.has(this.year)?' Green: the seismic footprint of '+this.year+'.':' No survey in '+this.year+'; the green footprint appears only in survey years.'):'');
  if(this.readout&&this.readout.textContent!==text)this.readout.textContent=text;
  if(announce)this.canvas.setAttribute('aria-label','Layer 9 relief, '+this.year+'. Drag to turn; arrow keys left and right turn, up and down change the year. '+text);
 }
}
