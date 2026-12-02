import * as THREE from 'three';
// Fit an authored specimen envelope, never scale or move the scientific data.
export function sectionCamera(min,max,aspect=1,{direction=[.56,.43,.78],padding=1.12,fov=42}={}){
 if(!(aspect>0)||!Number.isFinite(aspect))throw Error('INVALID_SECTION_ASPECT');
 const a=new THREE.Vector3(...min),b=new THREE.Vector3(...max),target=a.clone().add(b).multiplyScalar(.5),back=new THREE.Vector3(...direction).normalize(),right=new THREE.Vector3(0,1,0).cross(back).normalize(),up=back.clone().cross(right),tan=Math.tan(fov*Math.PI/360);let distance=0;
 for(const x of [a.x,b.x])for(const y of [a.y,b.y])for(const z of [a.z,b.z]){const p=new THREE.Vector3(x,y,z).sub(target),depth=p.dot(back);distance=Math.max(distance,depth+Math.abs(p.dot(right))/(tan*aspect),depth+Math.abs(p.dot(up))/tan);}
 return{position:target.clone().addScaledVector(back,distance*padding).toArray(),target:target.toArray()};
}
