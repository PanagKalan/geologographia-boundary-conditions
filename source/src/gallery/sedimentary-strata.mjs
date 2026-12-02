import * as THREE from 'three';

// Original conceptual sedimentary drawing. No coordinates or properties from
// the reference outlines or frozen experiment enter this module.
export const SEDIMENTARY_SCOPE='AUTHORED_SEDIMENTARY_ARCHITECTURE_NOT_SITE_STRATIGRAPHY';
export const FACIES=Object.freeze({
 seal:{name:'Sealing formation',colour:0x78817c,roughness:.97,laminae:13},
 sand:{name:'Porous sand',colour:0xb2ac91,roughness:.88,laminae:11},
 fine:{name:'Finer sediment',colour:0x53645e,roughness:.98,laminae:7}
});
const hash=(x,z,s=0)=>{const n=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
const smooth=t=>t*t*(3-2*t);
function noise(x,z,s=0){const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b);return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(a,b,s),hash(a+1,b,s),u),THREE.MathUtils.lerp(hash(a,b+1,s),hash(a+1,b+1,s),u),v);}
export function sedimentSurface(x,z){
 // Gentle relief and a shallow erosional swale, rather than dramatic folds.
 const channel=z-.38*Math.sin(x*.53);
 return .10*Math.sin(x*.47+z*.22)+.045*Math.cos(z*.95-x*.13)
  -.10*Math.exp(-channel*channel/.36)+.025*(noise(x*2,z*2)-.5);
}
export function sedimentaryProfile(count=7,thickness=.45){
 const types=Array.from({length:count},(_,k)=>k===0?'seal':k%2===1?'sand':'fine');
 const weights=types.map((type,k)=>type==='seal'?1.35:type==='sand'?1.5+.18*Math.sin(k*2):.22+.06*Math.cos(k));
 const total=weights.reduce((a,b)=>a+b,0),scale=count*thickness/total;
 return types.map((type,k)=>({type,thickness:weights[k]*scale,index:k,scope:SEDIMENTARY_SCOPE}));
}
export function horizonAt(x,z,boundary,profile,top=0){
 let y=top+sedimentSurface(x,z);
 for(let k=0;k<boundary;k++){
  // All adjacent beds share this exact boundary; they cannot cross.
  const t=profile[k].thickness,vary=1+.16*Math.sin(x*.38+z*.27+k*.63)+.09*Math.cos(z*.7-x*.2+k);
  y-=t*vary;
 }
 return y;
}
export function sedimentEdge(x,z,width,depth){
 // A crisp cut with small chips. Shared by every bed, not eight rounded slabs.
 const u=x/(width*.5),v=z/(depth*.5);
 return[x-(Math.abs(u)>.98?Math.sign(x)*(.025+.022*noise(z*5,1)):0),z-(Math.abs(v)>.98?Math.sign(z)*(.022+.018*noise(x*5,2)):0)];
}
export function sedimentBodyGeometry(width,depth,top,index,profile,{nx=40,nz=18}={}){
 const pos=[],colours=[],uv=[],indices=[],nativePolygons=[];const type=profile[index].type;
 const vertex=(x,z,boundary,face,u,v)=>{
  const y=horizonAt(x,z,boundary,profile,top),t=boundary===index?0:1;
  const grain=noise(x*10,z*10,index),bed=noise(x*.8,z*.8,index);
  const value=.79+.13*grain+.10*bed-(face==='cut'?.04:0)+.035*Math.sin(y*42+x*.6);
  pos.push(x,y,z);colours.push(value,value,value);uv.push(u,v);return pos.length/3-1;
 };
 for(const lower of [false,true]){
  const start=pos.length/3;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const[x,z]=sedimentEdge((i/nx-.5)*width,(j/nz-.5)*depth,width,depth);vertex(x,z,index+(lower?1:0),'surface',i/nx*3,j/nz*2);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=start+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;indices.push(...(lower?[a,b,c,b,d,c]:[a,c,b,b,c,d]));}
  for(let j=0;j<nz;j+=2)for(let i=0;i<nx;i+=2){const a=start+j*(nx+1)+i,b=a+Math.min(2,nx-i),c=start+Math.min(j+2,nz)*(nx+1)+i,d=c+Math.min(2,nx-i);nativePolygons.push({surface:lower?'bottom':'top',ids:lower?[a,b,d,c]:[a,c,d,b]});}
 }
 // Duplicated edge vertices keep cut-face normals sharp at exposed contacts.
 for(const side of ['front','back','left','right']){
  const n=side==='front'||side==='back'?nx:nz,rows=type==='seal'?8:4,start=pos.length/3;
  for(let row=0;row<=rows;row++)for(let i=0;i<=n;i++){
   const u=i/n,t=row/rows,[x,z]=sedimentEdge(side==='left'?-width/2:side==='right'?width/2:(u-.5)*width,side==='front'?depth/2:side==='back'?-depth/2:(u-.5)*depth,width,depth);
   const y=THREE.MathUtils.lerp(horizonAt(x,z,index,profile,top),horizonAt(x,z,index+1,profile,top),t);
   const jitter=(noise(x*29+y*11,z*31,index)-.5)*.003;
   const lam=.93+.055*Math.sin(t*(type==='sand'?16:52)+x*.7);
   const value=(.87+.025*noise(x*14+y*5,z*14,index)+.025*noise(x*.8,z*.8,index))*lam;
   pos.push(x+(side==='left'?-jitter:side==='right'?jitter:0),y,z+(side==='front'?jitter:side==='back'?-jitter:0));colours.push(value,value,value);uv.push(u*4,t*(type==='sand'?1:2));
  }
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++){const a=start+row*(n+1)+i,b=a+1,c=a+n+1,d=c+1;indices.push(...(side==='front'||side==='left'?[a,c,b,b,c,d]:[a,b,c,b,d,c]));}
  for(let i=0;i<n;i++){const a=start+i,b=a+1,c=start+rows*(n+1)+i,d=c+1;nativePolygons.push({surface:'cut',ids:side==='front'||side==='left'?[a,c,d,b]:[a,b,d,c]});}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.userData={scope:SEDIMENTARY_SCOPE,facies:type,boundary_index:index,shared_contacts:true,closed_solid:true,nativePolygons};return g;
}
const textures=new Map();
export function sedimentTexture(type){
 if(textures.has(type))return textures.get(type);
 const size=128,data=new Uint8Array(size*size),fine=type!=='sand';
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const g=hash(x,y,fine?29:43),band=.5+.5*Math.sin(y*(fine?.8:.22)+Math.sin(x*.08)*.6);
  data[y*size+x]=Math.round(255*(fine?.42+.15*g+.25*band:.2+.7*g));
 }
 const t=new THREE.DataTexture(data,size,size,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;t.userData.scope='AUTHORED_MICRORELIEF_NOT_ROCK_MEASUREMENT';textures.set(type,t);return t;
}
function stoneMaterial(type){const f=FACIES[type];return new THREE.MeshStandardMaterial({color:f.colour,vertexColors:true,roughness:f.roughness,metalness:0,bumpMap:sedimentTexture(type),bumpScale:type==='sand'?.024:.012,envMapIntensity:.28,side:THREE.DoubleSide});}
function stroke(root,points,opacity=.22,colour=0xd3d3bc){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false}));root.add(l);return l;}
export function makeSedimentarySection({width=8,depth=4,count=7,top=0,thickness=.45,grainCount=850,surface=true}={}){
 const root=new THREE.Group(),layers=[],rocks=[],profile=sedimentaryProfile(count,thickness);root.userData={scope:SEDIMENTARY_SCOPE,units:profile.map(p=>FACIES[p.type].name),topology:'SHARED_VARIABLE_THICKNESS_CONTACTS'};
 for(let k=0;k<count;k++){
  const group=new THREE.Group(),type=profile[k].type,mesh=new THREE.Mesh(sedimentBodyGeometry(width,depth,top,k,profile),stoneMaterial(type));mesh.castShadow=mesh.receiveShadow=true;mesh.userData.scope=SEDIMENTARY_SCOPE;mesh.userData.nativeTopVisible=k===0;group.add(mesh);rocks.push(mesh);
  // Sedimentary lamination follows the two exact contacts. Fine units are thin;
  // sand has oblique, bounded sets of laminae, not invented fractures or faults.
  for(const sign of [-1,1])for(let band=1;band<FACIES[type].laminae;band++){
   const points=[];for(let i=0;i<=96;i++){
    const [x,z]=sedimentEdge((i/96-.5)*width,sign*depth/2,width,depth);
    let t=band/FACIES[type].laminae;
    if(type==='sand')t=THREE.MathUtils.clamp(t+.12*Math.sin(x*.9+k)+.055*(x/width),.035,.965);
    const y=THREE.MathUtils.lerp(horizonAt(x,z,k,profile,top),horizonAt(x,z,k+1,profile,top),t);points.push([x,y,z+sign*.018]);
   }stroke(group,points,type==='sand'?.16:.20,type==='sand'?0xe0d4ad:0xa8b6aa);
  }
  // Draw contacts on the whole cut perimeter, so a turn does not lose bedding.
  const contact=[];for(const [axis,sign]of [['x',1],['z',1],['x',-1],['z',-1]])for(let i=0;i<=48;i++){
   const u=i/48-.5,[x,z]=sedimentEdge(axis==='x'?u*width*sign:sign*width/2,axis==='z'?-u*depth*sign:sign*depth/2,width,depth);contact.push([x,horizonAt(x,z,k,profile,top)+.003,z]);
  }stroke(group,contact,.36,type==='sand'?0xded4af:0x9cafa1);
  const positions=[],colours=[];
  for(let i=0;i<grainCount;i++){
   const face=i%4,[x,z]=sedimentEdge(face===1?width/2:face===3?-width/2:(hash(i,k)-.5)*width,face===0?depth/2:face===2?-depth/2:(hash(i+230,k)-.5)*depth,width,depth),t=hash(i+411,k),y=THREE.MathUtils.lerp(horizonAt(x,z,k,profile,top),horizonAt(x,z,k+1,profile,top),t);
   positions.push(x+(face===1?.018:face===3?-.018:0),y,z+(face===0?.018:face===2?-.018:0));const v=.35+hash(i+91,k)*.58;colours.push(v,v,v*.94);
  }
  if(k===0&&surface)for(let i=0;i<grainCount*2;i++){const[x,z]=sedimentEdge((hash(i,35)-.5)*width,(hash(i,64)-.5)*depth,width,depth);positions.push(x,horizonAt(x,z,0,profile,top)+.008,z);const b=.4+hash(i,51)*.6;colours.push(b,b,b*.94);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));const grains=new THREE.Points(g,new THREE.PointsMaterial({color:type==='sand'?0xe5d7b1:0xc9d0bf,vertexColors:true,size:type==='sand'?.017:.012,transparent:true,opacity:.48,depthWrite:false}));grains.userData.authoredGrain=true;group.add(grains);
  group.userData={stratum:k,facies:type,scope:SEDIMENTARY_SCOPE};root.add(group);layers.push(group);
 }
 if(surface){const contour=new THREE.Group();layers[0].add(contour);for(let j=0;j<12;j++){const z=(j/11-.5)*depth;stroke(contour,Array.from({length:75},(_,i)=>{const[x,zz]=sedimentEdge((i/74-.5)*width,z,width,depth);return[x,horizonAt(x,zz,0,profile,top)+.01,zz];}),j%3===0?.10:.035);}}
 const result={root,layers,rocks,profile,scope:SEDIMENTARY_SCOPE,surfaceAt:(x,z,b=0)=>horizonAt(x,z,b,profile,top),setSeparation(value=0){if(!Number.isFinite(value)||value<0||value>1)throw Error('INVALID_GRAPHIC_SEPARATION');layers.forEach((g,i)=>{g.position.y=i&&value?-i*value*.36:0;g.position.x=0;rocks[i].userData.nativeTopVisible=i===0||value>0;});root.updateMatrixWorld(true);}};
 return result;
}
