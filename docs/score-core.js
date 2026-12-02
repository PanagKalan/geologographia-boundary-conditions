(function(root){
'use strict';
const horizon=86400,dt=900,reportHash='324e80730bde1b3884f0a9f185c26fb39ed27318f95b046d09d2903412c6204d';
function clock(t){const min=Math.floor(t/60);return [String(Math.floor(min/60)).padStart(2,'0'),String(min%60).padStart(2,'0')];}
function frameIndex(t){if(!Number.isFinite(t)||t<0||t>horizon||t%dt!==0)throw Error('OUTSIDE_REGISTERED_TIME_GRID');return t/dt;}
function displayValue(v){if(v===null||v===undefined)return null;if(!Number.isFinite(v)||v<0||v>1)throw Error('INVALID_TARGET_MEAN');return Math.log10(1+1e9*v);}
function idFor(profile,rate){const rates=[.00005,.0001,.0002];if(![1,2,3].includes(profile))throw Error('MISSING_OR_UNSUPPORTED_THERMAL_PROFILE');if(rate===0)return 'ZERO_P'+profile;const i=rates.indexOf(rate);if(i<0)throw Error('UNAUDITED_CONDITION_COMBINATION');return 'P'+profile+'_R'+(i+1);}
function baselineMean(evidence,t,rate){frameIndex(t);if(rate===0)return 0;const frames=evidence.families.find(f=>f.id==='P1_R2').frames.filter(f=>!(f.t>28800&&f.t<=43200));let i=0;while(i<frames.length-1&&frames[i+1].t<t)i++;const a=frames[i],b=frames[Math.min(i+1,frames.length-1)];const v=a.t===b.t?a.native_mean:a.native_mean+(b.native_mean-a.native_mean)*(t-a.t)/(b.t-a.t);return v*rate/.0001;}
function family(evidence,profile,rate,privateTrace){const id=idFor(profile,rate);if(rate===0){return {id,profile,rate,role:'CONTROL',frames:Array.from({length:97},(_,i)=>({t:i*dt,native_mean:0,native_max:0,learned_mean:0,baseline_mean:0,learned_missing_reason:'',declared_initial_reference:i===0})),origin:'AUDITED_ZERO_CONTROL_BRANCH'};}
const source=evidence.families.find(f=>f.id===id);if(!source)throw Error('MISSING_REGISTERED_FAMILY');const imported=privateTrace?.families.find(f=>f.id===id);return {...source,frames:source.frames.map((f,i)=>({...f,baseline_mean:baselineMean(evidence,f.t,rate),learned_mean:imported?imported.frames[i].learned_mean:null,learned_missing_reason:imported?imported.frames[i].learned_missing_reason:'PRIVATE_LEARNED_FRAME_TRACE_NOT_LOADED'})),origin:imported?(privateTrace.schema==='gg.exhibition-presentation-trace.v1'?'BUNDLED_AUDITED_FROZEN_TRACE':'PRIVATE_LOCAL_FROZEN_TRACE'):'AGGREGATE_NATIVE_REFERENCE_ONLY'};}
function validatePrivateTrace(x,evidence){
if(!x||x.schema!=='gg.private-exhibition-trace.v1'||x.source_report_sha256!==reportHash||x.public_export_allowed!==false||x.geometry_is_geographic!==false||x.field_validation!==false||x.frozen_model_beats_rate_baseline!==false||x.zero_controls_verified!==true)throw Error('PRIVATE_TRACE_SCOPE_OR_PROVENANCE_MISMATCH');
if(!Array.isArray(x.families)||x.families.length!==9)throw Error('MISSING_TRACE_FAMILIES');
const seen=new Set();for(const f of x.families){const expected=evidence.families.find(i=>i.id===f.id);if(!expected||seen.has(f.id)||f.profile!==expected.profile||f.rate!==expected.rate||f.role!==expected.role)throw Error('TRACE_FAMILY_IDENTITY_MISMATCH');seen.add(f.id);if(!Array.isArray(f.frames)||f.frames.length!==97)throw Error('MISSING_TRACE_FRAMES');for(let i=0;i<97;i++){const p=f.frames[i];if(p.t!==i*dt||p.source_missing_targets!==0||p.declared_initial_reference!==(i===0))throw Error('TRACE_TIME_OR_MISSINGNESS_MISMATCH');for(const k of ['native_mean','native_max','baseline_mean','baseline_max'])if(!Number.isFinite(p[k])||p[k]<0||p[k]>1)throw Error('INVALID_RAW_TRACE_VALUE');if(Math.abs(p.native_mean-expected.frames[i].native_mean)>1e-12*Math.max(1e-10,expected.frames[i].native_mean))throw Error('NATIVE_TRACE_DOES_NOT_MATCH_REGISTERED_SUMMARY');if(typeof p.learned_missing_reason!=='string')throw Error('MISSING_TYPED_REASON');if(p.learned_missing_reason){if(p.learned_mean!==null||p.learned_max!==null||p.learned_target_RMSE!==null)throw Error('ABSTENTION_CANNOT_BE_VALID_ZERO');}else{for(const k of ['learned_mean','learned_max','learned_target_RMSE'])if(!Number.isFinite(p[k])||p[k]<0||p[k]>1)throw Error('INVALID_LEARNED_TRACE_VALUE');}if(i===0&&(p.native_mean!==0||p.learned_mean!==0))throw Error('INITIAL_REFERENCE_NOT_ZERO');}}
return x;
}
function validateExhibitionTrace(x,evidence){
if(!x||!x.source_trace||x.schema!=='gg.exhibition-presentation-trace.v1'||x.source_report_sha256!==reportHash||x.source_bridge_report_sha256!==evidence.actual_bridge_report_pin.sha256||x.source_trace.original_schema!=='gg.private-exhibition-trace.v1'||x.source_trace.sha256!==evidence.verified_private_trace_pin.sha256||x.source_trace.bytes!==evidence.verified_private_trace_pin.bytes||x.source_trace.original_public_export_allowed!==false||x.geometry_is_geographic!==false||x.field_validation!==false||x.live_inference!==false||x.model_retrained!==false||x.target_kind!=='PV_WEIGHTED_MODEL_AVERAGE_NOT_SEISMIC_OBSERVATION'||x.display_transform!==evidence.display_transform)throw Error('EXHIBITION_TRACE_PROVENANCE_OR_SCOPE_MISMATCH');
if(!Array.isArray(x.families)||x.families.length!==9)throw Error('MISSING_EXHIBITION_FAMILIES');
const seen=new Set();for(const f of x.families){const expected=evidence.families.find(v=>v.id===f.id);if(!expected||seen.has(f.id)||f.profile!==expected.profile||f.rate!==expected.rate||f.role!==expected.role)throw Error('EXHIBITION_FAMILY_IDENTITY_MISMATCH');seen.add(f.id);if(!Array.isArray(f.frames)||f.frames.length!==97)throw Error('MISSING_EXHIBITION_FRAMES');for(let i=0;i<97;i++){const p=f.frames[i];if(p.t!==i*dt||typeof p.learned_missing_reason!=='string')throw Error('EXHIBITION_TIME_OR_REASON_MISMATCH');if(p.learned_missing_reason){if(p.learned_mean!==null)throw Error('EXHIBITION_ABSTENTION_CANNOT_BE_ZERO');}else if(!Number.isFinite(p.learned_mean)||p.learned_mean<0||p.learned_mean>1)throw Error('INVALID_EXHIBITION_LEARNED_VALUE');if(i===0&&p.learned_mean!==0)throw Error('EXHIBITION_INITIAL_REFERENCE_NOT_ZERO');}}
return x;
}
async function verifyTraceFile(buffer,pin,cryptoApi=root.crypto){
if(!buffer||typeof buffer.byteLength!=='number'||!pin||!Number.isSafeInteger(pin.bytes)||!/^[a-f0-9]{64}$/.test(pin.sha256))throw Error('INVALID_FILE_IDENTITY_CONTRACT');
if(buffer.byteLength!==pin.bytes)throw Error('TRACE_FILE_SIZE_DOES_NOT_MATCH_VERIFIED_EXPORT');
if(!cryptoApi?.subtle)throw Error('LOCAL_SHA256_UNAVAILABLE_IN_THIS_BROWSER_CONTEXT');
const digest=await cryptoApi.subtle.digest('SHA-256',buffer);
const hash=Array.from(new Uint8Array(digest),i=>i.toString(16).padStart(2,'0')).join('');
if(hash!==pin.sha256)throw Error('TRACE_FILE_SHA256_DOES_NOT_MATCH_VERIFIED_EXPORT');
return hash;
}
function point(i,value,w,h){const angle=-Math.PI/2+(i/96)*Math.PI*3.3;const radius=Math.min(w,h)*.2+displayValue(value)*Math.min(w,h)*.08;return [w*.5+Math.cos(angle)*radius,h*.46+Math.sin(angle)*radius];}
const api={horizon,dt,reportHash,clock,frameIndex,displayValue,idFor,baselineMean,family,validatePrivateTrace,validateExhibitionTrace,verifyTraceFile,point};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GG_SCORE=api;
})(typeof window!=='undefined'?window:globalThis);
