import * as THREE from 'three';
import {installSculptureLight,renderResolution} from './render-direction.mjs';

// Same authored grain/pore arrangement as the Canvas illustration. No physical
// grain size, pressure, phase, measured saturation or simulated flow is encoded.
// faceted mineral grains, and molecule symbols in the pores (H₂O bent, CO₂
// linear), so the drawing reads as matter. Molecules are enormously enlarged
// symbols: a fine sand grain is a fraction of a millimetre, a molecule nearly a
// million times smaller. Nothing here counts a quantity.
export const PORE_MOLECULE_SCOPE='MOLECULE_SYMBOLS_ENLARGED_NOT_TO_SCALE_NO_QUANTITY';
export const ATOM_INK=Object.freeze({O:0xd36b5c,H:0xeef0ea,C:0x3b4144});
const seeded=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
// A grain: an icosahedron with every vertex pushed in or out, so its faces read as a broken crystal.
export function grainGeometry(seed){
 const g=new THREE.IcosahedronGeometry(1,1),p=g.getAttribute('position'),keyed=new Map();
 for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join('|');if(!keyed.has(key))keyed.set(key,.80+seeded(seed*31+keyed.size)*.30);const k=keyed.get(key);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*(.9+seeded(seed)*.12),p.getZ(i)*k);}
 g.computeVertexNormals();return g;
}
// Molecules in local units, centred: water is bent (104.5°), carbon dioxide is straight.
export function moleculeAtoms(kind){
 if(kind==='CO2')return[{atom:'O',at:[-.085,0,0]},{atom:'C',at:[0,0,0]},{atom:'O',at:[.085,0,0]}];
 const a=104.5*Math.PI/360,l=.07;return[{atom:'O',at:[0,0,0]},{atom:'H',at:[-Math.sin(a)*l,-Math.cos(a)*l,0]},{atom:'H',at:[Math.sin(a)*l,-Math.cos(a)*l,0]}];
}
const ATOM_RADIUS={O:.042,H:.026,C:.038};
export function makePoreSculpture(model){
 const root=new THREE.Group(),grains=[],fluids=[],molecules=[],geometries=[];
 const tones=[0x9c9886,0x8c8a78,0xa9a490,0x828170];
 model.grains.forEach((item,i)=>{const geometry=grainGeometry(i+1);geometries.push(geometry);const base=tones[i%tones.length];
  const material=new THREE.MeshStandardMaterial({color:base,roughness:.74,metalness:.02,flatShading:true,envMapIntensity:.3});
  const grain=new THREE.Mesh(geometry,material);grain.position.set(...item.centre);grain.scale.setScalar(item.radius*.92);grain.rotation.set(seeded(i+2)*3,seeded(i+5)*3,seeded(i+8)*3);
  grain.userData={feature:'grain',frontGrain:item.centre[2]===1,tone:base};
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,8),new THREE.LineBasicMaterial({color:0xe9ebdf,transparent:true,opacity:.28,depthWrite:false}));edges.userData.inkPart='facet';grain.add(edges);
  root.add(grain);grains.push(grain);
 });
 const sphere=new THREE.SphereGeometry(1,40,28),atomGeometry=new THREE.SphereGeometry(1,20,14),bondGeometry=new THREE.CylinderGeometry(1,1,1,8);geometries.push(sphere,atomGeometry,bondGeometry);
 const atomMaterials=Object.fromEntries(Object.entries(ATOM_INK).map(([k,c])=>[k,new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.05,emissive:c,emissiveIntensity:.08})])),bondMaterial=new THREE.MeshStandardMaterial({color:0xcfd3c8,roughness:.6});
 model.pores.forEach((item,p)=>{
  const material=new THREE.MeshPhysicalMaterial({color:item.fluid==='CO2'?0xf0d39c:0x3f97a8,roughness:.3,metalness:0,transparent:true,opacity:item.fluid==='CO2'?.2:.26,depthWrite:false,clearcoat:.2});
  // The pore spaces are drawn a little larger than the model's marker radius so that the molecules can be read.
  const fluid=new THREE.Mesh(sphere,material);fluid.position.set(...item.centre);fluid.scale.setScalar(item.radius*1.5);fluid.userData.feature=item.fluid;root.add(fluid);fluids.push(fluid);
  const kind=item.fluid==='CO2'?'CO2':'H2O',count=item.fluid==='CO2'?4:5;
  for(let m=0;m<count;m++){
   const group=new THREE.Group(),u=seeded(p*17+m*3+1),v=seeded(p*17+m*3+2),w=seeded(p*17+m*3+3),r=item.radius*1.5*.42*Math.cbrt(u),th=v*Math.PI*2,ph=Math.acos(2*w-1);
   group.position.set(item.centre[0]+r*Math.sin(ph)*Math.cos(th),item.centre[1]+r*Math.cos(ph),item.centre[2]+r*Math.sin(ph)*Math.sin(th));group.rotation.set(seeded(p*7+m)*6.3,seeded(p*11+m)*6.3,seeded(p*13+m)*6.3);group.scale.setScalar(1.3);
   const atoms=moleculeAtoms(kind);
   for(const a of atoms){const mesh=new THREE.Mesh(atomGeometry,atomMaterials[a.atom]);mesh.position.set(...a.at);mesh.scale.setScalar(ATOM_RADIUS[a.atom]);group.add(mesh);}
   const centre=atoms.find(a=>a.atom!=='H'&&(kind==='H2O'||a.atom==='C'));
   for(const a of atoms){if(a===centre)continue;const from=new THREE.Vector3(...centre.at),to=new THREE.Vector3(...a.at),bond=new THREE.Mesh(bondGeometry,bondMaterial);bond.position.copy(from).add(to).multiplyScalar(.5);bond.scale.set(.011,from.distanceTo(to),.011);bond.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());group.add(bond);}
   group.userData={feature:item.fluid,molecule:kind,scope:PORE_MOLECULE_SCOPE};root.add(group);molecules.push(group);
  }
 });
 const links=new THREE.Group();root.add(links);
 for(const [i,j]of model.links){const points=[model.pores[i].centre,model.pores[j].centre].map(p=>new THREE.Vector3(...p));
  links.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineDashedMaterial({color:0xc9d6c7,transparent:true,opacity:.22,dashSize:.035,gapSize:.035,depthWrite:false})));links.children.at(-1).computeLineDistances();
 }
 root.userData={scope:model.scope,molecules:PORE_MOLECULE_SCOPE,physical_scale:null,porosity:null,saturation:null};
 return{root,grains,fluids,molecules,links,update(cutaway,selected){
  for(const grain of grains){grain.visible=!(cutaway&&grain.userData.frontGrain);grain.material.color.setHex(selected==='grain'?0xd6cfb4:grain.userData.tone);}
  for(const fluid of fluids){const on=selected===fluid.userData.feature;fluid.material.emissive.setHex(on?0x39382d:0);fluid.material.emissiveIntensity=.35;fluid.material.opacity=(fluid.userData.feature==='CO2'?.2:.26)+(on?.12:0);}
  for(const m of molecules){const on=selected===m.userData.feature;m.scale.setScalar(on?1.5:1.3);}
 },dispose(){for(const g of geometries)g.dispose();root.traverse(o=>{if(o.isLine||o.isLineSegments)o.geometry.dispose();o.material?.dispose?.();});}};
}
export class PoreSculpture{
 constructor(canvas,model){
  this.canvas=canvas;this.available=false;
  try{if(!canvas)throw Error('NO_CANVAS');this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'default'});
   this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.9;this.renderer.setClearColor(0x000000);
   this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(38,1,.1,100);this.model=makePoreSculpture(model);this.scene.add(this.model.root);
   this.light=installSculptureLight(this.scene,this.renderer);this.available=true;
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.disable();});
  }catch{this.disable();}
 }
 pick(x,y,width,height){if(!this.available)return null;const ray=new THREE.Raycaster();this.camera.updateMatrixWorld();this.scene.updateMatrixWorld(true);ray.setFromCamera(new THREE.Vector2(x/width*2-1,1-y/height*2),this.camera);const hit=ray.intersectObjects([...this.model.grains,...this.model.fluids].filter(o=>o.visible),false)[0];return hit?{feature:hit.object.userData.feature}:null;}
 disable(){this.available=false;if(this.canvas)this.canvas.hidden=true;this.light?.dispose();this.model?.dispose();this.renderer?.dispose();}
 paint(width,height,pose,cutaway,selected){
  if(!this.available)return false;
  try{this.canvas.hidden=false;const d=renderResolution(width,height,globalThis.devicePixelRatio||1);const key=[width,height,d].join('|');if(this.sizeKey!==key){this.renderer.setPixelRatio(d);this.renderer.setSize(width,height,false);this.sizeKey=key;}
   this.camera.aspect=width/height;const halfY=19*Math.PI/180,halfX=Math.atan(Math.tan(halfY)*width/height),distance=2.3/Math.sin(Math.min(halfX,halfY))*.9;
   this.camera.position.setFromSpherical(new THREE.Spherical(distance/pose.zoom,Math.PI/2-pose.pitch,pose.yaw));this.camera.lookAt(0,0,0);
   this.camera.setViewOffset(width,height,-pose.panX,-pose.panY,width,height);this.camera.updateProjectionMatrix();this.model.update(cutaway,selected);this.renderer.render(this.scene,this.camera);return true;
  }catch{this.disable();return false;}
 }
}
