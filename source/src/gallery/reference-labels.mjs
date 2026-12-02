import * as THREE from 'three';
import {referenceFraming} from '../reference-framing.mjs';
import {ccsView} from './ccs-tour.mjs';
// Projection is available for inspection. The depth register itself stays still.
export function referenceAnchors(R,T,camera,width,height,spread=1){
 camera.updateMatrixWorld();return R.layers.map((layer,index)=>{const points=layer.rings.flat().map(([x,z])=>{const p=T.referencePoint(x,z,layer.mean_depth_m_bsl);p[1]*=spread;const q=new THREE.Vector3(...p).project(camera);return{x:(q.x+1)*width/2,y:(1-q.y)*height/2,z:q.z};}).filter(p=>p.z>-1&&p.z<1);const anchor=points.reduce((a,p)=>!a||p.x>a.x?p:a,null);return{index,id:layer.id,depth:layer.mean_depth_m_bsl,anchor};});
}
export function paintReferenceLabels(c,width,height,anchors,{selected=null,progress=null,mobile=false,depths=true}={}){
 c.clearRect(0,0,width,height);const order=[...anchors].sort((a,b)=>a.depth-b.depth),lineHeight=Math.min(mobile?27:31,(height-60)/Math.max(1,order.length)),top=Math.max(28,(height-lineHeight*(order.length-1))/2),x=Math.max(5,width-(depths?(mobile?132:151):65));const hits=[];
 c.save();c.font=(mobile?'14':'14')+'px Manrope, Arial, sans-serif';
 for(const [i,p]of order.entries()){
  const y=top+i*lineHeight,active=p.index===selected,read=progress===null||i<=Math.round(progress*(order.length-1));
  c.globalAlpha=active?1:read?.88:.60;c.fillStyle=active?'#f0d3a0':'#d5dece';
  if(active)c.fillRect(x-10,y-12,3,16);
  c.fillText(depths?p.id+'  '+p.depth.toFixed(1)+' m':p.id,x,y);hits.push({kind:'layer-label',index:p.index,x:x+(depths?58:12),y:y-5});
 }
 c.globalAlpha=.8;c.font=(mobile?'11':'12')+'px Manrope, Arial, sans-serif';c.fillStyle='#c7d1bf';c.fillText(depths?'Mean depth / m bsl':'Outline ID',x,Math.min(height-7,top+order.length*lineHeight+6));c.restore();return hits;
}
export function compatibilityReferenceCamera(width,height,R,T,{layers=false,spread=1,focus=null,projection='cloud',yaw=0,pitch=.17,zoom=1}={}){
 const point=(...args)=>{const p=T.referencePoint(...args);p[1]*=spread;return p;},view=layers?referenceFraming(R.layers,point,width/height,projection,focus):{position:[8,5.7,12.5].map((x,i)=>[-.7,.2,0][i]+(x-[-.7,.2,0][i])*Math.max(1,.85/(width/height))),target:[-.7,.2,0]},target=layers?view.target:new THREE.Vector3(...view.target),position=layers?view.position:new THREE.Vector3(...view.position),offset=position.clone().sub(target),spherical=new THREE.Spherical().setFromVector3(offset);
 spherical.theta+=yaw;spherical.phi=Math.max(.01,Math.min(Math.PI-.01,spherical.phi+pitch-.17));spherical.radius/=zoom;
 const camera=new THREE.PerspectiveCamera(42,width/height,.1,150);camera.position.copy(new THREE.Vector3().setFromSpherical(spherical).add(target));if(layers)camera.up.copy(view.up);camera.lookAt(target);camera.updateMatrixWorld();return camera;
}
export function paintStorageNative(c,width,height,R,T,camera,{layers=false,spread=1,selected=0,solo=false,progress=0,now=0,reduced=false,pan={x:0,y:0}}={}){
 c.clearRect(0,0,width,height);const screen=p=>{const q=new THREE.Vector3(...p).project(camera);return{x:(q.x+1)*width/2+pan.x,y:(1-q.y)*height/2+pan.y};},stroke=(points,alpha=.4,weight=.8)=>{c.beginPath();points.forEach((p,i)=>{const q=screen(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});c.strokeStyle=`rgba(214,229,211,${alpha})`;c.lineWidth=weight;c.stroke();},order=R.layers.map((l,i)=>({i,d:l.mean_depth_m_bsl})).sort((a,b)=>a.d-b.d),revealed=new Set(order.slice(0,1+Math.round(progress*8)).map(p=>p.i));
 // Flat, translucent paper footprints use the original rings. Their edges and
 // fixed depth register carry interpretation; no continuous strata are invented.
 const ordered=R.layers.map((layer,index)=>({layer,index,depth:layer.rings.flat().reduce((n,[x,z])=>{const p=T.referencePoint(x,z,layer.mean_depth_m_bsl);p[1]*=spread;return n+new THREE.Vector3(...p).project(camera).z;},0)/layer.rings.flat().length})).sort((a,b)=>b.depth-a.depth);
 for(const {index,layer}of ordered){if(layers&&solo&&index!==selected)continue;
  c.beginPath();for(const ring of layer.rings){ring.forEach(([x,z],i)=>{const p=T.referencePoint(x,z,layer.mean_depth_m_bsl);p[1]*=spread;const q=screen(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});c.closePath();}
  c.fillStyle=layers?(index===selected?'rgba(227,194,139,.085)':'rgba(165,190,176,.018)'):'rgba(165,190,176,.025)';c.fill('evenodd');
  for(const ring of layer.rings){const ps=ring.map(([x,z])=>{const p=T.referencePoint(x,z,layer.mean_depth_m_bsl);p[1]*=spread;return p;});c.beginPath();ps.forEach((p,i)=>{const q=screen(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});c.strokeStyle=layers&&index===selected?'rgba(227,194,139,.98)':`rgba(178,204,188,${layers?.38:revealed.has(index)?.80:.24})`;c.lineWidth=layers&&index===selected?1.8:.85;c.stroke();}
 }
 if(!layers){
  for(let z=-3;z<=3;z+=1.5)stroke([[-5,-2.7,z],[5,-2.7,z]],.035,.5);
  for(let z=-3;z<=3;z+=1)stroke([[-6,3.25,z],[-2,3.25,z]],.08,.6);
  const path=new THREE.CatmullRomCurve3([[-4.8,3.6,0],[-2.4,3.6,0],[-.8,2.6,0],[-.35,1.2,0],[-.35,-1.9,0],[.5,-2.35,1]].map(p=>new THREE.Vector3(...p)));stroke(path.getPoints(100).map(p=>p.toArray()),.3,1);
  for(let i=0;progress>0&&i<50;i++){const t=((i/50+(reduced?0:now*.00007))%1)*progress,q=screen(path.getPointAt(t).toArray());c.fillStyle='#ece9d6';c.beginPath();c.arc(q.x,q.y,1.4,0,Math.PI*2);c.fill();}
 }return{scope:'EXACT_INTERPRETED_OUTLINES_WITH_AUTHORED_PASSAGE',source_values_changed:false};
}
