import {HIDDEN_STUDIES} from './opening-models.mjs';
import {PROCESS_STEPS,PROCESS_WHOLE,PROCESS_WHOLE_STEP} from './opening-interface.mjs';
import {HIDDEN_STUDY_COPY,plainHeading} from './plain-copy.mjs';
import {closureStage} from './closure-afterlife.mjs';

// Curatorial readings and personal relations. Nothing here produces a field,
// moves a geographic locator or changes a frozen scientific value.
export const RELATION_STARTS=Object.freeze({
 energy:'I connect these places through the energy and infrastructure that sustain everyday life.',
 labour:'I connect these places through the work of building, maintaining and keeping watch.',
 residue:'I connect these places through materials and obligations that outlast their first use.'
});
// sentence beginnings from the theory the work reads with; the visitor finishes them.
export const RELATION_LENSES=Object.freeze([
 {key:'lefebvre',who:'Lefebvre',idea:'Produced space',gloss:'Space is made by use, by plans and by what it means to people, not simply found.',template:'These places produce a space for {obj}, but ',cite:'Lefebvre, Henri. The Production of Space. Translated by Donald Nicholson-Smith. Oxford: Blackwell, 1991.'},
 {key:'parikka',who:'Parikka',idea:'The geology of media',gloss:'Every screen and network rests on minerals, energy and labour.',template:'These places depend on {obj}, which ',cite:'Parikka, Jussi. A Geology of Media. Minneapolis: University of Minnesota Press, 2015.'},
 {key:'barad',who:'Barad',idea:'The apparatus',gloss:'How we observe helps decide what becomes visible.',template:'What I can know of {obj} here depends on ',cite:'Barad, Karen. Meeting the Universe Halfway. Durham: Duke University Press, 2007.'},
 {key:'nixon',who:'Nixon',idea:'Slow violence',gloss:'Harm that is gradual and out of sight is easily left out of the account.',template:'For {obj}, the harm here is slow and out of sight: ',cite:'Nixon, Rob. Slow Violence and the Environmentalism of the Poor. Cambridge, MA: Harvard University Press, 2011.'},
 {key:'haraway',who:'Haraway',idea:'Staying with the trouble',gloss:'Living well means staying with damaged places, not escaping them.',template:'Someone will have to stay with {obj} after ',cite:'Haraway, Donna J. Staying with the Trouble: Making Kin in the Chthulucene. Durham: Duke University Press, 2016.'}
]);
export const RELATION_OBJECTS=Object.freeze(['the people who work there','the sea and the seabed','the energy they consume','those who come after','the communities nearby','the rock that holds the CO₂']);
// the closure readings, literal and sourced.
export const CLOSURE_READINGS=Object.freeze([
 {title:'Injecting: the installation works.',body:'CO₂ separated from the gas goes down the well into the porous rock. Platform, well and rock form one installation.',scope:'An imagined scene, with no closure date or forecast.'},
 {title:'Sealed: the platform is taken away.',body:'When injection ends, the well is plugged with cement and the equipment above it is removed. North Sea rules ban leaving disused offshore installations in place; a large concrete base may be allowed to stay. The well stays in the rock.',scope:'Imagined, with no closure date. Sources: OSPAR Decision 98/3; EU Directive 2009/31/EC, article 18.'},
 {title:'Watched: at least twenty years.',body:'The operator keeps measuring. Under the EU rules for CO₂ storage, responsibility can pass to the state only when all the evidence shows the CO₂ is completely and permanently contained, normally not before twenty years, and only after the operator has paid for at least thirty years of monitoring.',scope:'Imagined, with no closure date. Source: EU Directive 2009/31/EC, articles 18 and 20.'},
 {title:'Long after: what no one can see.',body:'The CO₂ slowly dissolves into the salt water. Dissolved CO₂ does not show on seismic surveys, so what is left to watch becomes invisible. According to the IPCC, well-chosen sites are very likely to keep more than 99% of their CO₂ for a hundred years, and likely to keep more than 99% for a thousand.',scope:'Imagined, with no closure date. Sources: Chadwick & Eiken 2013, section 10.5.1; IPCC Special Report on CCS, 2005.'}
]);
export const spatialScene=s=>s.route==='opening'&&[2,3,4].includes(s.score.chapter)||['atlas','passage','layers'].includes(s.route)||s.route==='model'&&s.modelView!=='traces';
// literal readings for a first-time visitor.
const STUDY_KIND={energy:'ENERGY',labour:'WORK',residue:'WASTE'};
export function spatialReading(s,{reveal=.7,withdrawal=0,step=0}={}){
 if(s.route==='opening'&&s.score.chapter===2){const lens=s.attention||'energy',study={...HIDDEN_STUDIES[lens],...HIDDEN_STUDY_COPY[lens]};return{
  kind:'DRAWN BY ME / '+STUDY_KIND[lens],title:study.title,
  body:lens==='energy'?(reveal<.3?'The connection starts in the city. The cable leaves the shore.':'The cut follows the cable across the seabed. The service is used in the city; its cable lies elsewhere.'):lens==='labour'?'The highlighted terrace is one step of the work of digging and reaching the cut.':reveal<.4?'The cover hides the buried waste. Ending a use does not remove the material.':'The cover opens; the material stays. It occupies someone’s ground.',
  scope:'A drawing, not a real site. No measured depth or amount.',
  memory:'This reading returns beside the evidence and on your map.'};}
 // four moments of an imagined closure; the rules and processes are sourced in each scope line.
 if(s.route==='opening'&&s.score.chapter===3){const k=closureStage(withdrawal);return{kind:'DRAWN BY ME / IMAGINED CLOSURE · '+(k+1)+' OF 4',...CLOSURE_READINGS[k],memory:'What would others have to know, maintain or live with?'};}
 if(s.route==='opening'&&step===PROCESS_WHOLE_STEP)return{kind:'DRAWN BY ME / CCS · ONE PROCESS, FOUR STAGES',title:PROCESS_WHOLE.title,body:PROCESS_WHOLE.caption,scope:'Removing the CO₂ does not stop the gas from being produced and used. Drawn equipment, not to scale.',memory:'Each stage needs energy and work.'};
 if(s.route==='opening')return{kind:'DRAWN BY ME / CCS STAGE '+(step+1)+' OF 4 · '+PROCESS_STEPS[step].name.toUpperCase(),title:PROCESS_STEPS[step].title,body:PROCESS_STEPS[step].caption,scope:['Removing the CO₂ does not stop the gas from being produced and used. Drawn equipment.','Compression and transport use energy. This drawing gives no emissions balance.','Stored CO₂ fills pore space; it does not disappear. The particles are drawn symbols.','Monitoring is ongoing work. A repeated survey is evidence, not a guarantee for all time.'][step],memory:step===2?'The well enters porous rock, not an empty underground tank.':step===3?'A storage claim depends on repeated surveys and how they are interpreted.':'Each stage needs energy and work.'};
 if(s.route==='atlas')return{kind:'DATED RECORDS / YOUR CONNECTION',title:s.score.thread.length<2?'A connection begins with two places.':'What connects your places?',body:'The archive gives each place a name, an approximate location and a dated source. The connection between them is yours to write.',scope:'54 records / 26 countries. Your connection is not a mapped CO₂ route.',memory:'Your words stay with the places you chose.'};
 if(s.route==='model')return{kind:'COMPUTED VALUES / THE COMPUTER MODEL',title:s.reading==='error'?'Reading a difference.':s.reading==='reference'?'A simpler estimate.':'Three accounts of the same cells.',body:s.reading==='error'?'Blue hollow marks: ML is lower than the calculation. Warm filled marks: ML is higher. Brightness shows the size of the difference on its own fixed scale.':s.reading==='reference'?'The simpler estimate scales one earlier calculation to this injection rate. It is compared with the same calculation as ML.':'The full calculation gives a value for each model cell. ML imitates these values; the simpler estimate is a second comparison. All three use the same positions, camera and brightness scale.',scope:'Model coordinates / depth drawn ×4 / not matched to the interpreted outlines.',memory:'Being close to a calculation does not prove that storage is safe or show its full climate cost.'};
 // at the grain the critique is literal. Heidegger is paraphrased, not quoted (sources in the ideas).
 if(s.route==='passage')return{kind:'INTERPRETED AND DRAWN / FROM THE SEA TO THE GRAIN',title:s.score.traceProgress<.4?'From the archive to one store.':s.score.traceProgress<.65?'Storage happens in pore space.':'The rock becomes a store.',body:s.score.traceProgress<.4?(s.relation||'The visit narrows from the world archive to Sleipner. Beneath this sea, the drawing passes nine interpreted outlines at different depths.'):s.score.traceProgress<.65?'At the scale of the rock, grains leave small spaces between them. The close-up drawing shows rock, salt water and CO₂ symbols.':'The spaces between grains now hold CO₂. The philosopher Martin Heidegger warned that modern technology tends to see the Earth only as a stock of resources, kept ready for use. Here even the space inside rock becomes such a resource.',scope:'Drawn light and CO₂ symbols. The pore detail is enlarged; no measured flow or amount is shown.',memory:'An image of storage leaves out the energy used and the long-term obligations.'};
 return{kind:'INTERPRETED OUTLINES',title:'One outline at a time.',body:'Each outline has an ID from L1, the deepest, to L9, the shallowest, and a representative depth below sea level. Spreading the drawing apart only changes the spacing.',scope:'Depth drawn ×9. Outlines and mean depths: Sleipner 2019 Benchmark Model (Equinor 2020).',memory:'The next account is a computer model, with a different geometry and different limits.'};
}
export class SpatialEssay{
 constructor({relation,returnToAtlas}){
  this.$=id=>document.getElementById(id);this.relation=relation;
  this.$('visitor-relation').addEventListener('input',()=>relation(this.$('visitor-relation').value,'VISITOR_AUTHORED_TEXT'));
  for(const key of Object.keys(RELATION_STARTS)){this.$('relation-'+key).setAttribute('aria-label','Use a starting point about '+key);this.$('relation-'+key).addEventListener('click',()=>relation(RELATION_STARTS[key],'VISITOR_KEPT_CURATORIAL_RELATION',key));}
  const box=this.$('relation-lenses');if(box){let lens=null,obj=RELATION_OBJECTS[0],place=null,auto='';
   const objs=this.$('relation-objects'),use=this.$('relation-use'),gloss=this.$('relation-gloss'),t=this.$('visitor-relation');
   const starts=new Set(Object.values(RELATION_STARTS));
   box.innerHTML=RELATION_LENSES.map(l=>'<button type="button" data-lens="'+l.key+'" aria-pressed="false"><strong>'+l.idea+'</strong><span>'+l.who+'</span></button>').join('');
   const objButtons=()=>{objs.innerHTML=[...(place?[place]:[]),...RELATION_OBJECTS].map(o=>'<button type="button" data-obj="'+o.replace(/"/g,'&quot;')+'" aria-pressed="false">'+o+'</button>').join('');for(const b of objs.querySelectorAll('button'))b.addEventListener('click',()=>{obj=b.dataset.obj;write();});};
   this.$('relation-lens-refs').innerHTML=RELATION_LENSES.map(l=>'<li><strong>'+l.who+'</strong>: '+l.gloss+' '+l.cite+'</li>').join('');
   const sentence=()=>lens?lens.template.replace('{obj}',obj):'';
   // the sentence goes straight into the box above, unless the visitor has written their own words there.
   const mine=()=>{const v=t.value.trim();return v&&v!==auto.trim()&&!starts.has(v);};
   const show=()=>{for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.lens===lens?.key));for(const b of objs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.obj===obj));
    gloss.innerHTML='';if(lens){const h=document.createElement('strong'),p=document.createElement('span'),c=document.createElement('cite');h.textContent=lens.idea+' · '+lens.who;p.textContent=lens.gloss;c.textContent=lens.cite;gloss.append(h,p,c);}else gloss.textContent='Choose a way of looking: its idea appears here, and the sentence appears in the box above.';
    use.hidden=!(lens&&mine());};
   const put=()=>{const text=sentence();if(!text||[...text].length>180)return;auto=text;t.value=text;relation(text,'VISITOR_KEPT_CURATORIAL_RELATION');t.classList.remove('relation-flash');void t.offsetWidth;t.classList.add('relation-flash');};
   const write=()=>{if(lens&&!mine())put();show();};
   for(const b of box.querySelectorAll('button[data-lens]'))b.addEventListener('click',()=>{lens=RELATION_LENSES.find(x=>x.key===b.dataset.lens);write();});
   use.addEventListener('click',()=>{put();show();t.focus();t.setSelectionRange(t.value.length,t.value.length);});
   t.addEventListener('input',show);
   // a place's record can seed the builder with that place and a way of looking.
   window.addEventListener('gg:relation-seed',e=>{const d=e.detail||{};if(d.place){place=d.place;objButtons();obj=d.place;}if(d.lens)lens=RELATION_LENSES.find(x=>x.key===d.lens)||lens;write();});
   objButtons();show();}
  this.$('spatial-memory-return').addEventListener('click',returnToAtlas);
 }
 render(s,display,A){
  const $=this.$,active=spatialScene(s),r=spatialReading(s,display),places=s.score.thread.map(id=>A.records.find(p=>p.id===id));
  const memory=$('spatial-memory'),compactCCS=s.route==='opening'&&s.score.chapter===4&&globalThis.window?.innerWidth>=1000&&globalThis.window?.innerHeight<=760,home=compactCCS?$('scene-copy').parentElement:$('spatial-register');if(memory.parentElement!==home){const anchor=$('essay-margin');if(!compactCCS&&anchor.parentElement===home)home.insertBefore(memory,anchor);else home.append(memory);}
  $('stage').setAttribute('data-spatial',String(active));$('spatial-register').hidden=!active;
  $('spatial-note').hidden=!active||s.route==='atlas'&&places.length>0;
  if(s.route==='opening'&&s.score.chapter===4&&globalThis.window?.innerWidth>=1000&&globalThis.window?.innerHeight<=760)r.body=['The CO₂ is separated from the natural gas, which continues on its way.','The compressed CO₂ goes from the separation equipment to the injection well.','The well carries the CO₂ into the spaces between rock grains, deep below the seabed.','Repeated surveys are compared with earlier ones to follow where the CO₂ goes.','Separate (1), transport (2), inject (3), monitor (4): one process. The gas is still produced and used.'][display.step||0];
  if(s.route==='layers'){r.title='An outline is not a volume.';r.body='The warm outline is the one selected. Its depth is shown below. The drawing gives no thickness and no upper or lower boundary of the CO₂.';r.scope='The mesh is a drawing pattern inside the outline, not measured detail.';}
  for(const [id,value]of [['kind',r.kind],['body',r.body],['scope',r.scope]])$('spatial-note-'+id).textContent=value;$('spatial-note-title').replaceChildren(...plainHeading(document,r.title));
  $('relation-writing').hidden=s.score.thread.length<2;
  if($('visitor-relation').value!==(s.relation||''))$('visitor-relation').value=s.relation||'';
  $('relation-save-status').textContent=s.relation?'Saved with your map.':'Your words stay with this connection.';
  $('spatial-memory').hidden=!active||s.route==='atlas'||!places.length;
  $('spatial-memory-places').textContent=places.map(p=>p.name+' / '+p.country).join(' → ');
  $('spatial-memory-relation').textContent=s.relation||'A connection between these places is taking shape.';
  $('spatial-memory-reading').textContent=r.memory;
  $('spatial-note').setAttribute('data-carried-relation',String(s.route==='passage'&&s.score.traceProgress<.4&&!!s.relation));
  {const k=closureStage(display.withdrawal);['present','sealed','watched','absent'].forEach((id,i)=>$('inheritance-'+id)?.setAttribute('aria-pressed',String(i===k)));}
  const p=s.score.traceProgress;for(const [id,yes]of [['surface',p<.3],['well',p>=.3&&p<.65],['pores',p>=.65]])$('descent-'+id).setAttribute('aria-pressed',String(yes));
  return r;
 }
}
