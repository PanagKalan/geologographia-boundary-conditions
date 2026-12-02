import * as THREE from 'three';
import './spatial-stage.mjs';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildCutLandscape,buildCountermap,addReferenceFilaments,relief,seam} from './landscape.mjs';
import {ATLAS_TEXTURE} from './atlas-material.mjs';
import {composition,CarbonStream,EchoField,softPointTexture} from './exhibition-effects.mjs';
import {buildVisitorWitness} from './visitor-witness.mjs';
import {frameViewport} from './frame-viewport.mjs';
import {referenceFraming} from './reference-framing.mjs';
import {Line2} from 'three/addons/lines/Line2.js';
import {LineGeometry} from 'three/addons/lines/LineGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';

const T=window.GG_THEATRE,A=window.GG_CONTEXT_ATLAS,R=window.GG_REFERENCE,W=window.GG_WORLD,C=window.GG_SCORE,M=window.GG_ML;
const ML_DATA=(()=>{try{return M.validate(window.GG_ML_DATA,window.GG_EVIDENCE);}catch{return null;}})();
const v=p=>new THREE.Vector3(...p),white=0xe7ecef,gray=0x707d85,black=0x050607;
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function line(points,color=white,opacity=.4,dash=null){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>Array.isArray(p)?v(p):p));const m=dash?new THREE.LineDashedMaterial({color,transparent:true,opacity,dashSize:dash[0],gapSize:dash[1],depthWrite:false}):new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});const l=new THREE.Line(g,m);if(dash)l.computeLineDistances();return l;}
function textSprite(text,size=1.4){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,768,128);ctx.font='28px Arial';ctx.fillStyle='#b9c7cf';ctx.fillText(text,12,72);const tex=new THREE.CanvasTexture(canvas),s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false}));s.scale.set(size*6,size,1);return s;}
function disposeGroup(g){for(const x of [...g.children]){g.remove(x);x.traverse(n=>{n.geometry?.dispose();if(n.material){for(const m of (Array.isArray(n.material)?n.material:[n.material])){m.map?.dispose();m.dispose();}}});}}

export class Experience{
 constructor(gl,fallback,onSelect,onLayer=()=>{},onTrace=()=>{}){
  this.gl=gl;this.fallback=fallback;this.onSelect=onSelect;this.onLayer=onLayer;this.onTrace=onTrace;this.state=null;this.frame=null;this.yaw=0;this.pitch=.15;this.fallbackZoom=1;this.key='';this.threadKey='';this.markers=[];this.cut=0;this.cutGoal=0;this.pointer={x:0,y:0};this.dirty=true;this.width=800;this.height=500;
  try{this.renderer=new THREE.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'default'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<761?1.3:1.7));this.renderer.setClearColor(black);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;
   this.scene=new THREE.Scene();this.scene.background=new THREE.Color(black);this.scene.fog=new THREE.FogExp2(black,.013);this.camera=new THREE.PerspectiveCamera(42,1,.1,150);this.camera.position.set(0,2,11);
   this.controls=new OrbitControls(this.camera,gl);this.controls.enablePan=false;this.controls.enableDamping=false;this.controls.minDistance=6;this.controls.maxDistance=32;this.controls.addEventListener('change',()=>this.dirty=true);
   this.scene.add(new THREE.HemisphereLight(0xe5ebf0,0x11181e,.95));const key=new THREE.DirectionalLight(0xffffff,2.0);key.position.set(-6,8,8);this.scene.add(key);const rim=new THREE.DirectionalLight(0xb8c2ca,1.0);rim.position.set(5,-1,-5);this.scene.add(rim);
   this.buildGlobe();this.buildReference();this.buildLandscapes();this.graph=new THREE.Group();this.scene.add(this.graph);this.kind='V16 / PERFORMED LANDSCAPE';try{this.pipeline=composition(this.renderer,this.scene,this.camera);}catch(error){this.pipeline=null;}
   gl.addEventListener('webglcontextlost',e=>{e.preventDefault();this.useFallback();});
  }catch(error){this.useFallback();}
  this.resize();const resizeObserver=new ResizeObserver(()=>this.resize());resizeObserver.observe(document.getElementById('stage'));resizeObserver.observe(document.getElementById('work-art-slot'));
  for(const canvas of [gl,fallback]){
   canvas.addEventListener('pointerdown',e=>{this.cameraTransition=null;this.drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,progress:this.state?.traceProgress||0,moved:false};canvas.setPointerCapture(e.pointerId);});
   canvas.addEventListener('pointermove',e=>{if(this.state?.view==='prologue'){const b=canvas.getBoundingClientRect();this.pointer={x:((e.clientX-b.left)/b.width-.5),y:((e.clientY-b.top)/b.height-.5)};this.dirty=true;}if(!this.drag)return;const dx=e.clientX-this.drag.lastX,dy=e.clientY-this.drag.lastY;this.drag.moved ||= Math.hypot(e.clientX-this.drag.x,e.clientY-this.drag.y)>5;if(this.state?.view==='sleipner'&&this.state.mode==='trace'){this.onTrace(Math.max(0,Math.min(1,this.drag.progress+(e.clientY-this.drag.y)/(this.height*.6))));}else if(!this.renderer){this.yaw-=dx*.008;this.pitch=Math.max(-1.2,Math.min(1.2,this.pitch+dy*.006));this.dirty=true;}this.drag.lastX=e.clientX;this.drag.lastY=e.clientY;});
   canvas.addEventListener('pointerup',e=>{if(this.drag&&!this.drag.moved){if(this.state?.view==='atlas')this.pick(e);else if(this.state?.view==='sleipner'&&this.state.mode!=='predict')this.pickLayer(e);}this.drag=null;});
   canvas.addEventListener('pointercancel',()=>this.drag=null);
   canvas.addEventListener('wheel',e=>{e.preventDefault();if(!this.renderer)this.zoom(e.deltaY<0?1.1:1/1.1);},{passive:false});
  }
 }
 useFallback(){this.controls?.dispose();this.pipeline?.dispose();this.pipeline=null;this.renderer?.dispose();this.renderer=null;this.gl.hidden=true;this.fallback.hidden=false;this.ctx=this.fallback.getContext('2d');this.prepareSoftwareAtlas();this.kind='V16 / CANVAS COMPATIBILITY';this.dirty=true;const status=document.getElementById('renderer-status');if(status)status.textContent=this.kind;}
 prepareSoftwareAtlas(){
  if(this.softwareAtlas||typeof Image==='undefined')return;
  const image=new Image();image.onload=()=>{
   try{const map=document.createElement('canvas');map.width=image.naturalWidth;map.height=image.naturalHeight;const c=map.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
    const surface=document.createElement('canvas');surface.width=400;surface.height=400;
    this.softwareAtlas={pixels:c.getImageData(0,0,map.width,map.height).data,width:map.width,height:map.height,surface,key:''};this.dirty=true;
   }catch(error){/* Natural Earth vector fallback stays available. */}
  };image.src=ATLAS_TEXTURE;
 }
 drawSoftwareAtlas(cx,cy,r){
  const a=this.softwareAtlas;if(!a)return;
  const key=[this.yaw.toFixed(4),this.pitch.toFixed(4)].join('/');
  if(a.key!==key){
   const n=a.surface.width,ctx=a.surface.getContext('2d'),out=ctx.createImageData(n,n),cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const nx=(x+.5-n*.5)/(n*.5),ny=(n*.5-y-.5)/(n*.5),rr=nx*nx+ny*ny;if(rr>1)continue;
    const nz=Math.sqrt(1-rr),east=-sp*ny+cp*nz,north=cp*ny+sp*nz,lon=Math.atan2(nx,east)-this.yaw,lat=Math.asin(Math.max(-1,Math.min(1,north)));
    const sx=((Math.floor((lon+Math.PI)/(Math.PI*2)*a.width)%a.width)+a.width)%a.width,sy=Math.max(0,Math.min(a.height-1,Math.floor((.5-lat/Math.PI)*a.height))),src=(sy*a.width+sx)*4,dst=(y*n+x)*4;
    const light=.28+.8*Math.max(0,-.32*nx+.42*ny+.85*nz),limb=Math.pow(1-nz,3);
    for(let k=0;k<3;k++)out.data[dst+k]=Math.min(255,a.pixels[src+k]*light+[24,58,85][k]*limb);out.data[dst+3]=255;
   }
   ctx.putImageData(out,0,0);a.key=key;
  }
  this.ctx.drawImage(a.surface,cx-r,cy-r,r*2,r*2);
 }
 buildGlobe(){
  this.globe=new THREE.Group();this.scene.add(this.globe);const map=document.createElement('canvas');map.width=2048;map.height=1024;const c=map.getContext('2d');c.fillStyle='#080c0f';c.fillRect(0,0,2048,1024);c.fillStyle='#75818a';c.strokeStyle='#aebcc4';c.lineWidth=.9;
  for(const ring of W){if(ring.length<4||Math.max(...ring.map(p=>p[0]))-Math.min(...ring.map(p=>p[0]))>210)continue;c.beginPath();for(let i=0;i<ring.length;i++){const x=(ring[i][0]+180)/360*2048,y=(90-ring[i][1])/180*1024;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();c.stroke();}
  // Preserve SphereGeometry's seam; rotate the mesh to align standard UVs
  // with spherical() locators. Rewriting UVs per vertex would cross the seam.
  const texture=new THREE.CanvasTexture(map);texture.colorSpace=THREE.SRGBColorSpace;
  const geo=new THREE.SphereGeometry(3.2,96,64);
  const earthMaterial=new THREE.ShaderMaterial({uniforms:{map:{value:texture}},vertexShader:'varying vec2 uvMap;varying vec3 n;varying vec3 eye;void main(){uvMap=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);eye=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:`uniform sampler2D map;varying vec2 uvMap;varying vec3 n;varying vec3 eye;
  void main(){vec3 normal=normalize(n);float day=max(0.,dot(normal,normalize(vec3(-.32,.42,.85))));vec3 material=texture2D(map,uvMap).rgb;float limb=pow(1.-max(0.,dot(normal,normalize(eye))),3.);gl_FragColor=vec4(material*(.20+.65*day)+vec3(.025,.055,.075)*limb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});this.earth=new THREE.Mesh(geo,earthMaterial);this.earth.rotation.y=-Math.PI/2;this.globe.add(this.earth);
  if(typeof Image!=='undefined')new THREE.TextureLoader().load(ATLAS_TEXTURE,t=>{t.colorSpace=THREE.SRGBColorSpace;this.earth.material.uniforms.map.value=t;this.earth.material.needsUpdate=true;this.dirty=true;});
  const aura=new THREE.Mesh(new THREE.SphereGeometry(3.34,64,40),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 n;varying vec3 e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 e;void main(){float a=pow(1.-abs(dot(normalize(n),normalize(e))),3.);gl_FragColor=vec4(.42,.68,.83,a*.22);}' }));this.globe.add(aura);
  for(const tilt of [.28,-.45]){const pts=[];for(let i=0;i<=240;i++){const a=i/240*Math.PI*2;pts.push([Math.cos(a)*3.85,Math.sin(a)*Math.sin(tilt)*3.85,Math.sin(a)*Math.cos(tilt)*3.85]);}this.globe.add(line(pts,0xadd3de,.065));}
  for(let lat=-60;lat<=60;lat+=30){const p=[];for(let lon=-180;lon<=180;lon+=3)p.push(T.spherical(lon,lat,3.215));this.globe.add(line(p,0xa7b7c0,.035));}
  for(let lon=-180;lon<180;lon+=30){const p=[];for(let lat=-90;lat<=90;lat+=3)p.push(T.spherical(lon,lat,3.215));this.globe.add(line(p,0xa7b7c0,.035));}
  this.network=new THREE.Group();this.globe.add(this.network);
  const shape=new THREE.SphereGeometry(.04,10,8),haloCanvas=document.createElement('canvas');haloCanvas.width=64;haloCanvas.height=64;const hc=haloCanvas.getContext('2d'),gradient=hc.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'#d8fbff');gradient.addColorStop(.16,'#badbeeb0');gradient.addColorStop(1,'#badbee00');hc.fillStyle=gradient;hc.fillRect(0,0,64,64);const markerTexture=new THREE.CanvasTexture(haloCanvas);
  for(const p of A.records){const m=new THREE.MeshBasicMaterial({color:A.curated[p.id]?0xf4f6f7:0x919ba1});const dot=new THREE.Mesh(shape,m);dot.position.copy(v(T.spherical(p.lon,p.lat,3.24)));dot.userData.id=p.id;this.globe.add(dot);this.markers.push(dot);const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:markerTexture,transparent:true,opacity:.48,depthWrite:false,blending:THREE.AdditiveBlending}));glow.position.copy(dot.position);glow.scale.set(.3,.3,1);this.globe.add(glow);dot.userData.glow=glow;}

 }
 buildReference(){
  this.reference=new THREE.Group();this.scene.add(this.reference);this.layers=[];this.outlineInks=[];
  for(const layer of R.layers){const g=new THREE.Group();g.userData.layerIndex=this.layers.length;this.reference.add(g);const center=[],inks=[];
   for(const ring of layer.rings){const exact=ring.map(([x,z])=>T.referencePoint(x,z,layer.mean_depth_m_bsl));g.add(line(exact,white,.72));
    for(const off of [-.027,.027])g.add(line(ring.map(([x,z])=>T.referencePoint(x,z,layer.mean_depth_m_bsl,off)),gray,.16));
    for(let j=0;j<exact.length;j+=5)center.push(...exact[j]);
    const ink=new Line2(new LineGeometry().setPositions(exact.flat()),new LineMaterial({color:0xf4f2e8,linewidth:2,transparent:true,opacity:1,depthWrite:false}));ink.userData.scope='SCREEN_SPACE_REFERENCE_STROKE_NOT_THICKNESS';ink.visible=false;inks.push(ink);this.outlineInks.push(ink);
   }
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(center,3));g.add(new THREE.Points(geom,new THREE.PointsMaterial({color:0xe8edf0,size:.025,transparent:true,opacity:.7,depthWrite:false})));g.add(...inks);this.layers.push(g);
  }
  this.referenceAxis=new THREE.Group();this.reference.add(this.referenceAxis);const axis=line([[-4,-2.5,-4.8],[-4,1.9,-4.8]],gray,.5);this.referenceAxis.add(axis);
  for(const d of [800,900,1000]){const y=(900-d)/1000*18;this.referenceAxis.add(line([[-4.12,y,-4.8],[-3.88,y,-4.8]],white,.5));const t=textSprite(d+' m BSL',.35);t.position.set(-3.25,y,-4.8);this.referenceAxis.add(t);}
  const scan=rng(1996),points=[];for(let i=0;i<500;i++){points.push((scan()-.5)*12,(scan()-.5)*6,(scan()-.5)*11);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));this.witness=new THREE.Points(g,new THREE.PointsMaterial({color:0xbac7ce,size:.013,transparent:true,opacity:.14,depthWrite:false}));this.reference.add(this.witness);addReferenceFilaments(this.layers,R.layers);this.layerPickables=[];this.layers.forEach((g,i)=>g.traverse(o=>{if(o.isLine||o.isPoints||o.isLine2){o.userData.layerIndex=i;this.layerPickables.push(o);}}));this.echo=new EchoField(R.layers,T.referencePoint);this.scene.add(this.echo.root);
 }
 buildLandscapes(){
  this.landscape=buildCutLandscape();this.terrain=this.landscape.root;this.scene.add(this.terrain);
  this.machines=buildCountermap();this.scene.add(this.machines);
  this.attentionField=buildVisitorWitness(line,textSprite);this.scene.add(this.attentionField.root);
  this.negative=buildCountermap();this.negative.rotation.z=.34;this.negative.rotation.x=.28;this.scene.add(this.negative);
  this.chain=new THREE.Group();this.scene.add(this.chain);
  const strata=[];
  for(let band=0;band<64;band++)for(let i=0;i<130;i++)for(const k of [i,i+1]){
   const x=k/130*12-4.8,z=-4.6+band/63*9.2,y=-1.7+Math.sin(x*.33+z*.2)*.22-band*.015;
   strata.push(x,y,z);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(strata,3));this.chain.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xcdd4d5,transparent:true,opacity:.045,depthWrite:false})));
  for(let side of [-1,1])for(let band=0;band<12;band++){
   const pts=[];for(let i=0;i<=96;i++){const x=i/96*11-4.8;pts.push([x,3.5+Math.sin(x*.3+band*.14)*.11+band*.028,side*(4.3+band*.045)]);}this.chain.add(line(pts,white,.12));
  }
  this.tracePath=new THREE.CatmullRomCurve3([v([-4.8,3.6,0]),v([-2.4,3.6,0]),v([-.8,2.6,0]),v([-.35,1.2,0]),v([-.35,-1.9,0]),v([.5,-2.35,1])]);
  this.chain.add(line(this.tracePath.getPoints(180),white,.30));
  for(let off of [-.09,.09])this.chain.add(line(this.tracePath.getPoints(180).map(p=>p.clone().add(v([off,0,off]))),0xbad0d8,.2));
  this.carbonStream=new CarbonStream(this.tracePath);this.chain.add(this.carbonStream.root);
  for(const [text,p]of [['SEPARATE CO₂',[-4.9,3.9,0]],['SCHEMATIC CONDUIT',[-.6,.7,0]]]){const label=textSprite(text,.21);label.position.copy(v(p));this.chain.add(label);}
  const scan=rng(911),points=[];for(let i=0;i<1600;i++)points.push((scan()-.5)*38,(scan()-.5)*18,(scan()-.5)*32);const dust=new THREE.BufferGeometry();dust.setAttribute('position',new THREE.Float32BufferAttribute(points,3));this.dust=new THREE.Points(dust,new THREE.PointsMaterial({color:0xc2ccd2,size:.012,map:softPointTexture(),transparent:true,opacity:.10,depthWrite:false}));this.scene.add(this.dust);
 }

 resize(){const stage=document.getElementById('stage').getBoundingClientRect(),slot=document.getElementById('work-art-slot').getBoundingClientRect(),b=frameViewport(stage,slot,this.state?.view,window.innerWidth,this.state?.mode),field=document.getElementById('visual-field'),key=[b.left,b.top,b.width,b.height].join('|');if(this.viewportKey===key)return;this.cameraTransition=null;Object.assign(field.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});const toolbar=document.getElementById('camera-controls');if(toolbar){const fitted=this.state?.view==='sleipner'&&(window.innerWidth<=760||this.state?.mode==='slice');toolbar.style.top=fitted?Math.max(b.top,b.top+b.height-42)+'px':'';toolbar.style.bottom=fitted?'auto':'';toolbar.style.left=this.state?.view==='sleipner'&&this.state?.mode==='slice'&&window.innerWidth>760?(b.left+b.width/2)+'px':'';}this.width=b.width;this.height=b.height;for(const ink of this.outlineInks||[])ink.material.resolution.set(b.width,b.height);this.viewportKey=[b.left,b.top,b.width,b.height].join('|');if(this.renderer){this.renderer.setSize(this.width,this.height,false);this.pipeline?.resize(this.width,this.height);this.camera.aspect=this.width/this.height;this.camera.updateProjectionMatrix();if(this.state)this.fit();}else{const d=Math.min(window.devicePixelRatio||1,1.5);this.fallback.width=this.width*d;this.fallback.height=this.height*d;this.ctx?.setTransform(d,0,0,d,0,0);}this.dirty=true;}
 update(state,family,reduced){
  const old=this.state;this.state=state;this.family=family;this.reduced=reduced;if(reduced&&this.cameraTransition){this.camera.position.copy(this.cameraTransition.goal);this.controls.target.copy(this.cameraTransition.goalTarget);this.cameraTransition=null;this.controls.update();}this.dirty=true;if(this.gl)this.resize();if(!this.renderer)return;
  const key=[state.view,state.view==='prologue'?state.chapter:state.mode,state.projection].join('|');
  if(key!==this.key){const position=this.camera.position.clone(),target=this.controls.target.clone();this.key=key;this.fit();if(old&&!reduced){this.cameraTransition={position,target,goal:this.camera.position.clone(),goalTarget:this.controls.target.clone(),start:null};this.camera.position.copy(position);this.controls.target.copy(target);this.controls.update();}}
  const isStory=state.view==='prologue',ch=T.storyScene(state.chapter),isWork=state.view==='sleipner';
  this.globe.visible=state.view==='atlas'||isStory&&ch===6;this.globe.position.set(isStory?2.4:0,isStory?.1:0,0);
  this.terrain.visible=isStory&&(ch===0||ch===1);this.cutGoal=isStory&&ch===1?2.6:.05;
  if(reduced){this.cut=this.cutGoal;this.landscape.setCut(this.cut);}
  if(this.attentionField){this.attentionField.root.visible=isStory&&(ch===2||ch===3);this.attentionField.setAttention(state.attention);}
  this.machines.visible=isStory&&ch===2;this.negative.visible=isStory&&ch===3;
  this.chain.visible=isStory&&ch===4||isWork&&state.mode==='trace';
  this.reference.visible=isStory&&ch===5||isWork&&(state.mode==='slice'||state.mode==='trace');
  this.graph.visible=isWork&&state.mode==='predict';
  if(this.chain.visible)this.carbonStream.update(isStory?.7:state.traceProgress,0);this.echo.root.visible=this.reference.visible;this.dust.visible=state.view!=='atlas'&&!(isWork&&state.mode==='slice');if(this.referenceAxis)this.referenceAxis.visible=!(isWork&&state.mode==='slice');if(this.witness)this.witness.visible=!(isWork&&state.mode==='slice');this.pipeline?.setView(state.view,state.mode);
  const revealed=new Set(T.revealedLayers(R.layers,isStory?1:state.traceProgress));
  this.layers.forEach((g,i)=>g.traverse(o=>{if(o.material){const slice=isWork&&state.mode==='slice',selected=i===state.layer;if(o.isLine2){o.visible=slice;o.material.linewidth=selected?2.1:.8;o.material.opacity=selected?1:.13;}else{o.visible=!slice||o.isPoints&&selected;const factor=isWork&&state.mode==='trace'?(revealed.has(i)?1:.07):slice?(selected?.5:.09):.8;o.material.userData.baseOpacity??=o.material.opacity;o.material.opacity=o.material.userData.baseOpacity*factor;}}}));
  const order=T.depthOrder(R.layers),index=(isStory?1:state.traceProgress)*(order.length-1),lower=Math.floor(index),upper=Math.min(order.length-1,lower+1),aDepth=R.layers[order[lower]].mean_depth_m_bsl,bDepth=R.layers[order[upper]].mean_depth_m_bsl,depth=isWork&&state.mode==='slice'?R.layers[state.layer].mean_depth_m_bsl:aDepth+(bDepth-aDepth)*(index-lower);this.scanY=T.referencePoint(0,0,depth)[1];this.echoIntensity=isWork&&state.mode==='slice'?.14:isWork?.9:.5;this.echo.update(this.scanY,0,this.echoIntensity);
  const tk=state.thread.join('|');if(tk!==this.threadKey){this.threadKey=tk;disposeGroup(this.network);for(const e of T.edges(state.thread)){const a=A.records.find(p=>p.id===e.from),b=A.records.find(p=>p.id===e.to);this.network.add(line(T.greatCircle(a,b),white,.74,[.05,.025]));}}
  this.markers.forEach(m=>{const record=A.records.find(p=>p.id===m.userData.id),inSection=state.atlasGroup==='all'||!state.atlasGroup||record.archive_group===state.atlasGroup;m.material.transparent=true;m.material.opacity=inSection?1:.13;if(m.userData.glow)m.userData.glow.material.opacity=inSection?.34:.025;const yes=m.userData.id===state.selected,inThread=state.thread.includes(m.userData.id);m.scale.setScalar(yes?2.1:inThread?1.5:1);m.material.color.setHex(yes?0xffffff:inThread?0xd7e1e7:A.curated[m.userData.id]?0xa9b7c0:0x59666e);});
  if(this.graph.visible){const ensemble=window.innerWidth>760||!state.committed,graphKey=family?.id+'|'+(state.mlLens||'mean')+'|'+ensemble;if(this.graphFamily!==graphKey){this.graphFamily=graphKey;this.makeGraph(family,state.mlLens||'mean',ensemble);}this.graph.position.y=0;for(const l of this.graphLines||[])l.geometry.setDrawRange(0,l.userData.segmentEndTimes.filter(t=>t<=state.t).length*2);for(let i=0;i<(this.graphDots||[]).length;i++){const value=M.valueAt(this.graphCurves[i],state.t);this.graphDots[i].visible=Number.isFinite(value);if(this.graphDots[i].visible)this.graphDots[i].position.set(state.t/86400*12-6,this.graphY(value),0);}}
  this.controls.enabled=state.view!=='prologue'&&!(isWork&&['trace','predict'].includes(state.mode))&&!state.voidReason;
 }
 graphY(value){return M.transform(value)/this.graphAxisMax*6-2.5;}
 modelFamilies(){const e=window.GG_EVIDENCE,p=C.validateExhibitionTrace(e.exhibition_trace,e);return e.families.map(f=>C.family(e,f.profile,f.rate,p));}
 makeGraph(family,lens='mean',ensemble=true){
  disposeGroup(this.graph);this.graphLines=[];this.graphDots=[];this.graphCurves=[];if(!family)return;
  this.graphAxisMax=M.axisMaximum(this.modelFamilies(),lens,ML_DATA);this.graphCurves=M.curves(family,lens,ML_DATA);if(ensemble)this.makeFamilyScore(family,lens);
  for(let x=-6;x<=6;x+=1.5)this.graph.add(line([[x,-2.5,0],[x,3.5,0]],gray,.09));for(let y=-2.5;y<=3.5;y+=1.5)this.graph.add(line([[-6,y,0],[6,y,0]],gray,.12));
  this.graphCurves.forEach(curve=>{
   const points=[],endTimes=[];for(let j=1;j<curve.frames.length;j++){const a=curve.frames[j-1],b=curve.frames[j];if(a.value===null||b.value===null)continue;for(const f of [a,b])points.push(v([f.t/86400*12-6,this.graphY(f.value),0]));endTimes.push(b.t);}
   const i=curve.pattern,dash=i===1?[.12,.08]:i===2?[.02,.07]:null,material=dash?new THREE.LineDashedMaterial({color:i===2?0x909fa8:white,transparent:true,opacity:i===2?.65:.95,dashSize:dash[0],gapSize:dash[1]}):new THREE.LineBasicMaterial({color:white,transparent:true,opacity:.95});
   const l=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),material);l.userData.segmentEndTimes=endTimes;l.userData.metric=curve.key;l.userData.axisMaximum=this.graphAxisMax;if(dash)l.computeLineDistances();this.graph.add(l);this.graphLines.push(l);const dot=new THREE.Mesh(new THREE.SphereGeometry(i===0?.045:.035,10,8),new THREE.MeshBasicMaterial({color:i===2?0x909fa8:0xf3f5f6}));this.graph.add(dot);this.graphDots.push(dot);
  });
  for(const [text,x]of [['0 h',-6],['12 h',0],['24 h',6]]){const tag=textSprite(text,.3);tag.position.set(x+.6,-2.95,0);this.graph.add(tag);}
  const metric={mean:'PV-weighted target mean',peak:'maximum target value',error:'PV-weighted target RMSE'}[lens];const tag=textSprite('log10(1 + 10^9 × '+metric+')',.31);tag.position.set(-2.2,4.15,0);this.graph.add(tag);
  for(const fraction of [0,.5,1]){const value=(10**(fraction*this.graphAxisMax)-1)/1e9,tick=textSprite(value===0?'0':value.toExponential(1),.22);tick.position.set(-6.65,fraction*6-2.5,0);this.graph.add(tick);}
 }

 fit(){
  this.referenceFocus=null;this.fallbackZoom=1;this.yaw=0;this.pitch=.17;if(!this.renderer){this.dirty=true;return;}
  const s=this.state,aspect=this.width/this.height,narrow=Math.max(1,1/aspect),mobile=aspect<.8;this.camera.up.set(0,1,0);this.controls.target.set(0,0,0);
  if(s?.view==='atlas')this.camera.position.set(1.4,3.2,Math.max(9.6,8.7*narrow));
  else if(s?.view==='sleipner'&&s.mode==='predict'){this.camera.position.set(0,3.9,window.innerWidth<=760?Math.max(14,13.5/aspect):Math.max(19,18.3/aspect));this.controls.target.set(0,.7,0);}
  else if(s?.view==='sleipner'&&s.mode==='slice'){this.fitReference();}
  else if(s?.view==='prologue'){
   const views=[[8,7.8,14,0,-.7,-3],[.8,-.7,7,0,-3.1,-2.5],[8,5.5,13,0,-.4,0],[0,9.6,13,0,-.6,0],[10,6,14,0,0,0],[8,4.5,11,0,0,0],[0,1,10.5,1.7,0,0]],p=views[T.storyScene(s.chapter||0)];
   this.camera.position.set(p[0]*(mobile?1.25:1),p[1]*(mobile?1.1:1),p[2]*(mobile?1.55:1));this.controls.target.set(p[3],p[4],p[5]);
  }else{const f=Math.max(1,.8/aspect);this.camera.position.set(7.2*f,4.2*f,10.5*f);this.controls.target.set(1.3,-.2,0);}
  this.controls.maxDistance=Math.max(45,this.camera.position.length()*1.3);this.controls.update();this.camera.lookAt(this.controls.target);this.dirty=true;
 }

 fitReference(selected=null){
  const frame=referenceFraming(R.layers,T.referencePoint,this.width/this.height,this.state?.projection||'cloud',selected);
  this.camera.position.copy(frame.position);this.camera.up.copy(frame.up);this.controls.target.copy(frame.target);this.controls.minDistance=Math.min(6,frame.distance*.35);this.controls.maxDistance=Math.max(45,frame.distance*2);this.referenceFocus=selected;return frame;
 }
 focusLayer(index){
  if(!Number.isInteger(index)||!R.layers[index])return;this.cameraTransition=null;
  if(this.renderer){this.fitReference(index);this.controls.update();this.camera.lookAt(this.controls.target);}else{this.referenceFocus=index;this.fallbackZoom=1;this.yaw=0;this.pitch=.17;}this.dirty=true;
 }
 orbit(dx,dy){this.cameraTransition=null;if(this.renderer){const p=this.camera.position.clone().sub(this.controls.target),s=new THREE.Spherical().setFromVector3(p);s.theta+=dx;s.phi=Math.max(.15,Math.min(Math.PI-.15,s.phi+dy));this.camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(this.controls.target));this.controls.update();}else{this.yaw+=dx;this.pitch=Math.max(-1.2,Math.min(1.2,this.pitch+dy));}this.dirty=true;}
 zoom(factor){this.cameraTransition=null;if(this.renderer){const offset=this.camera.position.clone().sub(this.controls.target);offset.multiplyScalar(1/factor);const reference=this.state?.view==='sleipner'&&this.state.mode==='slice',min=reference?this.controls.minDistance:6,max=reference?this.controls.maxDistance:32;offset.setLength(Math.max(min,Math.min(max,offset.length())));this.camera.position.copy(this.controls.target.clone().add(offset));this.controls.update();}else this.fallbackZoom=Math.max(.65,Math.min(2.2,this.fallbackZoom*factor));this.dirty=true;}
 focusSite(id){this.cameraTransition=null;const p=A.records.find(p=>p.id===id);if(!p)return;if(this.renderer){this.camera.up.set(0,1,0);this.controls.target.set(0,0,0);this.camera.position.copy(v(T.spherical(p.lon,p.lat,Math.max(10,9.4*this.height/this.width))));this.controls.update();}else{this.yaw=-p.lon*Math.PI/180;this.pitch=p.lat*Math.PI/180;}this.dirty=true;}
 pick(e){const b=e.target.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let points=[];
  if(this.renderer){const eye=this.camera.position.clone().normalize();for(const p of A.records){if(this.state?.atlasGroup&&this.state.atlasGroup!=='all'&&p.archive_group!==this.state.atlasGroup)continue;const a=v(T.spherical(p.lon,p.lat,3.25));if(a.clone().normalize().dot(eye)<=.05)continue;a.project(this.camera);points.push({id:p.id,x:(a.x*.5+.5)*this.width,y:(-.5*a.y+.5)*this.height});}}else points=this.screenSites||[];
  const hit=points.map(p=>({...p,d:Math.hypot(x-p.x,y-p.y)})).filter(p=>p.d<19).sort((a,b)=>a.d-b.d)[0];if(hit)this.onSelect(hit.id);
 }
 pickLayer(e){
  if(!this.renderer)return;const b=this.gl.getBoundingClientRect(),ray=new THREE.Raycaster();ray.params.Line.threshold=.12;ray.params.Line2={threshold:5};ray.params.Points.threshold=.075;ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),this.camera);
  const hit=ray.intersectObjects(this.layerPickables.filter(o=>o.visible),false)[0];if(hit)this.onLayer(hit.object.userData.layerIndex);
 }
 render(now){
  if(!this.state)return;
  if(this.renderer){
   if(!this.reduced){
    if(this.cameraTransition){const q=this.cameraTransition;q.start??=now;const t=Math.min(1,(now-q.start)/1400),a=t*t*(3-2*t);this.camera.position.lerpVectors(q.position,q.goal,a);this.controls.target.lerpVectors(q.target,q.goalTarget,a);this.controls.update();this.dirty=true;if(t===1)this.cameraTransition=null;}
    const delta=Math.min(.08,Math.max(.001,((now-this.lastRender)||16)/1000));this.lastRender=now;
    if(this.state.view==='prologue'){
     this.cut+=(this.cutGoal-this.cut)*Math.min(1,delta*2.6);this.landscape.setCut(this.cut);
     this.terrain.rotation.y=Math.sin(now/21000)*.018+(this.pointer?.x||0)*.035;
     this.machines.rotation.y=now*.000013;this.negative.rotation.y=-now*.000009;
     this.dust.rotation.y=now*.000004;this.dirty=true;
    }
   }else this.lastRender=now;
   if(!this.reduced&&!this.state.voidReason&&this.chain.visible){this.carbonStream.update(this.state.view==='prologue'?.7:this.state.traceProgress,now);this.dirty=true;}
   if(!this.reduced&&!this.state.voidReason&&this.echo.root.visible){this.echo.update(this.scanY,now,this.echoIntensity??.5);this.dirty=true;}
   if(this.dirty){if(this.pipeline){try{this.pipeline.render();}catch(error){this.pipeline.dispose();this.pipeline=null;this.renderer.render(this.scene,this.camera);}}else this.renderer.render(this.scene,this.camera);this.dirty=false;}
  }else if(this.dirty||!this.reduced&&this.state.view==='sleipner'&&this.state.mode==='trace'&&this.state.traceProgress>0){this.drawFallback(now);this.dirty=false;}
 }
 makeFamilyScore(selected,lens='mean'){
  this.modelFamilies().forEach((f,row)=>{
   const curve=M.curves(f,lens,ML_DATA)[lens==='error'?0:1],z=(row-4)*.51-1.9,points=[];
   for(let j=1;j<curve.frames.length;j++){const a=curve.frames[j-1],b=curve.frames[j];if(a.value===null||b.value===null)continue;for(const frame of [a,b])points.push(frame.t/86400*12-6,this.graphY(frame.value),z);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
   const ribbon=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xcbd7dc,transparent:true,opacity:f.id===selected.id?.55:.14,depthWrite:false}));
   ribbon.userData.family_id=f.id;ribbon.userData.metric=curve.key;ribbon.userData.coordinate_scope='PARAMETER_SPACE_NOT_GEOGRAPHY';this.graph.add(ribbon);
   const tag=textSprite(f.id+' / '+f.role,.17);tag.position.set(7,-2.3,z);this.graph.add(tag);
  });
 }

 drawFallback(now){
  const c=this.ctx,w=this.width,h=this.height,s=this.state;if(!c)return;c.clearRect(0,0,w,h);c.fillStyle='#050607';c.fillRect(0,0,w,h);const scale=Math.min(w*.29,h*.42)*this.fallbackZoom;
  const rotate=p=>{const a=this.yaw,b=this.pitch,x=p[0]*Math.cos(a)+p[2]*Math.sin(a),z=-p[0]*Math.sin(a)+p[2]*Math.cos(a),y=p[1]*Math.cos(b)-z*Math.sin(b),zz=p[1]*Math.sin(b)+z*Math.cos(b);return{x:w/2+x*scale,y:h/2-y*scale,z:zz};};
  const path=(points,alpha=.3,dash=[])=>{c.beginPath();c.strokeStyle=`rgba(222,232,238,${alpha})`;c.setLineDash(dash);for(let i=0;i<points.length;i++)i?c.lineTo(points[i].x,points[i].y):c.moveTo(points[i].x,points[i].y);c.stroke();c.setLineDash([]);};
  if(s.view==='atlas'||s.view==='prologue'&&T.storyScene(s.chapter)===6){
   const grad=c.createRadialGradient(w/2-scale*.35,h/2-scale*.35,scale*.04,w/2,h/2,scale);grad.addColorStop(0,'#667078');grad.addColorStop(.6,'#26353e');grad.addColorStop(1,'#0a1117');c.fillStyle=grad;c.beginPath();c.arc(w/2,h/2,scale,0,Math.PI*2);c.fill();c.strokeStyle='#9abcd1';c.stroke();this.drawSoftwareAtlas(w/2,h/2,scale);
   for(const ring of W){let a=[];for(const p of ring){const v=rotate(T.spherical(...p));if(v.z>=0)a.push(v);else{if(a.length>1)path(a,.45);a=[];}}if(a.length>1)path(a,.45);}
   for(const edge of T.edges(s.thread)){const a=A.records.find(p=>p.id===edge.from),b=A.records.find(p=>p.id===edge.to);let pts=[];for(const p of T.greatCircle(a,b,64,1.01)){const q=rotate(p);if(q.z>=0)pts.push(q);else{if(pts.length>1)path(pts,.65,[3,3]);pts=[];}}if(pts.length>1)path(pts,.65,[3,3]);}
   this.screenSites=[];for(const p of A.records){const q=rotate(T.spherical(p.lon,p.lat,1.01));if(q.z<0)continue;c.fillStyle=p.id===s.selected?'#fff':s.thread.includes(p.id)?'#d6e2e9':'#83929c';c.beginPath();c.arc(q.x,q.y,p.id===s.selected?4.5:2.3,0,Math.PI*2);c.fill();this.screenSites.push({id:p.id,x:q.x,y:q.y});}
  }else if(s.view==='sleipner'&&s.mode==='predict'){
   const lens=s.mlLens||'mean',left=w*(w<761?.10:.23),right=w*(w<761?.90:.73),top=h*(window.innerWidth<=760?.16:.29),bottom=h*(window.innerWidth<=760?.78:.65),axis=M.axisMaximum(this.modelFamilies(),lens,ML_DATA);c.strokeStyle='#66727a';c.globalAlpha=.2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(left+(right-left)*i/8,top);c.lineTo(left+(right-left)*i/8,bottom);c.stroke();}c.globalAlpha=1;
   if(this.family&&(window.innerWidth>760||!s.committed))for(const family of this.modelFamilies()){const curve=M.curves(family,lens,ML_DATA)[lens==='error'?0:1];let pts=[];for(const f of curve.frames){if(f.value===null){path(pts,.13);pts=[];continue;}pts.push({x:left+(right-left)*f.t/86400,y:bottom-M.transform(f.value)*(bottom-top)/axis});}path(pts,.13);}
   for(const curve of M.curves(this.family,lens,ML_DATA)){const alpha=curve.pattern===2?.5:.95,dash=curve.pattern===1?[6,4]:curve.pattern===2?[1,5]:[];let pts=[];for(const f of curve.frames.filter(f=>f.t<=s.t)){if(f.value===null){path(pts,alpha,dash);pts=[];continue;}pts.push({x:left+(right-left)*f.t/86400,y:bottom-M.transform(f.value)*(bottom-top)/axis});}path(pts,alpha,dash);}
   c.font='10px Arial';c.fillStyle='#a8b6bf';c.fillText('0 h',left,bottom+18);c.fillText('24 h',right-25,bottom+18);c.fillText('log10(1 + 10^9 × '+{mean:'target mean',peak:'target maximum',error:'weighted RMSE'}[lens]+')',left,top-12);
  }else if(s.view==='sleipner'&&s.mode==='slice'||s.view==='prologue'&&T.storyScene(s.chapter)===5){
   if(s.view==='sleipner'){
    const f=referenceFraming(R.layers,T.referencePoint,w/h,s.projection,this.referenceFocus??null),camera=new THREE.PerspectiveCamera(42,w/h,.1,150),offset=f.position.clone().sub(f.target),spherical=new THREE.Spherical().setFromVector3(offset);spherical.theta+=this.yaw;spherical.phi=Math.max(.0001,Math.min(Math.PI-.0001,spherical.phi+this.pitch-.17));spherical.radius/=this.fallbackZoom;camera.position.copy(new THREE.Vector3().setFromSpherical(spherical).add(f.target));camera.up.copy(f.up);camera.lookAt(f.target);camera.updateMatrixWorld();
    for(let i=0;i<R.layers.length;i++)for(const ring of R.layers[i].rings){const pts=ring.map(([x,z])=>{const p=new THREE.Vector3(...T.referencePoint(x,z,R.layers[i].mean_depth_m_bsl)).project(camera);return{x:(p.x+1)*w/2,y:(1-p.y)*h/2};});c.lineWidth=i===s.layer?2:.7;path(pts,i===s.layer?1:.16);}c.lineWidth=1;
   }else for(let i=0;i<R.layers.length;i++){const l=R.layers[i];for(const ring of l.rings){const pts=ring.map(([x,z])=>rotate(T.referencePoint(x,z,l.mean_depth_m_bsl).map(v=>v/5)));path(pts,.35);}}
  }else{
   const ch=s.view==='sleipner'?4:T.storyScene(s.chapter);
   const cut=ch===1?.28:.006;
   for(let sign of [-1,1]){
    for(let j=0;j<95;j++){const z=(j/94-.5)*2.5,pts=[];for(let i=0;i<=110;i++){const x=seam(z*10)/10+sign*(i/110*1.9+cut);const y=relief(x*10,z*10)/10;pts.push(rotate([x,y,z]));}path(pts,.12+j/700);}
    if(ch===1)for(let d=0;d<45;d++){const pts=[];for(let j=0;j<=100;j++){const z=(j/100-.5)*2.5,x=seam(z*10)/10+sign*cut;pts.push(rotate([x,relief(seam(z*10),z*10)/10-d*.012,z]));}path(pts,.23);}
   }

   if(s.view==='prologue'&&[2,3].includes(ch)){
    const origin=rotate([.64,.62,.28]);c.font='10px Arial';c.fillStyle='#e7e9df';c.fillText('YOUR VIEW',origin.x+7,origin.y-9);
    for(const [id,p]of [['energy',[.26,.14,-.5]],['labour',[.6,-.06,.06]],['residue',[-.1,-.28,-.26]]]){const end=rotate(p);path([origin,end],s.attention===id?.72:s.attention?.045:.09,[4,4]);if(s.attention===id){c.fillStyle='#d4dcd4';c.fillText(id.toUpperCase(),end.x+5,end.y+14);}}
   }

   if(ch===4){
    const progress=s.view==='prologue'?.7:s.traceProgress,revealed=new Set(T.revealedLayers(R.layers,progress));
    for(let i=0;i<R.layers.length;i++){const layer=R.layers[i];for(const ring of layer.rings)path(ring.map(([x,z])=>rotate(T.referencePoint(x,z,layer.mean_depth_m_bsl).map(v=>v/5))),revealed.has(i)?.72:.07);}
    for(let i=0;i<15;i++)path([rotate([-.2+i*.065,.40,-.5]),rotate([-.2+i*.065,-.55,-.5])],.07);
    const p=[[-1.0,.72,0],[-.6,.70,0],[-.1,.26,0],[-.08,-.45,0],[.12,-.47,.2]].map(rotate);path(p,.38);
    if(progress>0)for(let i=0;i<55;i++){const t=((i/55+(this.reduced?0:now*.00009))%1)*progress,k=Math.min(3,Math.floor(t*4)),f=t*4-k,q={x:p[k].x*(1-f)+p[k+1].x*f,y:p[k].y*(1-f)+p[k+1].y*f};
     for(const j of [-1,0,1]){c.fillStyle=j?'#9ec5cd':'#f4f0e2';c.beginPath();c.arc(q.x+j*2.7+Math.sin(i*3)*1.4,q.y+Math.cos(i*2.1)*1.6,j?1.2:1.6,0,Math.PI*2);c.fill();}}
    c.font='9px Arial';c.fillStyle='#b6c8cb';c.fillText('CO₂ / schematic passage',p[0].x,p[0].y-15);
   }
  }
 }
}
window.GG_SCENE={create:(gl,fallback,onSelect,onLayer,onTrace)=>new Experience(gl,fallback,onSelect,onLayer,onTrace)};
