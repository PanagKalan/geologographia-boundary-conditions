import {hasNavigationModifier} from '../keyboard.mjs';
// The accepted field painter keeps its original bytes. Capture only exhibition
// key routing here; stopping propagation leaves the browser default available.
export function bindFieldKeyboard(canvas,zoom){
 canvas.addEventListener('keydown',e=>{
  if(e.defaultPrevented||hasNavigationModifier(e)){e.stopImmediatePropagation?.();return;}
  if(e.key==='='){e.preventDefault();e.stopImmediatePropagation?.();zoom(1.2);}
 },{capture:true});
}
// Touch area is independent of visible marks; no scientific values are removed.
export function nearbyTargets(hits,x,y,radius=22){const seen=new Set();return hits.map(p=>({...p,distance:Math.hypot(p.x-x,p.y-y)})).filter(p=>p.distance<=radius).sort((a,b)=>a.distance-b.distance).filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return true;}).slice(0,10);}
export const fieldMarkRadius=(width,height)=>Math.max(1.05,Math.min(1.7,Math.min(width,height)/280));
export function bindFieldTouch(canvas,{enabled,orbit,pan,zoom,pick,mode=()=> 'rotate'}){
 const points=new Map();let tap=null,multi=false;const reset=()=>{points.clear();tap=null;multi=false;},stop=e=>{e.preventDefault();e.stopImmediatePropagation?.();};
 canvas.addEventListener('pointerdown',e=>{if(!enabled()||e.pointerType==='mouse'&&e.button!==0)return;stop(e);if(!points.size){tap={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};multi=false;}points.set(e.pointerId,{x:e.clientX,y:e.clientY});multi ||= points.size>1;canvas.setPointerCapture?.(e.pointerId);},{capture:true,passive:false});
 canvas.addEventListener('pointermove',e=>{if(!enabled()){reset();return;}if(!points.has(e.pointerId))return;stop(e);const before=[...points.values()].slice(0,2);points.set(e.pointerId,{x:e.clientX,y:e.clientY});const after=[...points.values()].slice(0,2);if(after.length===1&&!multi){tap.moved ||= Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10;if(tap.moved){const dx=after[0].x-before[0].x,dy=after[0].y-before[0].y;if(mode()==='move')pan(dx,dy);else orbit(dx*.008,dy*.006);}}else if(after.length===2){const distance=p=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),a=distance(before),b=distance(after);if(a>4&&b>4)zoom(Math.max(.5,Math.min(2,b/a)));pan(((after[0].x+after[1].x)-(before[0].x+before[1].x))/2,((after[0].y+after[1].y)-(before[0].y+before[1].y))/2);}},{capture:true,passive:false});
 canvas.addEventListener('pointerup',e=>{if(!points.has(e.pointerId))return;stop(e);const select=!multi&&tap?.id===e.pointerId&&!tap.moved&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=12;points.delete(e.pointerId);if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(select){const b=canvas.getBoundingClientRect();pick(e.clientX-b.left,e.clientY-b.top);}if(!points.size)reset();},{capture:true,passive:false});
 canvas.addEventListener('keydown',e=>{if(e.defaultPrevented||!enabled()||mode()!=='move'||hasNavigationModifier(e))return;const direction={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(direction){stop(e);pan(...direction);}},{capture:true});
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,reset,{capture:true});return{reset};
}
