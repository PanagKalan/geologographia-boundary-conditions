import {largestDifference} from './visitor-tools.mjs';
import {CARE} from './critical-reading.mjs';
// The exhibition score owns curatorial actions. The reviewed scientific core,
// frozen payload, model conditions and five spatial times remain separate.
// plain-language copy. Titles say what the visitor sees; bodies define
// each term the first time it appears. OPENING_ORDER sets the order of the
// visit: carbon capture and storage is explained before its closure is imagined.
export const opening=Object.freeze([
 {folio:'PANAGIOTIS KALANTZIS / INTERACTIVE RESEARCH ARTWORK',phase:'geo',title:'What leaves our sight\nstill occupies a place.',body:'Everyday life depends on places most people never see: mines, cables on the seabed and underground stores of carbon dioxide (CO₂). This artwork follows one of these stores, beneath the North Sea off Norway, and asks how we live with what we move out of sight.',brief:'Everyday life depends on places most people never see: mines, cables on the seabed and underground stores of carbon dioxide (CO₂). This artwork follows one of them, beneath the North Sea.',action:'Begin',note:'Panagiotis Kalantzis / an authored landscape, not a surveyed site.'},
 {folio:'GEO · LOGOS · GRAPHIA · VOID / THE METHOD',phase:'geo',title:'What is\nGeoLogo-Graphia?',body:'GeoLogo-Graphia is my method for mapping places that human activity has changed but that usually stay hidden. GEO is the ground and what we build into it; LOGOS, measurements, interpretations and computer models; GRAPHIA, drawing; VOID, where the evidence stops. The four words head the navigation, in the order of the visit.',brief:'GeoLogo-Graphia is my method for mapping hidden places changed by human activity. Its four words are drawn above: GEO, LOGOS, GRAPHIA and VOID. They lead the visit.',action:'What is a hidden landscape?',note:'The section drawing is an authored landscape, not a surveyed site.'},
 {folio:'GEO / HIDDEN LANDSCAPES',phase:'geo',title:'Hidden\nlandscapes.',body:'A hidden landscape is a place shaped by human activity that most people never see. Using a phone depends on cables laid across the seabed. Its metals come from mines. What we throw away is buried somewhere. These three drawings are examples I made; they are not maps of real sites.',brief:'Places shaped by human activity that most people never see, like the three a phone depends on. The drawings are examples, not real sites.',action:'What is carbon capture and storage?',note:'Three authored studies / no site coordinates or measured depths.'},
 {folio:'VOID / AFTER CLOSURE',phase:'void',title:'What remains when\nthe installation closes?',body:'CO₂ storage is meant to be permanent. The platform above it is not: when injection ends, the well is sealed and the equipment is taken away, while the CO₂ stays in the rock. Under the European rules for CO₂ storage, a closed site must still be monitored, and responsibility can pass to the authorities only under set conditions. The computer models you have seen cover one day and twelve years; storage is meant to last far longer than anyone who decides on it. This drawing imagines the moment after closure. It does not show a planned date.',brief:'Storage is meant to be permanent; the platform is not. After it is removed, the CO₂ stays in the rock and must still be watched, long after the day and the twelve years the models cover.',action:'Make your map',note:'Speculative withdrawal / no closure date or forecast is assigned.'},
 {folio:'GEO / CARBON CAPTURE AND STORAGE',phase:'geo',title:'Carbon capture\nand storage.',body:'Carbon capture and storage (CCS) separates CO₂ from an industrial process and injects it deep underground so that it does not enter the atmosphere. At Sleipner, a gas field in the Norwegian North Sea, the CO₂ is removed from the natural gas produced there; the gas itself continues to be produced. Separating, compressing and injecting CO₂ use energy, so the CO₂ stored is not the same as the emissions avoided.',brief:'CCS separates CO₂ and injects it underground so that it does not reach the atmosphere. At Sleipner the CO₂ is removed from produced natural gas; the gas itself is still produced and used. The process itself uses energy.',action:'See the world archive',note:'Explanatory equipment and links / no surveyed plant or pipeline geometry.'},
 {folio:'GEO / SLEIPNER · NORWEGIAN NORTH SEA',phase:'geo',title:'Sleipner: gas production\nand carbon storage.',body:'Sleipner is an offshore gas field west of Norway. On its Sleipner T platform, CO₂ is removed from the natural gas. A dedicated well injects it into the Utsira formation, a layer of porous rock filled with salt water beneath the seabed. Monitoring surveys help describe where it has spread.',brief:'West of Norway, Sleipner produces natural gas, removes its CO₂ and injects it into the Utsira formation: porous rock filled with salt water beneath the seabed.',action:'Open the wider archive',note:'Regional North Sea satellite image / not a photograph of the installation.'},
 {folio:'GEO / THE NEGATIVE ATLAS',phase:'geo',title:'Carbon infrastructure\naround the world.',body:'The Negative Atlas is my archive of 54 records of carbon capture, storage and removal in 26 countries. Its source labels and approximate locations give context; they are not a current register of operation. Places you keep will appear on the map you make at the end.',brief:'54 records in 26 countries. Places you keep will appear on your map at the end.',action:'Choose places on the globe',note:'Mixed archive dates: 2023, 2024 and 2026 / approximate locators.'}
]);
// Chapter indices stay stable for every renderer; only the visiting order changes.
// the closure scene (chapter 3) left the opening; it is the VOID coda between the recorded test and the map.
export const OPENING_ORDER=Object.freeze([0,1,2,4]);
export const CODA_CHAPTER=3;
const openingStep=(chapter,delta)=>{const i=OPENING_ORDER.indexOf(chapter);return i<0?null:OPENING_ORDER[i+delta]??null;};
export const routes=Object.freeze(['opening','atlas','passage','layers','model','evaluation','ending']);
export function createScore({T,C,S,E,A,R,M,D}){
 const trace=C.validateExhibitionTrace(E.exhibition_trace,E);S.validate(D);
 function initial(){return{route:'opening',score:T.initial(),reading:'reveal',modelView:'spatial',boundary:.5,target:null,guess:null,evaluationSeen:false,evaluationPage:'result',fieldSeen:false,endingPage:'map',limits:[],attention:null,care:'time',question:'',questionSource:null,questionFocus:null,relation:'',relationSource:null,response:'',layerRead:false,comparisonSeen:false,targetSelection:null,targetSelectionTime:null};}
 function reduce(state,action){
  let s={...state,score:{...state.score,thread:[...state.score.thread]},limits:[...state.limits]};
  const native=a=>{s.score=T.step(s.score,a,A);};
  switch(action.type){
   case'route':{
    if(!routes.includes(action.value))throw Error('UNKNOWN_EXHIBITION_PASSAGE');s.route=action.value;
    if(action.value==='layers')s.layerRead=true;
    if(action.value==='evaluation'){s.evaluationSeen=true;s.evaluationPage=['field','climate'].includes(action.page)?action.page:'result';if(action.page==='field')s.fieldSeen=true;}
    if(action.value==='ending')s.endingPage=action.page==='epilogue'?'epilogue':'map';
    if(action.value==='opening')native({type:'chapter',value:0});
    else if(action.value==='atlas')native({type:'view',value:'atlas'});
    else{native({type:'view',value:'sleipner'});native({type:'mode',value:action.value==='passage'?'trace':action.value==='layers'?'slice':'predict'});}
    break;
   }
   case'next':
    if(s.route==='opening'){
     const next=openingStep(s.score.chapter,1);
     if(s.score.chapter===CODA_CHAPTER)s=reduce(s,{type:'route',value:'ending'});
     else if(next!==null)native({type:'chapter',value:next});
     else{s=reduce(s,{type:'route',value:'atlas'});}
    }else if(s.route==='atlas')s=reduce(s,{type:'route',value:'passage'});
    else if(s.route==='passage'){
     if(s.score.traceProgress<1)native({type:'trace',value:s.score.traceProgress+.25});else s=reduce(s,{type:'route',value:'layers'});
    }else if(s.route==='layers')s=reduce(s,{type:'route',value:'model'});
    else if(s.route==='model'){
     if(!s.score.committed)s=reduce(s,{type:'begin'});
     else if(s.score.t<86400)native({type:'time',value:S.nextTime(s.score.t)});
     else s=reduce(s,{type:'route',value:'evaluation'});
    }else if(s.route==='evaluation'){
     // the recorded test, the field test, then its own plate for the climate account, then the coda.
     if(s.evaluationPage==='result'){s.evaluationPage='field';s.fieldSeen=true;}
     else if(s.evaluationPage==='field')s.evaluationPage='climate';
     else{s=reduce(s,{type:'route',value:'opening'});native({type:'chapter',value:CODA_CHAPTER});}
    }
    // the map, then the epilogue that closes the visit, then a new visit.
    else if(s.route==='ending'){if(s.endingPage!=='epilogue')s.endingPage='epilogue';else s=initial();}
    break;
   case'previous':
    if(s.route==='opening'&&s.score.chapter===CODA_CHAPTER)s=reduce(s,{type:'route',value:'evaluation',page:'climate'});
    else if(s.route==='evaluation'&&s.evaluationPage==='climate')s.evaluationPage='field';
    else if(s.route==='evaluation'&&s.evaluationPage==='field')s.evaluationPage='result';
    else if(s.route==='ending'&&s.endingPage==='epilogue')s.endingPage='map';
    else if(s.route==='ending'){s=reduce(s,{type:'route',value:'opening'});native({type:'chapter',value:CODA_CHAPTER});}
    else if(s.route==='opening'&&openingStep(s.score.chapter,-1)!==null)native({type:'chapter',value:openingStep(s.score.chapter,-1)});
    else if(s.route==='atlas'){s=reduce(s,{type:'route',value:'opening'});native({type:'chapter',value:OPENING_ORDER.at(-1)});}
    else{s=reduce(s,{type:'route',value:({atlas:'opening',passage:'atlas',layers:'passage',model:'layers',evaluation:'model',ending:'evaluation'})[s.route]||'opening'});}
    break;
   // the navigation can open the VOID coda directly.
   case'coda':s=reduce(s,{type:'route',value:'opening'});native({type:'chapter',value:CODA_CHAPTER});break;
   case'restart':s=initial();break;
   case'select':native({type:'select',id:action.id});break;
   case'remove-place':if(!s.score.thread.includes(action.id))throw Error('ATLAS_PLACE_NOT_KEPT');s.score.thread=s.score.thread.filter(id=>id!==action.id);break;
   case'reorder-place':{const index=s.score.thread.indexOf(action.id),next=index+action.delta;if(index<0||![-1,1].includes(action.delta)||next<0||next>=s.score.thread.length)throw Error('INVALID_ATLAS_ORDER');[s.score.thread[index],s.score.thread[next]]=[s.score.thread[next],s.score.thread[index]];break;}
   case'locate':if(!A.records.some(p=>p.id===action.id))throw Error('UNKNOWN_ATLAS_PLACE');s.score.selected=action.id;break;
   case'undo':native({type:'undo'});break;
   case'relation':
    if(typeof action.value!=='string'||[...action.value].length>180)throw Error('VISITOR_RELATION_TOO_LONG');
    if(action.source&&!['VISITOR_AUTHORED_TEXT','VISITOR_KEPT_CURATORIAL_RELATION'].includes(action.source))throw Error('UNKNOWN_RELATION_ORIGIN');
    s.relation=action.value;s.relationSource=action.value?(action.source||'VISITOR_AUTHORED_TEXT'):null;break;
   case'attention':
    if(!['energy','labour','residue'].includes(action.value))throw Error('UNKNOWN_VIEWPOINT');
    s.attention=action.value;native({type:'attention',value:action.value});break;
   case'question':
    if(typeof action.value!=='string'||[...action.value].length>110)throw Error('VISITOR_QUESTION_TOO_LONG');
    if(action.source&&!['VISITOR_AUTHORED_TEXT','VISITOR_KEPT_CURATORIAL_PROMPT'].includes(action.source))throw Error('UNKNOWN_QUESTION_ORIGIN');
    if(action.focus&&!['energy','labour','residue'].includes(action.focus))throw Error('UNKNOWN_QUESTION_FOCUS');
    if(action.value!==s.question)s.response='';s.question=action.value;s.questionSource=action.value?(action.source||'VISITOR_AUTHORED_TEXT'):null;s.questionFocus=action.value?(action.focus||s.questionFocus||s.attention||null):null;break;
   case'question-focus':if(!['energy','labour','residue'].includes(action.value))throw Error('UNKNOWN_QUESTION_FOCUS');s.questionFocus=action.value;break;
   case'care':if(!Object.hasOwn(CARE,action.value))throw Error('UNKNOWN_CARE_READING');s.care=action.value;break;
   case'response':
    if(typeof action.value!=='string'||[...action.value].length>240)throw Error('VISITOR_RESPONSE_TOO_LONG');s.response=action.value;break;
   case'trace':native({type:'trace',value:action.value});break;
   case'layer':s.layerRead=true;native({type:'layer',value:action.value});break;
   case'projection':native({type:'projection',value:action.value});break;
   case'begin':
    if(!s.score.committed){native({type:'profile',value:2});native({type:'rate',value:.00005});native({type:'commit'});native({type:'time',value:21600});}break;
   case'conditions':
    native({type:'view',value:'sleipner'});native({type:'mode',value:'predict'});native({type:'reset-model'});native({type:'profile',value:action.profile});native({type:'rate',value:action.rate});native({type:'commit'});s.route='model';s.target=null;s.targetSelection=null;s.targetSelectionTime=null;s.comparisonSeen=false;break;
   case'time':
    if(!S.TIMES.includes(action.value))throw Error('SPATIAL_TIME_NOT_EXPORTED');native({type:'time',value:action.value});break;
   case'reading':
    if(!['reveal','error','reference'].includes(action.value))throw Error('UNKNOWN_FIELD_READING');s.reading=action.value;s.modelView='spatial';break;
   case'model-view':
    if(!['spatial','traces'].includes(action.value))throw Error('UNKNOWN_MODEL_PRESENTATION');s.modelView=action.value;break;
   case'metric':native({type:'ml-lens',value:action.value});break;
   case'boundary':
    if(!Number.isFinite(action.value)||action.value<0||action.value>1)throw Error('INVALID_COMPARISON_BOUNDARY');s.boundary=action.value;break;
   case'clear-target':s.target=null;s.targetSelection=null;s.targetSelectionTime=null;break;
   case'guide-difference':{
    const result=largestDifference(D,S,spatial(s));if(!result.available)throw Error(result.reason);
    s.modelView='spatial';s.reading='error';s.target=result.id;s.targetSelection=result.id===null?null:'GUIDED_MAX_ABSOLUTE_EXPORTED_RESIDUAL';s.targetSelectionTime=result.id===null?null:s.score.t;s.comparisonSeen=true;break;
   }
   case'target':
    if(!Number.isInteger(action.value)||action.value<1||action.value>67968)throw Error('TARGET_OUTSIDE_GRID');s.target=action.value;s.targetSelection='VISITOR_POINT_INSPECTION';s.targetSelectionTime=s.score.committed?s.score.t:null;s.comparisonSeen=true;break;
   case'guess':
    if(!['learned','reference'].includes(action.value))throw Error('UNKNOWN_VISITOR_EXPECTATION');s.guess=action.value;break;
   case'reveal-evaluation':s.evaluationSeen=true;break;
   case'future':case'mass':{
    const type=action.type==='mass'?'weigh':'future';native({type});
    if(s.score.voidReason){const event={reason:s.score.voidReason,requested_seconds:s.score.requestedTime,last_supported_seconds:s.score.committed?s.score.t:null,reference_layer:action.type==='mass'?R.layers[s.score.layer].id:null};
     s.limits=[...s.limits.filter(x=>x.reason!==event.reason),event];}break;
   }
   case'return':native({type:'return'});break;
   default:throw Error('UNKNOWN_VISITOR_ACTION');
  }
  return s;
 }
 function family(s){return C.family(E,s.score.profile,s.score.rate,trace);}
 function spatial(s){return s.score.committed?S.sample(D,family(s).id,s.score.t):{available:false,missing_reason:'MODEL_DAY_NOT_BEGUN',frame:null,family:null};}
 function record(s){
  const f=family(s),sample=spatial(s),frame=s.score.committed?f.frames[C.frameIndex(s.score.t)]:null;
  return{schema:'gg.exhibition-performed-trace.v3',artwork:E.artwork,artist:E.author,
   visitor_question:s.question||null,question_source:s.questionSource,question_focus:s.questionFocus,visitor_response:s.response||null,visitor_response_scope:'VISITOR_AUTHORED_REFLECTION_NOT_MODEL_OUTPUT',question_scope:s.questionSource==='VISITOR_KEPT_CURATORIAL_PROMPT'?'VISITOR_KEPT_CURATORIAL_PROMPT_NOT_MODEL_INPUT':'VISITOR_AUTHORED_CURATORIAL_NOT_MODEL_INPUT',
   attention:s.attention,attention_scope:'CURATORIAL_NOT_MODEL_INPUT',care:s.care||'time',care_scope:'VISITOR_CHOSEN_ATTENTION_NOT_MODEL_INPUT',
   atlas_places:[...s.score.thread],atlas_relations:T.edges(s.score.thread),relation_scope:'VISITOR_COMPOSED_NOT_PIPELINES_OR_CARBON_FLOWS',
   visitor_relation:s.relation||null,relation_source:s.relationSource,relation_text_scope:'VISITOR_READING_NOT_VERIFIED_LINK_OR_MODEL_INPUT',
   reference_layer_id:s.layerRead?R.layers[s.score.layer].id:null,reference_layer_mean_depth_m_bsl:s.layerRead?R.layers[s.score.layer].mean_depth_m_bsl:null,
   conditions_committed:s.score.committed,model_family:s.score.committed?f.id:null,model_role:s.score.committed?f.role:null,
   thermal_profile:s.score.committed?s.score.profile:null,diagnostic_reference_rate_m3_s:s.score.committed?s.score.rate:null,
   last_supported_model_seconds:s.score.committed?s.score.t:null,last_supported_spatial_seconds:sample.available?sample.frame.t:null,
   spatial_missing_reason:sample.available?null:sample.missing_reason,reading:s.reading,model_presentation:s.modelView,scalar_trace_metric:s.score.mlLens,comparison_boundary_fraction:s.modelView==='spatial'&&s.reading==='reveal'?s.boundary:null,
   comparison_encountered:s.comparisonSeen,target_selection_origin:s.targetSelection,target_selection_time_seconds:s.targetSelectionTime,inspected_target:s.target,inspected_target_values:sample.available&&s.target?S.targetReadout(D,sample.frame,s.target):null,
   last_supported_learned_mean:frame?.learned_mean??null,
   requested_time:s.score.requestedTime,requested_answer:s.score.voidReason?null:frame?.learned_mean??null,
   request_missing_reason:s.score.voidReason||(!s.score.committed?'MODEL_DAY_NOT_BEGUN':null),encountered_limits:s.limits,
   visitor_expectation:s.guess,expectation_scope:'ARTISTIC_REFLECTION_NOT_MODEL_ASSESSMENT_DATA',evaluation_seen:s.evaluationSeen,field_test_seen:!!s.fieldSeen,field_test_scope:'LAYER9_SEISMIC_FOOTPRINTS_1999_2010_AND_A_SIMULATION_CALIBRATED_ON_2001_2006',
   source_report_sha256:E.report_sha256,source_spatial_payload_sha256:D.source_payload_sha256,
   source_trace_sha256:D.source_trace_sha256,source_scalar_presentation_sha256:E.exhibition_trace_sha256,source_model_sha256:D.source_model_sha256,source_cache_sha256:D.source_cache_sha256,reference_geometry_sha256:R.source_file_sha256,
   reference_survey_date:R.survey_date,reference_registration_verified:false,spatial_world_crs:null,spatial_vertical_datum:null,
   between_spatial_frames_interpolated:false,field_validation:false,external_review_completed:false,
   held_out_relative_L1:{learned:E.metrics.test_L1_ML,reference:E.metrics.test_L1_baseline},source_terms:D.source_terms};
 }
 return{initial,reduce,family,spatial,record};
}
