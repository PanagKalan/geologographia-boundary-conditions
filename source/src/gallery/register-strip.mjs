// interface for the evidential registers and the scale of each movement.
// It reads state and supplied data. It never changes a route, value or record.
import {REGISTERS,REGISTER_ORDER,registersFor,registerCaption,registerIcon} from './evidence-register.mjs';

export function movementScales({A,R,D}){
 const depths=R.layers.map(l=>l.mean_depth_m_bsl),countries=new Set(A.records.map(r=>r.country).filter(Boolean)).size,hours=Math.max(...D.selected_times_seconds)/3600;
 const fmt=n=>Math.round(n).toLocaleString('en-GB');
 return[
  {short:'Everyday ground',long:'An everyday surface and what supports it'},
  {short:A.records.length+' records · '+countries+' countries',long:A.records.length+' dated archival records in '+countries+' countries'},
  {short:fmt(Math.min(...depths))+'–'+fmt(Math.max(...depths))+' m below sea',long:'Interpreted footprints at '+Math.min(...depths).toFixed(1)+'–'+Math.max(...depths).toFixed(1)+' m below sea level'},
  {short:R.layers.length+' interpreted outlines',long:R.layers.length+' interpreted outlines at their representative depths'},
  {short:'0–'+hours+' h · 1999–2010',long:'A frozen model day of '+hours+' hours with five exported frames, and Layer 9 against the seismic surveys of 1999–2010'},
  {short:'No closure date',long:'An imagined closure, with no date or forecast'},
  {short:'Speculative sheet',long:'A speculative sheet you compose and keep'}
 ];
}

export class RegisterStrip{
 constructor({A,R,D,movementButtons=[]}={}){
  const $=id=>document.getElementById(id);this.$=$;this.key='';
  this.button=$('register-open');this.marks=$('register-marks');this.caption=$('register-caption');this.dialog=$('register-dialog');this.list=$('register-list');
  if(this.list)this.list.innerHTML=REGISTER_ORDER.map(kind=>{const r=REGISTERS[kind];return'<li data-register="'+kind+'"><span class="register-mark" style="color:'+r.colour+'">'+registerIcon(kind)+'</span><span class="register-entry"><strong>'+r.name+'</strong> <em>'+r.short+'</em><span>'+r.meaning+'</span></span></li>';}).join('');
  this.button?.addEventListener('click',()=>{if(!this.dialog)return;this.dialog.showModal();$('register-close')?.focus();});
  $('register-close')?.addEventListener('click',()=>{this.dialog?.close();this.button?.focus();});
  this.dialog?.addEventListener('cancel',()=>this.button?.focus());
  // On phones the key sits in the footer's stacking context so it stays above and reachable.
  // on wide screens the key is the legend in the corner of the plate.
  this.strip=$('register-strip');this.mastheadHome=this.strip?.parentElement||null;this.anchor=this.strip?.nextElementSibling||null;this.plateHome=$('plate-legend');this.desktopHome=this.mastheadHome;this.phoneHome=$('score-footer');
  this.place=()=>{if(!this.strip||!this.mastheadHome||!this.phoneHome)return;const width=window.innerWidth||1024,phone=width<=760,home=phone?this.phoneHome:width>=1000&&this.plateHome&&this.route!=='ending'?this.plateHome:this.mastheadHome;if(this.strip.parentElement===home)return;if(home===this.mastheadHome)home.insertBefore(this.strip,this.anchor&&this.anchor.parentElement===home?this.anchor:null);else home.append(this.strip);};
  this.place();window.addEventListener?.('resize',this.place);
  if(A&&R&&D){const scales=movementScales({A,R,D});for(const [i,b]of movementButtons.entries()){const s=scales[i];if(!s)continue;const span=document.createElement('span');span.setAttribute('class','movement-scale');span.setAttribute('aria-hidden','true');span.textContent=s.short;b.append(span);b.setAttribute('title',s.long);b.setAttribute('aria-label',(b.getAttribute('aria-label')||'')+'. '+s.long);}}
 }
 render(state){
  // the map plate carries its own legend in the preview; there the key returns to the masthead.
  if(this.route!==state.route){this.route=state.route;this.place?.();}
  const kinds=registersFor(state),key=kinds.join('|')+'/'+registerCaption(state);if(key===this.key)return;this.key=key;
  if(this.marks)this.marks.innerHTML=kinds.map(k=>'<span class="register-chip" data-register="'+k+'" style="color:'+REGISTERS[k].colour+'">'+registerIcon(k)+'<span class="register-name">'+REGISTERS[k].name+'</span></span>').join('');
  if(this.caption)this.caption.textContent=registerCaption(state);
  this.button?.setAttribute('aria-label','In view: '+kinds.map(k=>REGISTERS[k].name+' ('+REGISTERS[k].short.toLowerCase()+')').join(', ')+'. How to read the images');
  this.button?.setAttribute('data-registers',kinds.join(' '));
  if(this.list)for(const li of this.list.children||[])li.setAttribute?.('data-current',String(kinds.includes(li.getAttribute?.('data-register'))));
 }
}
