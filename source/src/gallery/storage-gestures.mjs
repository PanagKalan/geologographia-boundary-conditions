import {hasNavigationModifier} from '../keyboard.mjs';
// Camera interaction for the authored mobile storage scene, not a flow input.
export const mobileStorageView=(width,route)=>Number.isFinite(width)&&width>0&&width<1000&&route==='passage';
export const desktopStorageView=(width,route)=>Number.isFinite(width)&&width>=1000&&route==='passage';
export const storageCameraView=(width,route)=>mobileStorageView(width,route)||desktopStorageView(width,route);

export function bindStorageGestures(surface,{enabled,mode,orbit,pan,zoom,fit,onStart=()=>{}}){
 const points=new Map();
 const release=id=>{if(surface.hasPointerCapture?.(id))surface.releasePointerCapture(id);};
 function reset(){const ids=[...points.keys()];points.clear();for(const id of ids)release(id);}
 surface.addEventListener('pointerdown',e=>{
  if(!enabled()||e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();onStart();points.set(e.pointerId,{x:e.clientX,y:e.clientY});surface.setPointerCapture?.(e.pointerId);
 },{passive:false});
 surface.addEventListener('pointermove',e=>{
  if(!enabled()){reset();return;}if(!points.has(e.pointerId))return;
  e.preventDefault();const before=[...points.values()].slice(0,2);points.set(e.pointerId,{x:e.clientX,y:e.clientY});const after=[...points.values()].slice(0,2);
  if(after.length===1){const dx=after[0].x-before[0].x,dy=after[0].y-before[0].y;
   if(mode()==='move')pan(dx,dy);
   else{const h=Math.max(1,surface.getBoundingClientRect().height);orbit(-dx*Math.PI*2/h,-dy*Math.PI*2/h);}
  }else{
   const centre=p=>({x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2}),a=centre(before),b=centre(after);
   pan(b.x-a.x,b.y-a.y);
   const distance=p=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),d0=distance(before),d1=distance(after);
   if(d0>4&&d1>4)zoom(Math.max(.5,Math.min(2,d1/d0)));
  }
 },{passive:false});
 surface.addEventListener('pointerup',e=>{points.delete(e.pointerId);release(e.pointerId);});
 surface.addEventListener('pointercancel',reset);
 surface.addEventListener('lostpointercapture',e=>points.delete(e.pointerId));
 surface.addEventListener('wheel',e=>{if(!enabled())return;e.preventDefault();onStart();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.002));},{passive:false});
 surface.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!enabled()||hasNavigationModifier(e))return;
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},d=directions[e.key];
  if(d){e.preventDefault();onStart();if(mode()==='move')pan(d[0]*24,d[1]*24);else orbit(d[0]*.18,d[1]*.18);}
  else if(['+','=','-','Home'].includes(e.key)){e.preventDefault();onStart();if(e.key==='Home')fit();else zoom(e.key==='-'?1/1.2:1.2);}
 });
 return{reset};
}
