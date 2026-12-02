export const DRAFT_KEY='gg.cartography.draft.v43';
export const COMPOSITION_STEPS=Object.freeze(['atlas','layers','computed','question','whole']);
export const compositionStep=region=>['computed','learned','error'].includes(region)?'computed':region;
export function draftVisitContext(value,D){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const {family,time,question,response,lens,care}=value;
 if(family!==null&&(!D.families.some(f=>f.id===family)&&!/^ZERO_P[123]$/.test(family)))return null;
 if(time!==null&&![0,21600,43200,64800,86400].includes(time))return null;
 if(typeof question!=='string'||[...question].length>110||typeof response!=='string'||[...response].length>240||!['open','energy','labour','residue'].includes(lens)||!['water','work','time'].includes(care))return null;
 return{family,time,question,response,lens,care};
}
export function readDraft(storage,D,A,validate){
 try{const raw=storage?.getItem(DRAFT_KEY);if(!raw||raw.length>30000)return null;const draft=JSON.parse(raw);if(draft.schema!=='gg.cartography-draft.v1'||draft.source_model_sha256!==D.source_model_sha256)return null;validate(draft.options,D);if(!Array.isArray(draft.places)||draft.places.length>8||draft.places.some(id=>!A?.records.some(p=>p.id===id)))return null;if(!Array.isArray(draft.kept_steps)||draft.kept_steps.some(id=>!COMPOSITION_STEPS.includes(id)))return null;if(draft.visit_context!==undefined)draft.visit_context=draftVisitContext(draft.visit_context,D);return draft;}catch{return null;}
}
export function writeDraft(storage,{D,options,places,keptSteps,context}){
 try{if(!storage)return false;const visit_context=draftVisitContext(context,D);storage.setItem(DRAFT_KEY,JSON.stringify({schema:'gg.cartography-draft.v1',source_model_sha256:D.source_model_sha256,options,places:[...places],kept_steps:[...keptSteps],...(visit_context?{visit_context}:{})}));return true;}catch{return false;}
}
