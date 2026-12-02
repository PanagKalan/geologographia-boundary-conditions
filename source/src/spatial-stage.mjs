// Canvas point-field exhibition scene. Every data mark has a source target ID.
// No surfaces, voxels, forecast interpolation, CO2 particles or mass are inferred.
export class SpatialStage{
 constructor(canvas,onPick){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');if(!this.ctx)throw Error('SPATIAL_CANVAS_UNAVAILABLE');this.onPick=onPick;
  this.pose={yaw:-.55,pitch:.42,zoom:1,whole:false};this.dirty=true;this.hits=[];
  this.width=1;this.height=1;
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')this.fit();else if(e.key==='+'||e.key==='-')this.zoom(e.key==='+'?1.2:1/1.2);else this.orbit(e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0,e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0);}});
  canvas.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};canvas.setPointerCapture?.(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!this.drag)return;const dx=e.clientX-this.drag.lastX,dy=e.clientY-this.drag.lastY;
   this.drag.moved ||= Math.hypot(e.clientX-this.drag.x,e.clientY-this.drag.y)>5;
   if(this.drag.moved){this.pose.yaw+=dx*.008;this.pose.pitch=Math.max(-1.45,Math.min(1.45,this.pose.pitch+dy*.006));this.dirty=true;}
   this.drag.lastX=e.clientX;this.drag.lastY=e.clientY;
  });
  canvas.addEventListener('pointerup',e=>{if(this.drag&&!this.drag.moved){const b=canvas.getBoundingClientRect();this.pick(e.clientX-b.left,e.clientY-b.top);}this.drag=null;});
  canvas.addEventListener('pointercancel',()=>{this.drag=null;});
  canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY<0?1.1:1/1.1);},{passive:false});
 }
 update(data,sample,options){
  if(!this.map||this.data!==data){this.map=window.GG_SPATIAL.positionMap(data);this.data=data;}
  const key=[sample.family?.id,sample.frame?.t,sample.missing_reason,options.mode,options.layer,options.wipe,options.selected,options.active].join('|');
  if(key!==this.key){this.key=key;this.sample=sample;this.options=options;this.dirty=true;}
 }
 orbit(dx,dy=0){this.pose.yaw+=dx;this.pose.pitch=Math.max(-1.45,Math.min(1.45,this.pose.pitch+dy));this.dirty=true;}
 zoom(factor){this.pose.zoom=Math.max(.45,Math.min(4,this.pose.zoom*factor));this.dirty=true;}
 fit(whole=false){this.pose={yaw:-.55,pitch:.42,zoom:1,whole};this.dirty=true;}
 plan(){this.pose.yaw=0;this.pose.pitch=Math.PI/2;this.pose.zoom=1;this.dirty=true;}
 pick(x,y){
  const hit=this.hits.filter(p=>Math.hypot(p.x-x,p.y-y)<15).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  if(hit)this.onPick(hit.id);
 }
 render(){
  if(!this.options?.active||!this.ctx)return;
  const rect=this.canvas.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height),d=Math.min(window.devicePixelRatio||1,1.75);
  if(w!==this.width||h!==this.height){this.width=w;this.height=h;this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);this.dirty=true;}
  if(!this.dirty)return;this.dirty=false;
  const c=this.ctx,S=window.GG_SPATIAL,data=this.data,fr=this.sample.frame,o=this.options;
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.fillStyle=this.backgroundColor||'#050607';c.fillRect(0,0,w,h);this.hits=[];
  const frame=S.frameProjection(data,w,h,this.pose),point=id=>frame.point(this.map.get(id));
  // Faint sampled representative positions establish context, not empty cells.
  c.fillStyle='#465052';c.globalAlpha=.25;
  for(const id of data.positions.context_target_ids){if(o.layer&&Math.floor((id-1)/7552)+1!==o.layer)continue;const p=point(id);if(p.x>=0&&p.y>=0&&p.x<=w&&p.y<=h)c.fillRect(p.x,p.y,1,1);}
  c.globalAlpha=1;
  this.contextGuides?.(c,frame,o);
  if(!this.sample.available){if(this.showUnavailableText!==false){c.font='12px Arial';c.textAlign='center';c.fillStyle='#c5cfca';c.fillText('No spatial frame for this request.',w/2,h/2);c.textAlign='left';}return;}
  const cutoff=w*o.wipe;
  const draw=(kind,clip)=>{
   c.save();if(clip){c.beginPath();c.rect(clip[0],0,clip[1],h);c.clip();}
   const marks=S.pointsFor(data,fr,kind,o.layer).map(m=>({...m,...point(m.id)})).sort((a,b)=>a.depth-b.depth);
   for(const p of marks){if(p.x<-5||p.x>w+5||p.y<-5||p.y>h+5)continue;
    const strength=S.luminance(Math.abs(p.value),kind==='error'?data.scales.error_absolute_maximum:data.scales.value_maximum);
    c.globalAlpha=.18+.82*strength;c.fillStyle='#f2f2e7';c.strokeStyle='#f2f2e7';c.lineWidth=.85;
    const radius=w<450?1.75:2.15;
    if(kind==='error'&&p.value<0){c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.stroke();}
    else{c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.fill();}
    if(strength>.65){c.globalAlpha=.055*strength;c.beginPath();c.arc(p.x,p.y,radius*2.8,0,Math.PI*2);c.fill();}
    if(!clip||(p.x>=clip[0]&&p.x<=clip[0]+clip[1]))this.hits.push(p);
   }
   c.restore();
  };
  if(o.mode==='reveal'){draw('computed',[0,cutoff]);draw('learned',[cutoff,w-cutoff]);c.strokeStyle='#d3d6ce99';c.lineWidth=1;c.beginPath();c.moveTo(cutoff,0);c.lineTo(cutoff,h);c.stroke();}
  else draw(o.mode==='reference'?'reference':'error');
  c.globalAlpha=1;
  if(o.selected&&this.map.has(o.selected)){const p=point(o.selected);c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.arc(p.x,p.y,7,0,Math.PI*2);c.moveTo(p.x-11,p.y);c.lineTo(p.x+11,p.y);c.moveTo(p.x,p.y-11);c.lineTo(p.x,p.y+11);c.stroke();}
  if(fr.t===0&&this.showInitialText!==false){c.font='13px Georgia';c.textAlign='center';c.fillStyle='#d0d4c9';c.fillText('The day has not yet elapsed.',w/2,h/2-8);c.font='11px Arial';c.fillText('Present targets have value zero. Advance to 6 h.',w/2,h/2+13);c.textAlign='left';}
  // Axis scale for x direction. Vertical exaggeration is stated in the DOM.
  const origin=this.map.get(data.positions.positive_union_target_ids[0]);
  const a=frame.point(origin),b=frame.point([origin[0]+1000,origin[1],origin[2]]),length=Math.hypot(b.x-a.x,b.y-a.y);
  c.strokeStyle='#aeb9b5';c.lineWidth=1;c.beginPath();c.moveTo(14,h-17);c.lineTo(14+Math.min(length,w*.28),h-17);c.stroke();
  c.fillStyle='#aeb9b5';c.font='9px Arial';c.fillText((Math.min(length,w*.28)/length).toFixed(2)+' km along grid x',14,h-24);
 }
}
if(typeof window!=='undefined')window.GG_SPATIAL_VIEW={create:(canvas,onPick)=>new SpatialStage(canvas,onPick)};
