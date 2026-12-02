import * as THREE from 'three';

// The VOID coda in four moments: injecting, sealed, watched, long after.
// Drawn additions to the authored closure specimen (opening-models.mjs is unchanged):
// cement plugs in the well, CO₂ symbols going down while injecting, survey rings
// while watched, and, long after, a rock drawn transparent so that the stored CO₂
// can be seen dissolving into the salt water. Nothing here has a date, a depth or
// a quantity. The rules and processes named in the text are sourced there.
export const CLOSURE_SCOPE='AUTHORED_CLOSURE_SEQUENCE_NO_DATE_DEPTH_OR_QUANTITY';
export const CLOSURE_STAGES=Object.freeze(['injecting','sealed','watched','after']);
export const CLOSURE_VALUES=Object.freeze([0,.4,.7,1]);
export function closureStage(w){if(!Number.isFinite(w))return 0;return w<.25?0:w<.55?1:w<.85?2:3;}
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const seeded=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
// The retained well of the closure specimen, in its own coordinates.
const WELL=[[-.84,.55,-.1],[.6,.55,-.1],[.95,.36,1.5],[.95,.05,1.73],[.95,-3.82,1.73],[1.9,-3.88,1.73]];

function points(count,colour,size,opacity){
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage));
 const mesh=new THREE.Points(geometry,new THREE.PointsMaterial({color:colour,size,transparent:true,opacity,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));mesh.renderOrder=20;mesh.userData.compatibilityPoint=true;mesh.frustumCulled=false;return mesh;
}
export function makeClosureAfterlife(inheritance){
 const root=new THREE.Group();root.userData.scope=CLOSURE_SCOPE;inheritance.root.add(root);
 const curve=new THREE.CatmullRomCurve3(WELL.map(p=>new THREE.Vector3(...p)));
 // Cement plugs seal the well (drawn positions: near the top, mid-way and above the store).
 const plugs=new THREE.Group(),plugMaterial=new THREE.MeshStandardMaterial({color:0x5d635f,roughness:.95,transparent:true,opacity:0});
 for(const y of [-.2,-1.9,-3.35]){const plug=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.32,18),plugMaterial);plug.position.set(.95,y,1.73);plugs.add(plug);}
 inheritance.connection.add(plugs);
 // CO₂ symbols going down the well while injecting.
 const flow=points(60,0xf6d9a0,.16,0);root.add(flow);
 // Survey rings at the surface while the store is watched.
 const rings=new THREE.Group();for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,72),new THREE.MeshBasicMaterial({color:0xf0dcb0,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,depthTest:false}));ring.renderOrder=21;ring.rotation.x=-Math.PI/2;ring.position.set(.95,.58,1.2);rings.add(ring);}root.add(rings);
 // Long after: dissolved CO₂ (pale cyan) spreads from the stored body into the salt water.
 const dissolved=points(320,0x9fe3dc,.14,0),spread=[];for(let i=0;i<320;i++)spread.push([.25+seeded(i*3+1)*2.3,-3.83+(seeded(i*3+2)-.5)*.55,1.62+seeded(i*3+3)*.42]);
 {const a=dissolved.geometry.attributes.position;spread.forEach((p,i)=>a.setXYZ(i,...p));a.needsUpdate=true;}
 inheritance.buried.add(dissolved);dissolved.position.y=0;
 let last=-1;
 return{root,plugs,flow,rings,dissolved,curve,scope:CLOSURE_SCOPE,update(w,now=0,reduced=false){
  const stage=closureStage(w);root.userData.stage=CLOSURE_STAGES[stage];
  plugMaterial.opacity=smooth(.2,.4,w);plugs.visible=plugMaterial.opacity>.01;
  // Injecting: the leading symbols run down the well and stop once it is sealed.
  const inject=1-smooth(.12,.3,w);flow.material.opacity=.9*inject;flow.visible=inject>.01;
  if(flow.visible){const a=flow.geometry.attributes.position,phase=reduced?0:now*.00012;for(let i=0;i<60;i++){const q=curve.getPointAt(((i/60+phase)%1));a.setXYZ(i,q.x,q.y,q.z);}a.needsUpdate=true;}
  // Watched: rings expand from the well head.
  const watch=smooth(.5,.7,w)*(1-smooth(.9,1,w)*.6);rings.visible=watch>.01;
  rings.children.forEach((ring,i)=>{const t=reduced?(i+1)/3:((now*.00025+i/3)%1);ring.scale.setScalar(.25+t*1.9);ring.material.opacity=watch*(1-t)*.95;});
  // Long after: the stored body slowly dissolves.
  const after=smooth(.8,1,w);dissolved.material.opacity=.75*after;dissolved.visible=after>.01;
  if(dissolved.visible&&!reduced){const a=dissolved.geometry.attributes.position;for(let i=0;i<spread.length;i++){const p=spread[i];a.setXYZ(i,p[0]+Math.sin(now*.0004+i)*.03,p[1]+Math.cos(now*.0003+i*1.7)*.025,p[2]);}a.needsUpdate=true;}
  if(stage!==last)last=stage;
  return{stage:CLOSURE_STAGES[stage],plugs:plugs.visible,injecting:flow.visible,watched:rings.visible,dissolving:dissolved.visible,transparency:.68*after};
 }};
}
// Long after, the rock is drawn transparent so that what it holds can be seen.
export function applyClosureTransparency(inheritance,w){
 // The equipment is gone once the well is sealed (the specimen's own fade is linear).
 const kept=1-smooth(.12,.36,w);inheritance.plant.traverse(o=>{for(const m of [o.material].flat()){if(!m||m.isShaderMaterial)continue;m.transparent=true;m.opacity=(m.userData.originalOpacity??m.opacity)*kept;}});inheritance.plant.visible=kept>.02;
 const k=.68*smooth(.8,1,w);if(!k)return 0;
 for(const rock of inheritance.rocks)(rock.authoredLayerGroup||rock).traverse(o=>{for(const m of [o.material].flat()){if(!m||m.isShaderMaterial)continue;m.transparent=true;m.opacity=m.opacity*(1-k);m.depthWrite=false;}});
 return k;
}
// the same four moments drawn on the Canvas fallback (no WebGL): plugs, the CO₂
// symbols while injecting, survey rings while watched, and dissolving CO₂ long after.
export function paintClosureOverlay(c,width,height,camera,inheritance,w,{now=0,reduced=true}={}){
 const stage=closureStage(w),v=new THREE.Vector3(),at=(object,p)=>{v.set(...p).applyMatrix4(object.matrixWorld).project(camera);return{x:(v.x+1)/2*width,y:(1-v.y)/2*height};};
 inheritance.root.updateMatrixWorld(true);c.save();
 const plug=smooth(.2,.4,w);if(plug>.01){c.globalAlpha=plug;c.fillStyle='#5d635f';c.strokeStyle='#d6decc';c.lineWidth=.8;for(const y of [-.2,-1.9,-3.35]){const a=at(inheritance.connection,[.95,y+.16,1.73]),b=at(inheritance.connection,[.95,y-.16,1.73]),r=Math.max(2.5,Math.hypot(a.x-b.x,a.y-b.y)*.36);c.beginPath();c.rect(a.x-r,a.y,r*2,Math.max(3,b.y-a.y));c.fill();c.stroke();}}
 const inject=1-smooth(.12,.3,w);if(inject>.01){const curve=new THREE.CatmullRomCurve3(WELL.map(p=>new THREE.Vector3(...p))),phase=reduced?0:now*.00012;c.globalAlpha=.9*inject;c.fillStyle='#f6d9a0';for(let i=0;i<40;i++){const q=curve.getPointAt((i/40+phase)%1),p=at(inheritance.connection,q.toArray());c.beginPath();c.arc(p.x,p.y,1.8,0,Math.PI*2);c.fill();}}
 const watch=smooth(.5,.7,w)*(1-smooth(.9,1,w)*.6);if(watch>.01){c.strokeStyle='#f0dcb0';c.lineWidth=1;for(let i=0;i<3;i++){const t=reduced?(i+1)/3:((now*.00025+i/3)%1),r=.25+t*1.9,pts=[];for(let k=0;k<=48;k++){const a=k/48*Math.PI*2;pts.push(at(inheritance.root,[.95+Math.cos(a)*r,.58,1.2+Math.sin(a)*r]));}c.globalAlpha=watch*(1-t)*.9;c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}}
 const after=smooth(.8,1,w);if(after>.01){c.globalAlpha=.8*after;c.fillStyle='#9fe3dc';for(let i=0;i<320;i++){const p=at(inheritance.buried,[.25+seeded(i*3+1)*2.3+(reduced?0:Math.sin(now*.0004+i)*.03),-3.83+(seeded(i*3+2)-.5)*.55,1.62+seeded(i*3+3)*.42]);c.fillRect(p.x-.9,p.y-.9,1.8,1.8);}}
 c.restore();return{stage:CLOSURE_STAGES[stage],plugs:plug>.01,injecting:inject>.01,watched:watch>.01,dissolving:after>.01,scope:CLOSURE_SCOPE};
}
