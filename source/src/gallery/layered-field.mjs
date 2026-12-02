// The live Accounts view with the nine model layers drawn apart.
// Every layer is moved vertically as a whole so that the layers no longer cover
// one another, shallow at the top and deep at the bottom. Within a layer every
// exported position keeps its exact place relative to the others (one uniform
// scale for the whole drawing), and every value keeps its exact number. The
// encoding, floors and picking are those of the merged view (point-reading.mjs,
// which stays unchanged).
import {paintTargetMarks,pointCounts} from './point-reading.mjs';
import {fieldMarkRadius} from './field-interaction.mjs';
import {modelLayerOrder,modelLayer,layerSummary,formatValue} from './model-stack.mjs';

export const ACCOUNT_INK=Object.freeze({computed:'#f0eee5',learned:'#8fd6cb',reference:'#e3b878'});
export const LAYERED_FIELD_SCOPE='LIVE_FIELD_MODEL_LAYERS_DRAWN_APART_WHOLE_LAYER_VERTICAL_SHIFTS_ONE_UNIFORM_SCALE_EXACT_POSITIONS_WITHIN_LAYERS_AND_EXACT_VALUES';
const cache=new WeakMap();
// Model layers ordered shallow to deep, the layer of every exported position and
// the positions that ever carry a nonzero value, which set the frame.
export function fieldLayering(D,S){
 let v=cache.get(D);if(v)return v;
 const order=modelLayerOrder(D,S),rank=new Map(order.map((l,i)=>[l.layer,i])),of=new WeakMap(),positions=S.positionMap(D),support=new Map(order.map(l=>[l.layer,[]]));
 D.positions.target_ids.forEach((id,i)=>of.set(D.positions.local_xyz_metres[i],modelLayer(id)));
 for(const id of D.positions.positive_union_target_ids)support.get(modelLayer(id))?.push(positions.get(id));
 const all=D.positions.positive_union_target_ids.map(id=>positions.get(id)),extent={xmin:Math.min(...all.map(p=>p[0])),xmax:Math.max(...all.map(p=>p[0])),ymin:Math.min(...all.map(p=>p[1])),ymax:Math.max(...all.map(p=>p[1]))};
 v={order,rank,of,support,extent};cache.set(D,v);return v;
}

// The stack layout at zoom 1: one uniform scale and one vertical shift per layer.
export function stackLayout(D,S,width,height,pose,margin=null){
 const L=fieldLayering(D,S),base=S.frameProjection(D,width,height,{...pose,zoom:1}),m=margin??Math.max(6,Math.min(14,height*.016));
 const bands=L.order.map(l=>{const ys=(L.support.get(l.layer).length?L.support.get(l.layer):[[L.extent.xmin,L.extent.ymin,l.mean_z_m],[L.extent.xmax,L.extent.ymax,l.mean_z_m]]).map(p=>base.point(p).y);return{layer:l.layer,number:l.number,ymin:Math.min(...ys),ymax:Math.max(...ys)};});
 const sum=bands.reduce((n,b)=>n+Math.max(4,b.ymax-b.ymin),0),f=Math.min(1,(height*.8-m*(bands.length-1))/sum),total=bands.reduce((n,b)=>n+Math.max(4,b.ymax-b.ymin)*f,0)+m*(bands.length-1);
 let top=Math.max(Math.min(30,(height-total)*.6),(height-total)*.36);const shift=new Map();// clear of the corner labels
 for(const b of bands){shift.set(b.layer,{top,ymin:b.ymin,height:Math.max(4,b.ymax-b.ymin)*f});top+=Math.max(4,b.ymax-b.ymin)*f+m;}
 return{base,f,m,shift,bands,cx:width/2,cy:height/2};
}

export function paintLayeredField(c,{D,S,sample,mode='reveal',wipe=.5,selected=null,policy='value',focusTarget=null,floor=.18,markRadius=null},{width,height},pose){
 if(!['reveal','error','reference'].includes(mode))throw Error('UNKNOWN_TARGET_ACCOUNT');
 if(!['value','nonzero'].includes(policy))throw Error('UNKNOWN_POINT_READING_POLICY');
 if(![width,height,wipe].every(Number.isFinite)||width<=0||height<=0||wipe<0||wipe>1)throw Error('INVALID_POINT_VIEWPORT');
 const L=fieldLayering(D,S),K=stackLayout(D,S,width,height,pose),z=pose.zoom||1,positions=S.positionMap(D);
 // Uniform scale about the frame centre, then the whole-layer shift, then zoom.
 const raw=(xyz,layer=L.of.get(xyz))=>{const p=K.base.point(xyz),s=K.shift.get(layer);const x1=K.cx+(p.x-K.cx)*K.f,y1=s?s.top+(p.y-s.ymin)*K.f:K.cy+(p.y-K.cy)*K.f;return{...p,x:K.cx+(x1-K.cx)*z,y:K.cy+(y1-K.cy)*z};};
 const focus=focusTarget&&positions.has(focusTarget)?raw(positions.get(focusTarget)):null;
 const move=p=>({...p,x:p.x+(focus?width/2-focus.x:0)+(pose.panX||0)*width,y:p.y+(focus?height/2-focus.y:0)+(pose.panY||0)*height});
 const projection={scale:K.base.scale*K.f*z,point:xyz=>move(raw(xyz))},at=(xyz,layer)=>move(raw(xyz,layer));
 c.save();c.clearRect(0,0,width,height);c.fillStyle='#000000';c.fillRect(0,0,width,height);
 // A faint plane for each model layer, around the frame's supported area.
 const e=L.extent,planes=[];
 for(const l of L.order){
  const corners=[[e.xmin,e.ymin],[e.xmax,e.ymin],[e.xmax,e.ymax],[e.xmin,e.ymax]].map(([x,y])=>at([x,y,l.mean_z_m],l.layer));
  c.beginPath();corners.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.globalAlpha=.045;c.fillStyle='#d5ded0';c.fill();c.globalAlpha=.3;c.strokeStyle='#d5ded0';c.lineWidth=.7;c.stroke();
  planes.push({number:l.number,corners});
 }
 // dotted uprights join the corners of neighbouring layers, so the stack reads as one drawn volume.
 c.globalAlpha=.16;c.strokeStyle='#d5ded0';c.lineWidth=.6;c.setLineDash([1.5,3.5]);
 for(let i=1;i<planes.length;i++)for(let k=0;k<4;k++){const a=planes[i-1].corners[k],b=planes[i].corners[k];c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
 c.setLineDash([]);
 // Faint squares locate exported model positions, including present zeros, within each layer's band.
 c.fillStyle='#9caa99';c.globalAlpha=.12;
 for(const id of D.positions.target_ids){const xyz=positions.get(id),layer=L.of.get(xyz),s=K.shift.get(layer),p=projection.point(xyz),q=K.base.point(xyz);if(s&&(q.y<s.ymin-2||q.y>s.ymin+s.height/K.f+2))continue;c.fillRect(p.x,p.y,.8,.8);}
 c.globalAlpha=1;const marks=[],hits=[];
 const draw=(kind,clip=null)=>{
  // each account has its own ink (calculation white, ML cyan, simpler gold); brightness keeps one scale.
  const radius=markRadius??fieldMarkRadius(width,height),drawn=paintTargetMarks(c,{D,S,sample,kind,projection,layer:0,policy,floor,radius,clip,...(ACCOUNT_INK[kind]?{ink:ACCOUNT_INK[kind]}:{})});
  // A soft glow around the brighter marks, in the same ink and from the same brightness.
  if(kind!=='error'){c.save();if(clip){c.beginPath();c.rect(clip.x,clip.y,clip.width,clip.height);c.clip();}c.globalCompositeOperation='lighter';for(const m of drawn){if(!(m.alpha>.45))continue;const g=c.createRadialGradient(m.x,m.y,0,m.x,m.y,radius*4.5);g.addColorStop(0,ACCOUNT_INK[kind]+'66');g.addColorStop(1,ACCOUNT_INK[kind]+'00');c.globalAlpha=Math.min(1,(m.alpha-.35)*1.4);c.fillStyle=g;c.fillRect(m.x-radius*4.5,m.y-radius*4.5,radius*9,radius*9);}c.restore();}
  marks.push(...drawn.map(p=>({...p,kind})));hits.push(...drawn.filter(p=>p.x>=0&&p.x<=width&&p.y>=0&&p.y<=height&&(!clip||p.x>=clip.x&&p.x<=clip.x+clip.width)));
 };
 if(sample.available){
  if(mode==='reveal'){draw('computed',{x:0,y:0,width:width*wipe,height});draw('learned',{x:width*wipe,y:0,width:width*(1-wipe),height});c.strokeStyle='#f0eee55a';c.lineWidth=.7;c.beginPath();c.moveTo(width*wipe,0);c.lineTo(width*wipe,height);c.stroke();}
  else draw(mode==='reference'?'reference':'error');
 }
 // Each layer is named on the left and gives its exact largest value on the right.
 const kinds=mode==='reveal'?['computed','learned']:[mode==='reference'?'reference':'error'],names={computed:'model',learned:'ML',reference:'simpler',error:'max |ML − model|'};
 const summaries=Object.fromEntries(kinds.map(k=>[k,new Map(layerSummary(D,S,sample,k,L.order).map(v=>[v.number,v]))])),labels=[];
 const size=Math.max(10,Math.min(12,height/52));c.font=size+'px Manrope, Arial';
 for(const l of L.order){
  const pts=planes.find(p=>p.number===l.number).corners,left=Math.min(...pts.map(p=>p.x)),right=Math.max(...pts.map(p=>p.x)),band=K.shift.get(l.layer),y=move({x:0,y:K.cy+(band.top+band.height/2-K.cy)*z}).y+size*.35;
  if(y<size*2.6||y>height-size*2.4)continue;
  const name=l.number===1?'model layer 1 · deepest':'model layer '+l.number,nx=Math.max(8,left-c.measureText(name).width-12);
  const value=kinds.map(k=>{const v=summaries[k].get(l.number);return (kinds.length>1?names[k]+' ':mode==='error'?'max |diff| ':'max ')+formatValue(v?.available?v.maximum_abs:null);}).join(' · ');
  c.globalAlpha=.7;c.fillStyle='#bec6ba';c.fillText(name,nx,y);const vx=Math.min(width-8-c.measureText(value).width,right+12);c.globalAlpha=.62;c.fillText(value,vx,y);
  labels.push({number:l.number,name,value,name_x:nx,value_x:vx,y});
 }
 let kept=null;
 if(selected&&positions.has(selected)){
  kept=projection.point(positions.get(selected));c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.arc(kept.x,kept.y,7,0,Math.PI*2);c.moveTo(kept.x-11,kept.y);c.lineTo(kept.x+11,kept.y);c.moveTo(kept.x,kept.y-11);c.lineTo(kept.x,kept.y+11);c.stroke();
 }
 if(sample.available){
  const origin=positions.get(D.positions.positive_union_target_ids[0]),a=projection.point(origin),b=at([origin[0]+1000,origin[1],origin[2]],L.of.get(origin)),length=Math.hypot(b.x-a.x,b.y-a.y),bar=Math.min(length,width*.28);
  c.globalAlpha=.8;c.strokeStyle='#bec6ba';c.lineWidth=1;c.beginPath();c.moveTo(12,height-15);c.lineTo(12+bar,height-15);c.stroke();c.fillStyle='#bec6ba';c.font='12px Manrope, Arial';c.fillText((bar/length).toFixed(2)+' km along grid x · layers drawn apart, only their spacing is added',12,height-25);
 }
 c.restore();
 return{available:sample.available,missing_reason:sample.missing_reason,marks,hits,kept,counts:pointCounts(D,S,sample,0),policy,layer:0,layered:{scale:K.f,margin:K.m,planes,labels,order:L.order.map(l=>l.number),scope:LAYERED_FIELD_SCOPE,source_values_changed:false}};
}
