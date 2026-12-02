import * as THREE from 'three';
import {relief,seam} from '../landscape.mjs';

// Software painter for the authored opening landscape. The same relief/seam
// functions drive the GPU sculpture. This is not surveyed or simulated geology.
export function paintGround(c,w,h,chapter=0){
 c.clearRect(0,0,w,h);c.fillStyle='#08090a';c.fillRect(0,0,w,h);
 const camera=new THREE.PerspectiveCamera(42,w/h,.1,200),aspect=w/h;
 const distance=Math.max(35,32/Math.max(.65,aspect));
 camera.position.set(chapter===1?6:12,chapter===1?9:15,distance*(chapter===1?.82:1));camera.lookAt(0,chapter===1?-2:-.3,0);camera.updateMatrixWorld();
 const project=p=>{const v=new THREE.Vector3(...p).project(camera);return{x:(v.x+1)*w/2,y:(1-v.y)*h/2,z:v.z};};
 const triangles=[],nx=68,nz=82,cut=chapter===1?2.6:.03,light=new THREE.Vector3(-.45,.85,.52).normalize();
 for(const sign of [-1,1]){
  const vertices=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const z=j/nz*28-14,x=seam(z)+sign*(.02+i/nx*18),y=relief(x,z);vertices.push([x+sign*cut,y,z]);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;
   for(const ids of [[a,d,b],[b,d,e]]){
    const p=ids.map(id=>vertices[id]),ab=new THREE.Vector3().subVectors(new THREE.Vector3(...p[1]),new THREE.Vector3(...p[0])),ac=new THREE.Vector3().subVectors(new THREE.Vector3(...p[2]),new THREE.Vector3(...p[0])),n=ab.cross(ac).normalize();if(n.y<0)n.negate();
    const q=p.map(project),l=Math.max(0,n.dot(light)),grain=Math.sin(i*127.1+j*311.7)*2;
    triangles.push({q,shade:Math.max(12,Math.min(216,21+Math.pow(l,1.15)*157+grain)),z:q.reduce((sum,v)=>sum+v.z,0)/3});
   }
  }
  // Exposed walls have an explicitly authored stratified graphic treatment.
  for(let j=0;j<nz;j++){
   const za=j/nz*28-14,zb=(j+1)/nz*28-14,xa=seam(za)+sign*cut,xb=seam(zb)+sign*cut;
   const q=[[xa,relief(seam(za),za),za],[xb,relief(seam(zb),zb),zb],[xb,-5.8,zb],[xa,-5.8,za]].map(project);
   triangles.push({q,shade:37+Math.sin(j*.4)*4,z:q.reduce((sum,v)=>sum+v.z,0)/4});
  }
 }
 triangles.sort((a,b)=>b.z-a.z);
 for(const t of triangles){if(t.q.every(p=>p.x<0)||t.q.every(p=>p.x>w)||t.q.every(p=>p.y<0)||t.q.every(p=>p.y>h))continue;c.beginPath();t.q.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();const g=Math.round(t.shade);c.fillStyle=`rgb(${g},${g},${g})`;c.fill();}
 c.lineWidth=.5;
 if(chapter===1)for(const sign of [-1,1])for(let level=0;level<45;level++){
  c.beginPath();for(let j=0;j<=150;j++){const z=j/150*28-14,u=level/45,y=relief(seam(z),z)*(1-u)+(-5.7+Math.sin(z*.41+level*.17)*.09)*u,p=project([seam(z)+sign*cut-sign*.016,y,z]);if(j)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);}
  c.strokeStyle='#eeeeee55';c.stroke();
 }
 const vignette=c.createRadialGradient(w*.5,h*.43,Math.min(w,h)*.2,w*.5,h*.43,Math.max(w,h)*.7);vignette.addColorStop(0,'#08090a00');vignette.addColorStop(1,'#08090aee');c.fillStyle=vignette;c.fillRect(0,0,w,h);
}
