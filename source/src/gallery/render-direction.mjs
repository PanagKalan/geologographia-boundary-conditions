import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Light and surface finish belong to the authored exhibition, not to the data.
export const RENDER_DIRECTION=Object.freeze({edition:46,background:0x08090a,
 key:0xfff2dc,fill:0xb6cbd0,environmentIntensity:.28,
 scope:'DISPLAY_MATERIALS_AND_LIGHTING_NOT_PHYSICAL_PROPERTIES'});
export function softenedBox(w,h,d){
 const radius=Math.min(w,h,d)*.065;
 const geometry=new RoundedBoxGeometry(w,h,d,2,radius);
 geometry.userData.scope='AUTHORED_BEVEL_NOT_SURVEYED_EQUIPMENT';geometry.userData.compatibilityGeometry=new THREE.BoxGeometry(w,h,d);return geometry;
}
export function sculptureMaterial(colour=0x778075,opacity=1){
 return new THREE.MeshStandardMaterial({color:colour,roughness:.68,metalness:.10,
  envMapIntensity:.48,side:THREE.DoubleSide,transparent:opacity<1,opacity,
  depthWrite:opacity>=1});
}
export function installSculptureLight(scene,renderer,{environment=true}={}){
 const inherited=scene.children.filter(o=>o.isLight);
 for(const light of inherited)scene.remove(light);
 const hemi=new THREE.HemisphereLight(0xd3dfdc,0x20201c,.52);
 const key=new THREE.DirectionalLight(RENDER_DIRECTION.key,2.5);key.position.set(-5,9,7);
 const rim=new THREE.DirectionalLight(RENDER_DIRECTION.fill,1.35);rim.position.set(5,2,-6);
 const fill=new THREE.DirectionalLight(0xc9d7cc,.35);fill.position.set(3,1,6);
 const lights=[hemi,key,rim,fill];scene.add(...lights);
 let target=null;
 if(environment){
  let generator,room;
  try{generator=new THREE.PMREMGenerator(renderer);room=new RoomEnvironment();
   target=generator.fromScene(room,.08,.1,100,{size:128});
   scene.environment=target.texture;scene.environmentIntensity=RENDER_DIRECTION.environmentIntensity;
  }catch{target?.dispose();target=null;}
  finally{room?.dispose();generator?.dispose();}
 }
 return{lights,environment:!!target,dispose(){for(const light of lights)scene.remove(light);if(target){if(scene.environment===target.texture)scene.environment=null;target.dispose();}}};
}
export function renderResolution(width,height,dpr=1){
 const phone=width<1000,budget=phone?2200000:4200000;
 return Math.min(Math.max(.5,dpr),phone?2:1.8,Math.sqrt(budget/Math.max(1,width*height)));
}
export function bloomReading(route,chapter){
 // Reference and numerical marks need crisp edges, not luminous halos.
 return route==='atlas'||route==='model'?{strength:0,threshold:1}:
  route==='layers'?{strength:.055,threshold:1}:
  route==='passage'?{strength:.11,threshold:1}:
  {strength:chapter===4?.14:.075,threshold:1};
}
export const LANDSCAPE_VERTEX=`varying vec3 vp;varying vec3 vn;varying vec3 eye;
 void main(){vp=position;vec4 p=modelViewMatrix*vec4(position,1.);vn=normalize(normalMatrix*normal);eye=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`;
export function landscapeFragment(wall=false){return `varying vec3 vp;varying vec3 vn;varying vec3 eye;
 void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;
 float key=max(0.,dot(n,normalize(vec3(-.5,.8,.65))));
 float rim=pow(1.-max(0.,dot(n,normalize(eye))),3.);
 float fill=max(0.,dot(n,normalize(vec3(.6,.2,-.5))));
 float bands=sin(vp.y*${wall?'8.':'3.5'}+sin(vp.z*.62)*.6);
 float grain=.5+.5*sin(vp.x*39.+vp.z*27.+sin(vp.y*13.));
 vec3 stone=mix(vec3(.085,.094,.083),vec3(.29,.30,.26),${wall?'.30+.16*bands':'.52+.045*bands'});
 vec3 colour=stone*(.30+1.1*key+.20*fill)+vec3(.025,.035,.038)*rim;
 colour+=vec3(.009)*grain;
 // drawn contour lines on the ground and finer bedding on the cut, in the work's map language.
 float h=vp.y*${wall?'16.':'9.'};float d=abs(fract(h)-.5)*2.;float w=fwidth(h)*1.6;float lineMask=1.-smoothstep(1.-w*2.,1.,d);
 colour=mix(colour,colour*1.45+vec3(.018,.02,.016),lineMask*${wall?'.28':'.5'}*(.35+.65*key));
 gl_FragColor=vec4(colour,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;}
export function finishLandscape(landscape){
 for(const half of landscape.halves){let index=0;half.group.traverse(o=>{
  if(o.isMesh&&o.material.isShaderMaterial){o.material.vertexShader=LANDSCAPE_VERTEX;
   o.material.fragmentShader=landscapeFragment(index++>0);o.material.needsUpdate=true;
   o.userData.render_scope='AUTHORED_LANDSCAPE_NOT_STRATIGRAPHIC_EVIDENCE';}
  if(o.isPoints)o.material.opacity=.07;
 });}
}
export function finishReference(engine,route){
 const slice=route==='layers';
 for(const [i,group]of (engine.layers||[]).entries())group.traverse(o=>{
  if(!o.material)return;
  const selected=i===engine.state?.layer;
  if(o.isLine2){o.material.linewidth=selected?2:1;
   o.material.opacity=selected?.98:.38;o.material.color?.setHex(selected?0xe3c28b:0xa5beb0);}
  else if(o.isPoints)o.material.opacity=slice&&selected ? .22 : .055;
  else if(o.isMesh&&(slice||route==='passage')){
   // A faint flat footprint helps read occlusion. It adds no thickness or volume.
   o.material.opacity=slice?(selected?.085:.018):.025;o.material.transparent=true;o.material.depthWrite=false;
   o.material.color?.setHex(selected?0xd4c7a1:0x9aafa2);
  }
 });
 if(engine.witness)engine.witness.visible=false;
 // The legacy rods yield to the separately scoped descent illustration.
 if(engine.echo?.root)engine.echo.root.visible=false;
}
