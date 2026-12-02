import * as THREE from 'three';

// Ink drawing for the authored 3D models. Every mesh keeps its geometry,
// colour and animation; it gains a pale ink contour (an inverted hull of
// constant screen width) and pale crease lines, and its surface becomes matte,
// so that the models read as drawn sections rather than shaded objects. This is
// a display style only: no site, depth, quantity or flow is added.
export const DRAWING_INK_SCOPE='DISPLAY_STYLE_INK_CONTOURS_AND_CREASES_ON_AUTHORED_MODELS_NOT_DATA';
// Pale contour against the night ground; dark creases on the pale surfaces, as in a drawn section.
export const DRAWING_INK=Object.freeze({ink:0xe6e8dc,creaseInk:0x1b201d,contour:.0028,crease:30,creaseOpacity:.62,contourOpacity:.92,flatten:.24});

const hullVertex=`uniform float width;
void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*width*max(.5,-p.z);gl_Position=projectionMatrix*p;}`;
const hullFragment=`uniform vec3 ink;uniform float opacity;
void main(){if(opacity<.01)discard;gl_FragColor=vec4(ink,opacity);
#include <colorspace_fragment>
}`;

function sourceOpacity(material){const m=Array.isArray(material)?material[0]:material;return m?(m.transparent?m.opacity:1)*(m.visible===false?0:1):0;}

// Ink one tree once. Meshes created later by the same tree can be inked by calling again.
export function inkModels(root,options={}){
 const o={...DRAWING_INK,...options},ink=new THREE.Color(o.ink),creaseInk=new THREE.Color(o.creaseInk),report={meshes:0,contours:0,creases:0};
 // Unlit glyphs (the CO₂ symbols, compatibility points) stay as they are.
 const meshes=[];root.traverse(m=>{if(m.isMesh&&!m.userData.inkPart&&!m.userData.inked&&!m.userData.compatibilityPoint&&!m.material?.isMeshBasicMaterial&&m.geometry?.attributes?.position&&!(m.material?.isShaderMaterial&&!m.material?.userData?.inkable))meshes.push(m);});
 for(const mesh of meshes){
  mesh.userData.inked=true;report.meshes++;
  const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
  // Matte, and a little self-light so that shading flattens towards a printed tone.
  for(const m of materials)if(m?.isMeshStandardMaterial){m.roughness=1;m.metalness=0;m.envMapIntensity=Math.min(m.envMapIntensity??1,.14);if(m.emissive&&m.emissive.getHex()===0&&!m.map)m.emissive.copy(m.color).multiplyScalar(o.flatten);if(m.flatShading){m.flatShading=false;m.needsUpdate=true;}}
  if(!mesh.geometry.attributes.normal)mesh.geometry.computeVertexNormals();
  // The contour follows the mesh's own opacity, so that a fading cover fades with its line.
  const hull=new THREE.Mesh(mesh.geometry,new THREE.ShaderMaterial({uniforms:{ink:{value:ink},width:{value:o.contour},opacity:{value:o.contourOpacity}},vertexShader:hullVertex,fragmentShader:hullFragment,side:THREE.BackSide,transparent:true,depthWrite:false}));
  hull.userData={inkPart:'contour',scope:DRAWING_INK_SCOPE};hull.renderOrder=mesh.renderOrder-1;hull.castShadow=false;hull.receiveShadow=false;
  hull.onBeforeRender=()=>{const a=sourceOpacity(mesh.material);hull.material.uniforms.opacity.value=a<.55?0:o.contourOpacity*a;};
  mesh.add(hull);report.contours++;
  const edges=new THREE.EdgesGeometry(mesh.geometry,o.crease);
  if(edges.attributes.position.count>0){
   const lines=new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color:creaseInk,transparent:true,opacity:o.creaseOpacity,depthWrite:false}));
   lines.userData={inkPart:'crease',scope:DRAWING_INK_SCOPE};lines.onBeforeRender=()=>{lines.material.opacity=o.creaseOpacity*Math.min(1,sourceOpacity(mesh.material)*1.4);};
   mesh.add(lines);report.creases++;
  }else edges.dispose();
 }
 return report;
}
