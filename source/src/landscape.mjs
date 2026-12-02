import * as THREE from 'three';

// Authored material, not a surveyed terrain, geological reconstruction or ML field.
export function relief(x,z){
 const ridge=1.2*Math.sin(x*.19+z*.14)+.65*Math.cos(z*.28-x*.08);
 const broken=Math.abs(Math.sin(x*.55+Math.cos(z*.29)*2))*.66;
 return ridge+broken+.18*Math.sin(x*2.1+z*.87)+.09*Math.cos(z*4.1-x*1.8)-.8;
}
export function seam(z){return Math.sin(z*.34)*.72+Math.sin(z*.89)*.18;}
function geometry(positions){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));return g;}
function segments(p,color=0xecebe6,opacity=.3){return new THREE.LineSegments(geometry(p),new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));}
const vertex=`varying vec3 vp;varying vec3 vn;varying float vd;
void main(){vp=position;vn=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vd=length(p.xyz);gl_Position=projectionMatrix*p;}`;
const fragment=`varying vec3 vp;varying vec3 vn;varying float vd;
void main(){
 float light=.22+.78*max(0.,dot(normalize(vn),normalize(vec3(-.4,.8,.65))));
 float f=abs(fract(vp.y*3.5)-.5);float contour=1.-smoothstep(.006,.022,f);
 float grain=fract(sin(dot(floor(vp.xz*88.),vec2(12.9898,78.233)))*43758.5453);
 float detail=.5+.5*sin(vp.x*19.+vp.z*11.+sin(vp.x*7.));
 float value=(.065+.29*light+contour*.065+pow(grain,19.)*.09+detail*.02);
 float fog=exp(-vd*.014);gl_FragColor=vec4(vec3(value)*fog,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function buildCutLandscape(){
 const root=new THREE.Group(),halves=[];
 for(const sign of [-1,1]){
  const group=new THREE.Group(),positions=[],indices=[],dots=[],traces=[],cliff=[],nx=105,nz=145;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const z=j/nz*28-14,x=seam(z)+sign*(.02+i/nx*18),y=relief(x,z);
   positions.push(x,y,z);if((i+j)%2===0)dots.push(x,y+.012,z);
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
   if(sign===1)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
  }
  const g=geometry(positions);g.setIndex(indices);g.computeVertexNormals();
  group.add(new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:THREE.DoubleSide})));
  group.add(new THREE.Points(geometry(dots),new THREE.PointsMaterial({color:0xf4f3ed,size:.014,transparent:true,opacity:.22,depthWrite:false})));
  for(let j=0;j<=125;j++){
   const z=j/125*28-14;
   for(let i=0;i<90;i++)for(const k of [i,i+1]){const x=seam(z)+sign*(.03+k/90*18);traces.push(x,relief(x,z)+.02,z);}
  }
  group.add(segments(traces,0xd8d9d3,.055));
  // The exposed face is a speculative drawing; it carries no stratigraphic data.
  for(let level=0;level<45;level++)for(let j=0;j<160;j++)for(const k of [j,j+1]){
   const z=k/160*28-14,x=seam(z),top=relief(x,z),u=level/45;
   cliff.push(x-sign*.018,top*(1-u)+(-5.7+Math.sin(z*.41+level*.17)*.09)*u,z);
  }
  group.add(segments(cliff,0xf7f4e8,.18));
  const wall=[];for(let j=0;j<145;j++){
   const z0=j/145*28-14,z1=(j+1)/145*28-14,x0=seam(z0),x1=seam(z1),y0=relief(x0,z0),y1=relief(x1,z1);
   wall.push(x0,y0,z0,x0,-5.8,z0,x1,y1,z1,x1,y1,z1,x0,-5.8,z0,x1,-5.8,z1);
  }
  const wallGeometry=geometry(wall);wallGeometry.computeVertexNormals();
  group.add(new THREE.Mesh(wallGeometry,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:vertex,fragmentShader:`varying vec3 vp;varying vec3 vn;varying float vd;
   void main(){float vein=sin(vp.y*8.+sin(vp.z*.62)*.6);float fine=fract(sin(dot(floor(vp.yz*80.),vec2(12.9898,78.233)))*43758.5453);float side=.45+.55*abs(dot(normalize(vn),normalize(vec3(.3,.5,1.))));float value=(.10+.055*vein+.08*pow(fine,5.))*side;gl_FragColor=vec4(vec3(value)*exp(-vd*.012),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})));

  root.add(group);halves.push({group,sign});
 }
 const abyss=[];for(let j=0;j<72;j++)for(let i=0;i<150;i++){
  const z=j/71*28-14,x=(i/149-.5)*4.4;abyss.push(x,-5.9+Math.sin(x*1.7+z*.4)*.09,z);
 }
 const negative=new THREE.Points(geometry(abyss),new THREE.PointsMaterial({color:0xc1cbd1,size:.017,transparent:true,opacity:.18,depthWrite:false}));root.add(negative);
 return {root,halves,negative,setCut(amount){for(const h of halves)h.group.position.x=h.sign*amount;negative.visible=amount>.18;}};
}

export function buildCountermap(){
 const root=new THREE.Group(),traces=[],dots=[];
 for(let band=0;band<58;band++){
  const r=2.5+band*.115;
  for(let j=0;j<220;j++){
   if(j/220*Math.PI*2>.15&&j/220*Math.PI*2<.68)continue;
   for(const k of [j,j+1]){
   const a=k/220*Math.PI*2,warp=Math.sin(a*3+band*.19)*.35+Math.cos(a*7)*.10;
   const x=Math.cos(a)*(r+warp),z=Math.sin(a)*(r*.72+warp),y=-2+band*.055+Math.sin(a*2)*.8;
   traces.push(x,y,z);if(j%6===0)dots.push(x,y,z);
  }}
 }
 root.add(segments(traces,0xe8e8df,.35));root.add(new THREE.Points(geometry(dots),new THREE.PointsMaterial({color:0xf0eee5,size:.025,transparent:true,opacity:.6,depthWrite:false})));
 return root;
}

export function addReferenceFilaments(layers,reference){
 // Retains the exact rings as the first three children per ring. Adds only
 // explicitly authored strokes, following the supplied Carbon Recursion grammar.
 reference.forEach((layer,i)=>{
  const marks=[];
  for(const ring of layer.rings)for(const offset of [-.055,.055])for(let j=1;j<ring.length;j++){
   for(const k of [j-1,j])marks.push(ring[k][0]*2,(900-layer.mean_depth_m_bsl)/1000*18+offset,ring[k][1]*2);
  }
  layers[i].add(segments(marks,0xb7ccd3,.2));
 });
}
