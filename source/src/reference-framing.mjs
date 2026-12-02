import * as THREE from 'three';

// Camera-only display calculation. Uses the exact transformed source vertices;
// no smoothing, geometry repair, extrapolation, mass or thickness is introduced.
export function referenceFraming(layers,transform,aspect,projection='cloud',selected=null,aperture={fillX:1,fillY:1}){
 if(!Number.isFinite(aspect)||aspect<=0)throw Error('INVALID_REFERENCE_ASPECT');
 const chosen=selected===null?layers:[layers[selected]];
 if(!chosen.length||chosen.some(x=>!x))throw Error('MISSING_REFERENCE_GEOMETRY');
 const bounds=new THREE.Box3(),vertices=[];
 for(const layer of chosen)for(const ring of layer.rings)for(const [x,z]of ring){const p=new THREE.Vector3(...transform(x,z,layer.mean_depth_m_bsl));bounds.expandByPoint(p);vertices.push(p);}
 if(bounds.isEmpty())throw Error('EMPTY_REFERENCE_GEOMETRY');
 const target=bounds.getCenter(new THREE.Vector3());
 const direction=new THREE.Vector3(...({cloud:[1,.58,1.35],plan:[0,1,0],section:[0,0,1]}[projection]||[1,.58,1.35])).normalize();
 const up=new THREE.Vector3(...(projection==='plan'?[0,0,-1]:[0,1,0]));
 const right=new THREE.Vector3().crossVectors(up,direction).normalize(),vertical=new THREE.Vector3().crossVectors(direction,right).normalize();
 const tanY=Math.tan(21*Math.PI/180),tanX=tanY*aspect,fillX=.9*aperture.fillX,fillY=.9*aperture.fillY;
 if(!(fillX>0&&fillX<=.9&&fillY>0&&fillY<=.9))throw Error('INVALID_REFERENCE_APERTURE');
 let distance=.5;
 // Fit the actual supplied vertices, not empty corners of a rotated box.
 for(const vertex of vertices){
  const q=vertex.clone().sub(target);
  distance=Math.max(distance,q.dot(direction)+Math.max(Math.abs(q.dot(right))/(tanX*fillX),Math.abs(q.dot(vertical))/(tanY*fillY)));
 }
 distance+=.25;
 return{position:target.clone().addScaledVector(direction,distance),target,up,bounds,distance,scope:'CAMERA_FIT_OF_INTERPRETED_OUTLINES_NOT_NEW_GEOMETRY'};
}
