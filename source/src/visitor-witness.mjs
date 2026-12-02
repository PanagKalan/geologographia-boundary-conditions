import * as THREE from 'three';

// Authored relations of attention. No geographical, carbon or model data.
export function buildVisitorWitness(makeLine,makeLabel){
 const root=new THREE.Group(),origin=new THREE.Vector3(3.2,3.1,1.4),targets=[['energy',[1.3,.7,-2.5]],['labour',[3,-.3,.3]],['residue',[-.5,-1.4,-1.3]]],marks=[];
 root.userData.scope='CURATORIAL_VIEWPOINT_NOT_GEOGRAPHY_OR_MODEL_INPUT';
 const you=makeLabel('YOUR VIEW',.24);you.position.copy(origin).add(new THREE.Vector3(.2,.3,0));root.add(you);
 const point=new THREE.Mesh(new THREE.SphereGeometry(.065,12,8),new THREE.MeshBasicMaterial({color:0xf4f1e3,depthTest:false}));point.position.copy(origin);root.add(point);
 for(const [id,p]of targets){const end=new THREE.Vector3(...p),mid=origin.clone().lerp(end,.5).add(new THREE.Vector3(-.7,.5,.5)),curve=new THREE.CatmullRomCurve3([origin,mid,end]),ray=makeLine(curve.getPoints(80),0xe7e9e4,.09,[.08,.05]);ray.material.depthTest=false;ray.renderOrder=2;const tag=makeLabel(id.toUpperCase(),.17);tag.position.copy(end).add(new THREE.Vector3(.3,-.2,0));tag.material.opacity=.25;root.add(ray,tag);marks.push({id,ray,tag});}
 function setAttention(value){for(const m of marks){const selected=m.id===value;m.ray.material.opacity=selected?.72:value?.045:.09;m.tag.material.opacity=selected?.9:value?.15:.25;}}
 return{root,setAttention};
}
