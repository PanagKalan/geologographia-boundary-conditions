import * as THREE from 'three';
import {processingPlant,paintAuthoredGroup,geologicalLayer} from './opening-models.mjs';
import {sculptureMaterial} from './render-direction.mjs';
import {makeGeologicalSection} from './geological-sculpture.mjs';
import {sectionCamera} from './section-camera.mjs';
export const CCS_STAGES=Object.freeze(['Separate','Transport','Inject','Monitor']);
const pathPoints=[[-4.8,3.6,0],[-2.4,3.6,0],[-.8,2.6,0],[-.35,1.2,0],[-.35,-1.7,.12],[.65,-1.75,.2]];
const sectionPath=()=>new THREE.CatmullRomCurve3(pathPoints.map(p=>new THREE.Vector3(...p)));
export function ccsView(step,aspect=1,exposure=0){
 if(!Number.isInteger(step)||step<0||step>3||!(aspect>0))throw Error('INVALID_CCS_VIEW');
 const bounds=step===0?[[-7.5,2.65,-1.1],[-3.5,5.35,1.1]]:step===2?[[-4.05,-2.6-exposure*1.45,-3.6],[4.65,2.8,.9]]:step===3?[[-7.5,-3-exposure*1.45,-3.8],[4.65,5.5,1.1]]:[[-7.5,-2.65-exposure*1.45,-3.6],[4.65,5.35,1.1]];
 const view=sectionCamera(...bounds,aspect,{direction:step===2?[.42,.24,.88]:step===3?[.46,.59,.72]:[.46,.38,.80],padding:1.05});
 return{...view,segment:[[0,.14],[.10,.44],[.43,1],[0,1]][step]};
}
// the four stages read as one continuous section. CCS_WHOLE is a display
// view of the same authored drawing; it adds no route, distance or quantity.
export const CCS_WHOLE=4;
export function ccsWholeView(aspect=1,exposure=0){
 if(!(aspect>0))throw Error('INVALID_CCS_VIEW');
 const view=sectionCamera([-7.2,-2.7-exposure*1.45,-3.4],[4.4,5.1,.9],aspect,{direction:[.44,.36,.82],padding:.94});
 return{...view,segment:[0,1]};
}
export const ccsSceneView=(step,aspect=1,exposure=0)=>step===CCS_WHOLE?ccsWholeView(aspect,exposure):ccsView(step,aspect,exposure);
// Where each numbered stage is drawn in the illustration (authored positions).
export function ccsStageAnchors(exposure=0){return[[-5.2,4.75,0],[-2.25,3.85,0],[-.35,-.9-exposure*.75,.12],[1.8,2.95,-2.7]];}
export function paintCcsLabels(c,width,height,project,step,{mobile=false,exposure=0}={}){
 const anchors=ccsStageAnchors(exposure),hits=[];c.save();c.textBaseline='middle';
 for(const [i,xyz]of anchors.entries()){
  const p=project(xyz);if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<-40||p.x>width+40||p.y<-40||p.y>height+40)continue;
  const on=step===CCS_WHOLE||step===i,r=mobile?9:11,x=Math.round(p.x),y=Math.round(p.y);if(!on)continue;
  c.globalAlpha=1;c.fillStyle='#050606';c.strokeStyle=on?'#e9c68c':'#c9cfc0';c.lineWidth=1.2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle=on?'#f3e7cf':'#c9cfc0';c.font=(mobile?'600 10px ':'600 11px ')+'"IBM Plex Mono",ui-monospace,monospace';c.textAlign='center';c.fillText(String(i+1),x,y+.5);
  if(!mobile||step!==CCS_WHOLE){c.textAlign='left';c.font=(mobile?'12px ':'13px ')+'Manrope,Arial,sans-serif';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#050606d9';c.strokeText(CCS_STAGES[i],x+r+7,y+.5);c.fillStyle='#eef0e6';c.fillText(CCS_STAGES[i],x+r+7,y+.5);}
  hits.push({stage:i,x,y,r});
 }
 c.restore();return hits;
}
const vec=p=>new THREE.Vector3(...p);
function line(root,points,colour=0xd9ddcc,opacity=.5){const m=new THREE.LineBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false,toneMapped:false}),object=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(vec)),m);root.add(object);return object;}
function pipe(root,points,radius,colour){const curve=new THREE.CatmullRomCurve3(points.map(vec)),object=new THREE.Mesh(new THREE.TubeGeometry(curve,72,radius,10,false),sculptureMaterial(colour));object.geometry.userData.compatibilityGeometry=new THREE.TubeGeometry(curve,32,radius,6,false);root.add(object);return object;}
function illustratedGeology(){
 const root=new THREE.Group(),section=makeGeologicalSection({width:8.2,depth:3.4,top:.5,count:6,thickness:.48,grainCount:1150}),rocks=section.rocks;section.root.position.set(.25,0,-1.83);root.add(section.root);
 // The cut face leaves the well visible. These laminae have no measured depths.
 const grains=new THREE.Group();grains.position.set(0,.3,-.12);root.add(grains);
 for(let i=0;i<34;i++){
  const x=-.35+(i*19%31)/31*2.35,y=-2.10+(i%3)*.105,z=.16+(i*11%23)/23*.55;
  const grain=new THREE.Mesh(new THREE.IcosahedronGeometry(.11+(i%4)*.017,1),sculptureMaterial(i%2?0x969c82:0x6e806c));grain.position.set(x,y,z);grain.rotation.set(i*.2,i*.7,i*.4);grains.add(grain);
 }
 for(let i=0;i<8;i++){const pore=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),new THREE.MeshBasicMaterial({color:0xe4c996}));pore.userData.compatibilityPoint=true;pore.position.set(i*.23-.1,-1.89+(i%2)*.08,.37);grains.add(pore);}
 return{root,rocks,grains,section};
}
export function ccsHighlight(path=sectionPath()){
 const root=new THREE.Group(),geometry=new THREE.BufferGeometry(),material=new THREE.LineBasicMaterial({color:0xe9c68c,transparent:true,opacity:1,depthWrite:false,toneMapped:false}),highlight=new THREE.Line(geometry,material);root.add(highlight);
 const plant=processingPlant();plant.position.set(-5.2,3.4,0);plant.scale.setScalar(.72);root.add(plant);
 const source=line(root,[[-7.4,3.65,-.1],[-6.6,3.65,-.1],[-6.05,3.72,0]],0xb8cbd1,.8);
 const onward=line(root,[[-5.4,4.32,-.15],[-6.4,4.32,-.15],[-7.35,4.32,-.15]],0xaebea7,.65);
 const conduit=pipe(root,path.getPoints(90).map(v=>v.toArray()),.035,0xb3baa4);
 const geology=illustratedGeology();root.add(geology.root);
 const sea=new THREE.Group();root.add(sea);for(let z=-3.3;z<=-.3;z+=.45)line(sea,[[-3.8,2.3,z],[4.6,2.3,z]],0x92bcc2,.14);
 const incoming=new THREE.Group();root.add(incoming);const atoms=[];
 for(let i=0;i<14;i++){
  const glyph=new THREE.Group();for(const [dx,r,colour]of [[-.075,.037,0xc2d2c9],[0,.044,0xf1dfb9],[.075,.037,0xc2d2c9]]){const atom=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color:colour}));atom.userData.compatibilityPoint=true;atom.position.x=dx;glyph.add(atom);}incoming.add(glyph);atoms.push(glyph);
 }
 const survey=new THREE.Group();root.add(survey);
 // Receiver string above the seabed and selected ray paths into the section.
 for(const x of [-2.7,-1.2,.3,1.8,3.3]){line(survey,[[x,2.55,-2.7],[x+.12,2.55,-2.7]],0xc9e4d8,.8);line(survey,[[x,2.55,-2.7],[.6,-1.8,-.1],[x+.6,2.55,-2.7]],0x9bc7c5,.22);}
 line(survey,[[-3.2,2.58,-2.7],[4,2.58,-2.7]],0xb5d6cd,.55);
 survey.visible=false;root.userData.scope='AUTHORED_CCS_PROCESS_ILLUSTRATION';
 let graphicStretch=1;
 const result={root,plant,incoming,survey,geology,sea,update(step,exposure=0){
  const whole=step===CCS_WHOLE,{segment}=ccsSceneView(step),points=[];for(let i=0;i<=90;i++)points.push(path.getPoint(segment[0]+(segment[1]-segment[0])*i/90));geometry.setFromPoints(points);material.opacity=step===3?.42:whole?.8:1;root.userData.stage=whole?'Whole':CCS_STAGES[step];incoming.visible=step<3||whole;survey.visible=step===3||whole;geology.root.visible=step!==0;sea.visible=step!==0;plant.visible=step!==2;source.visible=step!==2;onward.visible=step!==2;conduit.visible=step!==2;source.material.opacity=step===0||whole?.9:.28;onward.material.opacity=step===0||whole?.65:.2;conduit.material.opacity=step===3?.4:.58;conduit.material.transparent=true;
  for(const group of geology.section.layers)group.traverse(o=>{if(o.material){o.material.userData.ccsOpacity??=o.material.opacity;o.material.opacity=o.material.userData.ccsOpacity*(step===0?.34:step===1?.72:step===3||whole?.90:1);o.material.transparent=true;o.material.depthWrite=step===2&&o.isMesh;}});geology.section.setSeparation(exposure*.8);const shift=geology.section.layers.at(-1).position.y;geology.grains.position.y=.3+shift;graphicStretch=step===0?1:1-shift/5.35;for(const drawn of [conduit,highlight]){drawn.scale.y=graphicStretch;drawn.position.y=3.6*(1-graphicStretch);}geology.grains.visible=step>=2;
 },animate(now,reduced=false){
  const step=root.userData.stage==='Whole'?CCS_WHOLE:CCS_STAGES.indexOf(root.userData.stage),[a,b]=ccsSceneView(Math.max(0,step)).segment;
  for(let i=0;i<atoms.length;i++){const t=(i/atoms.length+(reduced?0:now/14000))%1;atoms[i].position.copy(step===0?vec([-7.1+t*2,3.65,.12]):path.getPoint(a+(b-a)*t));if(step!==0)atoms[i].position.y=3.6+(atoms[i].position.y-3.6)*graphicStretch;}
 },scope:'AUTHORED_CCS_PROCESS_ILLUSTRATION'};
 result.update(0);result.animate(0,true);return result;
}
let compatibility=null;
export function paintCcsTour(c,width,height,step,R,T,{now=0,reduced=true,pose={yaw:0,pitch:0,zoom:1},staticSurface=null,exposure=0,labels=false}={}){
 const view=ccsSceneView(step,width/height,exposure),camera=new THREE.PerspectiveCamera(42,width/height,.1,150),target=vec(view.target),spherical=new THREE.Spherical().setFromVector3(vec(view.position).sub(target));spherical.theta+=pose.yaw||0;spherical.phi=Math.max(.15,Math.min(Math.PI-.15,spherical.phi+(pose.pitch||0)));spherical.radius/=pose.zoom||1;camera.position.copy(new THREE.Vector3().setFromSpherical(spherical).add(target));camera.lookAt(target);camera.updateMatrixWorld();
 compatibility??=ccsHighlight();compatibility.update(step,exposure);compatibility.animate(now,reduced);let painted;
 if(staticSurface){const key=[width,height,step,exposure,pose.yaw||0,pose.pitch||0,pose.zoom||1].join('|');
  if(staticSurface.__ccsKey!==key){staticSurface.width=width;staticSurface.height=height;compatibility.incoming.visible=false;paintAuthoredGroup(staticSurface.getContext('2d'),width,height,compatibility.root,camera);staticSurface.__ccsKey=key;}
  c.clearRect(0,0,width,height);c.drawImage(staticSurface,0,0);compatibility.incoming.visible=step<3||step===CCS_WHOLE;painted=paintAuthoredGroup(c,width,height,compatibility.incoming,camera,{clear:false});
 }else painted=paintAuthoredGroup(c,width,height,compatibility.root,camera);
 if(labels){const v=new THREE.Vector3();paintCcsLabels(c,width,height,xyz=>{v.set(...xyz).project(camera);return{x:(v.x+1)/2*width,y:(1-v.y)/2*height};},step,{mobile:width<700,exposure});}
 return{...painted,stage:step===CCS_WHOLE?'Whole process':CCS_STAGES[step],scope:'AUTHORED_CCS_PROCESS_ILLUSTRATION',geology_is_illustrated:true,reference_model_registration_claimed:false};
}
