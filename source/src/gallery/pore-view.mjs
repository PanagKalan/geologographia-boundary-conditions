import * as THREE from 'three';
import {PoreSculpture} from './pore-sculpture.mjs';
import {bindStorageGestures} from './storage-gestures.mjs';
import {porePick} from './exploration.mjs';
import {controlLabel} from './control-graphics.mjs';
// An original geometric illustration. No grain dimensions, porosity or fluid
// distribution are inferred from the Sleipner source or model target arrays.
export function poreGeometry(){
 const grains=[],pores=[],links=[];
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)grains.push({centre:[x,y,z],radius:.43});
 for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5])pores.push({centre:[x,y,z],radius:.20,fluid:x*y*z>0?'CO2':'water'});
 for(let i=0;i<pores.length;i++)for(let j=i+1;j<pores.length;j++)if(Math.abs(new THREE.Vector3(...pores[i].centre).distanceTo(new THREE.Vector3(...pores[j].centre))-1)<1e-8)links.push([i,j]);
 return{grains,pores,links,scope:'AUTHORED_PORE_ILLUSTRATION_NOT_A_MEASURED_SAMPLE',physical_scale:null,porosity:null,saturation:null};
}
const MODEL=poreGeometry(),UNIT=new THREE.IcosahedronGeometry(1,2).getAttribute('position');
const FACES=[];
for(const [kind,items]of [['grain',MODEL.grains],['fluid',MODEL.pores]])for(const item of items)for(let i=0;i<UNIT.count;i+=3){
 const vertices=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(UNIT,i+j).multiplyScalar(item.radius).add(new THREE.Vector3(...item.centre))),normal=vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0])).normalize(),centre=vertices[0].clone().add(vertices[1]).add(vertices[2]).divideScalar(3);
 const light=.32+.68*Math.max(0,normal.dot(new THREE.Vector3(-.4,.7,1).normalize()));
 const base=kind==='grain'?[151,156,139]:item.fluid==='CO2'?[240,228,196]:[72,126,136],fill='rgb('+base.map(v=>Math.round(v*light)).join(',')+')';
 FACES.push({vertices:vertices.map(v=>v.toArray()),normal,centre,kind,feature:kind==='grain'?'grain':item.fluid,frontGrain:kind==='grain'&&item.centre[2]===1,fill});
}
export function paintPores(c,width,height,pose={yaw:-.6,pitch:.4,zoom:1,panX:0,panY:0},cutaway=true,selected=null){
 const camera=new THREE.PerspectiveCamera(38,width/height,.1,100),target=new THREE.Vector3(),halfY=19*Math.PI/180,halfX=Math.atan(Math.tan(halfY)*width/height),distance=2.3/Math.sin(Math.min(halfX,halfY))*1.06;
 const s=new THREE.Spherical(distance/pose.zoom,Math.PI/2-pose.pitch,pose.yaw);
 camera.position.setFromSpherical(s);camera.lookAt(target);camera.updateMatrixWorld();
 const matrix=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,direction=camera.getWorldDirection(new THREE.Vector3());
 const project=([x,y,z])=>{const q=1/(matrix[3]*x+matrix[7]*y+matrix[11]*z+matrix[15]),px=(matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12])*q,py=(matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13])*q;return{x:(px+1)*width/2+pose.panX,y:(1-py)*height/2+pose.panY,depth:(x-camera.position.x)*direction.x+(y-camera.position.y)*direction.y+(z-camera.position.z)*direction.z};};
 c.fillStyle='#000000';c.fillRect(0,0,width,height);const faces=[];
 for(const f of FACES){if(cutaway&&f.frontGrain)continue;const {normal:n,centre:v}=f;if(n.x*(camera.position.x-v.x)+n.y*(camera.position.y-v.y)+n.z*(camera.position.z-v.z)<=0)continue;faces.push({points:f.vertices.map(project),depth:project(v.toArray()).depth,fill:f.fill,kind:f.kind,feature:f.feature});}
 c.lineWidth=.7;c.strokeStyle='#c0c6bb44';for(const [i,j]of MODEL.links){const a=project(MODEL.pores[i].centre),b=project(MODEL.pores[j].centre);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
 faces.sort((a,b)=>b.depth-a.depth);for(const f of faces){c.beginPath();f.points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=f.fill;c.fill();c.strokeStyle=selected===f.feature?'#f5e1b855':f.kind==='grain'?'#e3e6dc08':'#e3e6dc10';c.lineWidth=selected===f.feature?1.2:.35;c.stroke();}
 if(cutaway&&camera.position.z>0&&height>300){
  const labels=[{text:'Mineral grain',point:[-1,-1,0],x:16,y:height-45},{text:'CO2 in a pore',point:[.5,.5,.5],x:width-130,y:height-25}];
  c.font='13px Manrope, Arial';c.lineWidth=.6;c.strokeStyle='#b9c3b377';c.fillStyle='#d0d5c9';for(const label of labels){const p=project(label.point);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(label.x+12,label.y-16);c.lineTo(label.x+75,label.y-16);c.stroke();c.fillText(label.text,label.x,label.y);}
 }
 return{faces:faces.length,pickFaces:faces,scope:MODEL.scope,cutaway};
}
export class PoreView{
 constructor(){
  const $=id=>document.getElementById(id);this.dialog=$('pore-dialog');this.canvas=$('pore-canvas');this.cutaway=true;this.mode='rotate';this.reset();
  bindStorageGestures(this.canvas,{enabled:()=>this.dialog.open,mode:()=>this.mode,orbit:(x,y)=>{this.pose.yaw+=x;this.pose.pitch=Math.max(-1.3,Math.min(1.3,this.pose.pitch+y));this.paint();},pan:(x,y)=>{this.pose.panX+=x;this.pose.panY+=y;this.paint();},zoom:f=>{this.pose.zoom=Math.max(.7,Math.min(2.8,this.pose.zoom*f));this.paint();},fit:()=>this.reset()});
  $('pore-close').addEventListener('click',()=>this.close());this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();});
  $('pore-reset').addEventListener('click',()=>this.reset());
  for(const [id,factor]of [['pore-zoom-out',1/1.18],['pore-zoom-in',1.18]])$(id).addEventListener('click',()=>{this.pose.zoom=Math.max(.7,Math.min(2.8,this.pose.zoom*factor));this.paint();});$('pore-cutaway').addEventListener('click',()=>{this.cutaway=!this.cutaway;this.paint();});
  for(const mode of ['rotate','move'])$('pore-'+mode).addEventListener('click',()=>{this.mode=mode;this.paint();});
  for(const feature of ['grain','water','CO2'])$('pore-'+feature).addEventListener('click',()=>this.select(feature));
  this.touchPointers=new Set();this.canvas.addEventListener('pointerdown',e=>{this.touchPointers.add(e.pointerId);if(this.touchPointers.size===1)this.pickStart={x:e.clientX,y:e.clientY};else this.pickStart=null;});
  this.canvas.addEventListener('pointerup',e=>{if(this.pickStart&&this.touchPointers.size===1&&Math.hypot(e.clientX-this.pickStart.x,e.clientY-this.pickStart.y)<6){const b=this.canvas.getBoundingClientRect(),hit=this.sculpture?.available?this.sculpture.pick(e.clientX-b.left,e.clientY-b.top,b.width,b.height):porePick(this.pickFaces||[],e.clientX-b.left,e.clientY-b.top);if(hit)this.select(hit.feature);}this.touchPointers.delete(e.pointerId);this.pickStart=null;});
  this.canvas.addEventListener('pointercancel',e=>{this.touchPointers.delete(e.pointerId);this.pickStart=null;});
  window.addEventListener('resize',()=>this.paint());if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>this.paint()).observe(this.canvas);
 }
 reset(){this.pose={yaw:-.6,pitch:.4,zoom:1,panX:0,panY:0};this.paint();}
 open(opener){this.opener=opener;this.dialog.showModal();this.sculpture??=new PoreSculpture(document.getElementById('pore-gl'),MODEL);this.paint();document.getElementById('pore-close').focus();}
 close(){this.dialog.close();this.opener?.focus({preventScroll:true});}
 select(feature){if(!['grain','water','CO2'].includes(feature))return;this.selected=feature;this.paint();document.getElementById('pore-selection').textContent=({grain:'Mineral grain: the solid material. The spaces between grains are the pores.',water:'Salty water can occupy pore spaces. Its arrangement here is illustrative.',CO2:'Stored CO₂ occupies some pore space. These light shapes illustrate that space; they do not measure a gas quantity.'})[feature];}
 paint(){
  if(!this.dialog?.open)return;const b=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);this.canvas.width=Math.round(Math.max(1,b.width)*d);this.canvas.height=Math.round(Math.max(1,b.height)*d);
  const c=this.canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);this.pickFaces=paintPores(c,Math.max(1,b.width),Math.max(1,b.height),this.pose,this.cutaway,this.selected).pickFaces;this.sculpture?.paint(Math.max(1,b.width),Math.max(1,b.height),this.pose,this.cutaway,this.selected);
  for(const feature of ['grain','water','CO2'])document.getElementById('pore-'+feature).setAttribute('aria-pressed',String(this.selected===feature));
  for(const mode of ['rotate','move'])document.getElementById('pore-'+mode).setAttribute('aria-pressed',String(mode===this.mode));
  document.getElementById('pore-cutaway').setAttribute('aria-pressed',String(this.cutaway));controlLabel(document.getElementById('pore-cutaway'),'Show cutaway',this.cutaway?'Show all grains':'Open cutaway');
  document.getElementById('pore-zoom-out').disabled=this.pose.zoom<=.7;document.getElementById('pore-zoom-in').disabled=this.pose.zoom>=2.8;
 }
}
