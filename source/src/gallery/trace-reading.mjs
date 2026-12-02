import {hasNavigationModifier} from '../keyboard.mjs';
import {nearestMark} from './exploration.mjs';
export function traceReadingData(M,data,families,lens,selected){
 const maximum=M.axisMaximum(families,lens,data),series=[];
 for(const family of families)for(const curve of M.curves(family,lens,data))series.push({...curve,family:family.id,role:family.role,active:family.id===selected});
 return{maximum,series,lens,selected,quantity:({mean:'Whole-model target mean',peak:'Maximum target value',error:'Pore-volume-weighted RMSE'})[lens]};
}
export function paintTraceReading(c,width,height,model,{time=86400,scope='all',hoverFamily=null,selection=null,mobile=false}={}){
 const pad={l:width<450?68:94,r:24,t:48,b:58},w=Math.max(1,width-pad.l-pad.r),h=Math.max(1,height-pad.t-pad.b),hits=[];
 const compact=mobile&&width<450;
 c.clearRect(0,0,width,height);c.fillStyle='#08090a';c.fillRect(0,0,width,height);c.font=(compact?'12':'14')+'px Manrope, Arial, sans-serif';c.textAlign='left';c.fillStyle='#d2d5cf';c.fillText(compact?({mean:'Mean target · log view',peak:'Maximum target · log view',error:'ML error (RMSE) · log view'})[model.lens]:model.quantity+' · logarithmic view',pad.l,22);
 for(const f of [0,.5,1]){const y=pad.t+h-f*h;c.strokeStyle='#f0eee526';c.lineWidth=1;c.beginPath();c.moveTo(pad.l,y);c.lineTo(pad.l+w,y);c.stroke();const v=(10**(f*model.maximum)-1)/1e9;c.fillStyle='#bdc7b8';c.fillText(v===0?'0':v.toExponential(1),8,y+4);}
 for(const hour of [0,6,12,18,24]){const x=pad.l+hour/24*w;c.fillStyle='#cbd3c5';c.fillText(hour+' h',x-9,pad.t+h+26);}
 const point=p=>({x:pad.l+p.t/86400*w,y:pad.t+h-Math.log10(1+1e9*p.value)/model.maximum*h});
 const ordered=[...model.series].sort((a,b)=>Number(a.active)-Number(b.active));
 for(const series of ordered){
  if(scope==='selected'&&!series.active)continue;if(!series.active&&series.pattern!==0&&model.lens!=='error')continue;
  c.strokeStyle=series.active?'#f0eee5':'#a9b5a3';c.globalAlpha=series.active?1:series.family===hoverFamily?.8:.24;c.lineWidth=series.active?2.2:series.family===hoverFamily?1.8:1;
  c.setLineDash(series.pattern===1?[8,5]:series.pattern===2?[2,5]:[]);c.beginPath();let previous=null;
  for(const p of series.frames){
   if(p.t>time)break;if(p.value===null){previous=null;continue;}const q=point(p);if(previous===null)c.moveTo(q.x,q.y);else c.lineTo(q.x,q.y);previous=q;
   hits.push({...q,id:hits.length,family:series.family,role:series.role,key:series.key,label:series.label,t:p.t,value:p.value,active:series.active});
  }c.stroke();
 }
 c.globalAlpha=1;c.setLineDash([]);const x=pad.l+time/86400*w;c.strokeStyle='#f0eee566';c.beginPath();c.moveTo(x,pad.t);c.lineTo(x,pad.t+h);c.stroke();
 const kept=selection&&hits.find(p=>p.family===selection.family&&p.key===selection.key&&p.t===selection.t);if(kept){c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(kept.x,kept.y,6,0,Math.PI*2);c.moveTo(kept.x-10,kept.y);c.lineTo(kept.x+10,kept.y);c.moveTo(kept.x,kept.y-10);c.lineTo(kept.x,kept.y+10);c.stroke();}
 c.fillStyle='#bdc7b8';c.fillText('Model time',pad.l+w/2-30,height-8);return{hits,maximum:model.maximum,quantity:model.quantity,kept};
}
export class TraceReader{
 constructor({M,data,families,onPreview=()=>{},onPin=()=>{}}){
  Object.assign(this,{M,data,families,onPreview,onPin});this.canvas=document.getElementById('trace-flat-canvas');this.ctx=this.canvas.getContext('2d');this.scope='all';this.dirty=true;this.selection=null;
  this.canvas.addEventListener('pointermove',e=>{const b=this.canvas.getBoundingClientRect(),hit=nearestMark(this.hits||[],e.clientX-b.left,e.clientY-b.top,22);this.hoverFamily=hit?.family;this.dirty=true;this.onPreview(hit,e);});
  this.canvas.addEventListener('pointerleave',()=>{this.hoverFamily=null;this.dirty=true;this.onPreview(null);});
  this.canvas.addEventListener('click',e=>{const b=this.canvas.getBoundingClientRect(),hit=nearestMark(this.hits||[],e.clientX-b.left,e.clientY-b.top,22);if(hit)this.pin(hit);});
  this.canvas.addEventListener('keydown',e=>{
   if(e.defaultPrevented||hasNavigationModifier(e))return;
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation?.();
   const keys=this.model?.series.filter(s=>s.active).map(s=>s.key)||[];let key=this.selection?.family===this.model?.selected&&keys.includes(this.selection.key)?this.selection.key:keys[0];if(['ArrowUp','ArrowDown'].includes(e.key))key=keys[Math.max(0,Math.min(keys.length-1,keys.indexOf(key)+(e.key==='ArrowDown'?1:-1)))];
   const candidates=(this.hits||[]).filter(p=>p.active&&p.key===key).sort((a,b)=>a.t-b.t);if(!candidates.length)return;
   let i=Math.max(0,candidates.findIndex(p=>p.t===this.selection?.t));i=e.key==='Home'?0:e.key==='End'?candidates.length-1:e.key==='ArrowLeft'?Math.max(0,i-1):e.key==='ArrowRight'?Math.min(candidates.length-1,i+1):i;this.pin(candidates[i]);
  });
 }
 pin(hit){this.selection={...hit};this.dirty=true;this.render();this.onPin(hit);this.onPreview(hit);}
 update({active,family,lens,time}){
  this.active=active;const context=family.id+'|'+lens+'|'+time,key=context+'|'+this.scope;
  if(key!==this.key){const families=this.families.some(f=>f.id===family.id)?this.families:[...this.families,family];this.model=traceReadingData(this.M,this.data,families,lens,family.id);this.time=time;this.key=key;this.dirty=true;if(this.context!==context)this.selection=null;this.context=context;}
  if(active)this.render();
 }
 render(){
  if(!this.active||!this.ctx)return;const b=this.canvas.getBoundingClientRect(),w=Math.max(1,b.width),h=Math.max(1,b.height),d=Math.min(window.devicePixelRatio||1,1.75);
  if(w!==this.width||h!==this.height){this.width=w;this.height=h;this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);this.dirty=true;}
  const mobile=window.innerWidth<1000;if(mobile!==this.mobile){this.mobile=mobile;this.dirty=true;}
  if(!this.dirty)return;this.dirty=false;this.ctx.setTransform(d,0,0,d,0,0);this.hits=paintTraceReading(this.ctx,w,h,this.model,{time:this.time,scope:this.scope,hoverFamily:this.hoverFamily,selection:this.selection,mobile}).hits;
 }
}
