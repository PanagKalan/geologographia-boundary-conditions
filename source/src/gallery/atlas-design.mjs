import * as THREE from 'three';
import {geographicStipple,atmosphericStipple,paintPointEarth} from './atlas-points.mjs';
import {placeAtlasNames,paintAtlasNames} from './atlas-inscriptions.mjs';

// Colour and motion describe a visitor's composition, never an observed flow.
import {ATLAS_PALETTE} from './atlas-palette.mjs';
export {ATLAS_PALETTE};
// A steady light marks an available place. Screen size is independent of zoom.
export const ATLAS_AVAILABLE_INK=Object.freeze({fill:'#f0eee5',radius:2.6,mobileRadius:3,glowRadius:9,mobileGlowRadius:10});
export function atlasPlaces(ids,A){return ids.map((id,index)=>{const p=A.records.find(p=>p.id===id);if(!p)throw Error('UNKNOWN_ATLAS_PLACE');return{...p,ordinal:index+1,colour:ATLAS_PALETTE[index%ATLAS_PALETTE.length]};});}
export function visibleAtlasPlaces(state,A){return A.records.filter(p=>!state.atlasGroup||state.atlasGroup==='all'||p.archive_group===state.atlasGroup||state.thread.includes(p.id));}
export function projectAtlasPlaces(camera,width,height,T,A,state){
 return visibleAtlasPlaces(state,A).flatMap(p=>{const xyz=new THREE.Vector3(...T.spherical(p.lon,p.lat,3.232)),ray=xyz.clone().sub(camera.position);
  const t=Math.max(0,Math.min(1,-camera.position.dot(ray)/ray.lengthSq())),closest=camera.position.clone().addScaledVector(ray,t);
  if(closest.lengthSq()<3.2*3.2-1e-8)return[];xyz.project(camera);if(xyz.z< -1||xyz.z>1)return[];
  return[{...p,x:(xyz.x*.5+.5)*width,y:(-.5*xyz.y+.5)*height}];
 });
}
export function paintAvailableAtlasMarker(c,p,{mobile=false,hovered=false,emphasized=false,opacity=1}={}){
 const ink=ATLAS_AVAILABLE_INK,radius=(mobile?ink.mobileRadius:ink.radius)+(hovered?.8:0),glowRadius=(mobile?ink.mobileGlowRadius:ink.glowRadius)+(hovered?3:0);
 c.save();c.globalAlpha=opacity;const glow=c.createRadialGradient(p.x,p.y,0,p.x,p.y,glowRadius+(emphasized?4:0)),rgb=emphasized?'#85d5c8':'#f0eee5';glow.addColorStop(0,rgb+(emphasized?'b0':'80'));glow.addColorStop(.35,rgb+'44');glow.addColorStop(.7,rgb+'12');glow.addColorStop(1,rgb+'00');c.fillStyle=glow;
 c.beginPath();c.arc(p.x,p.y,glowRadius,0,Math.PI*2);c.fill();c.fillStyle=ink.fill;c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.fill();
 c.restore();
}
export function writtenRelation(places){return places.map(p=>p.name+' ('+p.country+')').join(' → ');}
export function atlasArc(T,a,b,n=96,radius=3.245){
 const av=T.spherical(a.lon,a.lat),bv=T.spherical(b.lon,b.lat),angle=Math.acos(Math.max(-1,Math.min(1,av.reduce((s,v,i)=>s+v*bv[i],0)))),lift=Math.min(radius*.065,angle*radius*.10);
 return T.greatCircle(a,b,n,radius).map((p,i)=>{const scale=(radius+Math.sin(i/n*Math.PI)*lift)/Math.hypot(...p);return p.map(v=>v*scale);});
}
export class AtlasDrift{
 constructor(){this.enabled=true;this.last=null;this.until=0;this.speed=0;}
 hold(ms=1200){this.until=(this.last??0)+ms;this.speed=0;}
 resume(){this.until=0;this.last=null;this.speed=0;}
 tick(now,{active=true,reduced=false,interacting=false,dialog=false}={}){
  if(!Number.isFinite(now))return 0;const dt=this.last===null?0:Math.max(0,Math.min(.06,(now-this.last)/1000));this.last=now;
  if(!active||!this.enabled||reduced||interacting||dialog||now<this.until){this.speed=0;return 0;}
  // One turn in two minutes. Coastlines must visibly travel at exhibition
  // scale; the former six-minute orbit was too slight during a short visit.
  this.speed+=(1-this.speed)*(1-Math.exp(-dt*3));return dt*(Math.PI*2/120)*this.speed;
 }
}
export function atlasMask(canvas,rings){
 canvas.width=4096;canvas.height=2048;const c=canvas.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#fff';
 for(const ring of rings){if(ring.length<4)continue;const xs=ring.map(p=>p[0]);if(Math.max(...xs)-Math.min(...xs)>210)continue;
  c.beginPath();ring.forEach(([lon,lat],i)=>{const x=(lon+180)/360*canvas.width,y=(90-lat)/180*canvas.height;i?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();c.fill();
 }
 return canvas;
}
function ink(points,colour,opacity){return new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false,toneMapped:false}));}
export function makeAtlasGlobe({T,A,W,createCanvas=()=>document.createElement('canvas')}){
 const globe=new THREE.Group(),mask=atlasMask(createCanvas(),W),points=geographicStipple(mask);
 const earth=new THREE.Mesh(new THREE.SphereGeometry(3.2,128,96),new THREE.MeshBasicMaterial({color:0x05090a,toneMapped:false}));earth.rotation.y=-Math.PI/2;globe.add(earth);
 function pointCloud(points,radius,opacity,size){
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>p.xyz.map(v=>v*radius)),3));geometry.setAttribute('weight',new THREE.Float32BufferAttribute(points.map(p=>p.weight),1));
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pixelRatio:{value:Math.min(globalThis.window?.devicePixelRatio||1,2)},alpha:{value:opacity},size:{value:size}},vertexShader:'attribute float weight;uniform float pixelRatio;uniform float size;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);a=weight;gl_PointSize=size*pixelRatio;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float alpha;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(.78,.84,.80,alpha*a*(1.-smoothstep(.45,1.,d)));}'});
  return new THREE.Points(geometry,material);
 }
 const geographicPoints=pointCloud(points,3.207,.8,1.5);globe.add(geographicPoints);
 const atlasAtmosphere=pointCloud(atmosphericStipple(),3.2,.32,1.6);globe.add(atlasAtmosphere);
 const coastlines=new THREE.Group();globe.add(coastlines);
 for(const ring of W)if(ring.length>3)coastlines.add(ink(ring.map(([lon,lat])=>T.spherical(lon,lat,3.207)),0xadb9b5,.09));
 const graticule=new THREE.Group();globe.add(graticule);
 for(let lat=-60;lat<=60;lat+=30){const pts=[];for(let lon=-180;lon<=180;lon+=3)pts.push(T.spherical(lon,lat,3.211));graticule.add(ink(pts,0x8d9d99,.12));}
 for(let lon=-180;lon<180;lon+=30){const pts=[];for(let lat=-90;lat<=90;lat+=3)pts.push(T.spherical(lon,lat,3.211));graticule.add(ink(pts,0x8d9d99,.08));}
 const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(3.224,96,64),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,vertexShader:'varying vec3 n;varying vec3 e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 e;void main(){float rim=pow(1.-abs(dot(normalize(n),normalize(e))),5.);gl_FragColor=vec4(.52,.61,.61,rim*.09);}'}));globe.add(atmosphere);
 const network=new THREE.Group();globe.add(network);const shape=new THREE.SphereGeometry(.024,12,10),markers=[];
 for(const p of A.records){const dot=new THREE.Mesh(shape,new THREE.MeshBasicMaterial({color:0x7b8b87,toneMapped:false}));dot.position.set(...T.spherical(p.lon,p.lat,3.232));dot.userData.id=p.id;globe.add(dot);markers.push(dot);}
 return{globe,earth,network,markers,atlasMaskCanvas:mask,atlasCoastlines:coastlines,atlasGraticule:graticule,geographicPoints,atlasAtmosphere};
}
export function updateAtlasSelection(engine,T,A){
 const state=engine.state;if(!state||!engine.markers)return;const places=atlasPlaces(state.thread,A),selected=new Map(places.map(p=>[p.id,p]));
 for(const dot of engine.markers){const p=A.records.find(p=>p.id===dot.userData.id),kept=selected.get(p.id),visible=!state.atlasGroup||state.atlasGroup==='all'||p.archive_group===state.atlasGroup||!!kept;
  dot.material.transparent=true;dot.material.opacity=visible?1:.18;dot.material.color.set(kept?.colour||ATLAS_AVAILABLE_INK.fill);dot.scale.setScalar(kept?1.65:1);
  // The atlas overlay replaces perspective-sized dots, avoiding duplicate pins at close zoom.
  dot.visible=!(engine.atlasOverlayContext&&state.view==='atlas');
 }
 const key=state.thread.join('|');if(engine.atlasThreadKey!==key){engine.atlasThreadKey=key;
  for(const child of [...engine.network.children]){engine.network.remove(child);child.geometry?.dispose();child.material?.dispose();}
  for(let i=1;i<places.length;i++){const points=atlasArc(T,places[i-1],places[i]),geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),colours=[];
   const a=new THREE.Color(places[i-1].colour),b=new THREE.Color(places[i].colour);points.forEach((p,j)=>{const c=a.clone().lerp(b,j/(points.length-1));colours.push(c.r,c.g,c.b);});geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
   const curve=new THREE.Line(geometry,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.72,depthWrite:false,toneMapped:false}));curve.userData.scope='VISITOR_COMPOSED_RELATION_NOT_FLOW';engine.network.add(curve);
  }
 }
 return places;
}
export function placeAtlasLabels(marks,width,height){
 const placed=[],radius=11,margin=15;
 for(const p of marks){let best=null;
  for(const [dx,dy]of [[16,-16],[-16,-16],[18,18],[-18,18],[36,-26],[-36,-26],[38,28],[-38,28],[0,-48],[0,48],[62,0],[-62,0]]){
   const x=Math.max(margin,Math.min(width-margin,p.x+dx)),y=Math.max(margin,Math.min(height-margin,p.y+dy));
   const overlap=placed.reduce((n,q)=>n+Math.max(0,27-Math.hypot(q.labelX-x,q.labelY-y)),0),score=overlap*100+Math.hypot(x-p.x,y-p.y);
   if(!best||score<best.score)best={labelX:x,labelY:y,score};
  }placed.push({...p,...best,radius});
 }return placed;
}
export function paintAtlasLabels(c,width,height,marks,{available=[],mobile=false,hovered=null,focusIds=null,names=false,focusId=null,previous=[]}={}){
 c.clearRect(0,0,width,height);const chosen=new Set(marks.map(p=>p.id));
 const emphasis=focusIds?new Set(focusIds):null;
 for(const p of available)if(!chosen.has(p.id))paintAvailableAtlasMarker(c,p,{mobile,hovered:p.id===hovered,emphasized:emphasis?.has(p.id),opacity:emphasis&&!emphasis.has(p.id)?.5:1});
 if(names)return paintAtlasNames(c,placeAtlasNames(c,marks,width,Math.max(80,height-(mobile?56:0)),{mobile,focusId,previous,obstacles:available.length?available:marks}),{focused:focusId});
 const placed=placeAtlasLabels(marks,width,height);c.font='12px Manrope, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
 for(const p of placed){c.strokeStyle=p.colour;c.globalAlpha=.72;c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.labelX,p.labelY);c.stroke();c.globalAlpha=1;
  c.fillStyle=p.colour;c.beginPath();c.arc(p.x,p.y,3,0,Math.PI*2);c.fill();c.fillStyle='#101616';c.beginPath();c.arc(p.labelX,p.labelY,p.radius,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=p.colour;c.fillText(String(p.ordinal),p.labelX,p.labelY+.5);
 }c.textBaseline='alphabetic';c.textAlign='left';return placed;
}

// Software compatibility view: the same Natural Earth mask and locator coordinates.
export function paintSoftwareGlobe(c,width,height,{T,A,state,yaw=0,pitch=.15,zoom=1,mask,surface,drawMarkers=true,mobile=width<600}){
 c.clearRect(0,0,width,height);
 const radius=Math.min(width*.43,height*.44)*zoom,cx=width/2,cy=height/2,cp=Math.cos(pitch),sp=Math.sin(pitch);
 const project=xyz=>{const [x,y,z]=xyz,xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=-x*Math.sin(yaw)+z*Math.cos(yaw),yy=y*cp-zz*sp,depth=y*sp+zz*cp;return{x:cx+xx*radius,y:cy-yy*radius,z:depth};};
 paintPointEarth(c,{points:geographicStipple(mask),atmosphere:atmosphericStipple(),project,cx,cy,radius});
 function path(points,colour,alpha){c.strokeStyle=colour;c.globalAlpha=alpha;c.lineWidth=1;c.beginPath();let pen=false;for(const xyz of points){const p=project(xyz);if(p.z<0){pen=false;continue;}if(pen)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);pen=true;}c.stroke();c.globalAlpha=1;}
 for(let lat=-60;lat<=60;lat+=30){const points=[];for(let lon=-180;lon<=180;lon+=3)points.push(T.spherical(lon,lat,1.001));path(points,'#a7b7b1',.12);}
 for(let lon=-180;lon<180;lon+=30){const points=[];for(let lat=-90;lat<=90;lat+=3)points.push(T.spherical(lon,lat,1.001));path(points,'#a7b7b1',.09);}
 const kept=atlasPlaces(state.thread,A),byId=new Map(kept.map(p=>[p.id,p]));for(let i=1;i<kept.length;i++)path(atlasArc(T,kept[i-1],kept[i],96,1.01),kept[i].colour,.8);
 const sites=[],labels=[];for(const p of visibleAtlasPlaces(state,A)){const q=project(T.spherical(p.lon,p.lat,1.01)),chosen=byId.get(p.id);if(q.z<=.05)continue;
  if(drawMarkers){if(chosen){c.fillStyle=chosen.colour;c.beginPath();c.arc(q.x,q.y,3,0,Math.PI*2);c.fill();}else paintAvailableAtlasMarker(c,q,{mobile});}
  sites.push({id:p.id,x:q.x,y:q.y});if(chosen)labels.push({...chosen,x:q.x,y:q.y});
 }return{sites,labels,radius};
}
