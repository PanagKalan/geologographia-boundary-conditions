import {careReading} from './critical-reading.mjs';

// A curatorial return to the visit. No answer here is calculated from a field.
export function departureReading(state,reading,A){
 const places=state.score.thread.map(id=>A.records.find(p=>p.id===id)).filter(Boolean);
 const committed=state.score.committed;const layer=globalThis.window?.GG_REFERENCE?.layers?.[state.score.layer];
 return {
  question:reading.question,
  questionOrigin:state.question?'Your kept question':state.attention?'From your reading':'A question to begin with',
  places:places.length?places.map(p=>p.name+' / '+p.country).join(' → '):'No places kept yet. The archive remains open.',
  model:committed?'Your numerical reading: '+state.score.t/3600+' model h'+(state.target?' / target '+state.target:'')+'.'+(state.layerRead&&layer?' Your interpreted footprint: '+layer.id+' at '+layer.mean_depth_m_bsl.toFixed(1)+' m below sea level. Its alignment to the model remains unverified.':''):'No model reading kept. The paper identifies its numerical field as a curated example.',
  relation:state.relation||'',
  conclusion:'Making a hidden store visible does not finish our relation to it. I use the Post-Anthropocene to ask how we will live with these inherited landscapes.',
  scope:'A critical horizon for dwelling, not a forecast or a geological epoch.',
  care:careReading(state.care),
  hasPlaces:places.length>0,
  hasModel:committed
 };
}

export class ExhibitionReturn{
 constructor({care,revise,evidence,places,model}){
  this.$=id=>document.getElementById(id);
  for(const key of ['water','work','time'])this.$('boundary-'+key).addEventListener('click',()=>care(key));
  this.$('boundary-sources').addEventListener('click',()=>evidence(this.$('boundary-sources')));
  this.$('return-question-change').addEventListener('click',()=>revise(this.$('return-question-change')));
  this.$('ending-places').addEventListener('click',places);
  this.$('ending-model').addEventListener('click',model);
 }
 render(state,reading,A){
  const $=this.$,r=departureReading(state,reading,A),key=state.care||'time';
  $('boundary-reading').setAttribute('data-care',key);
  for(const k of ['water','work','time'])$('boundary-'+k).setAttribute('aria-pressed',String(key===k));
  $('boundary-care-title').textContent=r.care.title;
  $('boundary-care-copy').textContent=r.care.text;
  $('boundary-care-limit').textContent=r.care.outside;
  $('boundary-question').textContent=r.question;
  $('return-question-origin').textContent=r.questionOrigin;
  $('ending-return-conclusion').textContent=r.conclusion;
  $('ending-return-scope').textContent=r.scope;
  $('ending-return-places').textContent=r.places;
  $('ending-return-model').textContent=r.model;
  $('ending-return-relation').textContent=r.relation;
  $('ending-return-relation').hidden=!r.relation;
  $('ending-places').textContent=r.hasPlaces?'Revisit your places':'Choose archival places';
  $('ending-model').textContent=r.hasModel?'Revisit the experiment':'Open the experiment';
  $('return-response-toggle').textContent=state.response?'Your answer is on the map':'Add your answer to the map';
  $('return-response-status').textContent=state.response?'Kept with your cartography.':'Your own words, kept with the drawing.';
 }
}
