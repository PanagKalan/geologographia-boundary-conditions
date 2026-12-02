import * as THREE from 'three';

// A drawn passage between scales. Nothing here is a well survey, a measured
// carbon trajectory, a saturation field, or additional geological geometry.
export const DESCENT_SCOPE='AUTHORED_LIGHT_AND_CO2_SYMBOLS_WITH_ENLARGED_PORE_DETAIL';
// the vertical light columns became a drawn section: sea surface, seabed, a
// broken vertical scale above the outlines, depth ticks and a descending scan plane.
export const SECTION_SCOPE='DRAWN_SECTION_FRAME_SCHEMATIC_SEA_AND_SEABED_BROKEN_SCALE_NOT_A_SURVEY';
// the section names what lies above the store, with approximate, sourced depths
// (Chadwick & Eiken 2013, sections 10.2–10.4), and the vertical light columns return:
// they light up as the CO₂ symbols go down. Columns, layer bands and labels are drawn;
// the thicknesses above the outlines are not to scale.
export const SECTION_FACTS=Object.freeze({water_depth:'about 80 m',overburden:'about 700 m of clay and sand',caprock:'mudstone, 50–100 m',store:'Utsira Sand, mostly fine-grained, 35–40% pore space',source:'Chadwick & Eiken (2013), Offshore CO₂ storage: Sleipner natural gas field beneath the North Sea, sections 10.2–10.4'});
export const COLUMN_SCOPE='DRAWN_LIGHT_COLUMNS_FOLLOW_THE_CO2_SYMBOLS_NOT_A_MEASUREMENT';
export const DESCENT_PALETTE=Object.freeze({cyan:'#63c9d3',blue:'#397caa',teal:'#83d9bf',lime:'#d2e789',carbon:'#f6d9a0',grain:'#768d88'});
const cache=new WeakMap(),clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
const fraction=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};

export function descentIllustration(sheets){
 if(cache.has(sheets))return cache.get(sheets);
 const points=sheets.flatMap(s=>s.rings.flat()),lo=[0,1,2].map(i=>Math.min(...points.map(p=>p[i]))),hi=[0,1,2].map(i=>Math.max(...points.map(p=>p[i])));
 const source=[lo[0]-.45,hi[1]+2.05,-.75],poreCenter=[(lo[0]+hi[0])/2,lo[1]-1.03,.5];
 const curve=new THREE.CatmullRomCurve3([source,[source[0]+.9,source[1],-.75],[.38,hi[1]+.65,-.35],[.48,hi[1]-.15,.2],[.48,lo[1]+.28,.2],[poreCenter[0],poreCenter[1]+.16,poreCenter[2]]].map(p=>new THREE.Vector3(...p)));
 const bounds={x0:lo[0]-.25,x1:hi[0]+.25,z0:lo[2]-.18,z1:hi[2]+.18,y0:lo[1]-.12,y1:hi[1]+.5};
 // The sea surface sits at the separation deck; the seabed and the break are schematic, not a water depth.
 const seaY=source[1],seabedY=seaY-.34,caprockTop=bounds.y1+.2,breakY=(seabedY+caprockTop)/2,ticks=sheets.map(s=>s.rings[0][0][1]).sort((a,b)=>b-a);
 const section={seaY,seabedY,caprockTop,breakY,storeTop:bounds.y1,storeBottom:bounds.y0,ticks,scope:SECTION_SCOPE,facts:SECTION_FACTS,water_depth_drawn_to_scale:false,depth_above_outlines_drawn_to_scale:false};
 // Light columns stand in a regular grid from the base of the drawing up to the seabed.
 const columns=[];for(let i=0;i<11;i++)for(let j=0;j<13;j++)columns.push({x:bounds.x0+(bounds.x1-bounds.x0)*i/10,z:bounds.z0+(bounds.z1-bounds.z0)*j/12});
 const beacons=[{x:bounds.x0,z:bounds.z1-.7},{x:bounds.x1,z:bounds.z0+1.25},{x:bounds.x1-.4,z:bounds.z1-.3}];
 const grains=[];for(let j=0;j<3;j++)for(let i=0;i<5;i++)for(let k=0;k<2;k++){
  const n=grains.length,pos=[poreCenter[0]+(i-2)*.56+(j%2)*.11,poreCenter[1]+(k-.5)*.40+(fraction(n+3)-.5)*.10,poreCenter[2]+(j-1)*.53];
  grains.push({position:pos,radius:.225+fraction(n+9)*.045,axes:[1+fraction(n+7)*.15,.8+fraction(n+2)*.15,1+fraction(n+5)*.13],rotation:[fraction(n+1)*3,fraction(n+2)*3,fraction(n+3)*3]});
 }
 const porePoints=[];for(let i=0;i<2600&&porePoints.length<270;i++){
  const p=[poreCenter[0]+(fraction(i*3+41)-.5)*2.8,poreCenter[1]+(fraction(i*3+42)-.5)*.86,poreCenter[2]+(fraction(i*3+43)-.5)*1.7];
  if(grains.every(g=>Math.hypot(...p.map((v,a)=>(v-g.position[a])/g.axes[a]))>g.radius+.045))porePoints.push(p);
 }
 const envelope=[...points,source,[source[0]-.25,source[1]+.65,source[2]],...grains.flatMap(g=>[-1,1].map(sign=>g.position.map(v=>v+sign*g.radius*1.2))),...beacons.flatMap(b=>[[b.x,bounds.y0,b.z],[b.x,bounds.y1,b.z]]),...[[bounds.x0,bounds.z0],[bounds.x1,bounds.z0],[bounds.x1,bounds.z1],[bounds.x0,bounds.z1]].map(([x,z])=>[x,seaY,z])];
 const model={scope:DESCENT_SCOPE,source,source_kind:'CO2_SEPARATED_FROM_PRODUCED_NATURAL_GAS',curve,bounds,section,columns,column_scope:COLUMN_SCOPE,beacons,poreCenter,grains,porePoints,envelope,mass_encoded:false,measured_flow:false,pore_scale_simulation:false,pore_detail_to_scale:false,source_values_changed:false};
 cache.set(sheets,model);return model;
}

// The inlet and the pore detail belong in the first composition as well as the
// outlines. Phone framing reserves room for the fixed depth register.
export function descentCamera(width,height,model,{yaw=0,pitch=.17,zoom=1,aperture=null}={}){
 const phone=width<600,aspect=width/height,direction=new THREE.Vector3(...(phone?[.28,.17,1]:[.85,.45,1.25])),spherical=new THREE.Spherical().setFromVector3(direction);
 spherical.theta+=yaw;spherical.phi=Math.max(.08,Math.min(Math.PI-.08,spherical.phi+pitch-.17));
 const back=new THREE.Vector3().setFromSpherical(spherical).normalize(),right=new THREE.Vector3(0,1,0).cross(back).normalize(),up=back.clone().cross(right),all=model.envelope;
 const min=[0,1,2].map(i=>Math.min(...all.map(p=>p[i]))),max=[0,1,2].map(i=>Math.max(...all.map(p=>p[i]))),target=new THREE.Vector3(...min.map((v,i)=>(v+max[i])/2));
 const aw=aperture?.width||width-(phone?100:125),ah=aperture?.height||height-54,fx=Math.max(.35,aw/width)*.94,fy=Math.max(.35,ah/height)*.94,tan=Math.tan(42*Math.PI/360);let distance=0;
 for(const xyz of all){const p=new THREE.Vector3(...xyz).sub(target),z=p.dot(back);distance=Math.max(distance,z+Math.abs(p.dot(right))/(tan*aspect*fx),z+Math.abs(p.dot(up))/(tan*fy));}
 const camera=new THREE.PerspectiveCamera(42,aspect,.1,200);camera.position.copy(target).addScaledVector(back,(distance+.15)/zoom);camera.lookAt(target);
 if(!aperture)camera.setViewOffset(width,height,phone?46:36,0,width,height);
 camera.updateMatrixWorld();camera.userData={target:target.toArray(),scope:'CAMERA_ENVELOPE_FOR_AUTHORED_PASSAGE_NOT_CHANGED_SOURCE_GEOMETRY'};return camera;
}

export function descentFrame(model,progress,now=0,reduced=false){
 const p=clamp(progress),phase=reduced?0:now*.000065,particles=[],scan=model.bounds.y1+(model.bounds.y0-model.bounds.y1)*p;
 const count=p===0?0:520;
 for(let i=0;i<count;i++){
  const t=((i/520+phase)%1)*p,q=model.curve.getPointAt(t),angle=i*2.399963+(reduced?0:now*.00019),radius=.018+.048*fraction(i+1);
  particles.push([q.x+Math.cos(angle)*radius,q.y+Math.sin(angle*.7)*radius*.45,q.z+Math.sin(angle)*radius]);
 }
 const occupancy=smooth((p-.67)/.33),stored=model.porePoints.slice(0,Math.floor(model.porePoints.length*occupancy));
 // The light front follows the leading CO₂ symbol down the drawn well.
 const light=model.curve.getPointAt(p).y;
 return{scope:DESCENT_SCOPE,progress:p,phase,scan,light,particles,stored,occupancy,source_kind:model.source_kind,mass_encoded:false,source_values_changed:false};
}

function lines(segments,colour,opacity){return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segments.flat().map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false}));}
function softPoints(count,colour,size,opacity=1){
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage));
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{ink:{value:new THREE.Color(colour)},size:{value:size},opacity:{value:opacity}},vertexShader:'uniform float size; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size*360.0/max(1.0,-p.z),1.5,20.0);}',fragmentShader:'uniform vec3 ink; uniform float opacity; void main(){float r=length(gl_PointCoord-vec2(.5))*2.0;if(r>1.0)discard;float core=exp(-r*r*9.0);gl_FragColor=vec4(ink,core*opacity);}' });
 const mesh=new THREE.Points(geometry,material);mesh.frustumCulled=false;return mesh;
}
function setPoints(mesh,points){const a=mesh.geometry.attributes.position;for(let i=0;i<points.length;i++)a.setXYZ(i,...points[i]);a.needsUpdate=true;mesh.geometry.setDrawRange(0,points.length);}
export function makeDescentIllustration(model){
 const root=new THREE.Group();root.visible=false;root.userData={scope:DESCENT_SCOPE,mass_encoded:false};const {bounds:b}=model;
 const sec=model.section,corners=[[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]],rect=y=>corners.map(([x,z],i)=>[[x,y,z],[corners[(i+1)%4][0],y,corners[(i+1)%4][1]]]);
 // Solid edges enclose the drawn depth of the outlines; dotted edges rise to the seabed through a scale break.
 root.add(lines([...rect(b.y1),...corners.map(([x,z])=>[[x,b.y0,z],[x,b.y1,z]])],0xd5ded0,.26));
 const rise=[];for(const [x,z]of corners)for(let y=b.y1;y<sec.seabedY-.02;y+=.09)if(Math.abs(y-sec.breakY)>.07)rise.push([[x,y,z],[x,Math.min(sec.seabedY,y+.045),z]]);root.add(lines(rise,0xd5ded0,.22));
 root.add(lines(corners.flatMap(([x,z])=>[[[x-.05,sec.breakY-.06,z],[x+.05,sec.breakY-.02,z]],[[x-.05,sec.breakY+.02,z],[x+.05,sec.breakY+.06,z]]]),0xd5ded0,.6));
 const bed=[];for(let i=0;i<4;i++){const [ax,az]=corners[i],[bx,bz]=corners[(i+1)%4];for(let t=0;t<1;t+=.04)bed.push([[ax+(bx-ax)*t,sec.seabedY,az+(bz-az)*t],[ax+(bx-ax)*(t+.02),sec.seabedY,az+(bz-az)*(t+.02)]]);}root.add(lines(bed,0x9fb7a8,.42));
 const sea=[...rect(sec.seaY)];for(let k=1;k<4;k++){const z=b.z0+(b.z1-b.z0)*k/4,wave=[];for(let i=0;i<=40;i++){const x=b.x0+(b.x1-b.x0)*i/40;wave.push([x,sec.seaY+Math.sin(i*.9+k)*.018,z]);}sea.push(...wave.slice(1).map((p,i)=>[wave[i],p]));}root.add(lines(sea,0x8fb6c9,.5));
 root.add(lines(sec.ticks.map(y=>[[b.x1,y,b.z1],[b.x1+.16,y,b.z1]]),0xd5ded0,.55));
 // the layers above the store, drawn as tinted bands on the two back walls of the section.
 const strata=new THREE.Group();strata.userData.scope=SECTION_SCOPE;root.add(strata);
 const bands=[[sec.seabedY,sec.seaY,0x2f86a8,.15],[sec.caprockTop,sec.seabedY,0x8b8063,.07],[b.y1,sec.caprockTop,0x4a5a5e,.32],[b.y0,b.y1,0xc9b37b,.06]];
 for(const [lo,hi,colour,opacity]of bands){const h=hi-lo,mat=new THREE.MeshBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide});
  const back=new THREE.Mesh(new THREE.PlaneGeometry(b.x1-b.x0,h),mat);back.position.set((b.x0+b.x1)/2,lo+h/2,b.z0);strata.add(back);
  const side=new THREE.Mesh(new THREE.PlaneGeometry(b.z1-b.z0,h),mat);side.rotation.y=Math.PI/2;side.position.set(b.x0,lo+h/2,(b.z0+b.z1)/2);strata.add(side);}
 const bedding=[];for(const y of [sec.seabedY-.16,sec.caprockTop+.14,sec.caprockTop+.03]){if(Math.abs(y-sec.breakY)<.08)continue;bedding.push([[b.x0,y,b.z0],[b.x1,y,b.z0]],[[b.x0,y,b.z0],[b.x0,y,b.z1]]);}
 strata.add(lines(bedding,0xb9b39c,.22),lines([[[b.x0,sec.caprockTop,b.z0],[b.x1,sec.caprockTop,b.z0]],[[b.x0,sec.caprockTop,b.z0],[b.x0,sec.caprockTop,b.z1]]],0xd5ded0,.42));
 // The light columns: dim until the leading CO₂ symbol passes, then lit, brightest at the front.
 const rods=new THREE.BufferGeometry().setFromPoints(model.columns.flatMap(p=>[new THREE.Vector3(p.x,b.y0,p.z),new THREE.Vector3(p.x,sec.seabedY,p.z)]));
 const columnMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{light:{value:sec.seaY},clock:{value:0},storeTop:{value:b.y1}},
  vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform float light;uniform float clock;uniform float storeTop;varying float y;void main(){float band=exp(-abs(y-light)*4.5);float passed=step(light,y);float store=step(y,storeTop);vec3 ink=mix(vec3(.20,.48,.68),vec3(.39,.83,.76),band+store*.35);gl_FragColor=vec4(ink,(.045+passed*(.09+store*.05)+band*.6)*(.91+.09*sin(y*6.-clock)));}'});
 const columns=new THREE.LineSegments(rods,columnMaterial);columns.userData.scope=COLUMN_SCOPE;root.add(columns);
 const scan=new THREE.Group(),plane=new THREE.Mesh(new THREE.PlaneGeometry(b.x1-b.x0,b.z1-b.z0),new THREE.MeshBasicMaterial({color:0x83d9bf,transparent:true,opacity:.045,depthWrite:false,side:THREE.DoubleSide}));plane.rotation.x=-Math.PI/2;plane.position.set((b.x0+b.x1)/2,0,(b.z0+b.z1)/2);scan.add(plane,lines(rect(0),0x83d9bf,.7));scan.position.y=b.y1;root.add(scan);
 const material=scan.children[1].material;
 const floor=[];for(let i=0;i<=12;i++){const z=b.z0+(b.z1-b.z0)*i/12;floor.push([[b.x0,b.y0,z],[b.x1,b.y0,z]]);}for(let i=0;i<=8;i++){const x=b.x0+(b.x1-b.x0)*i/8;floor.push([[x,b.y0,b.z0],[x,b.y0,b.z1]]);}root.add(lines(floor,DESCENT_PALETTE.blue,.14));
 for(const v of model.beacons){root.add(lines([[[v.x,b.y0,v.z],[v.x,b.y1,v.z]]],DESCENT_PALETTE.lime,.44));const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,z])=>[v.x+x*.18,b.y1,v.z+z*.18]);root.add(lines(corners.slice(1).map((p,i)=>[corners[i],p]),DESCENT_PALETTE.lime,.68));}
 const conduit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(model.curve.getPoints(160)),new THREE.LineBasicMaterial({color:0xf1e3c1,transparent:true,opacity:.45,depthWrite:false}));root.add(conduit);
 const inlet=new THREE.Group();inlet.position.set(...model.source);const body=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.64,16),new THREE.MeshStandardMaterial({color:0xb9d3ca,metalness:.12,roughness:.62}));body.position.y=.33;inlet.add(body);
 for(const y of [.08,.30,.56]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.135,.008,4,24),new THREE.MeshBasicMaterial({color:0xe5eee1}));ring.rotation.x=Math.PI/2;ring.position.y=y;inlet.add(ring);}const deck=lines([[[-.32,0,-.27],[.45,0,-.27]],[[.45,0,-.27],[.45,0,.27]],[[.45,0,.27],[-.32,0,.27]],[[-.32,0,.27],[-.32,0,-.27]],[[-.32,0,0],[-.8,0,0]]],DESCENT_PALETTE.teal,.65);inlet.add(deck);root.add(inlet);
 const grains=new THREE.Group(),geometry=new THREE.IcosahedronGeometry(1,4);for(const g of model.grains){const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:DESCENT_PALETTE.grain,roughness:.94,metalness:0,transparent:true,opacity:.82}));mesh.position.set(...g.position);mesh.rotation.set(...g.rotation);mesh.scale.set(...g.axes.map(a=>a*g.radius));grains.add(mesh);}root.add(grains);
 const stream=softPoints(520,DESCENT_PALETTE.carbon,.22,.95),stored=softPoints(270,DESCENT_PALETTE.carbon,.26,.95),brine=softPoints(270,DESCENT_PALETTE.cyan,.12,.32);setPoints(brine,model.porePoints);root.add(stream,stored,brine);
 return{root,model,material,scan,columns,columnMaterial,strata,stream,stored,grains,scope:DESCENT_SCOPE,update(progress,now,reduced){const f=descentFrame(model,progress,now,reduced);scan.position.y=f.scan;columnMaterial.uniforms.light.value=f.light;columnMaterial.uniforms.clock.value=reduced?0:now*.0007;material.opacity=.45+.3*(reduced?1:.5+.5*Math.sin(now*.0016));setPoints(stream,f.particles);setPoints(stored,f.stored);brine.material.uniforms.opacity.value=.3*(1-f.occupancy*.75);return f;}};
}

const path=(c,points,project)=>{c.beginPath();points.map(project).forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));};
function halo(c,p,r,colour,alpha=1){c.globalAlpha=alpha;const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,colour);g.addColorStop(.22,colour+'b0');g.addColorStop(1,colour+'00');c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2);c.globalAlpha=1;}
export function paintDescentIllustration(c,model,project,{progress=0,now=0,reduced=false,phase='back'}={}){
 const {bounds:b}=model,f=phase==='back'?{scan:b.y1+(b.y0-b.y1)*clamp(progress),particles:[],stored:[]}:descentFrame(model,progress,now,reduced);c.save();
 if(phase==='back'){
  const sec=model.section,corners=[[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]],ring=y=>[...corners,corners[0]].map(([x,z])=>[x,y,z]);
  // tinted layer bands on the two back walls, and the light columns.
  for(const [lo,hi,fill]of [[sec.seabedY,sec.seaY,'#2f86a826'],[sec.caprockTop,sec.seabedY,'#8b806312'],[b.y1,sec.caprockTop,'#4a5a5e52'],[b.y0,b.y1,'#c9b37b10']]){
   for(const wall of [[[b.x0,b.z0],[b.x1,b.z0]],[[b.x0,b.z0],[b.x0,b.z1]]]){path(c,[[wall[0][0],lo,wall[0][1]],[wall[1][0],lo,wall[1][1]],[wall[1][0],hi,wall[1][1]],[wall[0][0],hi,wall[0][1]]],project);c.closePath();c.fillStyle=fill;c.fill();}}
  const light=model.curve.getPointAt(clamp(progress)).y;c.globalCompositeOperation='lighter';
  for(const v of model.columns){const a=project([v.x,b.y0,v.z]),z=project([v.x,sec.seabedY,v.z]),g=c.createLinearGradient(a.x,a.y,z.x,z.y),span=sec.seabedY-b.y0,t=clamp((light-b.y0)/span);
   g.addColorStop(0,'#397caa30');g.addColorStop(Math.max(0,t-.06),'#397caa30');g.addColorStop(t,'#63d4c2c0');g.addColorStop(Math.min(1,t+.03),'#397caa14');g.addColorStop(1,'#397caa0c');
   c.strokeStyle=g;c.lineWidth=.7;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(z.x,z.y);c.stroke();}
  c.globalCompositeOperation='source-over';
  c.strokeStyle='#d5ded042';c.lineWidth=.8;path(c,ring(b.y1),project);c.stroke();for(const [x,z]of corners){path(c,[[x,b.y0,z],[x,b.y1,z]],project);c.stroke();}
  c.setLineDash([2,4]);for(const [x,z]of corners){path(c,[[x,b.y1,z],[x,sec.breakY-.07,z]],project);c.stroke();path(c,[[x,sec.breakY+.07,z],[x,sec.seabedY,z]],project);c.stroke();}
  c.strokeStyle='#9fb7a86b';path(c,ring(sec.seabedY),project);c.stroke();c.setLineDash([]);
  c.strokeStyle='#d5ded099';for(const [x,z]of corners)for(const d of [-.04,.04]){path(c,[[x-.05,sec.breakY+d-.02,z],[x+.05,sec.breakY+d+.02,z]],project);c.stroke();}
  c.strokeStyle='#8fb6c980';path(c,ring(sec.seaY),project);c.stroke();for(let k=1;k<4;k++){const z=b.z0+(b.z1-b.z0)*k/4;path(c,Array.from({length:41},(_,i)=>[b.x0+(b.x1-b.x0)*i/40,sec.seaY+Math.sin(i*.9+k)*.018,z]),project);c.stroke();}
  c.strokeStyle='#d5ded08c';for(const y of sec.ticks){path(c,[[b.x1,y,b.z1],[b.x1+.16,y,b.z1]],project);c.stroke();}
  path(c,ring(f.scan),project);c.fillStyle='#83d9bf12';c.fill();c.strokeStyle='#83d9bfb3';c.lineWidth=1;c.stroke();
  c.strokeStyle='#397caa35';c.lineWidth=.55;for(let i=0;i<=12;i++){const z=b.z0+(b.z1-b.z0)*i/12;path(c,[[b.x0,b.y0,z],[b.x1,b.y0,z]],project);c.stroke();}for(let i=0;i<=8;i++){const x=b.x0+(b.x1-b.x0)*i/8;path(c,[[x,b.y0,b.z0],[x,b.y0,b.z1]],project);c.stroke();}
  for(const v of model.beacons){path(c,[[v.x,b.y0,v.z],[v.x,b.y1,v.z]],project);c.strokeStyle='#d2e78935';c.lineWidth=4;c.stroke();c.strokeStyle='#d2e789a0';c.lineWidth=.8;c.stroke();const square=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,z])=>[v.x+x*.18,b.y1,v.z+z*.18]);path(c,square,project);c.fillStyle='#d2e78929';c.fill();c.strokeStyle='#d2e789d0';c.stroke();}
 }else{
  path(c,model.curve.getPoints(120).map(p=>p.toArray()),project);c.strokeStyle='#f1e3c168';c.lineWidth=.85;c.stroke();
  // Generic separation vessel: an explanatory sign, not site-specific geometry.
  const s=model.source;path(c,[[s[0]-.3,s[1],s[2]],[s[0]+.35,s[1],s[2]]],project);c.strokeStyle='#b9d3cab0';c.lineWidth=1;c.stroke();
  for(const y of [0,.6]){const ring=Array.from({length:25},(_,i)=>[s[0]+Math.cos(i/24*Math.PI*2)*.13,s[1]+y,s[2]+Math.sin(i/24*Math.PI*2)*.13]);path(c,ring,project);c.stroke();}for(const x of [-.13,.13]){path(c,[[s[0]+x,s[1],s[2]],[s[0]+x,s[1]+.6,s[2]]],project);c.stroke();}
  // The magnified grain drawing has a scale break from the interpreted sheets.
  const grains=model.grains.map((g,i)=>({...g,i,q:project(g.position)})).sort((a,b)=>b.q.z-a.q.z);
  for(const g of grains){const q=g.q,edge=project([g.position[0]+g.radius,g.position[1],g.position[2]]),r=Math.max(2,Math.hypot(edge.x-q.x,edge.y-q.y)*1.16),gradient=c.createLinearGradient(q.x-r,q.y-r,q.x+r,q.y+r);gradient.addColorStop(0,'#abbfb2');gradient.addColorStop(.45,'#647e79');gradient.addColorStop(1,'#213b3f');c.beginPath();for(let i=0;i<7;i++){const a=i/7*Math.PI*2,scale=.86+fraction(g.i*7+i)*.25,x=q.x+Math.cos(a)*r*scale,y=q.y+Math.sin(a)*r*.8*scale;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fillStyle=gradient;c.globalAlpha=.85;c.fill();c.globalAlpha=1;c.strokeStyle='#a8cdc04d';c.lineWidth=.45;c.stroke();}
  const storedSet=new Set(f.stored);for(const p of model.porePoints){const q=project(p);if(!storedSet.has(p)){c.fillStyle='#63c9d34d';c.fillRect(q.x-.45,q.y-.45,.9,.9);}}
  c.globalCompositeOperation='lighter';for(const p of f.stored)halo(c,project(p),2.7,DESCENT_PALETTE.carbon,.58);
  for(let i=0;i<f.particles.length;i++){const q=project(f.particles[i]);if(i%3===0)halo(c,q,2.6,DESCENT_PALETTE.carbon,.68);else{c.fillStyle='#fff5d9d9';c.beginPath();c.arc(q.x,q.y,.65,0,Math.PI*2);c.fill();}}
  // A few larger O–C–O signs distinguish symbols from measured sample points.
  for(let i=0;progress>0&&i<12;i++){const p=model.curve.getPointAt(((i/12+f.phase)%1)*progress),q=project(p.toArray());c.fillStyle='#e6f4edc0';for(const [dx,r]of [[-3,.7],[0,1],[3,.7]]){c.beginPath();c.arc(q.x+dx,q.y,r,0,Math.PI*2);c.fill();}}
 }
 c.restore();return{scope:DESCENT_SCOPE,section:SECTION_SCOPE,ticks:model.section.ticks.length,beacons:model.beacons.length,stream_symbols:f.particles.length,pore_symbols:f.stored.length,source_kind:model.source_kind,mass_encoded:false,pore_detail_to_scale:false,source_values_changed:false};
}
// the section names its sea surface, seabed and the break in its vertical scale.
export function paintSectionLabels(c,model,project,{mobile=false}={}){
 const {bounds:b,section:sec}=model,labels=[],corners=[[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]];
 // Each label sits to the left of the section's leftmost corner at its height, clear of the well.
 // On phones there is no room beside the section: labels sit just above their line, and the seabed is left unnamed.
 const put=(text,y,colour)=>{const q=corners.map(([x,z])=>project([x,y,z])).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)).sort((a,b)=>a.x-b.x)[0];if(!q)return;const w=c.measureText(text).width,x=mobile?Math.max(4,q.x+2):Math.max(4,q.x-w-12),ty=mobile?q.y-6:q.y+4;c.fillStyle=colour;c.fillText(text,x,ty);labels.push({text,x,y:ty,width:w});};
 c.save();c.font=(mobile?11:12)+'px Manrope, Arial, sans-serif';
 // literal names for what lies above the store; approximate depths from Chadwick & Eiken (2013).
 if(mobile){put('Sea',sec.seaY,'#a9c9d6');put('Caprock',(sec.caprockTop+b.y1)/2,'#c7cfc4');put('Storage rock',(b.y1+b.y0)/2,'#dccb98');}
 else{put('Sea surface',sec.seaY,'#a9c9d6');put('Seabed · about 80 m down',sec.seabedY,'#a9bfb2');put('About 700 m of clay and sand · not to scale',sec.breakY,'#bfc9bb');put('Caprock · a seal of mudstone',(sec.caprockTop+b.y1)/2,'#c7cfc4');put('Utsira Sand · the storage rock',(b.y1+b.y0)/2,'#dccb98');}
 c.restore();return{scope:SECTION_SCOPE,labels};
}
export function paintDescentCaptions(c,width,height,{mobile=width<600}={}){
 c.save();c.font='12px Manrope, Arial, sans-serif';c.fillStyle='#d7e5d6';c.fillText('Separated CO₂ · produced gas',12,20);c.fillStyle='#a9c7bc';c.fillText('Pore-space detail · not to scale',12,height-(mobile?44:12));c.restore();
}
