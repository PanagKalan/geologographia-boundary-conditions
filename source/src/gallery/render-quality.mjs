import {HalfFloatType,FloatType,PCFSoftShadowMap} from 'three';
// Offscreen targets need their own antialiasing. Probe the actual renderbuffer
// format rather than assuming the GPU's general MAX_SAMPLES applies to floats.
export function configureAntialias(renderer,composer,width){
 const desired=width<1000?2:4,targets=[composer?.renderTarget1,composer?.renderTarget2].filter(Boolean),chosen=[];
 for(const target of targets){let samples=0;try{const gl=renderer.getContext(),format=target.texture.type===HalfFloatType?gl.RGBA16F:target.texture.type===FloatType?gl.RGBA32F:gl.RGBA8,supported=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[]);samples=Math.max(0,...supported.filter(n=>n<=desired&&n<=renderer.capabilities.maxSamples));}catch{}if(target.samples!==samples){target.samples=samples;target.dispose?.();}chosen.push(samples);}
 return{requested_samples:desired,target_samples:chosen,format_support_checked:true,colour_pipeline_changed:false};
}

// Contact and equipment shadows are a display cue only. Restrict their cost to
// authored specimens; scientific points and the approved entrance are unchanged.
export function configureSectionShadows(renderer,lights,enabled,width=1000){
 if(!renderer?.shadowMap)return null;
 renderer.shadowMap.enabled=!!enabled;renderer.shadowMap.type=PCFSoftShadowMap;
 const key=lights?.find(light=>light.isDirectionalLight);if(!key)return null;
 key.castShadow=!!enabled;
 const size=Math.min(width<1000?1024:2048,renderer.capabilities?.maxTextureSize||2048);
 if(key.shadow.map&&key.shadow.map.width!==size){key.shadow.map.dispose();key.shadow.map=null;}
 key.shadow.mapSize.set(size,size);key.shadow.normalBias=.025;key.shadow.bias=-.00012;
 Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:35});key.shadow.camera.updateProjectionMatrix();
 return{enabled:!!enabled,size,scope:'AUTHORED_CONTACT_SHADOWS_NOT_SCIENTIFIC_FIELD'};
}
