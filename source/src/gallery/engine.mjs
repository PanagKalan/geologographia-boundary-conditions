import {referenceAnchors,paintReferenceLabels,compatibilityReferenceCamera,paintStorageNative} from './reference-labels.mjs';
import {installReferenceStudy,updateReferenceStudy,paintReferenceStudy,referenceStudyCamera} from './reference-study.mjs';
import {paintDescentCaptions,paintSectionLabels,descentIllustration} from './descent-illustration.mjs';
import {referenceStudy} from './reference-study.mjs';
import * as THREE from 'three';
import {Experience} from '../scene.mjs';
import {SpatialStage} from '../spatial-stage.mjs';
import {paintGround} from './ground.mjs';
import {imageViewport,globeDistance} from './framing.mjs';
import {apertureFractions,apertureGlobeDistance} from './desktop-layout.mjs';
import {referenceFraming} from '../reference-framing.mjs';
import {paintDesktopField} from './point-reading.mjs';
import {paintLayeredField} from './layered-field.mjs';
import {inkModels} from './drawing-ink.mjs';
import {paintPlanetaryStratum} from './planetary-stratum.mjs';
import {bindStorageGestures,mobileStorageView,storageCameraView} from './storage-gestures.mjs';
import {ccsSceneView,ccsHighlight,paintCcsTour,paintCcsLabels,CCS_WHOLE} from './ccs-tour.mjs';
import {plateZoom} from './plates.mjs';
import {makeClosureAfterlife,applyClosureTransparency,paintClosureOverlay} from './closure-afterlife.mjs';
import {makeOpeningModels,updateOpeningModels,openingStudyView,paintOpeningStudy,paintAuthoredGroup} from './opening-models.mjs';
import {nearestMark} from './exploration.mjs';
import {bindAtlasGestures,nearbyAtlasPlaces,mobileScenePixelRatio} from './atlas-touch.mjs';
import {AtlasDrift,atlasPlaces,projectAtlasPlaces,makeAtlasGlobe,updateAtlasSelection,paintAtlasLabels,paintSoftwareGlobe,atlasMask} from './atlas-design.mjs';
import {nearbyTargets,fieldMarkRadius,bindFieldTouch,bindFieldKeyboard} from './field-interaction.mjs';
import {installSculptureLight,finishLandscape,finishReference,renderResolution,bloomReading} from './render-direction.mjs';
import {configureAntialias,configureSectionShadows} from './render-quality.mjs';
import {hitAtlasInscription} from './atlas-inscriptions.mjs';

// Same registered geometry, original atlas material and authored cut landscape.
// A single measured image field replaces the preceding overlay composition.
export class GalleryEngine extends Experience{
 constructor(...args){
  super(...args);if(this.renderer){this.scene.background=null;this.renderer.setClearColor(0x000000,1);this.scene.fog=null;this.renderer.toneMappingExposure=1.05;this.sculptureLight=installSculptureLight(this.scene,this.renderer);finishLandscape(this.landscape);this.renderQuality=configureAntialias(this.renderer,this.pipeline?.composer,window.innerWidth);}this.storageGestureMode='rotate';this.storagePan={x:0,y:0};this.atlasDrift=new AtlasDrift();this.atlasPointers=new Set();
  this.referenceOverlay=document.getElementById('reference-labels');this.referenceOverlayContext=this.referenceOverlay?.getContext('2d');
  this.atlasOverlay=document.getElementById('atlas-labels');this.atlasOverlayContext=this.atlasOverlay?.getContext('2d');
  this.openingReveal=.7;this.inheritanceWithdrawal=0;
  this.openingPose={yaw:0,pitch:0,zoom:plateZoom('opening')};
  this.ccsPose={yaw:0,pitch:0,zoom:plateZoom('ccs')};
  this.openingGestures=bindStorageGestures(document.getElementById('opening-art-slot'),{
   enabled:()=>this.editionState?.route==='opening'&&[2,3,4].includes(this.editionState.score.chapter),mode:()=> 'rotate',
   orbit:(x,y)=>this.turnOpening(x,y),pan:()=>{},
   zoom:f=>this.zoomOpening(f),fit:()=>this.resetOpening()
  });
  const surface=document.getElementById('work-art-slot');
  this.atlasGestures=bindAtlasGestures(surface,{
   enabled:()=>window.innerWidth<1000&&this.state?.view==='atlas',
   orbit:(x,y)=>this.orbit(x,y),zoom:f=>this.zoom(f),fit:()=>this.fit(),
   pick:e=>this.pick(e),browse:()=>this.onAtlasBrowse?.(),
   onStart:id=>{this.cameraTransition=null;this.atlasPointers.add(id);this.atlasDrift.hold();},
   onEnd:id=>this.endAtlasPointer(id)
  });
  this.storageGestures=bindStorageGestures(surface,{
   enabled:()=>!!this.storageInteractiveActive,mode:()=>this.storageGestureMode,
   orbit:(x,y)=>this.orbit(x,y),pan:(x,y)=>this.panStorage(x,y),zoom:f=>this.zoom(f),fit:()=>this.fit(),
   onStart:()=>{this.cameraTransition=null;this.onViewInteraction?.();}
  });
  const endAtlasPointer=e=>this.endAtlasPointer(e.pointerId);
  window.addEventListener('pointerup',endAtlasPointer);window.addEventListener('pointercancel',endAtlasPointer);
  window.addEventListener('blur',()=>{this.atlasGestures?.reset();this.endAtlasPointer();});
  for(const canvas of [this.gl,this.fallback]){
   for(const type of ['wheel','keydown'])canvas.addEventListener(type,()=>this.atlasDrift.hold(900));
   canvas.addEventListener('pointerdown',e=>{this.probeDown={x:e.clientX,y:e.clientY};if(this.state?.view==='atlas'){this.atlasPointers.add(e.pointerId);this.atlasDrift.hold();}});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,endAtlasPointer);
   canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons===0)this.endAtlasPointer();if(this.atlasPointers.size)this.atlasDrift.hold(700);if(this.drag?.moved){this.atlasHoverId=null;this.onHover?.(null);return;}const hit=this.hoverAt(e);this.atlasHoverId=hit?.kind==='atlas'?hit.id:null;canvas.style.cursor=hit?'pointer':'';this.onHover?.(hit,e);});
   canvas.addEventListener('pointerleave',()=>{this.atlasHoverId=null;this.onHover?.(null);});
   canvas.addEventListener('pointerup',e=>{if(this.state?.mode==='predict'&&this.probeDown&&Math.hypot(e.clientX-this.probeDown.x,e.clientY-this.probeDown.y)<=5){const hit=this.hoverAt(e);if(hit?.kind==='trace')this.onScalarPick?.(hit);}this.probeDown=null;});
  }
 }
 useFallback(){this.sculptureLight?.dispose();this.sculptureLight=null;super.useFallback();}
 buildGlobe(){Object.assign(this,makeAtlasGlobe({T:window.GG_THEATRE,A:window.GG_CONTEXT_ATLAS,W:window.GG_WORLD}));this.scene.add(this.globe);}
 buildReference(){super.buildReference();this.referenceStudy=installReferenceStudy(this,window.GG_REFERENCE,window.GG_THEATRE);if(this.renderer&&this.referenceStudy?.descent)inkModels(this.referenceStudy.descent.root);}
 prepareSoftwareAtlas(){/* The compatibility view uses the same clean Natural Earth mask. */}
 endAtlasPointer(id){
  const had=this.atlasPointers?.size;if(id===undefined)this.atlasPointers?.clear();else this.atlasPointers?.delete(id);
  if(!this.atlasPointers?.size&&this.state?.view==='atlas'){this.drag=null;if(had)this.atlasDrift.hold(700);}
 }
 setAtlasMotion(enabled){if(this.atlasDrift){const was=this.atlasDrift.enabled;this.atlasDrift.enabled=!!enabled;if(enabled&&!was)this.atlasDrift.resume();if(!enabled)this.atlasDrift.hold(0);}}
 setAtlasEmphasis(ids=null,{inspecting=false}={}){this.atlasEmphasisIds=ids;this.atlasRegisterReading=inspecting;this.dirty=true;}
 setAtlasInspection(id=null){this.atlasInspectionId=id;if(id)this.atlasDrift?.hold(1600);this.dirty=true;}
 updateAtlasInk(){if(this.renderer)updateAtlasSelection(this,window.GG_THEATRE,window.GG_CONTEXT_ATLAS);}
 drawAtlasOverlay(){
  const canvas=this.atlasOverlay,c=this.atlasOverlayContext,active=this.state?.view==='atlas';if(!canvas||!c)return;canvas.hidden=!active;if(!active)return;
  const w=this.width,h=this.height,d=Math.min(window.devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}c.setTransform(d,0,0,d,0,0);
  let points=this.screenSites||[],marks=this.softwareAtlasLabels||[];
  if(this.renderer){const selected=new Map(atlasPlaces(this.state.thread,window.GG_CONTEXT_ATLAS).map(p=>[p.id,p]));points=projectAtlasPlaces(this.camera,w,h,window.GG_THEATRE,window.GG_CONTEXT_ATLAS,this.state);marks=points.filter(p=>selected.has(p.id)).map(p=>({...p,...selected.get(p.id)}));}
  this.atlasLabelHits=paintAtlasLabels(c,w,h,marks,{available:points,mobile:window.innerWidth<1000,hovered:this.atlasHoverId,focusIds:this.atlasEmphasisIds,names:true,focusId:this.atlasInspectionId||this.state.selected,previous:this.atlasLabelHits});
  // the archive's underground records, drawn beneath the labels as one landscape below the surface.
  this.stratumReport=this.renderer&&this.stratumVisible!==false?paintPlanetaryStratum(c,w,h,this.camera,window.GG_THEATRE,window.GG_CONTEXT_ATLAS):null;
 }
 drawReferenceOverlay(){
  const canvas=this.referenceOverlay,c=this.referenceOverlayContext,ccsLabels=!!(this.ccsActive&&this.renderer),active=['passage','layers'].includes(this.editionState?.route)||ccsLabels;if(!canvas||!c)return;canvas.hidden=!active;if(!active)return;
  // numbered stages on the CCS drawing (WebGL; the Canvas fallback paints them itself).
  if(ccsLabels){const w=this.width,h=this.height,d=Math.min(window.devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);this.camera.updateMatrixWorld();const v=new THREE.Vector3();this.ccsLabelHits=paintCcsLabels(c,w,h,xyz=>{v.set(...xyz).project(this.camera);return{x:(v.x+1)/2*w,y:(1-v.y)/2*h};},this.engineeringStep||0,{mobile:window.innerWidth<700,exposure:this.sectionExposure||0});return;}
  const w=this.width,h=this.height,d=Math.min(window.devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}c.setTransform(d,0,0,d,0,0);
  const R=window.GG_REFERENCE,T=window.GG_THEATRE,layerView=this.editionState.route==='layers',camera=this.renderer?this.camera:this.compatibilityCamera;if(!camera){c.clearRect(0,0,w,h);return;}
  camera.updateMatrixWorld();const key=[w,h,layerView?this.referenceSpread||1:1,...camera.matrixWorld.elements,...camera.projectionMatrix.elements].join('|');if(key!==this.referenceAnchorKey){this.referenceAnchorKey=key;this.referenceAnchorCache=referenceAnchors(R,T,camera,w,h,layerView?this.referenceSpread||1:1);}let anchors=this.referenceAnchorCache;if(!this.renderer)anchors=anchors.map(p=>({...p,anchor:p.anchor?{...p.anchor,x:p.anchor.x+(this.storagePan?.x||0),y:p.anchor.y+(this.storagePan?.y||0)}:null}));if(layerView&&this.referenceSolo)anchors=anchors.filter(p=>p.index===this.state.layer);
  this.referenceLabelHits=paintReferenceLabels(c,w,h,anchors,{selected:layerView?this.state.layer:T.depthOrder(R.layers)[Math.round(this.state.traceProgress*8)],progress:layerView?null:this.state.traceProgress,mobile:window.innerWidth<1000,depths:!layerView});
  if(!layerView){paintDescentCaptions(c,w,h,{mobile:window.innerWidth<1000});const v=new THREE.Vector3();this.sectionLabels=paintSectionLabels(c,descentIllustration(referenceStudy(R,T)),xyz=>{v.set(...xyz).project(camera);return{x:(v.x+1)/2*w+(this.renderer?0:this.storagePan?.x||0),y:(1-v.y)/2*h+(this.renderer?0:this.storagePan?.y||0)};},{mobile:window.innerWidth<1000});}
 }
 resize(){
  const stageHost=document.getElementById('stage'),mobileOpening=window.innerWidth<1000&&(this.editionState?.route||stageHost.getAttribute('data-route'))==='opening'&&[2,3,4].includes(this.editionState?.score.chapter??Number(stageHost.getAttribute('data-chapter')));
  const studio=stageHost.getAttribute('data-studio')==='true',studioOpening=studio&&stageHost.getAttribute('data-route')==='opening';
  this.studioActive=studio;
  const stage=document.getElementById(this.focusActive?'focus-viewport':'stage').getBoundingClientRect(),slot=document.getElementById(mobileOpening||studioOpening?'opening-art-slot':'work-art-slot').getBoundingClientRect();
  if(!(stage.width>0&&stage.height>0))return;
  const opening=(this.editionState?.route||document.getElementById('stage').getAttribute('data-route'))==='opening';
  const desktop=document.getElementById('stage').getAttribute('data-desktop')==='true';
  this.desktopAperture=desktop&&!studio?{width:Math.max(1,slot.width),height:Math.max(1,slot.height)}:null;
  const viewport=imageViewport(stage,slot,opening&&!mobileOpening&&!studio||desktop&&!studio||!!this.focusActive);
  // A scrolling mobile stage uses content coordinates; camera and image move together.
  if((!opening||mobileOpening)&&!desktop&&!this.focusActive){const host=document.getElementById('stage');viewport.top+=host.scrollTop||0;viewport.left+=host.scrollLeft||0;}
  const w=viewport.width,h=viewport.height,key=[viewport.left,viewport.top,w,h,desktop?slot.width:0,desktop?slot.height:0,!!this.focusActive].join('|');
  if(key===this.viewportKey)return;this.viewportKey=key;this.cameraTransition=null;this.width=w;this.height=h;
  Object.assign(document.getElementById('visual-field').style,{left:viewport.left+'px',top:viewport.top+'px',width:w+'px',height:h+'px'});
  if(this.renderer){
   const d=renderResolution(w,h,window.devicePixelRatio||1);if(this.renderer.getPixelRatio()!==d){this.renderer.setPixelRatio(d);this.pipeline?.composer?.setPixelRatio(d);}this.renderQuality=configureAntialias(this.renderer,this.pipeline?.composer,window.innerWidth);
   this.renderer.setSize(w,h,false);this.pipeline?.resize(w,h);
   if(this.preserveViewOnResize&&this.controls){
    const tan=Math.tan(this.camera.fov*Math.PI/360),half=a=>Math.min(this.camera.fov*Math.PI/360,Math.atan(tan*a)),factor=Math.sin(half(this.camera.aspect))/Math.sin(half(w/h));
    this.camera.position.sub(this.controls.target).multiplyScalar(factor).add(this.controls.target);
    this.controls.minDistance*=factor;this.controls.maxDistance*=factor;this.focusCameraScale=this.focusActive?(this.focusCameraScale||1)*factor:1;
   }
   this.camera.aspect=w/h;this.camera.updateProjectionMatrix();for(const x of this.outlineInks||[])x.material.resolution.set(w,h);if(this.state&&!this.preserveViewOnResize)this.fit();
  }
  else{const d=window.innerWidth<1000?mobileScenePixelRatio(w,h,window.devicePixelRatio):Math.min(window.devicePixelRatio||1,1.5);this.fallback.width=Math.round(w*d);this.fallback.height=Math.round(h*d);this.ctx?.setTransform(d,0,0,d,0,0);}
  this.preserveViewOnResize=false;this.dirty=true;
 }
 updateEdition(state,family,reduced){
  const enteringAtlas=this.editionState?.route!=='atlas'&&state.route==='atlas';this.editionFamily=family;
  if(this.editionState?.route!==state.route){this.atlasGestures?.reset();this.atlasInspectionId=null;this.atlasHoverId=null;}
  if(this.atlasInspectionId&&!state.score.thread.includes(this.atlasInspectionId))this.atlasInspectionId=null;
  const mobileStorage=mobileStorageView(window.innerWidth,state.route),interactive=storageCameraView(window.innerWidth,state.route);
  if(interactive!==!!this.storageInteractiveActive){
   this.storageGestures?.reset();this.storagePan={x:0,y:0};
   if(this.controls){
    if(interactive)this.storageDistanceLimits={min:this.controls.minDistance,max:this.controls.maxDistance};
    else if(this.storageDistanceLimits){this.controls.minDistance=this.storageDistanceLimits.min;this.controls.maxDistance=this.storageDistanceLimits.max;this.storageDistanceLimits=null;}
   }
  }
  this.mobileStorageActive=mobileStorage;
  this.storageInteractiveActive=interactive;
  this.editionState=state;
  if(this.renderer)this.sectionShadows=configureSectionShadows(this.renderer,this.sculptureLight?.lights,state.route==='opening'&&[2,3,4].includes(state.score.chapter),window.innerWidth);
  const traces=state.route==='model'&&state.modelView==='traces'&&state.score.committed;
  if(['evaluation','ending'].includes(state.route)||state.route==='opening'&&[5,6].includes(state.score.chapter)||state.route==='model'&&(!traces||this.flatTraces)){this.suspended=true;return;}
  this.suspended=false;super.update(state.score,family,reduced);this.updateAtlasInk();
  this.applyOpeningStudy();this.applyEngineering();if(enteringAtlas&&!state.score.thread.length)this.focusSite(window.GG_CONTEXT_ATLAS.records.find(p=>/sleipner/i.test(p.name)).id);
  if(interactive&&this.controls){this.controls.minDistance=1.5*(this.focusCameraScale||1);this.controls.maxDistance=Math.max(45,this.controls.maxDistance);}
  if(traces&&this.renderer){
   this.controls.enabled=true;
   const key=family.id+'|'+state.score.mlLens+'|'+(this.traceScope||'all');if(this.galleryTraceKey!==key){this.galleryTraceKey=key;this.makeGraph(family,state.score.mlLens,this.traceScope!=='selected');for(const o of this.graph.children)if(o.isSprite)o.scale.multiplyScalar(1.3);}
   for(const l of this.graphLines||[])l.geometry.setDrawRange(0,l.userData.segmentEndTimes.filter(t=>t<=state.score.t).length*2);
   for(let i=0;i<(this.graphDots||[]).length;i++){const value=window.GG_ML.valueAt(this.graphCurves[i],state.score.t);this.graphDots[i].visible=Number.isFinite(value);if(this.graphDots[i].visible)this.graphDots[i].position.set(state.score.t/86400*12-6,this.graphY(value),0);}
  }
  if(this.renderer){finishReference(this,state.route);updateReferenceStudy(this,state.route);if(this.pipeline){const b=bloomReading(state.route,state.score.chapter);Object.assign(this.pipeline.bloom,b);}}
 }
 setFocusViewport(active){this.focusActive=active;this.preserveViewOnResize=true;this.cameraTransition=null;}
 setOpeningStudy({reveal=this.openingReveal??.7,inheritance=this.inheritanceWithdrawal??0,exposure=this.sectionExposure??0}={}){if(![reveal,inheritance,exposure].every(x=>Number.isFinite(x)&&x>=0&&x<=1))return;const changed=this.sectionExposure!==exposure;this.sectionExposure=exposure;this.openingReveal=reveal;this.inheritanceWithdrawal=inheritance;this.applyOpeningStudy();if(changed){if(this.ccsActive){this.ccsViewKey=null;this.applyEngineering();}else if(this.renderer)this.fit();}this.dirty=true;}
 applyOpeningStudy(now=0){
  const active=this.editionState?.route==='opening'&&[2,3].includes(this.editionState.score.chapter);this.openingStudyActive=active;
  if(this.openingModels)this.openingModels.root.visible=active;if(!active)return;
  if(!this.openingModels){this.openingModels=makeOpeningModels();if(this.renderer)this.inkReport=inkModels(this.openingModels.root);this.scene?.add(this.openingModels.root);}
  // the closure specimen is taller; it keeps the unzoomed fit so its stored CO₂ stays in the plate.
  const closure=this.editionState.score.chapter===3,pose=closure?{...this.openingPose,zoom:this.openingPose.zoom*plateZoom('closure')/plateZoom('opening')}:this.openingPose;
  updateOpeningModels(this.openingModels,{chapter:this.editionState.score.chapter,attention:this.editionState.attention||'energy',reveal:this.openingReveal??.7,inheritance:this.inheritanceWithdrawal??0,exposure:this.sectionExposure??0,now,reduced:!this.renderer||!!this.reduced,pose});
  // the closure coda in four moments, drawn over the unchanged specimen (WebGL only).
  if(this.editionState.score.chapter===3&&this.renderer){this.closureAfterlife??=makeClosureAfterlife(this.openingModels.inheritance);this.closureReport=this.closureAfterlife.update(this.inheritanceWithdrawal??0,now,!!this.reduced);applyClosureTransparency(this.openingModels.inheritance,this.inheritanceWithdrawal??0);}
  for(const o of [this.machines,this.negative,this.attentionField?.root,this.dust])if(o)o.visible=false;
 }
 setEngineeringStep(step,reduced=this.reduced){if(!Number.isInteger(step)||step<0||step>CCS_WHOLE)return;this.engineeringStep=step;this.reduced=reduced;this.applyEngineering();}
 turnOpening(x,y){const p=this.ccsActive?this.ccsPose:this.openingPose;p.yaw+=x;p.pitch=Math.max(-.7,Math.min(.7,p.pitch+y));if(this.ccsActive)this.positionCcs();else this.applyOpeningStudy();this.dirty=true;}
 zoomOpening(f){const p=this.ccsActive?this.ccsPose:this.openingPose;p.zoom=Math.max(.65,Math.min(1.9,p.zoom*f));if(this.ccsActive)this.positionCcs();else this.applyOpeningStudy();this.dirty=true;}
 resetOpening(){this.openingPose={yaw:0,pitch:0,zoom:plateZoom('opening')};this.ccsPose={yaw:0,pitch:0,zoom:plateZoom('ccs')};if(this.ccsActive){this.ccsViewKey=null;this.applyEngineering();}else this.applyOpeningStudy();this.dirty=true;}
 positionCcs(){this.cameraTransition=null;if(this.renderer){const v=ccsSceneView(this.engineeringStep||0,this.width/this.height,this.sectionExposure||0),target=new THREE.Vector3(...v.target),s=new THREE.Spherical().setFromVector3(new THREE.Vector3(...v.position).sub(target)),p=this.ccsPose;s.theta+=p.yaw;s.phi=Math.max(.15,Math.min(Math.PI-.15,s.phi+p.pitch));s.radius/=p.zoom;this.camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(target));this.controls.target.copy(target);this.controls.update();}this.dirty=true;}
 applyEngineering(){
  const active=this.editionState?.route==='opening'&&this.editionState.score.chapter===4;this.ccsActive=active;
  if(this.ccsInk)this.ccsInk.root.visible=active;
  if(!active){this.ccsViewKey=null;return;}
  const step=this.engineeringStep||0,key=[step,this.width,this.height,this.sectionExposure||0].join('|');
  if(this.ccsPreviousStep!==step){this.ccsPreviousStep=step;this.ccsPose={yaw:0,pitch:0,zoom:plateZoom('ccs')};}
  if(!this.renderer){this.dirty=true;return;}
  if(!this.ccsInk){this.ccsInk=ccsHighlight();this.scene.add(this.ccsInk.root);}this.ccsInk.root.visible=true;this.ccsInk.update(step,this.sectionExposure||0);if(this.renderer)inkModels(this.ccsInk.root);
  for(const o of [this.chain,this.reference,this.echo?.root,this.dust,this.referenceAxis,this.witness])if(o)o.visible=false;
  if(key===this.ccsViewKey)return;this.ccsViewKey=key;const view=ccsSceneView(step,this.width/this.height,this.sectionExposure||0),goal=new THREE.Vector3(...view.position),goalTarget=new THREE.Vector3(...view.target);
  if(this.reduced){this.camera.position.copy(goal);this.controls.target.copy(goalTarget);this.camera.lookAt(goalTarget);this.controls.update();this.cameraTransition=null;}
  else this.cameraTransition={position:this.camera.position.clone(),target:this.controls.target.clone(),goal,goalTarget,start:null};
  this.dirty=true;
 }
 fit(){
  this.storagePan={x:0,y:0};this.storageGestures?.reset();
  this.camera?.clearViewOffset();
  super.fit();if(!this.renderer||!this.state)return;
  const s=this.state,aspect=this.width/this.height;
  if(s.view==='atlas'){
   // The globe is large within its own image field, at a constant site scale.
   const distance=this.desktopAperture?apertureGlobeDistance({width:this.width,height:this.height},this.desktopAperture,this.camera.fov):globeDistance(aspect,this.camera.fov);this.camera.position.set(.3,.65,distance);this.controls.target.set(0,0,0);
  }else if(s.view==='prologue'&&[2,3].includes(s.chapter)){
   const view=openingStudyView(s.chapter,aspect,window.innerWidth>=1000&&!this.studioActive,this.sectionExposure||0);this.camera.position.set(...view.position);this.controls.target.set(...view.target);
  }else if(s.view==='prologue'&&window.innerWidth<=760){
   // Restore an authored cinematic close view within the full portrait stage.
   const target=this.controls.target.clone(),offset=this.camera.position.clone().sub(target).multiplyScalar(.8);
   this.controls.target.y-=.85;this.camera.position.copy(target.add(offset));
  }else if(s.view==='sleipner'&&s.mode==='trace'){
   const view=referenceStudyCamera(this.width,this.height,window.GG_REFERENCE,window.GG_THEATRE,{layers:false,aperture:this.desktopAperture});this.camera.copy(view);this.controls.target.set(...view.userData.target);
  }else if(s.view==='sleipner'&&s.mode==='predict'){
   // Time/value traces use their own viewport; they are not subsurface geometry.
   const distance=Math.max(13.5,9.8/Math.max(aspect,.4));this.camera.position.set(0,2.8,distance);this.controls.target.set(0,.7,0);
  }
  this.camera.lookAt(this.controls.target);this.controls.update();this.dirty=true;
 }
 setStorageMode(mode){if(!['rotate','move'].includes(mode))return;if(this.storageGestureMode!==mode)this.storageGestures?.reset();this.storageGestureMode=mode;}
 panStorage(dx,dy){
  if(!(this.storageInteractiveActive||this.mobileStorageActive)||![dx,dy].every(Number.isFinite))return;
  this.cameraTransition=null;
  if(this.renderer){
   this.camera.updateMatrixWorld();const unit=2*this.camera.position.distanceTo(this.controls.target)*Math.tan(this.camera.fov*Math.PI/360)/Math.max(1,this.height);
   const shift=new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld,0).multiplyScalar(-dx*unit)
    .add(new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld,1).multiplyScalar(dy*unit));
   this.camera.position.add(shift);this.controls.target.add(shift);this.controls.update();
  }else{this.storagePan.x+=dx;this.storagePan.y+=dy;}
  this.dirty=true;
 }
 orbit(dx,dy){if(this.state?.view==='atlas')this.atlasDrift?.hold(1200);super.orbit(dx,dy);}
 zoom(factor){
  if(this.state?.view==='atlas')this.atlasDrift?.hold(900);
  if(!(this.storageInteractiveActive||this.mobileStorageActive||this.focusActive)||!this.renderer)return super.zoom(factor);
  if(!Number.isFinite(factor)||factor<=0)return;this.cameraTransition=null;
  const offset=this.camera.position.clone().sub(this.controls.target),distance=Math.max(this.controls.minDistance,Math.min(this.controls.maxDistance,offset.length()/factor));
  this.camera.position.copy(offset.setLength(distance).add(this.controls.target));this.controls.update();this.dirty=true;
 }
 fitReference(selected=null){
  this.camera.clearViewOffset();
  if(!this.desktopAperture)return super.fitReference(selected);
  const R=window.GG_REFERENCE,T=window.GG_THEATRE,point=(...args)=>{const p=T.referencePoint(...args);return[p[0],p[1]*(this.referenceSpread||1),p[2]];},frame=referenceFraming(R.layers,point,this.width/this.height,this.state?.projection||'cloud',selected,apertureFractions({width:this.width,height:this.height},this.desktopAperture));
  this.camera.position.copy(frame.position);this.camera.up.copy(frame.up);this.controls.target.copy(frame.target);this.controls.minDistance=Math.min(6,frame.distance*.35);this.controls.maxDistance=Math.max(45,frame.distance*2);this.referenceFocus=selected;return frame;
 }
 focusSite(id){this.atlasDrift?.hold(2200);super.focusSite(id);if(this.renderer){const direction=this.camera.position.clone().normalize(),distance=this.desktopAperture?apertureGlobeDistance({width:this.width,height:this.height},this.desktopAperture,this.camera.fov):globeDistance(this.width/this.height,this.camera.fov);this.camera.position.copy(direction.multiplyScalar(distance));this.controls.update();this.dirty=true;}}
 setLayerDisplay({solo=false,spread=1}={}){
  if(!Number.isFinite(spread)||spread<1||spread>1.8)throw Error('INVALID_REFERENCE_DISPLAY_SPACING');this.referenceSpread=spread;this.referenceSolo=solo;
  if(!this.layers?.length)return;const R=window.GG_REFERENCE,T=window.GG_THEATRE,active=this.editionState?.route==='layers';
  this.layers.forEach((g,i)=>{g.position.y=active?T.referencePoint(0,0,R.layers[i].mean_depth_m_bsl)[1]*(spread-1):0;g.visible=!active||!solo||i===this.state.layer;});
  if(this.echo?.root)this.echo.root.visible=false;if(active&&this.referenceAxis)this.referenceAxis.visible=false;this.dirty=true;
 }
 hoverAt(e){
  if(!this.state)return null;const b=((this.renderer?this.gl:this.fallback)||e.target).getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  if(this.state.view==='atlas'){
   let points=this.screenSites||[];if(this.renderer)points=projectAtlasPlaces(this.camera,this.width,this.height,window.GG_THEATRE,window.GG_CONTEXT_ATLAS,this.state);
   const label=hitAtlasInscription(this.atlasLabelHits||[],x,y)||nearestMark((this.atlasLabelHits||[]).map(p=>({...p,x:p.labelX,y:p.labelY})),x,y,13),hit=label||nearestMark(points,x,y,21);return hit?{...hit,kind:'atlas'}:null;
  }
  if(this.editionState?.route==='layers'){const hit=nearestMark(this.referenceLabelHits||[],x,y,22);if(hit)return hit;}
  if(window.innerWidth<1000)return null;
  if(this.state.mode==='slice'&&this.renderer){
   const ray=new THREE.Raycaster();ray.params.Line.threshold=.12;ray.params.Line2={threshold:5};ray.params.Points.threshold=.075;ray.setFromCamera(new THREE.Vector2(x/b.width*2-1,-y/b.height*2+1),this.camera);
   const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};const hit=ray.intersectObjects(this.layerPickables.filter(visible),false)[0];return hit?{kind:'layer',index:hit.object.userData.layerIndex}:null;
  }
  if(this.state.mode==='predict'&&this.renderer&&this.graphCurves){
   const points=[];for(const curve of this.graphCurves)for(const p of curve.frames){if(p.t>this.state.t||p.value===null)continue;const q=new THREE.Vector3(p.t/86400*12-6,this.graphY(p.value),0).project(this.camera);points.push({...p,id:points.length,family:this.editionFamily?.id,role:this.editionFamily?.role,label:curve.label,key:curve.key,x:(q.x*.5+.5)*this.width,y:(-.5*q.y+.5)*this.height});}const hit=nearestMark(points,x,y,18);return hit?{...hit,kind:'trace'}:null;
  }return null;
 }
 pickLayer(e){const label=this.hoverAt(e);if(label?.kind==='layer-label'){this.onLayer(label.index);return;}if(window.innerWidth>=1000&&this.state?.mode==='slice'){const hit=this.hoverAt(e);if(hit?.kind==='layer')this.onLayer(hit.index);return;}super.pickLayer(e);}
 pick(e){
  if(this.state?.view==='atlas'&&window.innerWidth<1000){
   const b=(this.renderer?this.gl:this.fallback).getBoundingClientRect();
   const points=this.renderer?projectAtlasPlaces(this.camera,this.width,this.height,window.GG_THEATRE,window.GG_CONTEXT_ATLAS,this.state):this.screenSites||[];
   const labels=(this.atlasLabelHits||[]).map(p=>({...p,x:p.labelX,y:p.labelY}));
   const name=hitAtlasInscription(this.atlasLabelHits||[],e.clientX-b.left,e.clientY-b.top,2);
   const hits=name?[name]:nearbyAtlasPlaces([...points,...labels],e.clientX-b.left,e.clientY-b.top);
   if(hits.length>1&&this.onAtlasCandidates)this.onAtlasCandidates(hits.map(p=>p.id));
   else if(hits.length)this.onSelect(hits[0].id);
   return;
  }
  const hit=this.hoverAt(e);if(hit?.kind==='atlas')this.onSelect(hit.id);else if(hit?.kind==='layer-label')this.onLayer(hit.index);
 }
 render(now){
  const active=this.state?.view==='atlas';
  const delta=this.atlasDrift?.tick(now,{active,reduced:!!this.reduced,interacting:!!this.atlasPointers?.size||!!this.cameraTransition||!!this.atlasRegisterReading||!!this.atlasInspectionId||!!this.atlasHoverId,dialog:!!document.querySelector?.('dialog[open]')})||0;
  if(delta)super.orbit(delta,0);
  if(this.suspended)return;
  if(this.editionState?.route==='passage'){
   if(!this.renderer&&!this.reduced&&!this.dirty&&this.lastDescentPaint!==undefined&&now-this.lastDescentPaint<50)return;
   this.lastDescentPaint=now;
   if(this.renderer&&this.referenceStudy?.descent){this.referenceStudy.descent.update(this.state.traceProgress,now,!!this.reduced);if(!this.reduced)this.dirty=true;}
  }
  if(this.openingStudyActive){if(!this.renderer&&!this.reduced&&this.lastOpeningPaint!==undefined&&now-this.lastOpeningPaint<110)return;this.lastOpeningPaint=now;this.applyOpeningStudy(now);if(this.renderer&&!this.reduced)this.dirty=true;}
  if(this.ccsActive&&!this.renderer&&!this.reduced){if(!this.dirty&&this.lastCcsPaint!==undefined&&now-this.lastCcsPaint<50)return;this.lastCcsPaint=now;this.dirty=true;}
  if(this.ccsActive&&this.ccsInk?.animate){this.ccsInk.animate(now,!!this.reduced);if(!this.reduced)this.dirty=true;}
  // Keep software drift light enough for a phone; direct interactions redraw immediately.
  if(!this.renderer&&active&&delta&&this.lastAtlasPaint!==undefined&&now-this.lastAtlasPaint<50)return;
  if(!this.renderer&&active)this.lastAtlasPaint=now;
  // Restore the camera dolly, opening cut, GLSL materials and bloom.
  this.gl.hidden=!this.renderer;this.fallback.hidden=!!this.renderer;super.render(now);this.drawAtlasOverlay();this.drawReferenceOverlay();
 }
 drawFallback(now){
  if(this.openingStudyActive&&this.ctx&&this.editionState.score.chapter===3&&this.openingModels){
   // the closure coda in the fallback, with the same four moments as in WebGL.
   const options={chapter:3,attention:this.editionState.attention||'energy',reveal:this.openingReveal??.7,inheritance:this.inheritanceWithdrawal??0,exposure:this.sectionExposure??0,now,reduced:true,pose:{...this.openingPose,zoom:this.openingPose.zoom*plateZoom('closure')/plateZoom('opening')},centered:this.studioActive};
   updateOpeningModels(this.openingModels,options);applyClosureTransparency(this.openingModels.inheritance,options.inheritance);
   const view=openingStudyView(3,this.width/this.height,this.width>=1000&&!options.centered,options.exposure),camera=new THREE.PerspectiveCamera(42,this.width/this.height,.1,150);camera.position.set(...view.position);camera.lookAt(new THREE.Vector3(...view.target));camera.updateMatrixWorld();
   paintAuthoredGroup(this.ctx,this.width,this.height,this.openingModels.root,camera);this.closureReport=paintClosureOverlay(this.ctx,this.width,this.height,camera,this.openingModels.inheritance,options.inheritance,{now,reduced:!!this.reduced});
  }else if(this.openingStudyActive&&this.ctx){
   paintOpeningStudy(this.ctx,this.width,this.height,{chapter:this.editionState.score.chapter,attention:this.editionState.attention||'energy',reveal:this.openingReveal??.7,inheritance:this.inheritanceWithdrawal??0,exposure:this.sectionExposure??0,now,reduced:!this.renderer||!!this.reduced,pose:this.openingPose,centered:this.studioActive},this.openingModels);
  }else if(['passage','layers'].includes(this.editionState?.route)&&this.ctx){
   const layerView=this.editionState.route==='layers',R=window.GG_REFERENCE,T=window.GG_THEATRE,spread=layerView?this.referenceSpread||1:1;
   this.compatibilityCamera=referenceStudyCamera(this.width,this.height,R,T,{layers:layerView,spread,focus:this.referenceFocus??null,projection:this.state.projection,yaw:this.yaw,pitch:this.pitch,zoom:this.fallbackZoom,aperture:this.desktopAperture});
   paintReferenceStudy(this.ctx,this.width,this.height,R,T,this.compatibilityCamera,{layers:layerView,spread,selected:this.state.layer,solo:this.referenceSolo,progress:this.state.traceProgress,now,reduced:this.reduced,pan:this.storagePan});
  }else if((this.state?.view==='atlas'||this.state?.view==='prologue'&&this.state.chapter===6)&&this.ctx){
   if(!this.cleanAtlasMask){const map=atlasMask(document.createElement('canvas'),window.GG_WORLD),c=map.getContext('2d');this.cleanAtlasMask={width:map.width,height:map.height,pixels:c.getImageData(0,0,map.width,map.height).data};this.softwareAtlasSurface=document.createElement('canvas');}
   const aw=this.desktopAperture?.width||this.width,ah=this.desktopAperture?.height||this.height,dx=(this.width-aw)/2,dy=(this.height-ah)/2,c=this.ctx;
   c.clearRect(0,0,this.width,this.height);c.save();c.translate(dx,dy);const drawn=paintSoftwareGlobe(c,aw,ah,{T:window.GG_THEATRE,A:window.GG_CONTEXT_ATLAS,state:this.state,yaw:this.yaw,pitch:this.pitch,zoom:this.fallbackZoom,mask:this.cleanAtlasMask,surface:this.softwareAtlasSurface,drawMarkers:!(this.atlasOverlayContext&&this.state.view==='atlas'),mobile:window.innerWidth<1000});c.restore();
   this.screenSites=drawn.sites.map(p=>({...p,x:p.x+dx,y:p.y+dy}));this.softwareAtlasLabels=drawn.labels.map(p=>({...p,x:p.x+dx,y:p.y+dy}));
  }
  else if(this.ccsActive&&this.ctx){this.ccsSoftwareSurface??=document.createElement('canvas');paintCcsTour(this.ctx,this.width,this.height,this.engineeringStep||0,window.GG_REFERENCE,window.GG_THEATRE,{now,reduced:!!this.reduced,pose:this.ccsPose,staticSurface:this.ccsSoftwareSurface,exposure:this.sectionExposure||0,labels:true});}
  else if(this.desktopAperture&&this.ctx){
   const w=this.width,h=this.height,aw=this.desktopAperture.width,ah=this.desktopAperture.height,dx=(w-aw)/2,dy=(h-ah)/2,c=this.ctx;
   c.save();c.fillStyle='#050607';c.fillRect(0,0,w,h);c.translate(dx,dy);this.width=aw;this.height=ah;
   try{super.drawFallback(now);}finally{this.width=w;this.height=h;c.restore();}
   if(this.state?.view==='atlas')this.screenSites=(this.screenSites||[]).map(p=>({...p,x:p.x+dx,y:p.y+dy}));
  }else if(this.storageInteractiveActive&&this.ctx){
   const c=this.ctx;c.save();c.fillStyle='#050607';c.fillRect(0,0,this.width,this.height);c.translate(this.storagePan.x,this.storagePan.y);super.drawFallback(now);c.restore();
  }else if(this.state?.view==='prologue'&&this.state.chapter<2)paintGround(this.ctx,this.width,this.height,this.state.chapter);
  else super.drawFallback(now);
 }
}

export class GalleryField extends SpatialStage{
 constructor(canvas,onPick){super(canvas,onPick);bindFieldKeyboard(canvas,factor=>this.zoom(factor));this.showInitialText=false;this.showUnavailableText=false;this.backgroundColor='#000000';this.focusedTarget=null;canvas.addEventListener('pointermove',e=>{if(!this.options?.desktop||this.drag?.moved){this.onHover?.(null);return;}const b=canvas.getBoundingClientRect();this.onHover?.(nearestMark(this.hits,e.clientX-b.left,e.clientY-b.top),e);});canvas.addEventListener('pointerleave',()=>this.onHover?.(null));this.touch=bindFieldTouch(canvas,{enabled:()=>!!this.options?.active,mode:()=>this.gestureMode||'rotate',orbit:(x,y)=>this.orbit(x,y),pan:(x,y)=>{const b=canvas.getBoundingClientRect();this.pose.panX=(this.pose.panX||0)+x/Math.max(1,b.width);this.pose.panY=(this.pose.panY||0)+y/Math.max(1,b.height);this.dirty=true;},zoom:f=>this.zoom(f),pick:(x,y)=>this.pick(x,y)});}
 setMode(mode){if(['rotate','move'].includes(mode)){this.touch?.reset();this.gestureMode=mode;}}
 pick(x,y){if(this.options?.inspectable===false)return;const hits=nearbyTargets(this.hits,x,y,this.options?.desktop?12:24);if(!hits.length)return;if(!this.options?.desktop&&hits.length>1&&this.onCandidates)this.onCandidates(hits.map(p=>p.id));else this.onPick(hits[0].id);}
  update(data,sample,options){const changed=this.options?.desktop!==options.desktop||this.options?.pointPolicy!==options.pointPolicy||this.options?.layered!==options.layered;if(this.focusedTarget&&(!options.desktop||this.focusedTarget!==options.selected))this.fit();super.update(data,sample,options);this.options={...options};if(changed)this.dirty=true;}
 focusPoint(id){if(!this.map?.has(id))return;this.focusedTarget=id;this.pose.zoom=Math.max(1.8,this.pose.zoom);this.dirty=true;}
 fit(whole=false){this.focusedTarget=null;super.fit(whole);}
 render(){
  if(!this.options?.active||!this.ctx)return;
  const mobile=!this.options.desktop;
  const b=this.canvas.getBoundingClientRect(),w=Math.max(1,b.width),h=Math.max(1,b.height),d=Math.min(window.devicePixelRatio||1,1.75);
  if(w!==this.width||h!==this.height){this.width=w;this.height=h;this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);this.dirty=true;}
  if(!this.dirty)return;this.dirty=false;this.ctx.setTransform(d,0,0,d,0,0);
  // all nine model layers are drawn apart unless one layer is chosen or the visitor draws them together.
  const painter=this.options.layered&&!this.options.layer?paintLayeredField:paintDesktopField;
  const result=painter(this.ctx,{D:this.data,S:window.GG_SPATIAL,sample:this.sample,...this.options,policy:this.options.pointPolicy,floor:this.options.mode==='error'?.32:.18,markRadius:fieldMarkRadius(w,h),focusTarget:mobile?null:this.focusedTarget},{width:w,height:h},this.pose);this.hits=result.hits;
 }
 // Lines register known representative positions. They do not interpolate
 // saturation, establish cell boundaries, infer flow or register seismic data.
 contextGuides(c,projection,options){
  const rows=new Map();for(const [id,xyz]of this.map){
   const index=id-1,layer=Math.floor(index/7552),j=Math.floor((index%7552)/64),i=index%64;
   if(j%8||i%8||options.layer&&layer+1!==options.layer)continue;
   const key=layer+'|'+j;if(!rows.has(key))rows.set(key,[]);rows.get(key).push({i,xyz});
  }
  c.save();c.strokeStyle='#d5ded0';c.lineWidth=.45;c.globalAlpha=.075;
  for(const row of rows.values()){
   row.sort((a,b)=>a.i-b.i);c.beginPath();let previous=null;
   for(const entry of row){const p=projection.point(entry.xyz);if(previous===null||entry.i-previous>8)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);previous=entry.i;}c.stroke();
  }
  c.restore();
 }
}

export function drawScalarTrace(ctx,width,height,family,diagnostics,currentTime,lens='mean'){
 const M=window.GG_ML,curves=M.curves(family,lens,diagnostics),max=Math.max(...curves.flatMap(c=>c.frames.filter(f=>f.value!==null).map(f=>M.transform(f.value))),1e-9);
 const pad={l:45,r:18,t:24,b:35},w=width-pad.l-pad.r,h=height-pad.t-pad.b;
 ctx.clearRect(0,0,width,height);ctx.fillStyle='#0b0e0b';ctx.fillRect(0,0,width,height);ctx.font='10px Arial';ctx.fillStyle='#b5c3ac';
 for(let i=0;i<=2;i++){const y=pad.t+h*(1-i/2);ctx.strokeStyle='#d5dfce22';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(width-pad.r,y);ctx.stroke();ctx.fillText(i===0?'0':((10**(max*i/2)-1)/1e9).toExponential(1),2,y+3);}
 curves.forEach(curve=>{ctx.beginPath();ctx.setLineDash(curve.pattern===1?[6,5]:curve.pattern===2?[1,5]:[]);ctx.strokeStyle=curve.pattern===2?'#8fa083':'#f0eee5';ctx.lineWidth=curve.pattern===0?1.6:1.2;let begun=false;for(const f of curve.frames){if(f.value===null){begun=false;continue;}const x=pad.l+w*f.t/86400,y=pad.t+h-M.transform(f.value)/max*h;if(begun)ctx.lineTo(x,y);else ctx.moveTo(x,y);begun=true;}ctx.stroke();});ctx.setLineDash([]);
 ctx.strokeStyle='#f0eee566';ctx.lineWidth=.7;ctx.beginPath();const x=pad.l+w*currentTime/86400;ctx.moveTo(x,pad.t);ctx.lineTo(x,pad.t+h);ctx.stroke();
 ctx.fillStyle='#aabb9f';for(const [label,t]of [['0 h',0],['12 h',43200],['24 h',86400]])ctx.fillText(label,pad.l+w*t/86400-8,height-12);
}
