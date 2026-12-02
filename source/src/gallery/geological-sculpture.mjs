import * as THREE from 'three';
import {makeSedimentarySection} from './sedimentary-strata.mjs';

// Original analytic drawings. These folds, cuts and grains are authored forms,
// never survey surfaces, model targets, physical rock properties or forecasts.
export const GEOLOGICAL_SCOPE='AUTHORED_GEOLOGICAL_SECTION_NOT_SURVEYED_STRATA';
const colour=[0x92988c,0x4e5b57,0x78867c,0x424f4b,0x9da18e,0x556b65,0x7b8174,0x3f514d];
const noise=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
export function geologicalHeight(x,z,index=0){
 return .19*Math.sin(x*.61+z*.42)+.085*Math.sin(z*1.37-x*.24)+.045*Math.cos(x*2.2+z*.8)
  +.12*Math.exp(-((x+1.1)**2/2+(z-.2)**2/1.6))+.015*Math.sin(x*6+z*3+index*.4);
}
function edge(x,z,width,depth){
 const u=x/(width*.5),v=z/(depth*.5),sx=1-.035*Math.sin(z*2.3)-.02*Math.cos(z*5.7),sz=1-.045*Math.cos(x*1.3)-.018*Math.sin(x*3.8);
 return[x*(Math.abs(u)>.7?sx:1),z*(Math.abs(v)>.7?sz:1)];
}
export function cutLayerGeometry(width,depth,top,thickness,index=0,{nx=36,nz=14}={}){
 const vertices=[],indices=[],at=(i,j,lower)=>{const [x,z]=edge((i/nx-.5)*width,(j/nz-.5)*depth,width,depth);return[x,top+geologicalHeight(x,z,index)-(lower?thickness:0),z];};
 for(const lower of [false,true])for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)vertices.push(...at(i,j,lower));
 const n=(nx+1)*(nz+1),v=(i,j)=>j*(nx+1)+i;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=v(i,j),b=v(i+1,j),d=v(i,j+1),e=v(i+1,j+1);indices.push(a,d,b,b,d,e,a+n,b+n,d+n,b+n,e+n,d+n);}
 const wall=(a,b)=>indices.push(a,b,a+n,b,b+n,a+n);
 for(let i=0;i<nx;i++){wall(v(i,0),v(i+1,0));wall(v(i+1,nz),v(i,nz));}
 for(let j=0;j<nz;j++){wall(v(0,j+1),v(0,j));wall(v(nx,j),v(nx,j+1));}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();g.userData.scope=GEOLOGICAL_SCOPE;return g;
}
function stroke(root,points,opacity=.24,ink=0xe5e9db){
 const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:ink,opacity,transparent:true,depthWrite:false}));root.add(o);return o;
}
export function makeGeologicalSection(options={}){
 const section=makeSedimentarySection(options);
 // Existing gallery adapters keep their contract. The more detailed drawing is
 // still an authored illustration, with no measured facies or depth assigned.
 section.root.userData.scope=GEOLOGICAL_SCOPE;section.scope=GEOLOGICAL_SCOPE;
 return section;
}

export function makeDisturbedSurface(parent,{x=0,y=.22,z=0,width=3,depth=1.8}={}){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 for(let i=0;i<24;i++){const zz=(i/23-.5)*depth;stroke(g,Array.from({length:35},(_,j)=>{const xx=(j/34-.5)*width;return[xx,.012*Math.sin(xx*11+i)+geologicalHeight(xx+x,zz+z),zz];}),.25,0xc9c4a7);}
 return g;
}
