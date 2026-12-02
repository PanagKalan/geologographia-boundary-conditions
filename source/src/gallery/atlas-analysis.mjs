import {ATLAS_PALETTE} from './atlas-palette.mjs';
export const ARCHIVE_SECTIONS=Object.freeze({storage:'Geological storage',eor:'Enhanced oil recovery',industry:'Industrial capture',africa:'African projects',removal:'Carbon removal'});
// Counts describe the dated research index, not emissions, capacity or operation.
export function archiveAnalysis(A){
 const group=key=>{const map=new Map();for(const p of A.records){const name=String(p[key]||'Undated');if(!map.has(name))map.set(name,[]);map.get(name).push(p.id);}return [...map].map(([name,ids])=>({name,ids,count:ids.length})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));};
 return{total:A.records.length,countries:group('country'),sections:group('archive_group'),labels:group('reported').sort((a,b)=>a.name.localeCompare(b.name)),scope:'COUNTS_OF_DATED_ARCHIVAL_RECORDS_NOT_CO2_QUANTITIES'};
}
export class AtlasAnalysis{
 constructor(A,browse,emphasize=()=>{},viewGlobe=()=>{}){
  this.A=A;this.data=archiveAnalysis(A);this.browse=browse;this.emphasize=emphasize;this.rows=[];this.focus=null;
  const $=id=>document.getElementById(id),make=(row,kind)=>{
   const b=document.createElement('button');b.type='button';b.className='archive-count-row';b.setAttribute('aria-pressed','false');
   const label=document.createElement('span'),track=document.createElement('i'),fill=document.createElement('i'),n=document.createElement('b'),kept=document.createElement('span');
   label.textContent=ARCHIVE_SECTIONS[row.name]||row.name;fill.style.width=(row.count/this.data.total*100)+'%';track.append(fill);n.textContent=row.count;kept.className='archive-kept-marks';kept.setAttribute('aria-hidden','true');track.append(kept);b.append(label,track,n);
   const entry={...row,kind,button:b,kept,title:(kind==='label'?'Source label ':'')+(ARCHIVE_SECTIONS[row.name]||row.name)};this.rows.push(entry);
   b.addEventListener('click',()=>{this.focus=this.focus===entry?null:entry;this.sync();});
   return b;
  };
  $('atlas-analysis-total').textContent=this.data.total+' records / '+this.data.countries.length+' countries';$('atlas-register').open=globalThis.window?.innerWidth>=1000&&globalThis.window?.innerHeight>=760;
  $('atlas-section-counts').replaceChildren(...this.data.sections.map(r=>make(r,'section')));$('atlas-label-counts').replaceChildren(...this.data.labels.map(r=>make(r,'label')));$('atlas-country-counts').replaceChildren(...this.data.countries.map(r=>make(r,'country')));
  $('atlas-focus-clear').addEventListener('click',()=>{const opener=this.focus?.button;this.focus=null;this.sync();opener?.focus({preventScroll:true});});
  $('atlas-focus-view').addEventListener('click',()=>viewGlobe());
  $('atlas-focus-browse').addEventListener('click',()=>{if(this.focus)this.browse($('atlas-focus-browse'),this.focus.ids,this.focus.title);});
 }
 emit(){this.emphasize(this.focus?.ids||null);}
 sync(){
  const $=id=>document.getElementById(id),thread=this.state?.score.thread||[],p=this.focus;
  for(const row of this.rows){
   row.button.setAttribute('aria-pressed',String(row===p));const kept=thread.map((id,i)=>({id,i})).filter(p=>row.ids.includes(p.id));
   row.button.setAttribute('aria-label',`Emphasise ${row.count} archive records: ${row.title}${kept.length?'. '+kept.length+' of your places':''}`);
   row.kept.replaceChildren(...kept.map(p=>{const n=document.createElement('i');n.style.background=ATLAS_PALETTE[p.i%ATLAS_PALETTE.length];return n;}));
  }
  $('atlas-register-focus').hidden=!p;$('atlas-analysis').setAttribute('data-focused',String(!!p));
  if(p){$('atlas-focus-status').textContent=p.title+' · '+p.count+' records';$('atlas-focus-browse').textContent='Browse these records';}
  $('stage').setAttribute('data-atlas-focus',String(!!p));this.emit();
 }
 highlightPlace(id=null){for(const row of this.rows)row.button.setAttribute('data-place-highlight',String(!!id&&row.ids.includes(id)));}
 render(state){this.state=state;if(state.route!=='atlas')this.highlightPlace(null);document.getElementById('atlas-analysis').hidden=state.route!=='atlas';this.sync();}
}
export function paintRelationChain(c,places,box,draw,{size=12,ink='#59695d'}={}){
 const {x,y,w,h}=box,n=places.length;if(!n)return{nodes:[],edges:[],scope:'VISITOR_AUTHORED_RELATION'};
 const nodes=places.map((p,i)=>({...p,x:x+(i%2?.76:.24)*w,y:y+(i+.5)/n*h})),edges=[];
 c.save();for(let i=1;i<n;i++){const a=nodes[i-1],b=nodes[i];draw.line(c,a.x,a.y,b.x,b.y,'#6a796f66',.8);edges.push({from:a.id,to:b.id});}
 for(const p of nodes){c.strokeStyle=p.colour;c.lineWidth=1;c.beginPath();c.arc(p.x,p.y,Math.max(7,size*.7),0,Math.PI*2);c.stroke();draw.text(c,String(p.ordinal),p.x-size*.25,p.y+size*.32,size*.8,undefined,ink);}
 c.restore();return{nodes,edges,scope:'VISITOR_AUTHORED_RELATION_NOT_TRANSPORT_OR_FLOW'};
}
// Shared fixed log bins; present zeros and absent accounts remain distinct.
export function targetDistribution(D,S,sample,kind,bins=12){
 const available=sample.available&&(kind==='error'?sample.frame.computed.available&&sample.frame.learned.available:sample.frame[kind]?.available);
 if(!available)return{available:false,counts:[],zero:null,scope:'ACCOUNT_UNAVAILABLE_NOT_ZERO'};
 const values=S.pointsFor(D,sample.frame,kind),maximum=kind==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum,counts=Array(bins).fill(0);
 for(const p of values){const i=Math.min(bins-1,Math.floor(S.luminance(Math.abs(p.value),maximum)*bins));counts[i]++;}
 const missing=new Set(D.source_missing_target_ids),present=D.positions.target_ids.filter(id=>!missing.has(id)).length;
 return{available:true,counts,positive:values.length,zero:present-values.length,source_missing:D.source_missing_target_ids.length,maximum,scope:'COUNT_OF_NONZERO_TARGETS_AT_EXPORTED_POSITIONS_IN_FIXED_LOG_VALUE_BINS'};
}
export function paintTargetDistributions(c,{D,S,sample,accounts,box,draw,size=11}){
 const reports=accounts.map(([kind])=>({kind,...targetDistribution(D,S,sample,kind)})),max=Math.max(1,...reports.flatMap(r=>r.counts)),colours={computed:'#79412d',learned:'#3f6255',reference:'#636037',error:'#416574'},gap=12,cw=(box.w-gap*(reports.length-1))/reports.length;
 for(const [j,r]of reports.entries()){
  const x=box.x+j*(cw+gap),base=box.y+box.h-22;draw.text(c,({computed:'Computed',learned:'ML',reference:'Simpler',error:'|Δ|'})[r.kind],x,box.y+size,size,undefined,colours[r.kind]);
  if(!r.available){draw.text(c,'Unavailable',x,base,size,undefined,colours[r.kind]);continue;}
  const step=cw/r.counts.length,h=Math.max(6,box.h-46);c.fillStyle=colours[r.kind];for(const [i,n]of r.counts.entries())if(n)c.fillRect(x+i*step,base-n/max*h,Math.max(1,step-1),n/max*h);
  draw.line(c,x,base,x+cw,base,'#59695d66',.6);draw.text(c,'Zero: '+r.zero,x,base+size+4,Math.max(10,size-1),undefined,'#59695d');
 }
 return{reports,shared_count_max:max,meaning:'HISTOGRAM_OF_NONZERO_EXPORTED_TARGET_VALUES_NOT_CO2_MASS'};
}
