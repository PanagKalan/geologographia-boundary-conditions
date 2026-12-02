// Carry a recorded point choice onto a print. Read frozen values at the print's
// exact time, without reusing stale visit-time values or inventing a position.
export function cartographicPoint(options,{D,S,visit=null}){
 const choice=options.inspection??null,target=choice?.target_id??visit?.inspected_target??null;
 const base={scope:'RECORDED_POINT_CHOICE_READ_AT_EXACT_MAP_TIME',target_id:target,
  selection_origin:choice?'VISITOR_CARTOGRAPHY_POINT_INSPECTION':visit?.target_selection_origin??null,selection_family:choice?.family??visit?.model_family??null,
  selection_time_seconds:choice?.time_seconds??visit?.target_selection_time_seconds??null,recorded_visit_time_seconds:visit?.last_supported_model_seconds??null,map_family:options.family,map_time_seconds:options.time,
  quantity:D.target_kind,units:D.units,values_at_map_time:null,
  position:{available:false,missing_reason:'NO_RECORDED_TARGET_SELECTION',local_xyz_metres:null},
  marking_is_annotation_not_an_added_positive_target:true,model_changed:false};
 if(target===null)return{...base,available:false,missing_reason:'NO_RECORDED_TARGET_SELECTION'};
 if(!Number.isInteger(target)||target<1||target>D.target_count)throw Error('CARTOGRAPHY_TARGET_OUTSIDE_GRID');
 if(choice?choice.family!==options.family:!visit?.conditions_committed||visit.model_family!==options.family)return{...base,available:false,missing_reason:'TARGET_SELECTION_FAMILY_DIFFERS_FROM_MAP',position:{...base.position,missing_reason:'TARGET_SELECTION_FAMILY_DIFFERS_FROM_MAP'}};
 const sample=S.sample(D,options.family,options.time);
 if(!sample.available)return{...base,available:false,missing_reason:sample.missing_reason,position:{...base.position,missing_reason:sample.missing_reason}};
 const read=S.targetReadout(D,sample.frame,target),xyz=S.positionMap(D).get(target);
 return{...base,available:true,missing_reason:null,model_layer:read.model_layer,
  values_at_map_time:{computed:{...read.computed},learned:{...read.learned},simpler_reference:{...read.reference},signed_error:read.signed_error},
  position:{available:!!xyz,missing_reason:xyz?null:'TARGET_POSITION_NOT_IN_CURATED_EXPORT',local_xyz_metres:xyz?[...xyz]:null}};
}
