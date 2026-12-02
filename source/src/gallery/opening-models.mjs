import * as THREE from 'three';
import {softenedBox,sculptureMaterial} from './render-direction.mjs';
import {cutLayerGeometry,makeGeologicalSection,makeDisturbedSurface,geologicalHeight} from './geological-sculpture.mjs';
import {sectionCamera} from './section-camera.mjs';
import {sedimentTexture} from './sedimentary-strata.mjs';

// Authored explanatory miniatures. These are not site models, observations,
// measured quantities, or predictions. No scientific payload is read here.
export const HIDDEN_STUDIES=Object.freeze({
 energy:{title:'A screen has a material elsewhere.',detail:'Trace the cable from an occupied shore across the seabed. Communication also depends on powered equipment, extracted materials and maintenance. The light follows a connection; it does not measure energy or carbon.',action:'Trace the connection',ends:['City / visible','Connection / elsewhere']},
 labour:{title:'Read the work in the cut.',detail:'Follow seven drawn excavation terraces from access road to floor. Each step singles out the work of reaching and maintaining a deeper cut. These are authored terraces, not measured extraction stages.',action:'Read the excavation terraces',ends:['Access / first terrace','Floor / seventh terrace']},
 residue:{title:'Read what stays behind.',detail:'Reveal a deposit beneath its graphic cover. The material remains in place as the cover becomes transparent. What is left has a place, even when it no longer has an everyday use.',action:'Reveal the deposit',ends:['Covered / out of sight','Exposed / still here']}
});
const ink=0xe2e7dc;
const material=sculptureMaterial;
function line(points,colour=ink,opacity=.6){return new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false}));}
function mesh(parent,geometry,position,colour=0x6b746d,opacity=1,edge=true){
 if(geometry.type==='TubeGeometry'){const p=geometry.parameters;geometry.userData.compatibilityGeometry=new THREE.TubeGeometry(p.path,32,p.radius,6,p.closed);}
 if(geometry.type==='SphereGeometry'){const p=geometry.parameters;if(p.widthSegments>16)geometry.userData.compatibilityGeometry=new THREE.SphereGeometry(p.radius,16,8);}
 const object=new THREE.Mesh(geometry,material(colour,opacity));object.position.set(...position);object.castShadow=true;object.receiveShadow=true;parent.add(object);
 if(edge){const wire=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,24),new THREE.LineBasicMaterial({color:ink,transparent:true,opacity:.13,depthWrite:false}));if(geometry.userData.compatibilityGeometry)wire.geometry.userData.compatibilityGeometry=new THREE.EdgesGeometry(geometry.userData.compatibilityGeometry,24);object.add(wire);}
 return object;
}
function box(parent,x,y,z,w,h,d,colour=0x6b746d,opacity=1){return mesh(parent,softenedBox(w,h,d),[x,y+h/2,z],colour,opacity);}
function tube(parent,points,r=.035,colour=0xe4e9df){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(parent,new THREE.TubeGeometry(curve,96,r,12,false),[0,0,0],colour,1,false);}
function cylinder(parent,x,y,z,r,h,colour=0xb4beb0){return mesh(parent,new THREE.CylinderGeometry(r,r,h,32),[x,y+h/2,z],colour);}
export function geologicalLayer(width,depth,top,thickness,index=0){return cutLayerGeometry(width,depth,top,thickness,index);}
function strata(parent,options={}){
 const section=makeGeologicalSection(options);parent.add(section.root);
 // Historical callers retain the meshes; texture and bands travel with each.
 section.rocks.forEach((rock,i)=>rock.authoredLayerGroup=section.layers[i]);
 section.rocks.section=section;return section.rocks;
}
function city(parent){
 const g=new THREE.Group();g.position.set(-3.15,.05,-.45);parent.add(g);box(g,0,0,0,2.25,.14,2,0x5c675d);
 for(let i=0;i<8;i++){const x=(i%4)*.44-.68,z=Math.floor(i/4)*.76-.35,h=[.6,.95,1.35,.55,.8,.6,1.1,.73][i];box(g,x,.14,z,.28,h,.42,0x929b8e);}
 // Facade marks and an occupied street give the service a familiar origin.
 for(let i=0;i<8;i++){const x=(i%4)*.44-.68,z=Math.floor(i/4)*.76-.35,h=[.6,.95,1.35,.55,.8,.6,1.1,.73][i];for(let y=.33;y<h+.12;y+=.17)for(const xx of [-.07,.055])g.add(line([[x+xx,y,z+.215],[x+xx+.045,y,z+.215]],0xd5c59c,.55));g.add(line([[x,h+.14,z],[x,h+.28,z]],0xb9ccc0,.65));}
 for(const z of [-.98,.98])g.add(line([[-1.1,.15,z],[1.1,.15,z]],0xe4d9bc,.35));
 return g;
}
function terrain(parent){
 const g=new THREE.PlaneGeometry(10,5.1,32,18);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,.045*Math.sin(p.getX(i)*1.2+p.getZ(i))+.035*Math.cos(p.getZ(i)*2.4));g.computeVertexNormals();return mesh(parent,g,[0,0,0],0x67736a,1,false);
}
function buildEnergy(){
 const root=new THREE.Group(),rocks=strata(root,{count:5,top:-.65,width:9.8,depth:4.7,thickness:.33});
 const land=box(root,-3.6,-.65,-.15,2.6,.65,4.7,0x717d70);city(root);
 const coast=[];for(let i=0;i<=55;i++){const z=-2.35+i/55*4.7;coast.push([-2.28+.1*Math.sin(z*4),.02,z]);}root.add(line(coast,0xe2e8da,.65));
 const water=mesh(root,new THREE.PlaneGeometry(7.1,4.65),[1.25,.23,0],0x6c8d90,.36,false);water.rotation.x=-Math.PI/2;water.material.depthWrite=false;
 for(let i=0;i<8;i++){const z=-2+i*.55;water.add(line([[-3.2,z,0],[3.2,z,0]],0xbad4d2,.17));}
 const cable=tube(root,[[-3.3,.1,.8],[-2.35,.08,1.1],[-1.65,-.56,2.58],[.4,-.55,2.58],[2.5,-.51,2.58],[4.35,-.53,2.58]],.044);cable.material.dispose();cable.material=new THREE.MeshBasicMaterial({color:0xf0eee5});
 for(const x of [-1.2,.5,2.3,4])root.add(line([[x,-.62,.4],[x,-.36,.4]],0xf0eee5,.33));
 const trace=line(cable.geometry.parameters.path.getSpacedPoints(120).map(p=>p.toArray()),0xe4bc76,1);root.add(trace);
 const probe=mesh(root,new THREE.SphereGeometry(.105,16,10),[0,0,0],0xe4bc76,1,false);probe.material=new THREE.MeshBasicMaterial({color:0xf2cd8d});
 return{root,water,land,cable,trace,probe,section:rocks.section};
}
function ringPoints(radius,y,count=48){return Array.from({length:count+1},(_,i)=>{const a=i/count*Math.PI*2,r=radius*(1+.045*Math.sin(a*5)+.025*Math.cos(a*7));return[Math.cos(a)*r,y,Math.sin(a)*r*.67];});}
function buildLabour(){
 const root=new THREE.Group(),pit=new THREE.Group(),terraces=[];root.add(pit);
 for(let i=0;i<7;i++){
  const outer=ringPoints(4.6-i*.48,-i*.29),inner=ringPoints(4.12-i*.48,-i*.29),lower=ringPoints(4.12-i*.48,-(i+1)*.29),vertices=[];
  for(let j=0;j<48;j++)for(const quad of [[outer[j],outer[j+1],inner[j+1],inner[j]],[inner[j],inner[j+1],lower[j+1],lower[j]]])for(const k of [0,1,2,0,2,3])vertices.push(...quad[k]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(vertices.flatMap((v,j)=>j%3===0?[v*.75,vertices[j+2]*.75]:[]),2));g.computeVertexNormals();
  const terrace=mesh(pit,g,[0,0,0],i%2?0x646e61:0x8b947e,1,false);terrace.material.roughness=.96;terrace.material.metalness=0;terrace.material.bumpMap=sedimentTexture(i%2?'fine':'sand');terrace.material.bumpScale=.016;terraces.push(terrace);pit.add(line(outer,0xe1e6d6,.38));
  for(let band=1;band<=3;band++)pit.add(line(ringPoints(4.12-i*.48,-i*.29-band*.29/4),0xc4c4ab,.16));
  const grainPoints=[];for(let j=0;j<220;j++){const a=j*2.39996,r=4.17-i*.48+((j*37%211)/211)*.36;grainPoints.push(Math.cos(a)*r,-i*.29+.008,Math.sin(a)*r*.67);}
  const grainGeometry=new THREE.BufferGeometry();grainGeometry.setAttribute('position',new THREE.Float32BufferAttribute(grainPoints,3));const grit=new THREE.Points(grainGeometry,new THREE.PointsMaterial({color:0xc6c8b2,size:.012,transparent:true,opacity:.4,depthWrite:false}));grit.userData.scope='AUTHORED_EXCAVATION_TEXTURE_NOT_SAMPLED_ROCK';pit.add(grit);
 }
 const floor=mesh(pit,new THREE.CircleGeometry(1.25,48),[0,-2.04,0],0x5f695d);floor.rotation.x=-Math.PI/2;floor.scale.y=.67;
 const road=[];for(let i=0;i<=180;i++){const a=i/180*Math.PI*3.8,r=4.3-i/180*3.05;road.push([Math.cos(a)*r,-i/180*1.9+.022,Math.sin(a)*r*.67]);}pit.add(line(road,0xe8eadc,.9));
 // A small haul vehicle and a derrick make the excavation readable.
 const truck=new THREE.Group();truck.position.set(3.45,.04,-.9);root.add(truck);box(truck,0,0,0,.7,.25,.4,0xb9c0a9);box(truck,.24,.25,0,.22,.2,.4,0xd8ddca);
 for(const x of [-.22,.23])for(const z of [-.22,.22]){const wheel=cylinder(truck,x,-.02,z,.12,.08,0x303a31);wheel.rotation.x=Math.PI/2;}
 return{root,pit,terraces};
}
function buildResidue(){
 const root=new THREE.Group(),rocks=strata(root,{count:4,width:9.6,depth:4.6});
 const deposit=new THREE.Group();root.add(deposit);
 for(const [x,z,s]of [[-2.4,-.4,1.25],[-.5,.1,1.6],[1.8,-.6,1.15]]){
  for(let i=0;i<14;i++){
   const a=i*2.39996,r=Math.sqrt(i/14)*s*.75;
   const g=new THREE.DodecahedronGeometry(.24+(i%4)*.065,0);g.scale(1,.58+(i%3)*.12,.85);
   const fragment=mesh(deposit,g,[x+Math.cos(a)*r,.18+Math.max(0,1-i/14)*s*.35,z+Math.sin(a)*r*.7],i%2?0x929b87:0x707d68,1,false);fragment.rotation.set(i*.12,i*.7,i*.1);
  }
  deposit.add(line(ringPoints(s*.92,.04).map(p=>[p[0]+x,p[1],p[2]+z]),0xd7dfcd,.24));
 }
 const covering=box(root,0,1.06,0,9.2,.04,4.3,0x657261,.94);
 root.add(line([[-4.8,-.1,2.35],[-3.5,-.08,2.55],[0,-.08,2.55],[3.5,-.08,2.55],[4.8,-.1,2.35]],0xc9dbcd,.75));
 return{root,deposit,covering,section:rocks.section};
}

export function processingPlant(){
 const root=new THREE.Group();root.userData.scope='ILLUSTRATED_GAS_PROCESSING_EQUIPMENT_NOT_SURVEYED_PLANT';
 box(root,0,0,0,3.05,.12,1.85,0x4f625d);
 for(const [x,z]of [[-1.25,-.7],[1.25,-.7],[-1.25,.7],[1.25,.7]])box(root,x,-.85,z,.075,.85,.075,0x869b8d);
 for(const [x,r,h]of [[-.94,.24,1.05],[-.22,.3,1.67]]){
  cylinder(root,x,.12,0,r,h,0x9ba99c);
  for(const dy of [0,h]){const cap=mesh(root,new THREE.SphereGeometry(r,24,14),[x,.12+dy,0],0xb9c3ad);cap.scale.y=.4;}
  for(let y=.3;y<h;y+=.33){const band=mesh(root,new THREE.TorusGeometry(r+.015,.013,6,28),[x,y,0],0x798f84,1,false);band.rotation.x=Math.PI/2;}
  tube(root,[[x,.58,0],[x,.58,.59],[1.5,.58,.59]],.027,0xd7dac4);
  // Ladder and rungs make access and maintenance visible at an ordinary scale.
  for(const xx of [x-.10,x+.10])root.add(line([[xx,.18,.34],[xx,h+.23,.34]],0xcdd1bc,.7));
  for(let y=.22;y<h+.1;y+=.16)root.add(line([[x-.10,y,.34],[x+.10,y,.34]],0xcdd1bc,.55));
 }
 const vessel=cylinder(root,.82,.42,-.12,.27,1.2,0x8ca498);vessel.rotation.z=Math.PI/2;vessel.position.set(.72,.54,-.1);
 for(const x of [.25,1.15])box(root,x,.12,-.1,.12,.25,.6,0x62766d);
 box(root,-.25,1.23,-.45,1.5,.035,.45,0x8c9e90);
 for(const z of [-.7,-.23]){root.add(line([[-1,1.55,z],[.5,1.55,z]],0xdce3cf,.6));for(const x of [-1,-.5,0,.5])root.add(line([[x,1.25,z],[x,1.55,z]],0xa4b6a4,.5));}
 box(root,.7,.12,-.68,.82,.25,.4,0x6f8b7d);
 tube(root,[[-1.55,.35,-.1],[-1.2,.35,-.1],[-.94,.47,-.1]],.045,0x9cbec2);
 tube(root,[[-.22,1.48,-.1],[-.22,1.48,-.8],[-1.55,1.48,-.8]],.035,0xa7c6aa);
 return root;
}
function buildInheritance(){
 const root=new THREE.Group(),section=makeGeologicalSection({width:6.4,depth:3.4,count:8,thickness:.52,grainCount:1100});root.add(section.root);const rocks=section.rocks;
 const plant=processingPlant();plant.position.set(-1.2,.27,-.25);plant.scale.setScalar(.72);root.add(plant);
 const disturbed=makeDisturbedSurface(root,{x:-1,y:.12,z:0,width:3.6,depth:2});
 // A front cut reveals a retained well without claiming a measured trajectory.
 const connection=tube(root,[[-.84,.55,-.1],[.6,.55,-.1],[.95,.36,1.5],[.95,.05,1.73],[.95,-3.82,1.73],[1.9,-3.88,1.73]],.046,0xf0eedc);connection.material.dispose();connection.material=new THREE.MeshBasicMaterial({color:0xe6d9ad});
 const positions=[];for(let i=0;i<190;i++)positions.push(.3+(i*29%181)/181*2,-3.83+.12*Math.sin(i*2),1.75+(i%3)*.08);const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const buried=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xa8d6ce,size:.027,transparent:true,opacity:.8}));buried.userData.scope='DRAWN_RETAINED_TRACE_NOT_MODEL_VALUE';root.add(buried);
 const witness=new THREE.Group();root.add(witness);for(const x of [-2.1,2.15]){cylinder(witness,x,.24,1.1,.025,.44,0xc7d7c4);root.add(line([[x,.7,1.1],[x,1.0,1.1]],0xb7d6cf,.5));}
 return{root,plant,buried,connection,rocks,section,disturbed,witness};
}
export function makeOpeningModels(){
 const root=new THREE.Group(),energy=buildEnergy(),labour=buildLabour(),residue=buildResidue(),inheritance=buildInheritance();
 for(const item of [energy,labour,residue,inheritance])root.add(item.root);root.visible=false;root.userData.scope='AUTHORED_MATERIAL_STUDIES_NOT_SITE_GEOMETRY';
 // Keep the retired scanner handle for existing view adapters, without a
 // floating plane or geometry that appears to measure the authored section.
 for(const item of [labour,residue,inheritance]){item.scanner=new THREE.Group();item.scanner.visible=false;}

 return{root,energy,labour,residue,inheritance};
}
function fade(group,opacity){group.traverse(o=>{if(o.material){o.material.userData.originalOpacity??=o.material.opacity;o.material.transparent=true;o.material.opacity=o.material.userData.originalOpacity*opacity;o.material.depthWrite=o.material.userData.originalOpacity*opacity>=.999&&!o.isLine&&!o.isLineSegments;}});}
export function updateOpeningModels(models,{chapter=2,attention='energy',reveal=.7,inheritance=0,exposure=0,now=0,reduced=false,pose={yaw:0,pitch:0,zoom:1}}={}){
 if(![2,3].includes(chapter)||!Object.hasOwn(HIDDEN_STUDIES,attention)||![reveal,inheritance,exposure].every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('INVALID_AUTHORED_OPENING_VIEW');
 models.root.visible=true;models.root.rotation.y=(pose.yaw||0)+(reduced?0:Math.sin(now/18000)*.025);models.root.rotation.x=pose.pitch||0;models.root.scale.setScalar(pose.zoom||1);
 for(const key of ['energy','labour','residue'])models[key].root.visible=chapter===2&&key===attention;
 models.inheritance.root.visible=chapter===3;
 models.energy.water.position.y=.23;models.energy.water.material.opacity=.09+(1-reveal)*.25;models.energy.cable.material.transparent=true;models.energy.cable.material.opacity=.18+reveal*.72;
 models.energy.trace.geometry.setDrawRange(0,Math.max(1,Math.floor(121*reveal)));models.energy.probe.position.copy(models.energy.cable.geometry.parameters.path.getPointAt(reveal));
 models.labour.pit.scale.y=1;models.labour.scanner.visible=false;const terrace=Math.min(6,Math.floor(reveal*7));models.labour.terraces.forEach((m,i)=>{m.material.color.setHex(i===terrace?0xd6c498:i%2?0x646e61:0x8b947e);m.material.emissive?.setHex(i===terrace?0x30291c:0x000000);});
 models.residue.covering.position.z=0;fade(models.residue.covering,1-reveal);models.residue.scanner.visible=false;
 models.inheritance.root.scale.set(.95,1.12,.9);models.inheritance.root.rotation.y=-.18;models.inheritance.plant.visible=true;models.inheritance.plant.position.y=.08;fade(models.inheritance.plant,1-inheritance);for(const item of [models.energy,models.residue,models.inheritance])item.section.setSeparation(exposure*.8);const shift=models.inheritance.section.layers.at(-1).position.y,wellScale=1-shift/4.43;models.inheritance.connection.scale.y=wellScale;models.inheritance.connection.position.y=.55*(1-wellScale);models.inheritance.buried.position.y=shift;for(const rock of models.inheritance.rocks)fade(rock.authoredLayerGroup||rock,1);models.inheritance.witness.visible=inheritance>.35;models.inheritance.scanner.visible=false;models.inheritance.buried.material.size=.032+inheritance*.035;
 models.root.updateMatrixWorld(true);
}
export function openingStudyView(chapter,aspect=1,desktop=true,exposure=0){
 if(![2,3].includes(chapter)||!(aspect>0))throw Error('INVALID_OPENING_STUDY_CAMERA');
 const view=chapter===2?sectionCamera([-5.25,-2.3-exposure*1.4,-2.8],[5.25,1.85,2.8],aspect,{direction:[.52,.45,.78],padding:1.06}):sectionCamera([-3.3,-4.75-exposure*2.02,-1.9],[3.3,2.15,2.15],aspect,{direction:[.56,.39,.78],padding:1.06});
 if(desktop){view.target[0]-=2.65;view.position[0]-=2.65;}
 return view;
}

// Native compatibility rendering projects the very same Three geometry. It is
// also used for illustration studies; these studies are not browser screenshots.
const nativePointColours=new WeakMap();
export function paintAuthoredGroup(c,width,height,root,camera,{clear=true}={}){
 if(clear)c.clearRect(0,0,width,height);root.updateMatrixWorld(true);camera.updateMatrixWorld();const primitives=[];let faceCount=0,lineCount=0;
 const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 const light=new THREE.Vector3(-.4,.8,.5).normalize(),rim=new THREE.Vector3(.6,.2,-.6).normalize();
 root.traverse(o=>{
  if(!visible(o)||!o.geometry||!o.material||o.material.opacity<.005)return;
  if(o.userData.compatibilityPoint){
   const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld),depth=p.clone().applyMatrix4(camera.matrixWorldInverse).z,q=p.project(camera),scale=new THREE.Vector3().setFromMatrixScale(o.matrixWorld).x,r=o.geometry.parameters?.radius||.04,size=Math.max(.8,Math.min(5,r*scale*height/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(.01,-depth))));
   primitives.push({kind:3,q:[{x:(q.x+1)*width/2,y:(1-q.y)*height/2,z:q.z,w:-depth}],colour:'#'+o.material.color.getHexString(),alpha:o.material.opacity,z:q.z,size});lineCount++;return;
  }
  const g=o.geometry.userData.compatibilityGeometry||o.geometry,p=g.attributes.position;if(!p)return;const index=g.index,mat=o.material,n=p.count,screen=new Array(n),vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld),e=vp.elements,normalMatrix=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),colour='#'+mat.color.getHexString();
  for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ww=e[3]*x+e[7]*y+e[11]*z+e[15],inv=1/ww;screen[i]={x:(1+(e[0]*x+e[4]*y+e[8]*z+e[12])*inv)*width/2,y:(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*inv)*height/2,z:(e[2]*x+e[6]*y+e[10]*z+e[14])*inv,w:ww};}
  const at=i=>index?index.getX(i):i,start=g.drawRange?.start||0,end=Math.min(index?index.count:n,start+(g.drawRange?.count??Infinity));
  if(o.isMesh){const shades=new Map(),patches=g.userData.nativePolygons;
   // Compatibility polygons retain exact original vertices along cut contacts.
   // Buried coincident tops are invisible inside the closed opaque specimen.
   for(let i=patches?0:start;i<(patches?patches.length:end);i+=patches?1:3){const patch=patches?.[i];if(patch?.surface==='top'&&o.userData.nativeTopVisible===false&&mat.opacity>.99)continue;
    const ids=patch?patch.ids:[at(i),at(i+1),at(i+2)],q=ids.map(j=>screen[j]);if(q.some(p=>p.w<=0)||q.every(p=>p.z>=1||p.z<=-1))continue;
    if(g.userData.closed_solid&&mat.opacity>.99&&((q[1].x-q[0].x)*(q[2].y-q[0].y)-(q[1].y-q[0].y)*(q[2].x-q[0].x))>=0)continue;
    const normals=g.attributes.normal,normal=normals?ids.reduce((sum,j)=>sum.add(new THREE.Vector3().fromBufferAttribute(normals,j)),new THREE.Vector3()).applyMatrix3(normalMatrix).normalize():new THREE.Vector3().fromBufferAttribute(p,ids[1]).sub(new THREE.Vector3().fromBufferAttribute(p,ids[0])).cross(new THREE.Vector3().fromBufferAttribute(p,ids[2]).sub(new THREE.Vector3().fromBufferAttribute(p,ids[0]))).applyMatrix3(normalMatrix).normalize();
    const colors=mat.vertexColors&&g.attributes.color,tint=colors?ids.reduce((sum,j)=>sum+colors.getX(j),0)/ids.length:1,strength=mat.isMeshBasicMaterial?1:.25+.83*Math.max(0,normal.dot(light))+.13*Math.max(0,normal.dot(rim)),key=Math.round(strength*tint*64);
    if(!shades.has(key))shades.set(key,'#'+mat.color.clone().multiplyScalar(key/64).getHexString());primitives.push({kind:0,q,colour:shades.get(key),alpha:mat.opacity,z:q.reduce((s,p)=>s+p.z,0)/q.length});faceCount++;
   }
  }else if(o.isLine||o.isLineSegments){const step=o.isLineSegments?2:8;for(let i=start;i+1<end;i+=step){const count=o.isLineSegments?2:Math.min(9,end-i),q=Array.from({length:count},(_,j)=>screen[at(i+j)]);primitives.push({kind:1,q,colour,alpha:mat.opacity,z:q.reduce((sum,p)=>sum+p.z,0)/q.length-1e-5});lineCount+=q.length-1;}}
  else if(o.isPoints){const colors=g.attributes.color,key=colour+'/'+(colors?.version||0);let cached=nativePointColours.get(g);if(colors&&cached?.key!==key){cached={key,values:Array.from({length:n},(_,i)=>'#'+new THREE.Color(colors.getX(i),colors.getY(i),colors.getZ(i)).multiply(mat.color).getHexString())};nativePointColours.set(g,cached);}for(let i=0;i<n;i++){const q=screen[i],size=mat.sizeAttenuation===false?(mat.size||1):Math.max(.45,Math.min(3,(mat.size||.02)*height/(2*Math.tan(camera.fov*Math.PI/360)*q.w)));primitives.push({kind:2,q:[q],colour:colors?cached.values[i]:colour,alpha:mat.opacity,z:q.z-1e-5,size});lineCount++;}}
 });
 primitives.sort((a,b)=>b.z-a.z);c.save();
 for(const v of primitives){if(v.q.some(q=>q.w<=0||q.z>=1||q.z<=-1)||v.q.every(q=>q.x<0)||v.q.every(q=>q.x>width)||v.q.every(q=>q.y<0)||v.q.every(q=>q.y>height))continue;c.globalAlpha=v.alpha;c.fillStyle=v.colour;c.strokeStyle=v.colour;
  if(v.kind===3){c.beginPath();c.arc(v.q[0].x,v.q[0].y,v.size,0,Math.PI*2);c.fill();}
  else if(v.kind===2)c.fillRect(v.q[0].x-v.size/2,v.q[0].y-v.size/2,v.size,v.size);
  else{c.lineWidth=.65;c.beginPath();v.q.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));if(v.kind===0){c.closePath();c.fill();if(v.alpha>.99){c.lineWidth=.55;c.stroke();}}else c.stroke();}
 }
 c.restore();return{faces:faceCount,lines:lineCount,draw_batches:primitives.length,scope:root.userData.scope||'AUTHORED_ILLUSTRATION',depth_sorted_primitives:true};
}

export function paintOpeningStudy(c,width,height,options,models=makeOpeningModels()){
 updateOpeningModels(models,options);const view=openingStudyView(options.chapter,width/height,width>=1000&&!options.centered,options.exposure||0),camera=new THREE.PerspectiveCamera(42,width/height,.1,150);camera.position.set(...view.position);camera.lookAt(new THREE.Vector3(...view.target));
 return paintAuthoredGroup(c,width,height,models.root,camera);
}
