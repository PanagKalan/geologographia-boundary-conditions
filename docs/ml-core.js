(function(root){
'use strict';
const lenses=['mean','error','peak'];
function validate(d,e){
 if(!d||d.schema!=='gg.curated-ml-diagnostics.v1'||d.source_report_sha256!==e.report_sha256||d.source_trace_sha256!==e.verified_private_trace_pin.sha256||d.original_source_public_export_allowed!==false||d.field_validation!==false||d.spatial_arrays_included!==false||d.presentation_scope!=='SEPARATELY_CURATED_SCALAR_DIAGNOSTICS_WITH_ATTRIBUTION')throw Error('ML_DIAGNOSTIC_PROVENANCE_OR_SCOPE');
 if(d.source_target_count!==67968||d.source_missing_target_count!==0||!Array.isArray(d.families)||d.families.length!==9)throw Error('ML_DIAGNOSTIC_COHORT');
 const seen=new Set();for(const f of d.families){const source=e.exhibition_trace.families.find(x=>x.id===f.id);if(!source||seen.has(f.id)||f.role!==source.role||f.profile!==source.profile||f.rate!==source.rate||f.frames.length!==97)throw Error('ML_DIAGNOSTIC_FAMILY');seen.add(f.id);
  for(let i=0;i<97;i++){const p=f.frames[i],s=source.frames[i];if(p.t!==i*900||p.learned_missing_reason!==s.learned_missing_reason||p.source_missing_targets!==0||p.declared_initial_reference!==(i===0))throw Error('ML_DIAGNOSTIC_TIME_OR_MISSINGNESS');
   if(!Number.isFinite(p.baseline_max)||p.baseline_max<0||p.baseline_max>1)throw Error('ML_DIAGNOSTIC_REFERENCE_RANGE');
   for(const k of ['learned_max','learned_target_RMSE'])if(p.learned_missing_reason?p[k]!==null:!Number.isFinite(p[k])||p[k]<0||p[k]>1)throw Error('ML_DIAGNOSTIC_VALUE_OR_ABSTENTION');
  }
 }
 return d;
}
function sample(family,t,data){
 if(!Number.isInteger(t/900)||t<0||t>86400)throw Error('OUTSIDE_REGISTERED_TIME_GRID');
 const f=data?.families.find(x=>x.id===family?.id);if(f)return f.frames[t/900];
 if(family?.role==='CONTROL'&&/^ZERO_P[123]$/.test(family.id)&&family.frames[t/900]?.learned_mean===0)return{t,learned_max:0,baseline_max:0,learned_target_RMSE:0,learned_missing_reason:'',source_missing_targets:0,declared_initial_reference:t===0,origin:'AUDITED_ZERO_CONTROL_BRANCH'};
 return{t,learned_max:null,baseline_max:null,learned_target_RMSE:null,learned_missing_reason:'CURATED_DIAGNOSTICS_UNAVAILABLE',source_missing_targets:null,declared_initial_reference:null};
}
function curves(family,lens,data){
 if(!lenses.includes(lens))throw Error('UNKNOWN_ML_LENS');
 const kinds=lens==='mean'?[['native_mean','Computed mean',0],['learned_mean','Learned mean',1],['baseline_mean','Reference mean',2]]:lens==='peak'?[['native_max','Computed maximum',0],['learned_max','Learned maximum',1],['baseline_max','Reference maximum',2]]:[['learned_target_RMSE','ML target error / weighted RMSE',1]];
 return kinds.map(([key,label,pattern])=>({key,label,pattern,frames:(family?.frames||[]).map(p=>{const d=sample(family,p.t,data),v=key==='native_mean'||key==='native_max'||key==='learned_mean'||key==='baseline_mean'?p[key]:d[key];return{t:p.t,value:Number.isFinite(v)?v:null,missing_reason:Number.isFinite(v)?'':d.learned_missing_reason||'VALUE_UNAVAILABLE'};})}));
}
function transform(v){if(v===null||v===undefined)return null;if(!Number.isFinite(v)||v<0||v>1)throw Error('INVALID_DISPLAY_DIAGNOSTIC');return Math.log10(1+1e9*v);}
function axisMaximum(families,lens,data){let hi=0;for(const f of families)for(const c of curves(f,lens,data))for(const p of c.frames)if(p.value!==null)hi=Math.max(hi,transform(p.value));return Math.max(.5,Math.ceil(hi*2)/2);}
function valueAt(curve,t){if(!Number.isInteger(t/900)||t<0||t>86400)throw Error('OUTSIDE_REGISTERED_TIME_GRID');return curve.frames.find(p=>p.t===t)?.value??null;}
function meanGap(family,t){const p=family?.frames.find(p=>p.t===t);return Number.isFinite(p?.native_mean)&&Number.isFinite(p?.learned_mean)?p.learned_mean-p.native_mean:null;}
function evaluationSummary(data,scope){
 if(!['test','blocked_time'].includes(scope))throw Error('UNKNOWN_EVALUATION_SCOPE');
 const pairs=[['test','reference_test'],['blocked_time','reference_blocked_time']],values=pairs.flatMap(pair=>pair.map(k=>data?.evaluation?.[k]?.weighted_L1_relative));
 if(values.some(v=>!Number.isFinite(v)||v<0))return{learned:null,reference:null,axis_percent:null,missing_reason:'EVALUATION_UNAVAILABLE'};
 const keys=pairs[scope==='test'?0:1],axis_percent=Math.max(5,Math.ceil(Math.max(...values)*100/5)*5);
 return{learned:data.evaluation[keys[0]].weighted_L1_relative,reference:data.evaluation[keys[1]].weighted_L1_relative,axis_percent,missing_reason:'',kind:scope==='test'?'HELD_OUT_FAMILIES':'BLOCKED_TIME_INTERPOLATION_NOT_FORWARD_FORECAST'};
}
const api={lenses,validate,sample,curves,transform,axisMaximum,valueAt,meanGap,evaluationSummary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GG_ML=api;
})(typeof window!=='undefined'?window:globalThis);
