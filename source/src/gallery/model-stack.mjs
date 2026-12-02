// The numerical account drawn as exploded model layers. Each of the nine
// model layers keeps its exported positions and exact values; only the vertical
// spacing between layers is graphic. The encoding follows the paper marks:
// fixed logarithmic radius and opacity, grey flecks for present zeros, hollow
// marks for ML lower in the signed difference. Nothing is resampled or inferred.
export const MODEL_STACK_SCOPE='EXPLODED_MODEL_LAYERS_GRAPHIC_SPACING_EXACT_POSITIONS_AND_VALUES_WITHIN_EACH_LAYER';
export const MODEL_LAYER_SIZE=7552;
export const modelLayer=id=>Math.floor((id-1)/MODEL_LAYER_SIZE);
const SANS='Manrope, Arial, sans-serif';

export function accountAvailable(sample,kind){return !!(sample.available&&(kind==='error'?sample.frame.computed?.available&&sample.frame.learned?.available:sample.frame[kind]?.available));}

// Model layers ordered shallow to deep by the mean depth of their exported positions.
export function modelLayerOrder(D,S){
 const positions=S.positionMap(D),sums=new Map();
 for(const id of D.positions.target_ids){const k=modelLayer(id),xyz=positions.get(id),s=sums.get(k)||{z:0,n:0,xmin:Infinity,xmax:-Infinity,ymin:Infinity,ymax:-Infinity};s.z+=xyz[2];s.n++;s.xmin=Math.min(s.xmin,xyz[0]);s.xmax=Math.max(s.xmax,xyz[0]);s.ymin=Math.min(s.ymin,xyz[1]);s.ymax=Math.max(s.ymax,xyz[1]);sums.set(k,s);}
 return[...sums.entries()].map(([k,s])=>({layer:k,number:k+1,mean_z_m:s.z/s.n,positions:s.n,extent:{xmin:s.xmin,xmax:s.xmax,ymin:s.ymin,ymax:s.ymax}})).sort((a,b)=>a.mean_z_m-b.mean_z_m);
}

// Per-layer summary of one account at one exported frame. Values are exact.
export function layerSummary(D,S,sample,kind,order=modelLayerOrder(D,S)){
 if(!accountAvailable(sample,kind))return order.map(l=>({number:l.number,available:false,nonzero:null,maximum_abs:null}));
 const stats=new Map(order.map(l=>[l.layer,{nonzero:0,maximum_abs:0}]));
 for(const p of S.pointsFor(D,sample.frame,kind)){const s=stats.get(modelLayer(p.id));s.nonzero++;s.maximum_abs=Math.max(s.maximum_abs,Math.abs(p.value));}
 return order.map(l=>({number:l.number,available:true,...stats.get(l.layer)}));
}

// The largest projection whose every nonzero mark of the shown accounts lies inside the box
// once the layers are drawn apart. The camera and coordinates are shared and fixed.
export function stackFrame(D,S,sample,kinds,box,pose,spread,order=modelLayerOrder(D,S)){
 const positions=S.positionMap(D),rank=new Map(order.map((l,i)=>[l.layer,i])),mid=(order.length-1)/2,ids=new Set();
 for(const kind of kinds)if(accountAvailable(sample,kind))for(const p of S.pointsFor(D,sample.frame,kind))ids.add(p.id);
 for(let k=1;k>=.4;k-=.025){
  const iw=box.w*k,ih=Math.max(8,(box.h-spread*(order.length-1))*k),ox=box.x+(box.w-iw)/2,oy=box.y+(box.h-ih)/2,projection=S.frameProjection(D,iw,ih,pose);
  const place=(xyz,layer)=>{const q=projection.point(xyz);return{x:ox+q.x,y:oy+q.y+(rank.get(layer)-mid)*spread};};
  let inside=true;for(const id of ids){const q=place(positions.get(id),modelLayer(id));if(q.x<box.x+3||q.x>box.x+box.w-3||q.y<box.y+3||q.y>box.y+box.h-3){inside=false;break;}}
  if(inside)return{place,fit:k,spread,rank};
 }
 const iw=box.w*.4,ih=Math.max(8,(box.h-spread*(order.length-1))*.4),ox=box.x+(box.w-iw)/2,oy=box.y+(box.h-ih)/2,projection=S.frameProjection(D,iw,ih,pose);
 return{place:(xyz,layer)=>{const q=projection.point(xyz);return{x:ox+q.x,y:oy+q.y+(rank.get(layer)-mid)*spread};},fit:.4,spread,rank};
}

export function paintModelStack(c,{D,S,sample,kind,box,pose,spread,palette:t,kept=null,frame=null,order=modelLayerOrder(D,S),planes=true},draw){
 const maximum=kind==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum,available=accountAvailable(sample,kind);
 const f=frame||stackFrame(D,S,sample,[kind],box,pose,spread,order),positions=S.positionMap(D);
 c.save();c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();
 const planeReports=[];
 if(planes)for(const l of order){
  const e=l.extent,corners=[[e.xmin,e.ymin],[e.xmax,e.ymin],[e.xmax,e.ymax],[e.xmin,e.ymax]].map(([x,y])=>f.place([x,y,l.mean_z_m],l.layer));
  c.beginPath();corners.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.globalAlpha=.022;c.fillStyle=t.horizon;c.fill();c.globalAlpha=.14;c.strokeStyle=t.horizon;c.lineWidth=.6;c.stroke();
  planeReports.push({number:l.number,corners});
 }
 c.globalAlpha=1;
 if(!available){c.restore();draw.text(c,'No spatial field supplied',box.x+8,box.y+box.h/2,12,SANS,t.muted);return{available:false,marks:[],targets:[],planes:planeReports,missing_reason:sample.missing_reason||'ACCOUNT_NOT_EXPORTED',maximum,pose:{...pose},spread,fit:f.fit};}
 const points=S.pointsFor(D,sample.frame,kind),nonzero=new Set(points.map(p=>p.id)),targets=[],marks=[],radius=Math.max(.9,Math.min(1.7,Math.min(box.w,box.h)/190));
 for(const id of D.positions.target_ids){if(D.source_missing_target_ids.includes(id))continue;const q={id,kind,...f.place(positions.get(id),modelLayer(id))};targets.push(q);if(!nonzero.has(id)){c.globalAlpha=.18;c.fillStyle=t.zero;c.fillRect(q.x-.4,q.y-.4,.8,.8);}}
 for(const mark of points){const q=f.place(positions.get(mark.id),modelLayer(mark.id)),strength=S.luminance(Math.abs(mark.value),maximum),r=radius*(.7+strength*1.55),colour=kind==='error'?(mark.value<0?t.lower:t.higher):t[kind];
  c.globalAlpha=.32+.68*strength;c.strokeStyle=colour;c.fillStyle=colour;c.lineWidth=.8;c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);if(kind==='error'&&mark.value<0)c.stroke();else c.fill();marks.push({...mark,x:q.x,y:q.y,kind,radius:r,layer:modelLayer(mark.id)+1});}
 c.globalAlpha=1;
 if(kept?.available&&kept.position?.available){const id=kept.target_id,q=f.place(kept.position.local_xyz_metres,modelLayer(id));c.strokeStyle=t.ink;c.lineWidth=1.1;c.beginPath();c.arc(q.x,q.y,6,0,Math.PI*2);c.stroke();for(const s of [-1,1]){draw.line(c,q.x+s*9,q.y,q.x+s*15,q.y,t.ink,1);draw.line(c,q.x,q.y+s*9,q.x,q.y+s*15,t.ink,1);}}
 c.restore();
 return{available:true,marks,targets,planes:planeReports,maximum,pose:{...pose},spread,fit:f.fit,nonzero_count:points.length,radius_range:[radius*.7,radius*2.25],source_values_changed:false,scope:MODEL_STACK_SCOPE};
}

// Corner brackets frame an object of attention. They are drawing, not data.
export function cornerBrackets(c,box,colour,{size=9,width=1,alpha=.8}={}){
 c.save();c.strokeStyle=colour;c.lineWidth=width;c.globalAlpha=alpha;c.beginPath();
 for(const [x,y,dx,dy]of [[box.x,box.y,1,1],[box.x+box.w,box.y,-1,1],[box.x+box.w,box.y+box.h,-1,-1],[box.x,box.y+box.h,1,-1]]){c.moveTo(x+dx*size,y);c.lineTo(x,y);c.lineTo(x,y+dy*size);}
 c.stroke();c.restore();
}
export const formatValue=v=>v===null||v===undefined?'—':v===0?'0':v.toExponential(1);
