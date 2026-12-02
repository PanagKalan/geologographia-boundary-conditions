import * as THREE from 'three';

// The Negative Atlas below the surface. Records whose archive entry reports
// storing or injecting CO₂ underground drop a line below the globe's surface to a
// shared inner shell, where they are joined to their nearest neighbours: separate
// places drawn as one underground landscape. This is an authored relation. The
// depth is symbolic; no tonnes, flows, pipelines or plume extents are drawn, and
// planned or trial records are drawn differently from reported ones.
export const STRATUM_SCOPE='AUTHORED_RELATION_UNDERGROUND_RECORDS_SYMBOLIC_DEPTH_NO_QUANTITY_FLOW_OR_PIPELINE';
export const STRATUM_INK=Object.freeze({storage:'#e3b878',eor:'#d79a6c',shell:'#e3b878'});
// the shared depth sits just below the surface (90% of the radius), so the network reads as
// a layer under the ground, not as lines to the planet's core.
export const STRATUM_SHELL=.9;

// Only explicit archive wording counts: storage, reinjection, mineralisation, or EOR.
export function stratumKind(record){const t=record?.archive_technology||'';if(/\bEOR\b/.test(t))return'eor';if(/storage|reinjection|mineralis/i.test(t))return'storage';return null;}
export function stratumState(record){return['reported-operational','historical'].includes(record?.archive_status)?'reported':'planned';}
export function stratumRecords(A){return A.records.map(r=>({id:r.id,name:r.name,lon:r.lon,lat:r.lat,kind:stratumKind(r),state:stratumState(r)})).filter(r=>r.kind&&Number.isFinite(r.lon)&&Number.isFinite(r.lat));}

const unit=(lon,lat)=>{const a=lon*Math.PI/180,b=lat*Math.PI/180;return[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)];};
const angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));
// One connected landscape: a minimum spanning tree by angle on the shell, plus each
// record's nearest neighbour. Pairs are unique. The joins are drawn relations, not pipelines.
export function stratumJoins(records,k=1){
 const n=records.length,u=records.map(r=>unit(r.lon,r.lat)),keys=new Set(),joins=[],add=(i,j)=>{const key=Math.min(i,j)+'|'+Math.max(i,j);if(i===j||keys.has(key))return;keys.add(key);joins.push([i,j]);};
 if(n>1){const inTree=new Array(n).fill(false),best=new Array(n).fill(Infinity),from=new Array(n).fill(-1);best[0]=0;
  for(let step=0;step<n;step++){let i=-1;for(let j=0;j<n;j++)if(!inTree[j]&&(i<0||best[j]<best[i]))i=j;inTree[i]=true;if(from[i]>=0)add(from[i],i);
   for(let j=0;j<n;j++)if(!inTree[j]){const d=angle(u[i],u[j]);if(d<best[j]){best[j]=d;from[j]=i;}}}}
 records.forEach((r,i)=>{records.map((_,j)=>j).filter(j=>j!==i).sort((a,b)=>angle(u[i],u[a])-angle(u[i],u[b])).slice(0,k).forEach(j=>add(i,j));});
 return joins;
}
const cache=new WeakMap();
function stratum(A){let v=cache.get(A);if(!v){const records=stratumRecords(A);v={records,joins:stratumJoins(records)};cache.set(A,v);}return v;}

// Painted beneath the Atlas labels on the overlay canvas, for the hemisphere that faces the viewer.
export function paintPlanetaryStratum(c,width,height,camera,T,A,{radius=3.2,shell=STRATUM_SHELL,alpha=1}={}){
 const {records,joins}=stratum(A),v=new THREE.Vector3(),eye=camera.position.clone();camera.updateMatrixWorld();
 const project=xyz=>{v.set(...xyz).project(camera);return{x:(v.x+1)/2*width,y:(1-v.y)/2*height,z:v.z};};
 const facing=r=>{const s=T.spherical(r.lon,r.lat,radius);return s[0]*(eye.x-s[0])+s[1]*(eye.y-s[1])+s[2]*(eye.z-s[2])>0;};
 const front=records.map(facing),counts={reported:0,planned:0,storage:0,eor:0};
 c.save();c.globalCompositeOperation='destination-over';c.lineCap='round';
 // The silhouette of the inner shell: a dashed circle concentric with the globe.
 const centre=project([0,0,0]),right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).normalize().multiplyScalar(radius*shell),edge=project(right.toArray()),r=Math.hypot(edge.x-centre.x,edge.y-centre.y);
 c.globalAlpha=.5*alpha;c.strokeStyle=STRATUM_INK.shell;c.lineWidth=1;c.setLineDash([2,4]);c.beginPath();c.arc(centre.x,centre.y,r,0,Math.PI*2);c.stroke();c.setLineDash([]);// no filled disc: a large translucent fill is costly on software renderers
 // Joins along the inner shell between facing records.
 let drawnJoins=0;
 for(const [i,j]of joins){if(!front[i]||!front[j])continue;const a=unit(records[i].lon,records[i].lat),b=unit(records[j].lon,records[j].lat),w=angle(a,b),sn=Math.sin(w)||1,pts=[];
  for(let k=0;k<=18;k++){const t=k/18,s1=Math.sin((1-t)*w)/sn,s2=Math.sin(t*w)/sn;pts.push(project([0,1,2].map(n=>(a[n]*s1+b[n]*s2)*radius*shell)));}
  const reported=records[i].state==='reported'&&records[j].state==='reported';c.globalAlpha=(reported?.82:.46)*alpha;c.setLineDash(reported?[]:[1.5,4]);c.lineWidth=reported?1.4:.9;c.beginPath();pts.forEach((p,n)=>n?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();drawnJoins++;}
 // Each facing record drops from the surface to the shell.
 const drops=[];
 records.forEach((rec,i)=>{if(!front[i])return;const top=project(T.spherical(rec.lon,rec.lat,radius*1.004)),deep=project(T.spherical(rec.lon,rec.lat,radius*shell)),reported=rec.state==='reported';
  c.strokeStyle=STRATUM_INK[rec.kind];c.setLineDash(rec.kind==='eor'?[5,3]:reported?[]:[1.5,3.5]);c.globalAlpha=(reported?.92:.55)*alpha;c.lineWidth=reported?1.3:.9;c.beginPath();c.moveTo(top.x,top.y);c.lineTo(deep.x,deep.y);c.stroke();
  // A small lens at the foot of each drop marks a store in the ground (drawn; no size or amount).
  c.setLineDash([]);if(reported){const g=c.createRadialGradient(deep.x,deep.y,0,deep.x,deep.y,6);g.addColorStop(0,STRATUM_INK[rec.kind]+'aa');g.addColorStop(1,STRATUM_INK[rec.kind]+'00');c.fillStyle=g;c.globalAlpha=.8*alpha;c.beginPath();c.ellipse(deep.x,deep.y,6,3.4,0,0,Math.PI*2);c.fill();c.globalAlpha=.92*alpha;}c.beginPath();c.arc(deep.x,deep.y,reported?2.3:1.7,0,Math.PI*2);if(reported){c.fillStyle=STRATUM_INK[rec.kind];c.fill();}else c.stroke();
  counts[rec.state]++;counts[rec.kind]++;drops.push({id:rec.id,kind:rec.kind,state:rec.state,top,deep});});
 // The layer is named once, beside its silhouette.
 if(drops.length){const a=Math.PI*.8,x=centre.x+Math.cos(a)*r,y=centre.y+Math.sin(a)*r,ox=centre.x+Math.cos(a)*(r/shell+18),oy=centre.y+Math.sin(a)*(r/shell+18);c.globalCompositeOperation='source-over';c.globalAlpha=.8*alpha;c.strokeStyle=STRATUM_INK.shell;c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(ox,oy);c.lineTo(ox-14,oy);c.stroke();c.font='11px Manrope, Arial, sans-serif';c.fillStyle=STRATUM_INK.shell;c.textAlign='right';c.fillText('Below ground · drawn',ox-18,oy+4);c.textAlign='left';}
 c.restore();
 return{scope:STRATUM_SCOPE,records:records.length,facing:drops.length,joins:drawnJoins,counts,drops,shell_radius_px:r,depth_symbolic:true,quantity:null,source_coordinates_changed:false};
}
