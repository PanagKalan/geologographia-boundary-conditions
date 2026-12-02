// Presentation helpers. They read the frozen export and never fit or mutate it.
import {ATLAS_PALETTE} from './atlas-palette.mjs';
export const ATTENTION = Object.freeze({
 energy:{title:'Energy leaves a material trace.',question:'What remains after the energy has been used?',detail:'A cable, a machine, an opening in the ground. Follow the material places behind an apparently weightless service.'},
 labour:{title:'An infrastructure depends on work.',question:'Whose work keeps this landscape out of view?',detail:'Construction, maintenance and monitoring connect people to a landscape long after its first image has been made.'},
 residue:{title:'Production leaves something behind.',question:'Who will live with what remains?',detail:'A material can leave the everyday field of view while still occupying a place. Its later life becomes part of the question.'}
});
const superscript={'-':'⁻','+':'⁺','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
export function prettyValue(value){
 if(value===null||value===undefined)return 'unavailable';
 if(typeof value!=='number'||!Number.isFinite(value))throw Error('NONFINITE_DISPLAY_VALUE');
 if(value===0)return '0';
 const [mantissa,power]=value.toExponential(3).split('e');
 return mantissa+' × 10'+String(Number(power)).split('').map(c=>superscript[c]).join('');
}
export function largestDifference(D,S,sample){
 if(!sample.available)return{available:false,id:null,reason:sample.missing_reason};
 let chosen=null;
 for(const mark of S.pointsFor(D,sample.frame,'error')){
  if(!Number.isFinite(mark.value))throw Error('NONFINITE_EXPORTED_DIFFERENCE');
  if(mark.value===0)continue;
  if(!chosen||Math.abs(mark.value)>Math.abs(chosen.value)||Math.abs(mark.value)===Math.abs(chosen.value)&&mark.id<chosen.id)chosen={id:mark.id,value:mark.value};
 }
 return chosen?{available:true,...chosen,reason:null,criterion:'MAX_ABSOLUTE_EXPORTED_TARGET_DIFFERENCE_THEN_LOWEST_ID'}:{available:true,id:null,value:0,reason:'ALL_EXPORTED_TARGET_ERRORS_ZERO'};
}
export function visitComposition(visit,A){
 const places=(visit?.atlas_places||[]).map((id,index)=>{
  const p=A?.records?.find(p=>p.id===id);
  const key={ordinal:index+1,colour:ATLAS_PALETTE[index%ATLAS_PALETTE.length]};
  return p?{id:p.id,name:p.name,country:p.country,lat:p.lat,lon:p.lon,...key,source_label:p.reported,source_url:p.source_url}:{id,name:id,country:null,lat:null,lon:null,...key,source_label:null,source_url:null};
 });
 return{places,relations:(visit?.atlas_relations||[]).map(e=>({...e})),
  relation_text:visit?.visitor_relation||null,relation_source:visit?.relation_source||null,
  attention:visit?.attention??null,question:visit?.visitor_question||ATTENTION[visit?.attention]?.question||'What will these places leave for others to inherit?',
  question_source:visit?.visitor_question?(visit.question_source||'VISITOR_KEPT_TEXT'):visit?.attention?'CURATORIAL_PROMPT_FOR_CHOSEN_ATTENTION':'CURATORIAL_DEFAULT',
  question_focus:visit?.question_focus??null,visitor_response:visit?.visitor_response??null,
  reading_lens:visit?.question_focus||visit?.attention||null,
  process_focus:visit?.opening_display?.kept_process||null,
  relation_scope:'VISITOR_COMPOSED_NOT_PIPELINES_OR_MEASURED_CARBON_FLOWS',
  reference_layer_read:visit?.reference_layer_id??null,
  limits:(visit?.encountered_limits||[]).map(l=>({...l})),
  has_future_request:(visit?.encountered_limits||[]).some(l=>l.reason==='OUTSIDE_TRAINED_TIME_DOMAIN')};
}
export function compactControls(width,height){
 return width<=760&&height<860 || width>760&&height<=760;
}
