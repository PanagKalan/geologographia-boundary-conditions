import {hasNavigationModifier} from '../keyboard.mjs';
// Finger-sized hit areas use projected archival locators, never moved coordinates.
export function nearbyAtlasPlaces(points,x,y,radius=28){
 if(![x,y,radius].every(Number.isFinite)||radius<=0)return[];
 const seen=new Set();
 return points.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))
  .map(p=>({...p,distance:Math.hypot(p.x-x,p.y-y)}))
  .filter(p=>p.distance<=radius).sort((a,b)=>a.distance-b.distance)
  .filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return true;});
}

// One finger turns, two fingers zoom. A completed pinch/drag cannot select a place.
// This surface sits above the canvas on phones; legacy desktop inputs stay separate.
export function bindAtlasGestures(surface,{enabled,orbit,zoom,pick,fit,browse,onStart=()=>{},onEnd=()=>{}}){
 const points=new Map();let tap=null,multi=false;
 const release=id=>{if(surface.hasPointerCapture?.(id))surface.releasePointerCapture(id);};
 function reset(){const ids=[...points.keys()];points.clear();tap=null;multi=false;for(const id of ids){onEnd(id);release(id);}}
 surface.addEventListener('pointerdown',e=>{
  if(!enabled()||e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();if(!points.size){tap={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};multi=false;}
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});multi ||= points.size>1;
  onStart(e.pointerId);surface.setPointerCapture?.(e.pointerId);
 },{passive:false});
 surface.addEventListener('pointermove',e=>{
  if(!enabled()){reset();return;}if(!points.has(e.pointerId))return;e.preventDefault();
  const before=[...points.values()].slice(0,2);points.set(e.pointerId,{x:e.clientX,y:e.clientY});const after=[...points.values()].slice(0,2);
  if(after.length===1&&!multi){
   if(tap)tap.moved ||= Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10;
   if(tap?.moved){const h=Math.max(1,surface.getBoundingClientRect().height);orbit(-(after[0].x-before[0].x)*Math.PI*2/h,-(after[0].y-before[0].y)*Math.PI*2/h);}
  }else if(after.length===2){
   const distance=p=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),a=distance(before),b=distance(after);
   if(a>4&&b>4)zoom(Math.max(.5,Math.min(2,b/a)));
  }
 },{passive:false});
 surface.addEventListener('pointerup',e=>{
  if(!points.has(e.pointerId))return;e.preventDefault();
  const select=enabled()&&points.size===1&&!multi&&tap?.id===e.pointerId&&!tap.moved&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=12;
  points.delete(e.pointerId);onEnd(e.pointerId);release(e.pointerId);if(!points.size){tap=null;multi=false;}
  if(select)pick(e);
 });
 surface.addEventListener('pointercancel',reset);
 surface.addEventListener('lostpointercapture',e=>{if(points.has(e.pointerId))reset();});
 surface.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!enabled()||hasNavigationModifier(e))return;const d={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]}[e.key];
  if(d){e.preventDefault();orbit(...d);}else if(['+','=','-','Home','Enter',' '].includes(e.key)){
   e.preventDefault();if(e.key==='Home')fit();else if(e.key==='Enter'||e.key===' ')browse();else zoom(e.key==='-'?1/1.2:1.2);
  }
 });
 return{reset};
}

export function mobileScenePixelRatio(width,height,deviceRatio=1){
 return Math.max(1,Math.min(deviceRatio||1,2,Math.sqrt(1200000/Math.max(1,width*height))));
}
