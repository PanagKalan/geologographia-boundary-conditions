// Session-only continuity. Frozen scientific arrays are never stored or changed.
import {OPENING_ORDER,CODA_CHAPTER} from './score.mjs';
export const JOURNEY_KEY='gg.essay.visit';
export function saveJourney(storage,state,D,display={}){try{storage?.setItem(JOURNEY_KEY,JSON.stringify({schema:1,source:D.source_model_sha256,state,display}));return!!storage;}catch{return false;}}
export function restoreJourney(storage,{score,D,A}){
 try{
  const encoded=storage?.getItem(JOURNEY_KEY)||'null';if(encoded.length>30000)return null;const raw=JSON.parse(encoded);if(!raw||raw.schema!==1||raw.source!==D.source_model_sha256)return null;
  const old=raw.state,q=old.score;if(!Array.isArray(q.thread)||q.thread.length>8||new Set(q.thread).size!==q.thread.length||q.thread.some(id=>!A.records.some(p=>p.id===id)))return null;
  let state=score.initial(),reduce=a=>{state=score.reduce(state,a);};
  if(old.attention)reduce({type:'attention',value:old.attention});if(old.care)reduce({type:'care',value:old.care});if(old.question)reduce({type:'question',value:old.question,source:old.questionSource,focus:old.questionFocus});if(!old.question&&old.questionFocus)reduce({type:'question-focus',value:old.questionFocus});if(old.response)reduce({type:'response',value:old.response});
  if(old.relation)reduce({type:'relation',value:old.relation,source:old.relationSource});
  for(const id of q.thread)reduce({type:'select',id});if(A.records.some(p=>p.id===q.selected))reduce({type:'locate',id:q.selected});
  if(q.committed){reduce({type:'conditions',profile:q.profile,rate:q.rate});reduce({type:'time',value:q.t});}
  reduce({type:'trace',value:q.traceProgress});if(old.layerRead)reduce({type:'layer',value:q.layer});
  if(old.target){
   if(![0,21600,43200,64800,86400].includes(old.targetSelectionTime))return null;
   reduce({type:'time',value:old.targetSelectionTime});
   if(old.targetSelection==='GUIDED_MAX_ABSOLUTE_EXPORTED_RESIDUAL'){reduce({type:'guide-difference'});if(state.target!==old.target)return null;}
   else if(old.targetSelection==='VISITOR_POINT_INSPECTION')reduce({type:'target',value:old.target});else return null;
   reduce({type:'time',value:q.t});
  }
  reduce({type:'reading',value:old.reading});reduce({type:'model-view',value:old.modelView});reduce({type:'boundary',value:old.boundary});
  if(old.guess)reduce({type:'guess',value:old.guess});if(old.evaluationSeen)reduce({type:'reveal-evaluation'});
  if(!Array.isArray(old.limits)||old.limits.length>2)return null;
  const limits=old.limits.map(l=>{if(!['OUTSIDE_TRAINED_TIME_DOMAIN','GEOMETRY_NOT_LAYER_MASS'].includes(l.reason)||l.last_supported_seconds!==null&&![0,21600,43200,64800,86400].includes(l.last_supported_seconds)||l.reference_layer!==null&&!/^L[1-9]$/.test(l.reference_layer)||l.requested_seconds!==(l.reason==='OUTSIDE_TRAINED_TIME_DOMAIN'?172800:null))throw Error('INVALID_STORED_LIMIT');return{reason:l.reason,requested_seconds:l.requested_seconds,last_supported_seconds:l.last_supported_seconds,reference_layer:l.reference_layer};});
  if(['mean','peak','error'].includes(q.mlLens))reduce({type:'metric',value:q.mlLens});if(['cloud','plan'].includes(q.projection))reduce({type:'projection',value:q.projection});
  reduce({type:'route',value:old.route});if(old.route==='opening'){if(!Number.isInteger(q.chapter)||q.chapter<0||q.chapter>6)return null;
   // return to the same scene in visiting order (the coda sits outside the opening sequence).
   if(q.chapter===CODA_CHAPTER)reduce({type:'coda'});else if(OPENING_ORDER.includes(q.chapter))for(let i=0;i<OPENING_ORDER.indexOf(q.chapter);i++)reduce({type:'next'});else for(let i=0;i<q.chapter;i++)reduce({type:'next'});}
  if(old.route==='evaluation'&&['field','climate'].includes(old.evaluationPage))reduce({type:'next'});
  if(old.route==='evaluation'&&old.evaluationPage==='climate')reduce({type:'next'});
  if(old.route==='ending'&&old.endingPage==='epilogue')reduce({type:'next'});
  const display=raw.display||{};for(const key of ['openingReveal','inheritanceWithdrawal'])if(!Number.isFinite(display[key])||display[key]<0||display[key]>1)return null;
  if(!Number.isInteger(display.engineeringStep)||display.engineeringStep<0||display.engineeringStep>4||display.processFocus!=null&&!['Separate','Transport','Inject','Monitor'].includes(display.processFocus))return null;
  if(display.sectionExposure!=null&&![0,1].includes(display.sectionExposure))return null;
  if(display.motionPreference!=null&&typeof display.motionPreference!=='boolean')return null;
  state.limits=limits;state.comparisonSeen=old.comparisonSeen===true;state.fieldSeen=state.fieldSeen||old.fieldSeen===true;
  return{state,display};
 }catch{return null;}
}
