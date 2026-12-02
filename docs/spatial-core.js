(function(root){
'use strict';
const TIMES=Object.freeze([0,21600,43200,64800,86400]);
function validate(d){
 if(d?.schema!=='gg.exhibition-spatial-projection.v1'||d.target_count!==67968||JSON.stringify(d.grid_shape)!=='[64,118,9]')throw Error('SPATIAL_SCHEMA');
 if(JSON.stringify(d.selected_times_seconds)!==JSON.stringify(TIMES)||d.reference_registration_verified!==false||d.field_validation!==false)throw Error('SPATIAL_SCOPE');
 if(d.original_corpus_public_export_allowed!==false||d.original_cache_public_export_allowed!==false||d.full_cache_published||d.trained_weights_published)throw Error('SPATIAL_PRIVATE_SCOPE');
 const ids=d.positions.target_ids,xyz=d.positions.local_xyz_metres,missing=new Set(d.source_missing_target_ids);
 if(ids.length!==xyz.length||d.positions.world_crs!==null||d.positions.vertical_datum!==null)throw Error('SPATIAL_GEOMETRY');
 for(let i=0;i<ids.length;i++)if(!Number.isInteger(ids[i])||ids[i]<1||ids[i]>d.target_count||i&&ids[i]<=ids[i-1]||missing.has(ids[i])||xyz[i].length!==3||!xyz[i].every(Number.isFinite))throw Error('SPATIAL_POSITION_ORDER');
 const positions=new Map(ids.map((id,i)=>[id,xyz[i]])),familyIDs=new Set();
 for(const f of d.families){
  if(familyIDs.has(f.id)||!['TRAIN','VALIDATION','TEST'].includes(f.role)||f.frames.length!==5)throw Error('SPATIAL_FAMILY');familyIDs.add(f.id);
  f.frames.forEach((fr,i)=>{
   if(fr.t!==TIMES[i])throw Error('SPATIAL_FRAME_ORDER');
   for(const kind of ['computed','learned','reference']){
    const e=fr[kind],seen=new Set();if(typeof e.available!=='boolean'||e.nonzero_target_ids.length!==e.nonzero_values.length)throw Error('SPATIAL_FIELD');
    if(!e.available&&(!e.missing_reason||e.nonzero_target_ids.length)||e.available&&e.missing_reason)throw Error('SPATIAL_MISSINGNESS');
    e.nonzero_target_ids.forEach((id,j)=>{const x=e.nonzero_values[j];if(!Number.isInteger(id)||!positions.has(id)||seen.has(id)||missing.has(id)||!Number.isFinite(x)||x<=0||x>1)throw Error('SPATIAL_SPARSE_VALUE');seen.add(id);});
   }
  });
 }
 if(familyIDs.size!==9||!(d.scales.value_maximum>0)||!(d.scales.error_absolute_maximum>0))throw Error('SPATIAL_COHORT');
 return d;
}
function sample(d,familyID,t){
 const family=d.families.find(f=>f.id===familyID);
 if(!family)return{available:false,missing_reason:'SPATIAL_FAMILY_NOT_EXPORTED',family:null,frame:null};
 const frame=family.frames.find(fr=>fr.t===t);
 if(!frame)return{available:false,missing_reason:t>86400||t<0?'OUTSIDE_TRAINED_TIME_DOMAIN':'SPATIAL_TIME_NOT_EXPORTED',family,frame:null};
 return{available:true,missing_reason:null,family,frame};
}
function fieldMap(encoded){return new Map(encoded.nonzero_target_ids.map((id,i)=>[id,encoded.nonzero_values[i]]));}
function targetValue(d,frame,kind,id){
 if(!Number.isInteger(id)||id<1||id>d.target_count)return{value:null,missing_reason:'TARGET_OUTSIDE_GRID'};
 if(d.source_missing_target_ids.includes(id))return{value:null,missing_reason:'SOURCE_TARGET_ABSENT'};
 const e=frame?.[kind];if(!e?.available)return{value:null,missing_reason:e?.missing_reason||'SPATIAL_FRAME_UNAVAILABLE'};
 const index=e.nonzero_target_ids.indexOf(id);
 return{value:index<0?0:e.nonzero_values[index],missing_reason:null};
}
function targetReadout(d,frame,id){
 const computed=targetValue(d,frame,'computed',id),learned=targetValue(d,frame,'learned',id),reference=targetValue(d,frame,'reference',id);
 return{target_id:id,model_layer:Math.floor((id-1)/7552)+1,computed,learned,reference,
  signed_error:computed.value===null||learned.value===null?null:learned.value-computed.value};
}
function nextTime(t){return TIMES.find(x=>x>t)??86400;}
function previousTime(t){return [...TIMES].reverse().find(x=>x<t)??0;}
function luminance(value,maximum){
 if(!Number.isFinite(value)||value<0||!(maximum>0))throw Error('SPATIAL_LUMINANCE_DOMAIN');
 return Math.log1p(1e9*value)/Math.log1p(1e9*maximum);
}
function pointsFor(d,frame,kind,layer=0){
 if(!frame)return[];
 const e=frame[kind];if(kind!=='error'&&!e?.available)return[];
 if(kind==='error'&&(!frame.computed.available||!frame.learned.available))return[];
 const a=kind==='error'?fieldMap(frame.computed):null,b=fieldMap(kind==='error'?frame.learned:e),ids=kind==='error'?[...new Set([...a.keys(),...b.keys()])]:[...b.keys()];
 return ids.filter(id=>!layer||Math.floor((id-1)/7552)+1===layer).map(id=>({id,value:kind==='error'?(b.get(id)||0)-(a.get(id)||0):b.get(id)})).filter(p=>p.value!==0);
}
function positionMap(d){return new Map(d.positions.target_ids.map((id,i)=>[id,d.positions.local_xyz_metres[i]]));}
function project(xyz,yaw,pitch){
 // Relative display coordinates; no world CRS, datum or seismic registration.
 const x=xyz[0]/1000,y=-(xyz[2]-920)/1000*4,z=xyz[1]/1000;
 const a=x*Math.cos(yaw)+z*Math.sin(yaw),b=-x*Math.sin(yaw)+z*Math.cos(yaw);
 return{x:a,y:y*Math.cos(pitch)-b*Math.sin(pitch),depth:y*Math.sin(pitch)+b*Math.cos(pitch)};
}
function frameProjection(d,width,height,pose={yaw:-.55,pitch:.42,zoom:1,whole:false}){
 if(!(width>0&&height>0))throw Error('SPATIAL_VIEWPORT');
 const map=positionMap(d),fitIDs=pose.whole?d.positions.target_ids:d.positions.positive_union_target_ids;
 const q=fitIDs.map(id=>project(map.get(id),pose.yaw,pose.pitch));
 const low=[Math.min(...q.map(p=>p.x)),Math.min(...q.map(p=>p.y))],high=[Math.max(...q.map(p=>p.x)),Math.max(...q.map(p=>p.y))];
 const scale=Math.min(width*.78/Math.max(high[0]-low[0],.01),height*.76/Math.max(high[1]-low[1],.01))*pose.zoom;
 const cx=(low[0]+high[0])/2,cy=(low[1]+high[1])/2;
 return{scale,point:xyz=>{const p=project(xyz,pose.yaw,pose.pitch);return{x:width/2+(p.x-cx)*scale,y:height/2-(p.y-cy)*scale,depth:p.depth};}};
}
const api={TIMES,validate,sample,targetValue,targetReadout,nextTime,previousTime,luminance,pointsFor,positionMap,project,frameProjection};
root.GG_SPATIAL=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
