// Local, read-only diagnostics. No report is sent to any server.
const now=()=>typeof performance!=='undefined'?performance.now():Date.now();
const finite=x=>Number.isFinite(x)?x:null;
function canvasState(canvas){
 if(!canvas)return null;const rect=canvas.getBoundingClientRect(),style=typeof getComputedStyle==='function'?getComputedStyle(canvas):null;
 return{id:canvas.id,hidden:!!canvas.hidden,pixels:[canvas.width,canvas.height],rect:{x:finite(rect.x??rect.left),y:finite(rect.y??rect.top),width:finite(rect.width),height:finite(rect.height)},display:style?.display??null,visibility:style?.visibility??null,opacity:style?.opacity??null};
}
export function motionSnapshot({engine,state,reduced,wanted,loop,initialization,edition}){
 const e=engine,drift=e?.atlasDrift;
 return{edition,at_ms:now(),route:state.route,visibility:{hidden:!!document.hidden,state:document.visibilityState??null,focused:document.hasFocus?.()??null},open_dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,rects:d.getClientRects?.().length??null})),
  requested:{drift:!!wanted,reduced:!!reduced},engine:{created:!!e,view:e?.state?.view??null,suspended:!!e?.suspended,renderer:e?.renderer?'WEBGL':'CANVAS',legacy_drag:!!e?.drag,pointers:e?.atlasPointers?.size??null,transition:!!e?.cameraTransition,dirty:!!e?.dirty,
   drift:drift?{enabled:drift.enabled,last_ms:finite(drift.last),until_ms:finite(drift.until),speed:finite(drift.speed)}:null,
   camera:e?.camera?{position:e.camera.position.toArray(),target:e.controls?.target?.toArray()??null}:null,yaw:finite(e?.yaw),pitch:finite(e?.pitch),renderer_frame:finite(e?.renderer?.info?.render?.frame),context_lost:e?.renderer?.getContext?.().isContextLost?.()??null,
   canvases:[canvasState(e?.gl),canvasState(e?.fallback),canvasState(e?.atlasOverlay)]},loop:loop?.snapshot()??null,initialization};
}
export function openMotionCheck(getSnapshot){
 const samples=[],panel=document.createElement('aside'),heading=document.createElement('strong'),status=document.createElement('p'),save=document.createElement('button');
 panel.id='motion-check-panel';panel.setAttribute('aria-label','Motion diagnostic');Object.assign(panel.style,{position:'fixed',right:'16px',bottom:'16px',zIndex:'10000',width:'min(390px,calc(100vw - 32px))',padding:'18px',background:'#0c1511',border:'1px solid #b7c8a7',borderRadius:'7px',color:'#edf2df',font:'14px/1.5 Manrope,Arial,sans-serif',boxShadow:'0 8px 40px #0009'});
 heading.textContent='Motion check';status.textContent='Collecting six seconds of runtime data…';save.textContent='Save motion report';save.disabled=true;Object.assign(save.style,{minHeight:'44px',padding:'8px 12px',color:'#edf2df',border:'1px solid #b7c8a7',background:'transparent',cursor:'pointer'});panel.append(heading,status,save);document.body.append(panel);
 const collect=()=>{try{samples.push(getSnapshot());}catch(error){samples.push({snapshot_error:String(error?.stack||error)});}};collect();heading.textContent='Motion check · v'+(samples[0]?.edition??'?');let count=0;
 const timer=setInterval(()=>{collect();count++;if(count<6)return;clearInterval(timer);save.disabled=false;const a=samples[0],b=samples.at(-1),callbacks=(b.loop?.callbacks??0)-(a.loop?.callbacks??0);status.textContent='Report ready · '+callbacks+' animation callbacks recorded.';},1000);
 save.addEventListener('click',()=>{const report={schema:'gg.motion-runtime.v1',privacy:'LOCAL_READ_ONLY_NO_QUESTIONS_OR_PROJECT_CHOICES_INCLUDED',samples},url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='GeoLogoGraphia_motion_v'+(samples.at(-1)?.edition??'unknown')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);});
}
