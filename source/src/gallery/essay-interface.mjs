import {MOVEMENTS,movementFor,movementRoute,evidenceMargin,FRAMEWORK} from './essay.mjs';
import {controlIcon} from './control-graphics.mjs';
import {ACT_GLOSS} from './plain-copy.mjs';
import {ACT_ORDER} from './plates.mjs';
export class EssayInterface{
 constructor({navigate,question,evidence,frameworkAction}){
  this.$=id=>document.getElementById(id);Object.assign(this,{navigate,question,evidence,frameworkAction});
  this.movementButtons=MOVEMENTS.map((m,i)=>{const b=document.createElement('button');b.type='button';b.id='movement-'+m.id;b.setAttribute('data-act',m.act);b.innerHTML='<span class="movement-icon" aria-hidden="true">'+controlIcon(m.icon)+'</span><span class="movement-name">'+m.name+'</span><span class="movement-short" aria-hidden="true">'+m.short+'</span>';b.setAttribute('aria-label',m.verb);b.addEventListener('click',()=>navigate(movementRoute(i)));return b;});
  // The four acts head their entries in one row; their buttons still open the definition of each word.
  const row=[];for(const act of ACT_ORDER){const head=this.$('phase-'+act);if(head)row.push(head);row.push(...this.movementButtons.filter(b=>b.getAttribute('data-act')===act));}
  this.$('movement-nav').replaceChildren(...row);this.$('movement-nav').setAttribute('aria-label','The visit in four acts');
  this.$('essay-change').addEventListener('click',()=>question(this.$('essay-change')));this.$('essay-evidence').addEventListener('click',()=>evidence(this.margin.action,this.$('essay-evidence')));
  this.$('essay-critical').addEventListener('click',()=>evidence('critical',this.$('essay-critical')));
  for(const key of Object.keys(FRAMEWORK)){const b=this.$('phase-'+key);if(!b.querySelector?.('.phase-gloss')){const g=document.createElement('span');g.setAttribute('class','phase-gloss');g.setAttribute('aria-hidden','true');g.textContent=ACT_GLOSS[key];b.append(g);}b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','framework-dialog');b.setAttribute('aria-label',FRAMEWORK[key].title);b.addEventListener('click',()=>this.openFramework(key,b));}
  this.$('framework-action').addEventListener('click',()=>{this.$('framework-dialog').close();frameworkAction(this.frameworkKey,this.frameworkOpener);});
  this.$('framework-close').addEventListener('click',()=>{this.$('framework-dialog').close();this.frameworkOpener?.focus();});
  this.$('framework-dialog').addEventListener('cancel',()=>this.frameworkOpener?.focus());
 }
 render(state,reading,data){
  const $=this.$,index=movementFor(state);this.state=state;this.margin=evidenceMargin(state,reading,data);$('stage').setAttribute('data-movement',MOVEMENTS[index].id);this.movementButtons.forEach((b,i)=>b.setAttribute('aria-current',i===index?'step':'false'));
  $('essay-margin').hidden=!(['atlas','passage','layers','model'].includes(state.route)||state.route==='opening'&&[2,3,4].includes(state.score.chapter));
  $('essay-kind').textContent=this.margin.kind;$('essay-fact').textContent=this.margin.fact;$('essay-limit').textContent=this.margin.limit;$('essay-evidence').innerHTML=controlIcon('book')+'<span>'+this.margin.label+'</span>';
  $('essay-care').textContent=reading.care.title;$('essay-critical').hidden=state.route==='atlas';
  $('essay-lens').textContent=state.question||state.attention?'YOUR READING / '+reading.label.toUpperCase():'A QUESTION TO CARRY';$('essay-question').textContent=reading.question;$('essay-reading-copy').textContent=reading[state.route]||'Keep a question with the material connection. It will return in the ground, the comparison and your cartography.';const carried=!!(state.question||state.attention);$('essay-reading-cite').hidden=!carried;$('essay-reading-lens').textContent=reading.lens;$('essay-reading-ref').textContent=reading.lens_ref;
  $('essay-legend').hidden=state.route!=='model'||!state.score.committed||state.modelView==='traces';$('essay-legend-copy').textContent=this.margin.points||'';
  $('essay-scale').textContent=state.reading==='error'?'○ ML lower · ● ML higher. Fixed |difference| scale: 0–'+data.D.scales.error_absolute_maximum.toExponential(3):'One brightness scale for all model values: 0–'+data.D.scales.value_maximum.toExponential(3)+', no unit. The calculation and ML use the same camera.';
 }
 openFramework(key,opener){this.frameworkKey=key;this.frameworkOpener=opener;this.$('framework-title').textContent=FRAMEWORK[key].title;this.$('framework-body').textContent=FRAMEWORK[key].body;this.$('framework-action').textContent=key==='void'&&!this.state.score.committed?'See the computer model':FRAMEWORK[key].label;this.$('framework-dialog').showModal();this.$('framework-close').focus();}
}
