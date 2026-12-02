import {atlasPlaces,writtenRelation} from './atlas-design.mjs';
import {controlIcon} from './control-graphics.mjs';
export class AtlasInterface{
 constructor(A,onLocate,onChange=()=>{},onInspect=()=>{},onHighlight=()=>{}){this.onHighlight=onHighlight;this.view='places';this.onInspect=onInspect;for(const key of ['places','relation'])document.getElementById('atlas-view-'+key).addEventListener('click',()=>{this.view=key;this.applyView();});this.A=A;this.onLocate=onLocate;this.onChange=onChange;this.page=0;for(const [id,delta]of [['atlas-selection-prev',-1],['atlas-selection-next',1]])document.getElementById(id).addEventListener('click',()=>{this.page+=delta;this.render(this.state,this.reading);});}
 render(state,reading){
  this.state=state;this.reading=reading;
  const $=id=>document.getElementById(id),places=atlasPlaces(state.score.thread,this.A),key=places.map(p=>p.id).join('|');
  const pageSize=8;this.pageSize=pageSize;
  if(key!==this.key){if(places.length>(this.length||0))this.page=Math.floor((places.length-1)/pageSize);this.key=key;this.length=places.length;
   $('atlas-place-list').replaceChildren(...places.map(p=>{
    const li=document.createElement('li'),button=document.createElement('button'),badge=document.createElement('span'),text=document.createElement('span'),name=document.createElement('strong'),country=document.createElement('small');
    button.type='button';button.setAttribute('aria-label','Locate '+p.name+', '+p.country+' on the globe');button.setAttribute('data-place-id',p.id);button.style.borderLeftColor=p.colour;
    badge.className='atlas-place-badge';button.className='atlas-place-locate';badge.style.color=p.colour;badge.textContent=String(p.ordinal);name.textContent=p.name;name.setAttribute('title',p.name);country.textContent=p.country;li.setAttribute('data-colour',p.colour);text.append(name,country);button.append(badge,text);li.append(button);button.addEventListener('click',()=>this.onLocate(p.id));
    li.addEventListener('pointerenter',()=>this.onHighlight(p.id));li.addEventListener('pointerleave',()=>this.onHighlight(null));li.addEventListener('focusin',()=>this.onHighlight(p.id));li.addEventListener('focusout',e=>{if(!li.contains?.(e.relatedTarget))this.onHighlight(null);});
    const tools=document.createElement('div');tools.className='atlas-order-tools';
    for(const [mark,label,type,delta,disabled]of [['up','Move '+p.name+' earlier','reorder-place',-1,p.ordinal===1],['down','Move '+p.name+' later','reorder-place',1,p.ordinal===places.length],['remove','Remove '+p.name,'remove-place',null,false]]){const b=document.createElement('button');b.type='button';b.innerHTML=controlIcon(mark);b.setAttribute('aria-label',label);b.disabled=disabled;b.addEventListener('click',()=>{this.onChange({type,id:p.id,delta});this.restoreFocus(p);});tools.append(b);}const read=document.createElement('button');read.type='button';read.innerHTML=controlIcon('book');read.setAttribute('aria-label','Read the archive record for '+p.name);read.addEventListener('click',()=>this.onInspect(p.id,read));tools.append(read);li.append(tools);return li;
   }));
  }
  const pages=Math.max(1,Math.ceil(places.length/pageSize));this.page=Math.max(0,Math.min(pages-1,this.page));
  [...$('atlas-place-list').children].forEach((li,i)=>{li.children[0].setAttribute('aria-current',String(places[i].id===state.score.selected));li.setAttribute('data-active',String(places[i].id===state.score.selected));li.hidden=i<this.page*pageSize||i>=(this.page+1)*pageSize;});
  $('atlas-selection-pages').hidden=pages<2;$('atlas-selection-prev').disabled=this.page===0;$('atlas-selection-next').disabled=this.page===pages-1;$('atlas-selection-page').textContent=(this.page+1)+' / '+pages+' · '+places.length+' selected';
  $('atlas-place-list').hidden=!places.length;$('atlas-written-relation').hidden=places.length<2;
  $('atlas-written-relation').textContent=places.length>3?'Your relation: '+places.map(p=>p.ordinal).join(' → ')+'. Read all names in Your places.':writtenRelation(places);$('atlas-relation-note').hidden=places.length<2;
  $('question-relation').textContent=places.length?writtenRelation(places):'Start with the places you want to connect, or choose a question first.';
  $('atlas-lens-title').textContent=state.question||state.attention?'Your lens · '+reading.label:'What will you look for?';
  $('atlas-lens-question').textContent=state.question||state.attention?reading.question:'Energy, labour, or what remains? Choose what you want to follow into Sleipner.';
  $('atlas-lens-reading').textContent=state.question||state.attention?reading.atlas:'Your question will return beside the ground, the model and the map you make.';
  $('atlas-question-change').textContent=state.question||state.attention?'Change your question ↗':'Choose a lens ↗';
  this.places=places;this.pages=pages;this.applyView();return places;
 }
 applyView(){
  const $=id=>document.getElementById(id),n=this.state?.score.thread.length||0,relation=this.view==='relation';
  $('atlas-selection-total').textContent=n;for(const key of ['places','relation'])$('atlas-view-'+key).setAttribute('aria-pressed',String(this.view===key));
  $('atlas-place-list').hidden=relation||!n;$('atlas-selection-pages').hidden=relation||this.pages<2;
  $('atlas-written-relation').hidden=!relation||n<2;$('atlas-relation-note').hidden=!relation||n<2;
  $('relation-writing').hidden=!relation||n<2;$('atlas-relation-empty').hidden=!relation||n>=2;$('atlas-thread').setAttribute('data-view',this.view);
 }
 highlightPlace(id=null){for(const li of document.getElementById('atlas-place-list').children)li.setAttribute('data-globe-highlight',String(!!id&&li.children[0]?.getAttribute('data-place-id')===id));}
 restoreFocus(place){
  const order=this.state.score.thread,index=order.includes(place.id)?order.indexOf(place.id):Math.min(place.ordinal-1,order.length-1),id=order[index];
  if(!id){document.getElementById('places-open').focus({preventScroll:true});return;}
  this.page=Math.floor(index/this.pageSize);this.render(this.state,this.reading);
  document.querySelector?.('#atlas-place-list button[data-place-id="'+id+'"]')?.focus?.({preventScroll:true});
 }
}
