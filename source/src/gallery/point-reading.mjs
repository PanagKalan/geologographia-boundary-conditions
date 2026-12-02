// Every mark keeps its exact exported target ID and value. Display contrast
// is explicit; neither policy thresholds, samples or changes the source field.
export const FIELD_DIFFERENCE_INK=Object.freeze({lower:'#8ec4d5',higher:'#edb38e'});
import {fieldMarkRadius} from './field-interaction.mjs';
export function pointAlpha(S,value,maximum,policy='value',floor=.18){
 if(!['value','nonzero'].includes(policy))throw Error('UNKNOWN_POINT_READING_POLICY');
 const strength=S.luminance(Math.abs(value),maximum);
 return policy==='value'?strength:floor+(1-floor)*strength;
}
export function pointCounts(D,S,sample,layer=0){
 if(!Number.isInteger(layer)||layer<0||layer>9)throw Error('INVALID_MODEL_LAYER_READING');
 if(!sample.available)return{available:false,missing_reason:sample.missing_reason,layer,computed:null,learned:null,reference:null,error:null};
 return{available:true,missing_reason:null,layer,...Object.fromEntries(['computed','learned','reference','error'].map(kind=>[kind,S.pointsFor(D,sample.frame,kind,layer).length]))};
}
export function paintTargetMarks(c,{D,S,sample,kind,projection,layer=0,policy='value',ink='#f0eee5',radius=1.25,clip=null,floor=.18}){
 if(!['computed','learned','reference','error'].includes(kind))throw Error('UNKNOWN_TARGET_ACCOUNT');
 if(!['value','nonzero'].includes(policy))throw Error('UNKNOWN_POINT_READING_POLICY');
 if(!Number.isInteger(layer)||layer<0||layer>9)throw Error('INVALID_MODEL_LAYER_READING');
 if(!sample.available)return[];
 const positions=S.positionMap(D),marks=S.pointsFor(D,sample.frame,kind,layer).map(m=>({...m,...projection.point(positions.get(m.id))}));
 c.save();if(clip){c.beginPath();c.rect(clip.x,clip.y,clip.width,clip.height);c.clip();}
 c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=.8;
 const maximum=kind==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum;
 for(const mark of [...marks].sort((a,b)=>a.depth-b.depth)){
  mark.alpha=pointAlpha(S,mark.value,maximum,policy,floor);c.globalAlpha=mark.alpha;c.beginPath();c.arc(mark.x,mark.y,radius,0,Math.PI*2);
  if(kind==='error'){c.strokeStyle=FIELD_DIFFERENCE_INK.lower;c.fillStyle=FIELD_DIFFERENCE_INK.higher;}
  if(kind==='error'&&mark.value<0)c.stroke();else c.fill();
 }
 c.restore();return marks;
}
export function paintDesktopField(c,{D,S,sample,mode='reveal',wipe=.5,layer=0,selected=null,policy='value',focusTarget=null,floor=.18,markRadius=null},{width,height},pose){
 if(!['reveal','error','reference'].includes(mode))throw Error('UNKNOWN_TARGET_ACCOUNT');
 if(!['value','nonzero'].includes(policy))throw Error('UNKNOWN_POINT_READING_POLICY');
 if(![width,height,wipe].every(Number.isFinite)||width<=0||height<=0||wipe<0||wipe>1)throw Error('INVALID_POINT_VIEWPORT');
 c.save();c.clearRect(0,0,width,height);c.fillStyle='#000000';c.fillRect(0,0,width,height);
 const base=S.frameProjection(D,width,height,pose),positions=S.positionMap(D),focus=focusTarget&&positions.has(focusTarget)?base.point(positions.get(focusTarget)):null;
 const projection={scale:base.scale,point:xyz=>{const p=base.point(xyz);return{...p,x:p.x+(focus?width/2-focus.x:0)+(pose.panX||0)*width,y:p.y+(focus?height/2-focus.y:0)+(pose.panY||0)*height};}};
 // These faint square locators show the exported model geometry, regardless
 // of whether a value is zero. They are distinct from the circular data marks.
 c.fillStyle='#9caa99';c.globalAlpha=.12;
 for(const id of D.positions.target_ids){if(layer&&Math.floor((id-1)/7552)+1!==layer)continue;const p=projection.point(positions.get(id));c.fillRect(p.x,p.y,.8,.8);}
 c.globalAlpha=1;let marks=[],hits=[];
 const draw=(kind,clip=null)=>{
  const drawn=paintTargetMarks(c,{D,S,sample,kind,projection,layer,policy,floor,radius:markRadius??fieldMarkRadius(width,height),clip});
  marks.push(...drawn.map(p=>({...p,kind})));hits.push(...drawn.filter(p=>p.x>=0&&p.x<=width&&p.y>=0&&p.y<=height&&(!clip||p.x>=clip.x&&p.x<=clip.x+clip.width)));
 };
 if(sample.available){
  if(mode==='reveal'){draw('computed',{x:0,y:0,width:width*wipe,height});draw('learned',{x:width*wipe,y:0,width:width*(1-wipe),height});c.strokeStyle='#f0eee55a';c.lineWidth=.7;c.beginPath();c.moveTo(width*wipe,0);c.lineTo(width*wipe,height);c.stroke();}
  else draw(mode==='reference'?'reference':'error');
 }
 let kept=null;
 if(selected&&positions.has(selected)&&(!layer||Math.floor((selected-1)/7552)+1===layer)){
  kept=projection.point(positions.get(selected));c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.arc(kept.x,kept.y,7,0,Math.PI*2);c.moveTo(kept.x-11,kept.y);c.lineTo(kept.x+11,kept.y);c.moveTo(kept.x,kept.y-11);c.lineTo(kept.x,kept.y+11);c.stroke();
 }
 if(sample.available){
  const origin=positions.get(D.positions.positive_union_target_ids[0]),a=projection.point(origin),b=projection.point([origin[0]+1000,origin[1],origin[2]]),length=Math.hypot(b.x-a.x,b.y-a.y),bar=Math.min(length,width*.28);
  c.globalAlpha=.8;c.strokeStyle='#bec6ba';c.lineWidth=1;c.beginPath();c.moveTo(12,height-15);c.lineTo(12+bar,height-15);c.stroke();c.fillStyle='#bec6ba';c.font='12px Manrope, Arial';c.fillText((bar/length).toFixed(2)+' km along grid x',12,height-25);
 }
 c.restore();return{available:sample.available,missing_reason:sample.missing_reason,marks,hits,kept,counts:pointCounts(D,S,sample,layer),policy,layer};
}
