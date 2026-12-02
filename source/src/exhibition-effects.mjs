import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

// Uses the installed, MIT-licensed Three.js r180 modules. Light is a display
// treatment. Neither bloom nor procedural particles encode carbon quantity.
export function composition(renderer,scene,camera){
 if(!renderer.extensions.has('EXT_color_buffer_float'))return null;
 const composer=new EffectComposer(renderer);composer.setPixelRatio(Math.min(1.2,renderer.getPixelRatio()));
 composer.addPass(new RenderPass(scene,camera));
 const bloom=new UnrealBloomPass(new THREE.Vector2(800,600),.3,.4,.78);composer.addPass(bloom);composer.addPass(new OutputPass());
 return {composer,bloom,resize(w,h){composer.setSize(w,h);},setView(view,mode){bloom.strength=view==='atlas'?.12:view==='sleipner'&&mode!=='predict'?.42:.24;bloom.threshold=view==='atlas'?.93:.78;},render(){composer.render();},dispose(){for(const p of composer.passes)p.dispose?.();composer.dispose();}};
}

export function softPointTexture(){
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#ffffffff');g.addColorStop(.18,'#ffffffdf');g.addColorStop(.45,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64);
 return new THREE.CanvasTexture(canvas);
}

export class CarbonStream{
 constructor(curve,count=800){
  this.curve=curve;this.root=new THREE.Group();this.count=count;this.positions=new Float32Array(count*3);
  this.geometry=new THREE.BufferGeometry();this.geometry.setAttribute('position',new THREE.BufferAttribute(this.positions,3).setUsage(THREE.DynamicDrawUsage));
  this.points=new THREE.Points(this.geometry,new THREE.PointsMaterial({color:0xdaedf0,map:softPointTexture(),size:.15,transparent:true,opacity:.72,depthWrite:false,blending:THREE.AdditiveBlending}));this.points.frustumCulled=false;this.root.add(this.points);
  const atom=new THREE.SphereGeometry(.035,10,8),oxygen=new THREE.SphereGeometry(.025,8,6);
  this.carbon=new THREE.InstancedMesh(atom,new THREE.MeshBasicMaterial({color:0xf5f2e6}),22);
  this.oxygenA=new THREE.InstancedMesh(oxygen,new THREE.MeshBasicMaterial({color:0x8ebbc8}),22);this.oxygenB=new THREE.InstancedMesh(oxygen,new THREE.MeshBasicMaterial({color:0x8ebbc8}),22);
  for(const mesh of [this.carbon,this.oxygenA,this.oxygenB]){mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;this.root.add(mesh);}
  this.dummy=new THREE.Object3D();this.orientation=new THREE.Quaternion();this.up=new THREE.Vector3(0,1,0);this.offset=new THREE.Vector3();this.update(0,0);
  this.root.userData={scope:'AUTHORED_CO2_SYMBOLS_NOT_MEASURED_FLOW',mass_encoded:false,historical_trajectory:false};
 }
 update(progress,now=0){
  const p=Math.max(0,Math.min(1,progress));this.geometry.setDrawRange(0,p===0?0:this.count);
  if(p===0){for(const mesh of [this.carbon,this.oxygenA,this.oxygenB])mesh.count=0;return;}
  const phase=now*.00009;
  for(let i=0;i<this.count;i++){
   const t=((i/this.count+phase)%1)*p,point=this.curve.getPointAt(t),angle=i*2.39996+now*.0003,r=.035+.07*((i*73%101)/101);
   this.positions[i*3]=point.x+Math.cos(angle)*r;this.positions[i*3+1]=point.y+Math.sin(angle*.7)*r*.48;this.positions[i*3+2]=point.z+Math.sin(angle)*r;
  }
  this.geometry.attributes.position.needsUpdate=true;
  for(const mesh of [this.carbon,this.oxygenA,this.oxygenB])mesh.count=p===0?0:22;
  for(let i=0;i<22;i++){
   const t=((i/22+phase*.9)%1)*p,point=this.curve.getPointAt(t);this.orientation.setFromUnitVectors(this.up,this.curve.getTangentAt(t));
   for(const [mesh,sign]of [[this.carbon,0],[this.oxygenA,-1],[this.oxygenB,1]]){
    this.offset.set(.075*sign,0,0).applyQuaternion(this.orientation);this.dummy.position.copy(point).add(this.offset);this.dummy.quaternion.copy(this.orientation);this.dummy.updateMatrix();mesh.setMatrixAt(i,this.dummy.matrix);
   }
  }
  for(const mesh of [this.carbon,this.oxygenA,this.oxygenB])mesh.instanceMatrix.needsUpdate=true;
 }
}

export class EchoField{
 constructor(reference,pointTransform){
  this.root=new THREE.Group();const xs=[],zs=[],ys=[];for(const layer of reference)for(const ring of layer.rings)for(const [x,z]of ring){const p=pointTransform(x,z,layer.mean_depth_m_bsl);xs.push(p[0]);ys.push(p[1]);zs.push(p[2]);}
  const bounds={x0:Math.min(...xs)-.4,x1:Math.max(...xs)+.4,z0:Math.min(...zs)-.4,z1:Math.max(...zs)+.4,y0:Math.min(...ys)-.35,y1:Math.max(...ys)+.5};this.bounds=bounds;
  const points=[];for(let i=0;i<13;i++)for(let j=0;j<10;j++){const x=bounds.x0+(bounds.x1-bounds.x0)*i/12,z=bounds.z0+(bounds.z1-bounds.z0)*j/9;points.push(x,bounds.y1,z,x,bounds.y0,z);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  this.material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scan:{value:bounds.y1},intensity:{value:0},clock:{value:0}},vertexShader:'varying float height;varying float distanceToEye;void main(){height=position.y;vec4 p=modelViewMatrix*vec4(position,1.);distanceToEye=length(p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float scan;uniform float intensity;uniform float clock;varying float height;varying float distanceToEye;void main(){float band=exp(-abs(height-scan)*6.);float pulse=.83+.17*sin(height*7.-clock);gl_FragColor=vec4(vec3(.55,.77,.83)*(1.+band*.9),(.028+band*.34)*intensity*pulse);}' });
  this.lines=new THREE.LineSegments(geo,this.material);this.root.add(this.lines);this.root.userData={scope:'AUTHORED_VERTICAL_ECHO_SCAFFOLD_NOT_SEISMIC_TRACE_DATA'};
 }
 update(scanY,now,intensity=1){this.material.uniforms.scan.value=scanY;this.material.uniforms.clock.value=now*.0008;this.material.uniforms.intensity.value=intensity;}
}
