import {HORIZON_SCOPE,HORIZON_BREAK_M,horizonSurfaceSize} from './horizon-plate.mjs';
import {REGISTER_SCOPE} from './evidence-register.mjs';
import {MONTAGE_SCOPE} from './cartographic-montage.mjs';
import {ComposerStudio} from './composer-studio.mjs';
import {FIELD_ATLAS_SCOPE} from './field-atlas.mjs';
import {PreparedDownload} from './prepared-download.mjs';
import {pointInPaperPolygon,COUNTERGROUND_SCOPE} from './counterground.mjs';
import {archiveAnalysis,targetDistribution} from './atlas-analysis.mjs';
import {hasNavigationModifier} from '../keyboard.mjs';
import {cartographyReading,CartographyReading} from './cartography-reading.mjs';
import {selectedGeographyScale} from './landscape-plate.mjs';
import {paintArtworkSurface} from './artwork-essay.mjs';
import {DRAFT_KEY,COMPOSITION_STEPS,compositionStep,readDraft,writeDraft} from './cartography-draft.mjs';
import {controlLabel} from './control-graphics.mjs';
import {careReading,CRITICAL_SOURCES} from './critical-reading.mjs';
import {nearbyTargets} from './field-interaction.mjs';
import {paintInscriptionReading} from './inscription-reading.mjs';
// A visitor composes a sheet; the scientific arrays remain frozen.
// The two spatial registers are deliberately NOT co-registered.
import {visitComposition,prettyValue} from './visitor-tools.mjs';
import {mapRegion} from './framing.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {paintModelReading} from './reading-view.mjs';
import {sheetSection} from './exploration.mjs';
import {bindStorageGestures} from './storage-gestures.mjs';
import {paintHybrid} from './hybrid-cartography.mjs';
import {SvgCanvas,svgFontCss} from './svg-canvas.mjs';
import {VectorDelivery} from './vector-delivery.mjs';
import {cartographyPackage,cartographyTerms} from './cartography-package.mjs';
import {paintAtlasReading,nearbyCompositionPlaces,nearestCompositionRelation} from './composition-reading.mjs';
export const MAP_SIZE=Object.freeze({width:2400,height:1700});
export function paintReadingWindow(reader,source,name,format='research'){
 const region=mapRegion(name,format),[x,y,width,height]=region.rect;
 if(source.width!==MAP_SIZE.width||source.height!==MAP_SIZE.height)throw Error('CARTOGRAPHY_MASTER_SIZE');
 reader.width=width;reader.height=height;
 reader.getContext('2d').drawImage(source,x,y,width,height,0,0,width,height);
 return region;
}
export function mapDefaults({D,family=null,time=null,referenceCount=9}={}){
 return{family:family||'P2_R1',time:time??86400,referenceCount,spread:.55,angle:-.45,format:'hybrid',plateStyle:'horizon',paperTone:'paper',horizonTone:'night',modelSpread:.55,fieldYaw:-.55,fieldPitch:.76,artDirectionRevision:65,inkSeparation:.4,montageOverlap:.55,care:'time',inspection:null,lens:null,relationBend:.55,relationBends:{},emphasis:'model',modelAccount:'comparison',question:'Who inherits what this image leaves unanswered?',response:'',example:family===null};
}
export function carryVisitIntoMap(options,previous,context,questionSource,D){
 // The preview and the reopened paper apply the same external changes. Local
 // inscriptions and drawing choices survive while the carried visit is unchanged.
 const next={...options};
 if(previous.family!==context.family||previous.time!==context.time){const source=mapDefaults({D,family:context.family,time:context.time});Object.assign(next,{family:source.family,time:source.time,example:source.example});}
 if(previous.question!==context.question)Object.assign(next,{question:context.question,question_source:questionSource});
 for(const key of ['response','lens','care'])if(previous[key]!==context[key])next[key]=context[key];
 return next;
}
export function restoreMapDraft(options,previous,context,questionSource,D){
 if(previous)return carryVisitIntoMap(options,previous,context,questionSource,D);
 // Earlier drafts did not store their incoming visit. Keep a declared paper-only
 // inscription; otherwise a currently kept question takes priority over old copy.
 const next={...options};
 if(context.family!==null)Object.assign(next,{family:context.family,time:context.time??options.time,example:false});
 if(options.question_source!=='VISITOR_INSCRIPTION_IN_CARTOGRAPHY'&&questionSource!=='CURATORIAL_DEFAULT')Object.assign(next,{question:context.question,question_source:questionSource});
 if(context.response)next.response=context.response;
 if(context.lens!=='open')next.lens=context.lens;
 if(context.care!=='time')next.care=context.care;
 return next;
}
export function validateMap(o,D){
 if(o.plateStyle!==undefined&&!['carbon','essay','landscape','archive','inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(o.plateStyle)||o.care!==undefined&&!['water','work','time'].includes(o.care))throw Error('CARTOGRAPHY_READING_CHOICE');
 if(o.montageOverlap!==undefined&&(!Number.isFinite(o.montageOverlap)||o.montageOverlap<0||o.montageOverlap>1))throw Error('CARTOGRAPHY_MONTAGE_OVERLAP');
 if(o.modelSpread!==undefined&&(!Number.isFinite(o.modelSpread)||o.modelSpread<0||o.modelSpread>1))throw Error('CARTOGRAPHY_MODEL_SPREAD');
 if(o.fieldYaw!==undefined&&(!Number.isFinite(o.fieldYaw)||Math.abs(o.fieldYaw)>Math.PI)||o.fieldPitch!==undefined&&(!Number.isFinite(o.fieldPitch)||Math.abs(o.fieldPitch)>1.3))throw Error('CARTOGRAPHY_FIELD_CAMERA');
 if(o.paperTone!==undefined&&!['paper','night'].includes(o.paperTone)||o.horizonTone!==undefined&&!['paper','night'].includes(o.horizonTone))throw Error('CARTOGRAPHY_PAPER_TONE');
 if(o.inkSeparation!==undefined&&(!Number.isFinite(o.inkSeparation)||o.inkSeparation<0||o.inkSeparation>1))throw Error('CARTOGRAPHY_INK_SEPARATION');
 if(o.inspection!=null&&(!Number.isInteger(o.inspection.target_id)||o.inspection.target_id<1||o.inspection.target_id>D.target_count||(!D.families.some(f=>f.id===o.inspection.family)&&!/^ZERO_P[123]$/.test(o.inspection.family))||![0,21600,43200,64800,86400].includes(o.inspection.time_seconds)))throw Error('CARTOGRAPHY_POINT_CHOICE');
 if(o.emphasis!==undefined&&!['relation','ground','model'].includes(o.emphasis)||o.modelAccount!==undefined&&!['comparison','computed','learned','reference','error'].includes(o.modelAccount))throw Error('CARTOGRAPHY_ACCOUNT_OR_EMPHASIS');
 if(o.format!==undefined&&!['hybrid','research'].includes(o.format)||o.lens!=null&&!['open','energy','labour','residue'].includes(o.lens)||o.relationBend!==undefined&&(!Number.isFinite(o.relationBend)||Math.abs(o.relationBend)>1))throw Error('CARTOGRAPHY_COMPOSITION_DOMAIN');
 if(o.relationBends!==undefined&&(!o.relationBends||typeof o.relationBends!=='object'||Array.isArray(o.relationBends)||Object.keys(o.relationBends).length>64||Object.values(o.relationBends).some(v=>!Number.isFinite(v)||Math.abs(v)>1)))throw Error('CARTOGRAPHY_RELATION_DOMAIN');
 if(!D.families.some(f=>f.id===o.family)&&!/^ZERO_P[123]$/.test(o.family))throw Error('CARTOGRAPHY_FAMILY_UNAVAILABLE');
 if(![0,21600,43200,64800,86400].includes(o.time))throw Error('CARTOGRAPHY_TIME_NOT_EXPORTED');
 if(!Number.isInteger(o.referenceCount)||o.referenceCount<1||o.referenceCount>9)throw Error('CARTOGRAPHY_REFERENCE_SELECTION');
 if(!Number.isFinite(o.spread)||o.spread<0||o.spread>1||!Number.isFinite(o.angle)||o.angle<-Math.PI||o.angle>Math.PI)throw Error('CARTOGRAPHY_DRAWING_DOMAIN');
 if(typeof o.question!=='string'||[...o.question].length>110)throw Error('CARTOGRAPHY_QUESTION_LIMIT');
 if(o.response!==undefined&&(typeof o.response!=='string'||[...o.response].length>240))throw Error('CARTOGRAPHY_RESPONSE_LIMIT');
 return o;
}
export function mapRecord(o,{D,R,S,E,A=null,visit=null}){
 validateMap(o,D);const sample=S.sample(D,o.family,o.time),order=R.layers.map((l,i)=>({i,d:l.mean_depth_m_bsl})).sort((a,b)=>a.d-b.d).map(l=>l.i);
 const composition=visitComposition(visit,A);
 return{schema:'gg.speculative-cartography.v2',artist:'Panagiotis Kalantzis',title:'GeoLogo-Graphia: Boundary Conditions',
  source_family:o.family,source_time_seconds:o.time,source_role:sample.family?.role??null,example_when_opened:o.example,
  authored:{question:o.question,question_source:o.question_source||'CURATORIAL_DEFAULT',visitor_relation:composition.relation_text,relation_source:composition.relation_source,visitor_response:o.response||null,response_source:o.response?'VISITOR_AUTHORED_REFLECTION':null,reference_sheet_count:o.referenceCount,reference_layer_ids:order.slice(0,o.referenceCount).map(i=>R.layers[i].id),
   omitted_reference_layers_are_display_choices_not_missing_source:true,reference_unfolding:o.spread,reference_camera_angle_radians:o.angle,
   unfolded_paper_is_a_graphic_object_not_a_geological_volume:true,engineering_line:'AUTHORED_SCHEMATIC_NOT_SITE_GEOMETRY',
   composition_format:o.format||'research',plate_style:o.plateStyle||'essay',paper_tone:o.paperTone||'paper',paper_tone_scope:'GRAPHIC_PALETTE_NOT_CHANGED_SCIENTIFIC_VALUES',horizon_tone:o.plateStyle==='horizon'?(o.horizonTone||'night'):null,horizon_section:o.plateStyle==='horizon'?{depth_scale:'BROKEN_AT_'+HORIZON_BREAK_M+'_M_EXACT_REPRESENTATIVE_MEAN_DEPTHS',world_drawing:'AZIMUTHAL_EQUIDISTANT_AROUND_ARCHIVAL_SLEIPNER_MAGNIFIED_TO_KEPT_PLACES',axis_and_connector:'AUTHORED_NOT_A_WELL_PATH_OR_MEASURED_MIGRATION',numerical_account:'EXPLODED_NINE_MODEL_LAYERS_EXACT_POSITIONS_AND_VALUES_WITHIN_EACH_LAYER_GRAPHIC_SPACING',model_spread:o.modelSpread??.55,small_multiples:'ML_SIMPLER_AND_SIGNED_DIFFERENCE_SHARE_CAMERA_SCALE_AND_SPACING_RULE',layer_ladder:'LARGEST_EXPORTED_VALUE_PER_MODEL_LAYER_AT_THE_SELECTED_FRAME',distance_rings:'TRUE_DISTANCES_FROM_THE_ARCHIVAL_SLEIPNER_LOCATOR_IN_THE_AZIMUTHAL_DRAWING',void_after_seconds:86400,registers_scope:REGISTER_SCOPE}:null,montage_overlap:o.montageOverlap??.55,montage_overlap_scope:'GRAPHIC_JUXTAPOSITION_NOT_SPATIAL_REGISTRATION',field_camera:['fieldatlas','montage','horizon'].includes(o.plateStyle)?{yaw:o.fieldYaw??-.55,pitch:o.fieldPitch??.76,scope:'SHARED_DISPLAY_CAMERA_NOT_SOURCE_COORDINATE_TRANSFORM'}:null,care:careReading(o.care),care_scope:'VISITOR_CHOSEN_ATTENTION_NOT_AN_ENVIRONMENTAL_ASSESSMENT',artwork_point_inspection:o.inspection?{...o.inspection,scope:'VISITOR_CHOICE_IN_CARTOGRAPHY'}:null,composition_emphasis:o.format==='hybrid'?o.emphasis||'relation':'FIXED_RESEARCH_LAYOUT',model_account:o.format==='hybrid'?o.modelAccount||'comparison':'COMPUTED_ML_DIFFERENCE_RESEARCH_LAYOUT',reading_lens:o.lens||composition.reading_lens||'open',kept_process:composition.process_focus,geographic_projection:o.format==='hybrid'&&['landscape','archive','inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(o.plateStyle)?'SPHERICAL_AZIMUTHAL_EQUIDISTANT_CENTRED_ON_ARCHIVAL_SLEIPNER':'EQUIRECTANGULAR_GRAPHIC_SCALE',relation_curve_bend:o.relationBend??.55,ink_separation:o.inkSeparation??.4,ink_separation_scope:'GRAPHIC_PRINT_OFFSETS_NOT_PHYSICAL_DISPLACEMENT',
   geography_magnification:o.format==='hybrid'&&['inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(o.plateStyle)?selectedGeographyScale(A,composition):1,geography_magnification_scope:'GRAPHIC_FRAMING_OF_APPROXIMATE_ARCHIVE_LOCATORS_NOT_A_NEW_SURVEY',
   relation_curve_bends:{...o.relationBends},atlas_lines_are_visitor_composed_not_transport_routes:true,vector_and_PNG_share_one_authored_painter:true},
  scientific:{spatial_available:sample.available,missing_reason:sample.missing_reason,target_quantity:D.target_kind,units:D.units,target_count:D.target_count,
   source_present_count:D.source_present_count,source_absent_ids:[...D.source_missing_target_ids],reference_registration_verified:false,world_crs:null,vertical_datum:null,
   reference_vertical_exaggeration:9,model_vertical_exaggeration:4,model_brightness_transform:D.scales.value_transform,
   fixed_value_maximum:D.scales.value_maximum,fixed_error_absolute_maximum:D.scales.error_absolute_maximum,positive_mark_opacity_floor:o.format==='hybrid'?.32:.19,
   between_frames_interpolated:false,source_values_changed:false,density_kg_m3_supplied:false,field_validation:false,external_review_completed:false,
   experiment_domain:{start_seconds:0,end_seconds:86400,outside_domain_prediction_supplied:false},
   future_request:composition.has_future_request?{scope:'ACTUAL_RECORDED_VISITOR_REQUEST',seconds:172800,value:null,missing_reason:'OUTSIDE_TRAINED_TIME_DOMAIN'}:null},
  source_hashes:{spatial_payload:D.source_payload_sha256,ML_report:D.source_report_sha256,frozen_model:D.source_model_sha256,cache:D.source_cache_sha256,reference_geometry:R.source_file_sha256},
  selected_curated_source:sample.available?{
   t:sample.frame.t,grid_shape:[...D.grid_shape],target_id_rule:D.target_id_rule,zero_rule:D.zero_rule,
   positions:{target_ids:[...D.positions.target_ids],local_xyz_metres:D.positions.local_xyz_metres.map(p=>[...p]),context_target_ids:[...D.positions.context_target_ids]},
   fields:Object.fromEntries(['computed','learned','reference'].map(k=>[k,{available:sample.frame[k].available,missing_reason:sample.frame[k].missing_reason,nonzero_target_ids:[...sample.frame[k].nonzero_target_ids],nonzero_values:[...sample.frame[k].nonzero_values]}])),
   original_corpus_public_export_allowed:false,original_cache_public_export_allowed:false,full_corpus_or_weights_included:false
  }:null,
  critical_context_sources:CRITICAL_SOURCES.map(source=>({...source})),
  artistic_encoding:o.format==='hybrid'&&['carbon','landscape','archive','inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(o.plateStyle)?{one_mark:'ONE_NONZERO_EXPORTED_TARGET',radius_and_opacity:'FIXED_LOGARITHMIC_VALUE_SCALE',positive_opacity_floor:.32,context_flecks:'PRESENT_ZERO_AT_AN_EXPORTED_POSITION',not_molecules_or_mass_or_measured_flow:true,interpolated_contours:false,print_overlaid_accounts:o.format==='hybrid'&&['landscape','archive','inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(o.plateStyle)&&o.modelAccount==='comparison',print_registration_offsets_scope:'GRAPHIC_INK_OFFSETS_NOT_PHYSICAL_DISPLACEMENTS',geography_ground_and_model_registered:false}:null,
  analytical_drawing:['relations','fieldatlas','montage','horizon'].includes(o.plateStyle)?{archive: A?archiveAnalysis(A):null,target_distributions:Object.fromEntries((o.modelAccount==='comparison'?['computed','learned','reference']:[o.modelAccount||'computed']).map(kind=>[kind,targetDistribution(D,S,sample,kind)])),bin_scope:'COUNTS_AT_EXPORTED_POSITIONS_ONLY_NOT_MASS_OR_FULL_GRID_DENSITY',relation_scope:'ADJACENT_PLACES_IN_VISITOR_ORDER_NOT_TRANSPORT'}:null,
  recorded_test_relative_L1:{ML:E.metrics.test_L1_ML,simpler_reference:E.metrics.test_L1_baseline},
  kept_target:cartographicPoint(o,{D,S,visit}),
  visitor_composition:composition,visitor_trace:visit,credit:D.source_notice,source_terms:D.source_terms};
}
const ink='#20211f',paper='#e9e6dc',muted='#65675f';
function line(c,x1,y1,x2,y2,color=ink,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function text(c,s,x,y,size=18,face='Manrope, Arial, sans-serif',color=ink){c.fillStyle=color;c.font=size+'px '+face;c.fillText(s,x,y);}
function lines(c,s,x,y,width,size=18,height=28,face='Manrope, Arial, sans-serif',color=ink){
 c.font=size+'px '+face;let row='',py=y;for(const word of s.split(' ')){if(row&&c.measureText(row+' '+word).width>width){text(c,row,x,py,size,face,color);row=word;py+=height;}else row+=(row?' ':'')+word;}if(row)text(c,row,x,py,size,face,color);return py;
}
function boundedLines(c,s,x,y,width,maxRows=3,size=18,height=26,face='Manrope, Arial, sans-serif'){
 c.font=size+'px '+face;let row='',py=y,rows=1;
 const words=[];
 for(const word of s.split(' ')){
  let chunk='';for(const letter of word){if(chunk&&c.measureText(chunk+letter).width>width){words.push(chunk);chunk=letter;}else chunk+=letter;}words.push(chunk);
 }
 for(let i=0;i<words.length;i++){
  const next=row+(row?' ':'')+words[i];
  if(c.measureText(next).width>width&&row){
   if(rows===maxRows){while(row&&c.measureText(row+' …').width>width)row=row.slice(0,-1);text(c,row+' …',x,py,size,face);return;}
   text(c,row,x,py,size,face);row=words[i];py+=height;rows++;
  }else row=next;
 }
 if(row)text(c,row,x,py,size,face);
}
function path(c,points,close=true){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(close)c.closePath();}
function fit(points,box){const xs=points.map(p=>p.x),ys=points.map(p=>p.y),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)],s=Math.min(box.w/(hi[0]-lo[0]||1),box.h/(hi[1]-lo[1]||1)),cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2;return p=>({x:box.x+box.w/2+(p.x-cx)*s,y:box.y+box.h/2+(p.y-cy)*s});}
function referenceSheets(c,R,o,box,screen=false,compact=false){
 const layers=R.layers.slice().sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl).slice(0,o.referenceCount),co=Math.cos(o.angle),si=Math.sin(o.angle);
 const raw=layers.map((l,j)=>({l,j,rings:l.rings.map(r=>r.map(([x,y])=>({x:x*co-y*si,y:(x*si+y*co)*.36+(l.mean_depth_m_bsl-900)/1000*9+j*o.spread*.25})))}));
 const labels=(compact||!screen||box.h>=250)&&(compact!=='artwork'||box.h>=220),reserved=labels?(compact?135:screen?145:225):22;
 const transform=fit(raw.flatMap(l=>l.rings.flat()),{x:box.x+(compact?12:screen?18:40),y:box.y+(compact?12:screen?16:35),w:Math.max(1,box.w-reserved),h:Math.max(1,box.h-(compact?24:screen?32:65))}),anchors=[];
 // Sheets are cut paper, not interpolated geology or a gas volume.
 for(const sheet of raw.slice().reverse()){
  for(const ring of sheet.rings){const p=ring.map(transform);c.save();c.translate(7,10);path(c,p);c.fillStyle='#00000016';c.fill();c.restore();path(c,p);c.fillStyle=sheet.j%2?'#e8e4d8':'#f4f0e6';c.fill();
   c.save();c.clip();c.globalAlpha=.14;for(let y=box.y;y<box.y+box.h;y+=7)line(c,box.x,y,box.x+box.w,y-100,ink,.75);c.restore();
   path(c,p);c.strokeStyle=ink;c.lineWidth=1.15;c.stroke();
  }
  const all=sheet.rings.flat().map(transform),right=all.reduce((a,b)=>a.x>b.x?a:b);anchors.push({...sheet,right});
 }
 for(const a of labels?anchors.sort((a,b)=>a.j-b.j):[]){
  const edge=compact?14:screen?25:70,y=layers.length===1?box.y+box.h/2:box.y+edge+a.j*(box.h-edge*2)/(layers.length-1),x=box.x+box.w-(compact?106:screen?114:150);
  text(c,a.l.id+' / '+a.l.mean_depth_m_bsl.toFixed(1)+' m',x,y+5,compact==='artwork'?14:compact?11:screen?14:15,'Manrope, Arial, sans-serif');
 }
 return layers;
}
export function paintReferenceReading(c,R,o,{width,height},view={}){
 if(![width,height].every(n=>Number.isFinite(n)&&n>0))throw Error('INVALID_REFERENCE_READING_VIEWPORT');
 c.save();c.fillStyle=paper;c.fillRect(0,0,width,height);c.translate(width/2+(view.panX||0)*width,height/2+(view.panY||0)*height);c.scale(view.zoom||1,view.zoom||1);c.translate(-width/2,-height/2);
 const layers=referenceSheets(c,R,o,{x:0,y:0,w:width,h:height},true);c.restore();return{layer_ids:layers.map(l=>l.id),depths:layers.map(l=>l.mean_depth_m_bsl),source_values_changed:false,scope:'RESPONSIVE_REFERENCE_DRAWING_NOT_REGISTERED_MODEL_GEOMETRY'};
}
function field(c,D,S,sample,kind,box,kept=null,{floor=.19,radius=null}={}){
 c.save();c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();
 if(!sample.available){lines(c,'SPATIAL FIELD UNAVAILABLE',box.x+30,box.y+box.h/2-15,box.w-60,19,26,'Manrope, Arial, sans-serif');lines(c,sample.missing_reason,box.x+30,box.y+box.h/2+20,box.w-60,14,23,'monospace',muted);c.restore();return;}
 const p=S.frameProjection(D,box.w,box.h,{yaw:-.55,pitch:.42,zoom:1,whole:false}),map=S.positionMap(D);
 c.fillStyle='#70756c';c.globalAlpha=.23;
 for(const id of D.positions.context_target_ids){const q=p.point(map.get(id));c.fillRect(box.x+q.x,box.y+q.y,1,1);}c.globalAlpha=1;
 for(const mark of S.pointsFor(D,sample.frame,kind)){
  const q=p.point(map.get(mark.id)),strength=S.luminance(Math.abs(mark.value),kind==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum);
  const x=box.x+q.x,y=box.y+q.y;c.strokeStyle=ink;c.fillStyle=ink;c.globalAlpha=floor+(1-floor)*strength;c.lineWidth=1.2;c.beginPath();c.arc(x,y,radius??(kind==='error'?2.4:2.1),0,Math.PI*2);if(kind==='error'&&mark.value<0)c.stroke();else c.fill();
 }
 c.globalAlpha=1;if(sample.frame.t===0)text(c,'Present targets = 0',box.x+30,box.y+box.h/2,18,'Manrope, Arial, sans-serif',muted);
 if(kept?.available&&kept.position.available){
  const q=p.point(kept.position.local_xyz_metres),x=box.x+q.x,y=box.y+q.y;
  c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]])line(c,x+dx*12,y+dy*12,x+dx*19,y+dy*19,ink,1.2);
 }
 c.restore();
}
function engineering(c){
 // A diagrammatic material chain; there are no mapped coordinates in this band.
 const y=255;line(c,94,y,2300,y,'#74766b',1);
 for(let i=0;i<3;i++){const x=600+i*68;line(c,x,y,x,y-52,ink,2);c.strokeStyle=ink;c.strokeRect(x-12,y-52,24,52);}
 c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(540,y-27,235,27);line(c,775,y-12,1130,y-12,ink,3);line(c,1130,y-12,1130,y+24,ink,3);
 c.beginPath();c.arc(958,y-12,10,0,Math.PI*2);c.fillStyle=paper;c.fill();c.stroke();
 text(c,'ENGINEERING LAYER',94,232,14,'Manrope, Arial, sans-serif');text(c,'separate',540,194,15,'Manrope, Arial, sans-serif');text(c,'transport',900,215,15,'Manrope, Arial, sans-serif');text(c,'inject',1150,277,15,'Manrope, Arial, sans-serif');
 text(c,'Authored schematic / no mapped route or scale',1545,232,15,'Manrope, Arial, sans-serif',muted);
}
export function paintCartography(c,o,{D,R,S,E,A=null,visit=null,W:world=null},size=MAP_SIZE){
 if(o.format==='hybrid'){
  validateMap(o,D);c.save();c.setTransform(size.width/2400,0,0,size.height/1700,0,0);paintHybrid(c,o,{D,R,S,E,A,visit,W:world},{line,text,lines,boundedLines,referenceSheets,field});c.restore();return mapRecord(o,{D,R,S,E,A,visit});
 }
 validateMap(o,D);const W=size.width,H=size.height;c.save();c.setTransform(W/2400,0,0,H/1700,0,0);c.fillStyle=paper;c.fillRect(0,0,2400,1700);
 let seed=7239;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};c.fillStyle='#59594c';c.globalAlpha=.045;for(let i=0;i<17000;i++){const x=random()*2400,y=random()*1700;c.fillRect(x,y,1+random(),1);}c.globalAlpha=1;
 for(const [x,y]of [[49,49],[2351,49],[49,1651],[2351,1651]]){line(c,x-10,y,x+10,y,muted,.75);line(c,x,y-10,x,y+10,muted,.75);}
 text(c,'THE NEGATIVE ATLAS / A SPECULATIVE LEAF',95,90,16,'Manrope, Arial, sans-serif');text(c,'GEO / LOGOS / GRAPHIA / VOID',1790,90,15,'Manrope, Arial, sans-serif');
 text(c,'The ground does not disappear.',92,160,70,'Instrument, Georgia, serif');engineering(c);
 const composition=visitComposition(visit,A);
 line(c,95,294,2305,294,ink,1);
 text(c,'YOUR ATLAS'+(composition.attention?' / ATTENTION TO '+composition.attention.toUpperCase():''),95,324,15);
 boundedLines(c,composition.places.length?composition.places.map(p=>p.name+(p.country?' / '+p.country:'')).join('  >  '):'No atlas places selected. No relation is assigned.',95,356,2210,2,21,28);
 text(c,'A composed relation, not a pipeline or measured carbon flow.',95,414,14,'Manrope, Arial, sans-serif',muted);
 line(c,95,435,2305,435,ink,1);
 text(c,'I / INTERPRETED GROUND',95,470,19,'Manrope, Arial, sans-serif');text(c,'II / A MODEL AND ITS LEARNED DOUBLE',1240,470,19,'Manrope, Arial, sans-serif');
 text(c,o.referenceCount+' cut-paper references / '+(o.spread*100).toFixed(0)+'% authored unfolding'+(composition.reference_layer_read?' / read '+composition.reference_layer_read:''),95,503,16,'Manrope, Arial, sans-serif',muted);
 const sample=S.sample(D,o.family,o.time),family=sample.family,kept=cartographicPoint(o,{D,S,visit});
 text(c,o.family+' / '+(family?.role||'UNEXPORTED')+' / '+o.time/3600+' MODEL HOURS'+(o.example?' / EXAMPLE':''),1240,503,16,'Manrope, Arial, sans-serif',muted);
 if(kept.available)text(c,'KEPT TARGET '+kept.target_id+' / MODEL L'+kept.model_layer,2000,503,13,'Manrope, Arial, sans-serif',muted);
 referenceSheets(c,R,o,{x:100,y:545,w:1050,h:625});
 line(c,1190,455,1190,1263,'#898b80',.8);line(c,95,1263,2305,1263,ink,1);
 for(const [i,kind,label,sub]of [[0,'computed','01  PHYSICS MODEL','Computed targets'],[1,'learned','02  MACHINE LEARNING','Frozen prediction'],[2,'error','03  DIFFERENCE','Learned minus computed']]){
  const x=1240+i*365;text(c,label,x,550,16,'Manrope, Arial, sans-serif');text(c,sub,x,578,14,'Manrope, Arial, sans-serif',muted);line(c,x,592,x+335,592,'#b8b8a9',.7);field(c,D,S,sample,kind,{x,y:610,w:335,h:560},kept);
  if(kept.available){const value=kind==='error'?kept.values_at_map_time.signed_error:kept.values_at_map_time[kind].value,printValue=value===null||value===undefined?'unavailable':value===0?'0':value.toExponential(4);text(c,'Target '+kept.target_id+' / '+printValue,x,1183,13,'Manrope, Arial, sans-serif');}
 }
 lines(c,'Interpreted footprints, with source representative mean depths. Paper thickness, shadows and unfolding are authored. These sheets do not define a geological volume or CO2 mass.',100,1195,1040,16,23,'Manrope, Arial, sans-serif',muted);
 lines(c,'Dimensionless, pore-volume-weighted model targets. Darker = larger. Difference: hollow lower, filled higher. Crosshair: kept target. No density (kg/m³).',1240,1220,1060,16,23,'Manrope, Arial, sans-serif',muted);
 text(c,'TWO REGISTERS / NO VERIFIED SPATIAL ALIGNMENT BETWEEN THEM',95,1300,16,'Manrope, Arial, sans-serif');
 boundedLines(c,o.question||'An unanswered question remains.',95,1350,1450,2,40,46,'Instrument, Georgia, serif');
 if(o.response)boundedLines(c,'After looking: '+o.response,95,1423,1450,1,18,22,'Manrope, Arial, sans-serif');
 text(c,'0',95,1480,18,'Manrope, Arial, sans-serif');text(c,'6',330,1480,18,'Manrope, Arial, sans-serif');text(c,'12',565,1480,18,'Manrope, Arial, sans-serif');text(c,'18',800,1480,18,'Manrope, Arial, sans-serif');text(c,'24 h',1035,1480,18,'Manrope, Arial, sans-serif');line(c,95,1445,1080,1445,muted,1);
 for(const [i,t]of [0,21600,43200,64800,86400].entries()){c.beginPath();c.arc(104+i*235,1445,t===o.time?7:3,0,Math.PI*2);c.fillStyle=ink;c.fill();}
 text(c,'Five actual spatial samples / no interpolation',95,1520,15,'Manrope, Arial, sans-serif',muted);
 c.fillStyle=ink;c.fillRect(1695,1333,610,194);
 if(composition.has_future_request){text(c,'YOUR 48 h REQUEST / NO SUPPORTED IMAGE',1722,1374,16,'Manrope, Arial, sans-serif',paper);lines(c,'OUTSIDE_TRAINED_TIME_DOMAIN',1722,1420,550,17,28,'monospace',paper);text(c,'Absence is not zero.',1722,1488,24,'Instrument, Georgia, serif',paper);}
 else{text(c,'24 h / THE EXPERIMENT ENDS HERE',1722,1374,17,'Manrope, Arial, sans-serif',paper);lines(c,'No later prediction supplied.',1722,1420,550,18,28,'Manrope, Arial, sans-serif',paper);text(c,'No future request recorded.',1722,1488,19,'Instrument, Georgia, serif',paper);}
 line(c,95,1561,2305,1561,ink,1);text(c,'Panagiotis Kalantzis / GeoLogo-Graphia: Boundary Conditions / 2026',95,1598,16,'Manrope, Arial, sans-serif');
 text(c,'Conditional experiment / not a field forecast, risk map or storage certificate',1240,1598,15,'Manrope, Arial, sans-serif',muted);
 text(c,'The Sleipner Group / Equinor, Sleipner 2019 Benchmark Model, doi:10.11582/2020.00004. Adapted; no endorsement.',95,1631,14,'Manrope, Arial, sans-serif',muted);
 text(c,'Model source '+D.source_model_sha256.slice(0,16)+'… / ' +R.source_file_sha256.slice(0,16)+'… reference',1240,1631,14,'monospace',muted);
 text(c,'Dataset terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf',95,1655,12,'Manrope, Arial, sans-serif',muted);
 c.restore();return mapRecord(o,{D,R,S,E,A,visit});
}

export function paintFinalArtwork(c,o,data,size){return paintArtworkSurface(c,o,data,size,{text,line,boundedLines,referenceSheets,field});}

export class CartographyComposer{
 constructor({D,R,S,E,A=null,getVisit,save,onSelectPlace=()=>{},onUndoPlace=()=>{},choosePlaces=()=>{},restorePlaces=()=>{}}){
  Object.assign(this,{D,R,S,E,A,getVisit,save,onSelectPlace,onUndoPlace,choosePlaces,restorePlaces});this.dialog=document.getElementById('cartography-dialog');this.viewToolsHome=document.getElementById('map-view-tools').parentElement;this.styleChoiceHome=document.getElementById('map-drawing-choice').parentElement;this.canvas=document.getElementById('cartography-canvas');this.reader=document.getElementById('map-reading-canvas');this.options=mapDefaults({D});this.region='whole';this.readingView={zoom:1,panX:0,panY:0,plan:false};
  this.studio=new ComposerStudio();
  this.keptSteps=new Set();try{this.storage=globalThis.localStorage||globalThis.window?.localStorage;}catch{this.storage=null;}
  this.pointPolicy='nonzero';
  this.editing=false;this.focusReading=false;
  document.getElementById('map-new-drawing').addEventListener('click',()=>{this.options={...this.options,plateStyle:'horizon',artDirectionRevision:65};this.selectRegion('whole');});
  for(const [id,dx]of [['map-field-left',-.12],['map-field-right',.12]])document.getElementById(id).addEventListener('click',()=>this.turnArtworkField(dx,0));
  document.getElementById('map-edit-toggle').addEventListener('click',()=>this.selectRegion(this.region==='whole'?'atlas':'whole'));
  document.getElementById('map-focus-section').addEventListener('click',()=>{this.focusReading=!this.focusReading;this.readingView={zoom:1,panX:0,panY:0,plan:false};this.render();});
  for(const policy of ['value','nonzero'])document.getElementById('map-points-'+policy).addEventListener('click',()=>{this.pointPolicy=policy;this.paintReader();});
  document.getElementById('map-controls').addEventListener('submit',e=>e.preventDefault());
  document.getElementById('map-continue').addEventListener('click',()=>this.keepAndContinue());
  document.getElementById('map-back-edit').addEventListener('click',()=>this.selectRegion('atlas'));
  const preview=document.getElementById('map-preview');
  document.getElementById('map-inspection-close').addEventListener('click',()=>{document.getElementById('map-inspection').hidden=true;preview.focus();});
  document.getElementById('map-inspect-open').addEventListener('click',()=>this.openInspection());
  document.getElementById('map-target-keep').addEventListener('click',()=>this.keepTarget(Number(document.getElementById('map-target-id').value)));
  document.getElementById('map-target-clear').addEventListener('click',()=>{this.options.inspection=null;this.render();document.getElementById('map-target-readout').textContent='The artwork annotation has been cleared.';});
  document.getElementById('map-target-id').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();this.keepTarget(Number(e.target.value));}});
  document.getElementById('map-inspection').addEventListener('pointerdown',e=>e.stopPropagation?.());
  document.getElementById('map-inspection').addEventListener('pointerup',e=>e.stopPropagation?.());
  document.getElementById('map-final-preview').addEventListener('click',()=>this.selectRegion('whole'));
  document.getElementById('map-choose-place').addEventListener('click',()=>this.choosePlaces());
  document.getElementById('map-undo-place').addEventListener('click',()=>this.onUndoPlace());
  document.getElementById('map-zoom-in').addEventListener('click',()=>this.magnify(1.4));
  document.getElementById('map-zoom-out').addEventListener('click',()=>this.magnify(1/1.4));
  document.getElementById('map-zoom-fit').addEventListener('click',()=>{this.readingView={...this.readingView,zoom:1,panX:0,panY:0};this.paintReader();});
  document.getElementById('map-plan').addEventListener('click',()=>{this.readingView={zoom:1,panX:0,panY:0,plan:!this.readingView.plan};this.paintReader();});
  preview.addEventListener('keydown',e=>{
   if(e.defaultPrevented||hasNavigationModifier(e)||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return;
   if(this.artworkReading()&&['[',']'].includes(e.key)){e.preventDefault();this.options.inkSeparation=Math.max(0,Math.min(1,(this.options.inkSeparation??.4)+(e.key===']'?.05:-.05)));this.render();return;}
   if(this.artworkReading()&&['fieldatlas','montage','horizon'].includes(this.options.plateStyle)&&this.readingView.zoom===1&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();this.turnArtworkField(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0,e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0);return;}
   if(e.key.toLowerCase()==='i'){e.preventDefault();this.openInspection();return;}
   if(['+','=','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home'){this.readingView={...this.readingView,zoom:1,panX:0,panY:0};this.paintReader();}else this.magnify(e.key==='-'?1/1.4:1.4);}
   else if((this.modelReading()||this.artworkReading()||this.region==='whole')&&this.readingView.zoom>1&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();this.readingView.panX+=e.key==='ArrowLeft'?.05:e.key==='ArrowRight'?-.05:0;this.readingView.panY+=e.key==='ArrowUp'?.05:e.key==='ArrowDown'?-.05:0;this.paintReader();}
  });
  this.dragMode='rotate';
  document.getElementById('map-drag-mode').addEventListener('click',()=>{this.dragMode=this.dragMode==='rotate'?'move':'rotate';this.paintReader();});
  document.getElementById('map-view-scale').addEventListener('input',()=>{this.magnify(Number(document.getElementById('map-view-scale').value)/100/this.readingView.zoom);});
  preview.addEventListener('wheel',e=>{if(window.innerWidth<1000)return;e.preventDefault();this.magnify(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.002));},{passive:false});
  preview.addEventListener('pointerdown',e=>{
   if(window.innerWidth<1000)return;
   if(e.pointerType==='mouse'&&e.button!==0)return;
   if(this.artworkReading()&&this.readingView.zoom===1){
    const b=preview.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,relation=nearestCompositionRelation(this.finalSurface?.drawing.curves||[],x,y),region=this.artworkRegion(x,y);
    if(relation){this.atlasDrag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,key:relation.key,bend:this.options.relationBends[relation.key]??this.options.relationBend};e.preventDefault();preview.setPointerCapture?.(e.pointerId);return;}
    if(region==='computed'&&['counterground','fieldatlas','montage','horizon'].includes(this.options.plateStyle)){this.pan={x:e.clientX,y:e.clientY,kind:['fieldatlas','montage','horizon'].includes(this.options.plateStyle)?'art-field':'art-ink'};e.preventDefault();preview.setPointerCapture?.(e.pointerId);return;}
    if(region==='layers'){this.pan={x:e.clientX,y:e.clientY,kind:'art-ground'};e.preventDefault();preview.setPointerCapture?.(e.pointerId);return;}
   }
   if(this.atlasReading()){
    const b=preview.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,relation=nearestCompositionRelation(this.atlasDrawing?.curves||[],x,y);
    this.atlasDrag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,key:relation?.key,bend:relation?this.options.relationBends[relation.key]??this.options.relationBend:null};e.preventDefault();preview.setPointerCapture?.(e.pointerId);return;
   }
   const desktop=window.innerWidth>=1000,kind=desktop&&this.region==='layers'?'layers':this.modelReading()&&(desktop||this.readingView.zoom>1)?'model':this.readingView.zoom>1?'paper':null;
   if(!kind)return;e.preventDefault();this.pan={x:e.clientX,y:e.clientY,kind};preview.setPointerCapture?.(e.pointerId);
  });
  preview.addEventListener('pointermove',e=>{
   if(window.innerWidth<1000)return;
   if(this.artworkReading()&&this.atlasDrag){const b=preview.getBoundingClientRect(),drag=this.atlasDrag;drag.moved ||= Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4;if(drag.moved){this.options.relationBends={...this.options.relationBends,[drag.key]:Math.max(-1,Math.min(1,drag.bend+(e.clientY-drag.startY)/Math.max(1,b.height)*4))};this.render();}return;}
   if(this.atlasReading()){
    const b=preview.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,drag=this.atlasDrag;
    if(drag){drag.moved ||= Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4;
     if(drag.moved&&drag.key){this.options.relationBends={...this.options.relationBends,[drag.key]:Math.max(-1,Math.min(1,drag.bend+(e.clientY-drag.startY)/Math.max(1,b.height)*4))};this.render();}
     else if(drag.moved&&this.readingView.zoom>1){this.readingView.panX+=(e.clientX-drag.x)/Math.max(1,b.width);this.readingView.panY+=(e.clientY-drag.y)/Math.max(1,b.height);this.paintReader();}
     drag.x=e.clientX;drag.y=e.clientY;
    }else{const hit=nearbyCompositionPlaces(this.atlasDrawing?.points||[],x,y)[0],relation=nearestCompositionRelation(this.atlasDrawing?.curves||[],x,y);document.getElementById('map-hover-label').textContent=hit?hit.name+(hit.selected?' / kept':' / click to keep'):relation?'Drag this relation to shape its line.':'';preview.style.cursor=hit?'pointer':relation?'ns-resize':'grab';}
    return;
   }
   if(!this.pan)return;const b=preview.getBoundingClientRect(),dx=e.clientX-this.pan.x,dy=e.clientY-this.pan.y,desktop=window.innerWidth>=1000;
   if(this.pan.kind==='art-field'){this.turnArtworkField(-dx/Math.max(1,b.height)*Math.PI*2,dy/Math.max(1,b.height)*Math.PI*2);
   }else if(this.pan.kind==='art-ink'){this.options.inkSeparation=Math.max(0,Math.min(1,(this.options.inkSeparation??.4)+dx/Math.max(1,b.width)*3));this.render();
   }else if(this.pan.kind==='art-ground'){this.options.angle=Math.max(-Math.PI/2,Math.min(Math.PI/2,this.options.angle+dx/Math.max(1,b.width)*Math.PI));this.options.spread=Math.max(0,Math.min(1,this.options.spread-dy/Math.max(1,b.height)*2));this.render();
   }else if(this.pan.kind==='layers'&&e.shiftKey){
    this.options.spread=Math.max(0,Math.min(1,this.options.spread-dy/Math.max(1,b.height)*2));document.getElementById('map-spread').value=Math.round(this.options.spread*100);this.render();
   }else if(this.pan.kind==='layers'){
    this.options.angle=Math.max(-Math.PI/2,Math.min(Math.PI/2,this.options.angle+dx/Math.max(1,b.width)*Math.PI));document.getElementById('map-angle').value=this.options.angle*180/Math.PI;this.render();
   }else if(this.pan.kind==='model'&&desktop&&this.dragMode==='rotate'){
    this.readingView={...this.readingView,plan:false,yaw:(this.readingView.yaw??-.55)-dx/Math.max(1,b.height)*Math.PI*2,pitch:Math.max(-1.4,Math.min(1.4,(this.readingView.pitch??.42)-dy/Math.max(1,b.height)*Math.PI*2))};this.paintReader();
   }else{this.readingView.panX+=dx/Math.max(1,b.width);this.readingView.panY+=dy/Math.max(1,b.height);this.paintReader();}
   this.pan={x:e.clientX,y:e.clientY,kind:this.pan.kind};
  });
  preview.addEventListener('pointerup',e=>{
   const drag=this.atlasDrag;this.atlasDrag=null;if(!drag||drag.moved||!this.atlasReading())return;
   const b=preview.getBoundingClientRect(),hits=nearbyCompositionPlaces(this.atlasDrawing?.points||[],e.clientX-b.left,e.clientY-b.top);
   if(hits.length===1)this.onSelectPlace(hits[0].id);
   const list=document.getElementById('map-nearby-list');list.hidden=hits.length<=1;list.replaceChildren(...(hits.length>1?hits:[]).map(p=>{const button=document.createElement('button');button.type='button';button.textContent=p.name;button.setAttribute('aria-pressed',String(p.selected));button.addEventListener('click',()=>{this.onSelectPlace(p.id);list.hidden=true;});return button;}));
  });
  for(const event of ['pointercancel','lostpointercapture'])preview.addEventListener(event,()=>{this.atlasDrag=null;});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(event,()=>{this.pan=null;});
  this.touchReading=bindStorageGestures(preview,{
   enabled:()=>this.dialog.open&&window.innerWidth<1000&&(!this.artworkReading()||this.readingView.zoom>1),mode:()=> 'move',orbit:()=>{},
   pan:(dx,dy)=>{if(this.readingView.zoom<=1)return;const b=preview.getBoundingClientRect();this.readingView.panX+=dx/Math.max(1,b.width);this.readingView.panY+=dy/Math.max(1,b.height);this.paintReader();},
   zoom:factor=>this.magnify(factor),fit:()=>{this.readingView={...this.readingView,zoom:1,panX:0,panY:0};this.paintReader();}
  });
  this.paperPointers=new Set();preview.addEventListener('pointerdown',e=>{if(!this.artworkReading())return;this.paperPointers.add(e.pointerId);this.paperStart=this.paperPointers.size===1?{x:e.clientX,y:e.clientY}:null;});
  preview.addEventListener('pointerup',e=>{if(this.artworkReading()&&this.paperStart&&!this.paperStart.moved&&this.paperPointers.size===1&&Math.hypot(e.clientX-this.paperStart.x,e.clientY-this.paperStart.y)<6){const b=this.reader.getBoundingClientRect(),name=this.artworkReading()?this.artworkRegion(e.clientX-b.left,e.clientY-b.top):sheetSection((e.clientX-b.left)/b.width*MAP_SIZE.width,(e.clientY-b.top)/b.height*MAP_SIZE.height,this.options.format);if(this.artworkReading()&&this.inspectArtwork(e.clientX-b.left,e.clientY-b.top)){this.paperPointers.delete(e.pointerId);this.paperStart=null;return;}if(name)this.selectRegion(name);}this.paperPointers.delete(e.pointerId);this.paperStart=null;});
  preview.addEventListener('pointercancel',e=>{this.paperPointers.delete(e.pointerId);this.paperStart=null;});
  preview.addEventListener('pointermove',e=>{if(this.paperStart&&Math.hypot(e.clientX-this.paperStart.x,e.clientY-this.paperStart.y)>=6)this.paperStart.moved=true;if(!this.artworkReading())return;const b=this.reader.getBoundingClientRect(),name=this.artworkReading()?this.artworkRegion(e.clientX-b.left,e.clientY-b.top):sheetSection((e.clientX-b.left)/b.width*MAP_SIZE.width,(e.clientY-b.top)/b.height*MAP_SIZE.height,this.options.format);this.reader.style.cursor=name?'pointer':'';preview.setAttribute('title',name?'Select to read '+mapRegion(name,this.options.format).title:'Use Edit map to choose a section.');});
  window.addEventListener('resize',()=>{if(this.dialog.open)this.render();});
  if(typeof ResizeObserver!=='undefined'){this.resizeObserver=new ResizeObserver(()=>{if(this.dialog.open)this.paintReader();});this.resizeObserver.observe(preview);}

  for(const [id,name]of [['map-fit','whole'],['map-atlas','atlas'],['map-detail','layers'],['map-model','computed'],['map-your-question','question'],['map-computed','computed'],['map-learned','learned'],['map-error','error']])document.getElementById(id).addEventListener('click',()=>this.selectRegion(name));
  for(const [id,key,parse,event]of [['map-overlap','montageOverlap',v=>Number(v)/100,'input'],['map-model-spread','modelSpread',v=>Number(v)/100,'input'],['map-ink-separation','inkSeparation',v=>Number(v)/100,'input'],['map-style','plateStyle',String,'change'],['map-paper-tone','paperTone',String,'change'],['map-care','care',String,'change'],['map-emphasis','emphasis',String,'change'],['map-model-account','modelAccount',String,'change'],['map-time','time',Number,'change'],['map-sheets','referenceCount',Number,'input'],['map-spread','spread',v=>Number(v)/100,'input'],['map-angle','angle',v=>Number(v)*Math.PI/180,'input'],['map-question','question',String,'input'],['map-response','response',String,'input'],['map-format','format',String,'change'],['map-lens','lens',String,'change'],['map-relation-bend','relationBend',v=>Number(v)/100,'input']]){
   document.getElementById(id).addEventListener(event,()=>{const value=parse(document.getElementById(id).value),next={...this.options,[key==='paperTone'&&this.options.plateStyle==='horizon'?'horizonTone':key]:value};if(key==='question')next.question_source='VISITOR_INSCRIPTION_IN_CARTOGRAPHY';if(key==='relationBend')next.relationBends={};try{validateMap(next,D);this.options=next;if(key==='format'||key==='plateStyle'){this.focusReading=false;this.editing=false;this.region='whole';this.readingView={zoom:1,panX:0,panY:0,plan:false};}this.render();}catch(e){document.getElementById('map-status').textContent=e.message;}});
  }
  for(const key of ['relation','ground','model'])document.getElementById('map-compose-'+key).addEventListener('click',()=>{this.options.emphasis=key;this.render();});
  for(const hour of [0,6,12,18,24])document.getElementById('map-time-'+hour).addEventListener('click',()=>{this.options={...this.options,time:hour*3600};this.render();});
  document.getElementById('map-png').addEventListener('click',()=>{const file='GeoLogoGraphia_Countermap_'+this.options.family+'_'+this.options.time/3600+'h.png';this.exportCanvas().toBlob(blob=>{if(blob)this.save(file,blob,'image/png');else document.getElementById('map-status').textContent='PNG could not be created. Your composition remains open.';},'image/png');});
  this.vectorLink=new PreparedDownload(document.getElementById('map-vector-save'));this.packageLink=new PreparedDownload(document.getElementById('map-package-save'));
  this.vectorDelivery=new VectorDelivery({save:this.save,change:(state,error)=>{
   const button=document.getElementById('map-svg'),link=document.getElementById('map-vector-save');if(state==='preparing')this.vectorFocus=document.activeElement===button;button.disabled=state==='preparing';button.textContent=state==='preparing'?'Preparing vector…':'Create vector';button.hidden=state==='ready'||state==='requested';link.hidden=state!=='ready'&&state!=='requested';
   if(state==='idle')this.vectorLink.clear();
   if(state==='ready'){const a=this.vectorDelivery.artifact;this.vectorLink.set(a);if(this.dialog.open&&this.vectorFocus&&(document.activeElement===button||document.activeElement===document.body))link.focus({preventScroll:true});}
   button.setAttribute('aria-label',state==='ready'||state==='requested'?'Save the prepared editable SVG artwork':'Prepare editable SVG artwork with embedded typefaces');
   const messages={preparing:'Preparing the complete editable artwork…',ready:'Editable SVG ready. Use Save SVG to keep the drawing.',requested:'SVG download requested.',failed:'SVG could not be created. '+(error?.message||'')};if(messages[state])document.getElementById('map-status').textContent=messages[state];
  },make:()=>this.vectorArtifact()});
  document.getElementById('map-svg').addEventListener('click',()=>this.vectorDelivery.click());
  document.getElementById('map-vector-save').addEventListener('click',e=>{e.preventDefault();const a=this.vectorDelivery.artifact;if(a)this.save(a.name,a.text,'image/svg+xml');document.getElementById('map-status').textContent='SVG download requested.';});
  document.getElementById('map-record').addEventListener('click',()=>this.save('GeoLogoGraphia_Countermap_evidence.json',JSON.stringify(this.record,null,2),'application/json'));
  this.packageDelivery=new VectorDelivery({save:this.save,change:(state,error)=>{
   const button=document.getElementById('map-package'),link=document.getElementById('map-package-save'),status=document.getElementById('map-package-status');
   if(state==='preparing')this.packageFocus=document.activeElement===button;button.disabled=state==='preparing';button.hidden=state==='ready'||state==='requested';link.hidden=state!=='ready'&&state!=='requested';
   if(state==='idle')this.packageLink.clear();
   if(state==='ready'){const a=this.packageDelivery.artifact;this.packageLink.set(a);if(this.dialog.open&&this.packageFocus&&(document.activeElement===button||document.activeElement===document.body))link.focus({preventScroll:true});}
   button.textContent=state==='preparing'?'Gathering the files…':'Gather all files';
   status.textContent=({idle:'PNG · editable SVG · text · evidence',preparing:'Gathering the composition, reading and source terms.',ready:'The drawing and its evidence are ready in one ZIP.',requested:'ZIP download requested.',failed:'The files could not be gathered. Keep the image or evidence separately, or try again.'})[state];
   if(error)document.getElementById('map-status').textContent='Cartography package unavailable: '+error.message;
  },make:()=>{
   const name='GeoLogoGraphia_Cartography_'+this.options.family+'_'+this.options.time/3600+'h',record=JSON.parse(JSON.stringify(this.record)),reading=cartographyReading(record,this.R),png=this.exportCanvas(),svg=this.vectorArtifact();
   return cartographyPackage({name,png,svg,record,reading,terms:svg.then(a=>a.terms)});
  }});
  document.getElementById('map-package').addEventListener('click',()=>this.packageDelivery.click());
  document.getElementById('map-package-save').addEventListener('click',e=>{e.preventDefault();const a=this.packageDelivery.artifact;if(a)this.save(a.name,a.data,'application/zip');document.getElementById('map-package-status').textContent='ZIP download requested.';});
  this.paperReading=new CartographyReading({getReading:()=>cartographyReading(this.record,this.R),inspect:()=>this.openInspection(),save:this.save});
 }
 async vectorArtifact(){
  const name='GeoLogoGraphia_Cartography_'+this.options.family+'_'+this.options.time/3600+'h.svg',surface=this.options.format==='hybrid',size=surface?this.exportSize():MAP_SIZE,logical=this.printSurfaceSize(),vector=new SvgCanvas(size.width,size.height,this.canvas.getContext('2d'));
  if(surface){vector.save();vector.scale(size.width/logical.width,size.width/logical.width);paintFinalArtwork(vector,this.options,this.artworkData(),logical);vector.restore();}else paintCartography(vector,this.options,this.artworkData());
  const description=cartographyReading(mapRecord(this.options,this.artworkData()),this.R).text,[fontCss,terms]=await Promise.all([svgFontCss(),cartographyTerms()]);
  return{name,text:vector.toSVG({title:'GeoLogo-Graphia / Your hybrid cartography',description,fontCss,terms}),terms};
 }
 open({family=null,time=null,opener=null}={}){
  this.opener=opener;const composition=visitComposition(this.getVisit(),this.A),context={family,time,question:composition.question,response:composition.visitor_response||'',lens:composition.reading_lens||'open',care:this.getVisit()?.care||'time'},previous=this.openContext;
  const draft=!previous?readDraft(this.storage,this.D,this.A,validateMap):null;
  if(draft){this.options=restoreMapDraft({...mapDefaults({D:this.D}),...draft.options},draft.visit_context,context,composition.question_source,this.D);if(!draft.options.artDirectionRevision){this.options.plateStyle='landscape';this.options.modelAccount='comparison';this.options.artDirectionRevision=48;}this.keptSteps=new Set(draft.kept_steps);this.restorePlaces(draft.places);}
  else if(!previous)this.options={...mapDefaults({D:this.D,family,time}),question:context.question,question_source:composition.question_source,response:context.response,lens:context.lens,care:context.care,emphasis:context.lens==='labour'?'relation':context.lens==='residue'?'ground':'model'};
  else this.options=carryVisitIntoMap(this.options,previous,context,composition.question_source,this.D);
  if(!previous)this.restoredDraft=!!draft;
  this.options.artDirectionRevision=62;this.openContext=context;
  for(const [id,key]of [['map-time','time'],['map-sheets','referenceCount'],['map-question','question'],['map-response','response'],['map-format','format'],['map-lens','lens']])document.getElementById(id).value=String(this.options[key]);
  document.getElementById('map-spread').value=this.options.spread*100;document.getElementById('map-angle').value=this.options.angle*180/Math.PI;
  this.editing=window.innerWidth>=1000;this.readingView={zoom:1,panX:0,panY:0,plan:false};if(!this.dialog.open)this.dialog.showModal();this.selectRegion(['montage','horizon'].includes(this.options.plateStyle)?'whole':'atlas');document.getElementById('map-close').focus();
 }
 resetVisit(){this.openContext=null;this.keptSteps.clear();try{this.storage?.removeItem(DRAFT_KEY);}catch{}}
 close(){if(this.paperReading.dialog.open)this.paperReading.close();this.storeDraft();this.touchReading?.reset();this.dialog.close();this.opener?.focus({preventScroll:true});}
 selectRegion(name){mapRegion(name,this.options.format);if(this.openContext&&this.region!=='whole'){this.keptSteps.add(compositionStep(this.region));this.storeDraft();}const model=name=>['computed','learned','error'].includes(name);this.focusReading=name!=='whole'&&!['montage','horizon'].includes(this.options.plateStyle);this.editing=name!=='whole';if(model(this.region)!==model(name)||!model(name)&&this.region!==name)this.readingView={zoom:1,panX:0,panY:0,plan:false};this.region=name;this.render();}
 turnArtworkField(dx,dy){const yaw=(this.options.fieldYaw??-.55)+dx;this.options.fieldYaw=((yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;this.options.fieldPitch=Math.max(-1.3,Math.min(1.3,(this.options.fieldPitch??.76)+dy));this.render();}
 artworkReading(){return this.options.format==='hybrid'&&(this.region==='whole'||!this.focusReading);}
 artworkData(){return{D:this.D,R:this.R,S:this.S,E:this.E,A:this.A,W:window.GG_WORLD,visit:this.getVisit()};}
 printSurfaceSize(){if(this.options.plateStyle==='horizon'){const portrait=typeof window!=='undefined'&&window.innerWidth<1000,composition=visitComposition(this.getVisit(),this.A);return horizonSurfaceSize(portrait?900:1600,{count:composition.places.length,print:true,portrait,words:!!composition.relation_text,response:!!this.options.response,emphasis:this.options.emphasis});}if(this.options.plateStyle==='montage'){const portrait=typeof window!=='undefined'&&window.innerWidth<1000,count=visitComposition(this.getVisit(),this.A).places.length;return{width:portrait?900:1600,height:portrait?2440+Math.max(0,count-4)*82:1900+Math.max(0,count-4)*72,print:true};}if(this.options.plateStyle==='fieldatlas'){const portrait=typeof window!=='undefined'&&window.innerWidth<1000,count=visitComposition(this.getVisit(),this.A).places.length;return{width:portrait?900:1600,height:portrait?2800+Math.max(0,count-4)*72:1750+Math.max(0,count-4)*38,print:true};}if(['counterground','fieldatlas','montage'].includes(this.options.plateStyle)){const portrait=typeof window!=='undefined'&&window.innerWidth<1000,count=visitComposition(this.getVisit(),this.A).places.length;return{width:portrait?900:1600,height:portrait?2700+Math.max(0,count-4)*70:1680+Math.max(0,count-4)*40,print:true};}if(this.options.plateStyle==='subsurface'){const portrait=typeof window!=='undefined'&&window.innerWidth<1000,count=visitComposition(this.getVisit(),this.A).places.length;return{width:portrait?900:1600,height:portrait?2260+Math.max(0,count-4)*60:1460+Math.max(0,count-4)*40,print:true};}if(['inscribed','relations','subsurface','counterground','fieldatlas','montage'].includes(this.options.plateStyle)){const portrait=typeof window!=='undefined'&&window.innerWidth<1000,count=visitComposition(this.getVisit(),this.A).places.length;return{width:portrait?900:1600,height:(portrait?2140:1360)+Math.max(0,count-4)*(portrait?90:65),print:true};}if(this.options.plateStyle==='landscape')return (typeof window!=='undefined'&&window.innerWidth<1000)?{width:900,height:2140,print:true}:{width:1600,height:1360,print:true};return (typeof window!=='undefined'&&window.innerWidth<1000)||((this.surfaceSize?.width||1000)/(this.surfaceSize?.height||700)<1.08)?{width:800,height:1930,print:['carbon','landscape','archive','inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(this.options.plateStyle)}:{width:1600,height:this.options.plateStyle==='landscape'?1620:1380,print:['carbon','landscape','archive','inscribed','relations','subsurface','counterground','fieldatlas','montage','horizon'].includes(this.options.plateStyle)};}
 exportSize(){const logical=this.printSurfaceSize(),aspect=logical.height/logical.width,width=Math.min(2400,Math.floor(Math.sqrt(12000000/aspect)));return{width,height:Math.floor(width*aspect)};}
 exportCanvas(){if(this.options.format!=='hybrid')return this.canvas;const canvas=document.createElement('canvas'),size=this.exportSize(),logical=this.printSurfaceSize();canvas.width=size.width;canvas.height=size.height;const c=canvas.getContext('2d'),factor=size.width/logical.width;c.scale(factor,factor);paintFinalArtwork(c,this.options,this.artworkData(),logical);return canvas;}
 storeDraft(){const composition=visitComposition(this.getVisit(),this.A);this.draftPersisted=writeDraft(this.storage,{D:this.D,options:this.options,places:composition.places.map(p=>p.id),keptSteps:this.keptSteps,context:this.openContext});return this.draftPersisted;}
 keepAndContinue(){const step=compositionStep(this.region),index=COMPOSITION_STEPS.indexOf(step);this.keptSteps.add(step);this.storeDraft();this.selectRegion(COMPOSITION_STEPS[Math.min(COMPOSITION_STEPS.length-1,index+1)]);}
 artworkRegion(x,y){if(!this.finalSurface)return null;if([MONTAGE_SCOPE,HORIZON_SCOPE].includes(this.finalSurface.scope)){if(nearbyTargets(this.finalSurface.targetPoints||[],x,y,9).length)return'computed';if(this.finalSurface.drawing.points.some(p=>Math.hypot(p.x-x,p.y-y)<15))return'atlas';}if([COUNTERGROUND_SCOPE,FIELD_ATLAS_SCOPE,MONTAGE_SCOPE,HORIZON_SCOPE].includes(this.finalSurface.scope)&&this.finalSurface.groundPolygons?.some(g=>pointInPaperPolygon({x,y},g.points)))return'layers';const b=this.finalSurface.layout;for(const [key,name]of [['index','atlas'],['inscription','question'],['layers','layers'],['model','computed'],['atlas','atlas']]){const r=b[key];if(r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return name;}return null;}
 atlasReading(){return this.region==='atlas'&&!this.artworkReading();}
 modelReading(){return ['computed','learned','error'].includes(this.region)&&!this.artworkReading();}
 magnify(factor){if(!Number.isFinite(factor)||factor<=0)return;this.readingView.zoom=Math.max(1,Math.min(4,this.readingView.zoom*factor));if(this.readingView.zoom===1){this.readingView.panX=0;this.readingView.panY=0;}this.paintReader();}
 openInspection(candidates=[]){const panel=document.getElementById('map-inspection');panel.hidden=false;document.getElementById('map-target-id').value=String(this.options.inspection?.target_id||this.record?.kept_target?.target_id||'');const list=document.getElementById('map-target-candidates');list.replaceChildren(...candidates.map(p=>{const button=document.createElement('button');button.type='button';const sample=this.S.sample(this.D,this.options.family,this.options.time),v=this.S.targetReadout(this.D,sample.frame,p.id);button.textContent='Target '+p.id+' / computed '+prettyValue(v.computed.value)+' / ML '+prettyValue(v.learned.value);button.addEventListener('click',()=>this.keepTarget(p.id));return button;}));document.getElementById('map-target-readout').textContent=candidates.length>1?'Several targets are close here. Keep an exact ID.':'Read any target, including present zero values. The source field stays unchanged.';document.getElementById('map-target-id').focus();}
 keepTarget(id){try{const next={...this.options,inspection:{target_id:id,family:this.options.family,time_seconds:this.options.time}};validateMap(next,this.D);this.options=next;this.render();const p=this.record.kept_target;document.getElementById('map-target-id').value=String(id);document.getElementById('map-target-readout').textContent=p.available?'Target '+id+' / '+this.options.time/3600+' h · computed '+prettyValue(p.values_at_map_time.computed.value)+' · ML '+prettyValue(p.values_at_map_time.learned.value)+' · simpler '+prettyValue(p.values_at_map_time.simpler_reference.value)+(p.position.available?'':' · position not exported; no marker is added.'):p.missing_reason;}catch{document.getElementById('map-target-readout').textContent='Choose a whole target ID from 1 to '+this.D.target_count+'.';}}
 inspectArtwork(x,y){const candidates=nearbyTargets(this.finalSurface?.targetPoints||[],x,y,18);if(!candidates.length)return false;this.openInspection(candidates);return true;}
 preview(canvas,{family,time}){
  const composition=visitComposition(this.getVisit(),this.A),context={family,time,question:composition.question,response:composition.visitor_response||'',lens:composition.reading_lens||'open',care:this.getVisit()?.care||'time'},draft=!this.openContext?readDraft(this.storage,this.D,this.A,validateMap):null,defaults={...mapDefaults({D:this.D,family,time}),question:context.question,question_source:composition.question_source,response:context.response,lens:context.lens,care:context.care},options=this.openContext?carryVisitIntoMap(this.options,this.openContext,context,composition.question_source,this.D):draft?restoreMapDraft({...defaults,...draft.options},draft.visit_context,context,composition.question_source,this.D):defaults;
  canvas.parentElement?.setAttribute?.('data-tone',options.plateStyle==='horizon'?(options.horizonTone||'night'):['fieldatlas','montage'].includes(options.plateStyle)?(options.paperTone||'paper'):'paper');
  if(options.format==='hybrid'){const b=canvas.parentElement?.getBoundingClientRect(),desktop=typeof window!=='undefined'&&window.innerWidth>=1000,w=Math.max(desktop?700:320,b?.width||1000),h=Math.max(w<600?(options.plateStyle==='horizon'?horizonSurfaceSize(w,{count:composition.places.length,words:!!composition.relation_text,response:!!options.response,emphasis:options.emphasis}).height:options.plateStyle==='montage'?2120:options.plateStyle==='fieldatlas'?2500:1080):340,b?.height||440),factor=Math.min(2,2400/w,Math.sqrt(4000000/(w*h)));canvas.width=Math.max(1,Math.floor(w*factor));canvas.height=Math.max(1,Math.floor(h*factor));const c=canvas.getContext('2d');c.scale(factor,factor);paintFinalArtwork(c,options,this.artworkData(),{width:w,height:h});return mapRecord(options,this.artworkData());}
  canvas.width=MAP_SIZE.width;canvas.height=MAP_SIZE.height;return paintCartography(canvas.getContext('2d'),options,this.artworkData());
 }
 paintReader(){
  this.dialog.setAttribute('data-layout',window.innerWidth>=1000?'desktop':'mobile');
  const preview=document.getElementById('map-preview'),b=preview.getBoundingClientRect(),w=Math.max(1,b.width),h=Math.max(1,b.height),model=this.modelReading();
  const desktop=window.innerWidth>=1000,policy=desktop?this.pointPolicy:'nonzero',reference=this.region==='layers'&&!this.artworkReading(),atlas=this.atlasReading();
  this.dialog.setAttribute('data-layout',desktop?'desktop':'mobile');
  if(this.record?.reader_window)this.record.reader_window.screen_view={...this.readingView,point_policy:policy,positive_opacity_floor:policy==='value'?0:desktop?.32:.19,changes_scientific_values:false,changes_print:false};
  document.getElementById('map-point-policy').hidden=!model||!desktop;
  for(const p of ['value','nonzero'])document.getElementById('map-points-'+p).setAttribute('aria-pressed',String(policy===p));
  if(model){const region=mapRegion(this.region,this.options.format);document.getElementById('map-section-caption').textContent=region.caption+(desktop?(policy==='value'?' Screen brightness follows value; very small values may be faint.':' Minimum contrast reveals all nonzero targets, including tiny values.'):'');}
  preview.setAttribute('data-reader',this.artworkReading()?'artwork':atlas?'atlas':model?'model':reference?'reference':'paper');
  document.getElementById('map-view-scale').value=String(Math.round(this.readingView.zoom*100));document.getElementById('map-view-scale-value').textContent=Math.round(this.readingView.zoom*100)+'%';
  document.getElementById('map-drag-mode').hidden=!desktop||!model;controlLabel(document.getElementById('map-drag-mode'),'Move the model view',this.dragMode==='move'?'Move view · select again to rotate':'Move view');document.getElementById('map-drag-mode').setAttribute('aria-pressed',String(this.dragMode==='move'));
  document.getElementById('map-view-hint').textContent=atlas?'Click a locator to keep a place. Drag a diamond to shape a relation.':!desktop?(this.region==='atlas'?'Use Choose place to add a location. Pinch to inspect the map.':this.artworkReading()?'Scroll to read. Use + to enlarge, then pinch or drag. Fit returns to the complete paper.':'Pinch to zoom. Drag the enlarged image to move it. Save keeps the complete artwork.'):reference?'Drag to turn. Shift + drag unfolds the paper.':model?'Drag to '+this.dragMode+' · wheel or slider to zoom · view changes keep the print intact':this.artworkReading()?'Drag a relation, unfold the ground or turn the numerical image. Click a mark to inspect; I opens IDs; [ / ] separate inks; + / − zoom; Home fits.':'Full-sheet overview · zoom and drag to read · choose a section above to arrange it';preview.setAttribute('data-magnified',String(this.readingView.zoom>1));
  preview.setAttribute('aria-label',this.artworkReading()?'Your complete cartography. Scroll to read on a phone. Zoom in to inspect, then drag or pinch. Fit restores the full drawing.':desktop?'Read a section. Use plus and minus to zoom, or Home to fit. Drag a magnified model reading to move it.':'Pinch to zoom this map section. Drag the enlarged image to move it. Use Fit to reset, or choose another section above.');
  document.getElementById('map-plan').hidden=!model;document.getElementById('map-plan').setAttribute('aria-pressed',String(this.readingView.plan));
  document.getElementById('map-zoom-out').disabled=this.readingView.zoom<=1;document.getElementById('map-zoom-in').disabled=this.readingView.zoom>=4;
  document.getElementById('map-zoom-fit').setAttribute('aria-label','Fit the reading. Current zoom '+Math.round(this.readingView.zoom*100)+' percent.');
  if(this.artworkReading()){
   const d=Math.min(window.devicePixelRatio||1,2),scale=1,zoom=this.readingView.zoom;this.surfaceSize={width:w,height:h};this.reader.width=Math.round(w*d);this.reader.height=Math.round(h*d);this.reader.style.width=w+'px';this.reader.style.height=h+'px';this.reader.style.transform='none';const c=this.reader.getContext('2d');c.setTransform(d,0,0,d,0,0);c.save();c.translate(w/2+(this.readingView.panX||0)*w,h/2+(this.readingView.panY||0)*h);c.scale(zoom,zoom);c.translate(-w/2,-h/2);c.scale(scale,scale);const surface=paintFinalArtwork(c,this.options,this.artworkData(),this.surfaceSize);c.restore();
   const point=p=>({...p,x:(p.x*scale-w/2)*zoom+w/2+(this.readingView.panX||0)*w,y:(p.y*scale-h/2)*zoom+h/2+(this.readingView.panY||0)*h}),rect=r=>{const p=point(r);return{...p,w:r.w*scale*zoom,h:r.h*scale*zoom};};this.finalSurface={...surface,layout:Object.fromEntries(Object.entries(surface.layout).map(([k,v])=>[k,v&&typeof v==='object'?rect(v):v])),drawing:{...surface.drawing,curves:surface.drawing.curves.map(v=>({...v,a:point(v.a),b:point(v.b),control:point(v.control)})),points:surface.drawing.points.map(point)}};
   this.finalSurface.groundPolygons=(surface.groundPolygons||[]).map(g=>({...g,points:g.points.map(point)}));this.finalSurface.targetPoints=(surface.targetPoints||[]).map(point);this.record.artwork_surface={scope:surface.scope,logical_width:this.surfaceSize.width,logical_height:this.surfaceSize.height,export_pixels:this.exportSize(),print_logical_size:this.printSurfaceSize(),print_reflows_the_same_choices:true,PNG_and_SVG_share_surface_painter:true,source_values_changed:false};
  }else if(this.region==='question'){
   const d=Math.min(window.devicePixelRatio||1,2);this.reader.width=Math.round(w*d);this.reader.height=Math.round(h*d);this.reader.style.width=w+'px';this.reader.style.height=h+'px';this.reader.style.transform='none';const c=this.reader.getContext('2d');c.setTransform(d,0,0,d,0,0);paintInscriptionReading(c,this.options,{width:w,height:h});
  }else if(model||reference||atlas){
   const d=Math.min(window.devicePixelRatio||1,2);this.reader.width=Math.round(w*d);this.reader.height=Math.round(h*d);this.reader.style.width=w+'px';this.reader.style.height=h+'px';
   const c=this.reader.getContext('2d');c.setTransform(d,0,0,d,0,0);
   this.reader.style.transform='none';if(atlas)this.atlasDrawing=paintAtlasReading(c,{A:this.A,W:window.GG_WORLD,visit:this.getVisit(),options:this.options},{width:w,height:h},this.readingView);else if(reference)paintReferenceReading(c,this.R,this.options,{width:w,height:h},this.readingView);else paintModelReading(c,{D:this.D,S:this.S,sample:this.S.sample(this.D,this.options.family,this.options.time),kind:this.region,kept:this.record.kept_target},{width:w,height:h},{...this.readingView,pointPolicy:policy,floor:desktop?.32:.19});
  }else{
   paintReadingWindow(this.reader,this.canvas,this.region,this.options.format);const scale=Math.min(w/this.reader.width,h/this.reader.height)*this.readingView.zoom;
   this.reader.style.width=this.reader.width*scale+'px';this.reader.style.height=this.reader.height*scale+'px';this.reader.style.transform='translate('+this.readingView.panX*w+'px,'+this.readingView.panY*h+'px)';
  }
 }

 zoom(value){this.selectRegion(value==='fit'?'whole':'layers');}
 render(){
  const visitForExport=this.getVisit(),exportKey=JSON.stringify([this.options,visitComposition(visitForExport,this.A),visitForExport?.inspected_target,visitForExport?.target_selection_time_seconds,this.printSurfaceSize()]);this.vectorDelivery.update(exportKey);this.packageDelivery.update(exportKey);
  this.canvas.width=MAP_SIZE.width;this.canvas.height=MAP_SIZE.height;
  this.record=this.artworkReading()?mapRecord(this.options,this.artworkData()):paintCartography(this.canvas.getContext('2d'),this.options,this.artworkData());
  const thumb=document.getElementById('map-final-canvas');thumb.width=480;thumb.height=210;if(window.innerWidth>=1000&&this.region!=='whole'){const tc=thumb.getContext('2d');tc.save();tc.scale(.3,.3);paintFinalArtwork(tc,this.options,this.artworkData(),{width:1600,height:700});tc.restore();}document.getElementById('map-final-preview').hidden=window.innerWidth<1000||!this.focusReading;document.getElementById('map-undo-place').disabled=!this.record.visitor_composition.places.length;
  this.paperReading.sync(cartographyReading(this.record,this.R));
  const region=mapRegion(this.region,this.options.format);
  document.getElementById('map-new-drawing').hidden=this.options.plateStyle==='horizon'||this.options.format!=='hybrid';
  document.getElementById('map-field-turn').hidden=!['fieldatlas','montage','horizon'].includes(this.options.plateStyle);
  const montage=['montage','horizon'].includes(this.options.plateStyle),montageOnly=this.options.plateStyle==='montage',horizon=this.options.plateStyle==='horizon',counter=['counterground','fieldatlas','montage','horizon'].includes(this.options.plateStyle);document.getElementById('map-overlap-control').hidden=!montageOnly;document.getElementById('map-model-spread-control').hidden=!horizon;document.getElementById('map-ink-control').hidden=horizon;document.getElementById('map-model-spread').value=String(Math.round((this.options.modelSpread??.55)*100));document.getElementById('map-model-spread-value').textContent=Math.round((this.options.modelSpread??.55)*100)+'%';document.getElementById('map-overlap').value=String(Math.round((this.options.montageOverlap??.55)*100));document.getElementById('map-overlap-value').textContent=Math.round((this.options.montageOverlap??.55)*100)+'%';document.getElementById('map-paper-tone-control').hidden=!['fieldatlas','montage','horizon'].includes(this.options.plateStyle);document.getElementById('map-paper-tone').value=horizon?(this.options.horizonTone||'night'):(this.options.paperTone||'paper');document.getElementById('map-composition-rail').hidden=!counter||!(montage||horizon)&&this.region!=='whole';for(const key of ['relation','ground','model'])document.getElementById('map-compose-'+key).setAttribute('aria-pressed',String(this.options.emphasis===key));document.getElementById('map-ink-separation').value=String(Math.round((this.options.inkSeparation??.4)*100));document.getElementById('map-ink-value').textContent=Math.round((this.options.inkSeparation??.4)*100)+'%';
  document.getElementById('map-format').value=this.options.format;document.getElementById('map-lens').value=this.options.lens;document.getElementById('map-relation-bend').value=Math.round(this.options.relationBend*100);
  this.dialog.setAttribute('data-final',String(this.region==='whole'||montage&&this.artworkReading()));
  document.getElementById('map-emphasis').value=this.options.emphasis||'relation';document.getElementById('map-model-account').value=this.options.modelAccount||'comparison';
  const drawingChoice=document.getElementById('map-drawing-choice'),drawingHome=montage||window.innerWidth<1000?document.getElementById('map-composition-settings'):this.styleChoiceHome;if(drawingChoice.parentElement!==drawingHome)drawingHome.append(drawingChoice);
  document.getElementById('map-style').value=this.options.plateStyle||'essay';document.getElementById('map-drawing-choice').hidden=this.options.format!=='hybrid';document.getElementById('map-care').value=this.options.care||'time';document.getElementById('map-care-reading').textContent=careReading(this.options.care).text;this.dialog.setAttribute('data-plate',this.options.plateStyle||'essay');this.dialog.setAttribute('data-tone',this.options.plateStyle==='horizon'?(this.options.horizonTone||'night'):(this.options.paperTone||'paper'));
  this.dialog.setAttribute('data-format',this.options.format);this.dialog.setAttribute('data-editing',String(this.editing));document.getElementById('map-edit-toggle').textContent=this.region==='whole'?'Arrange':montage?'Close tools':'View artwork';this.dialog.setAttribute('data-live-composition',String(this.options.format==='hybrid'));const focus=document.getElementById('map-focus-section');focus.hidden=true;focus.textContent=this.focusReading?'Whole composition':'Inspect this layer';focus.setAttribute('aria-pressed',String(this.focusReading));
  document.getElementById('map-overview-caption').textContent=(this.options.example?'A curated example to arrange.':this.record.visitor_composition.places.length?'Your '+this.record.visitor_composition.places.length+' places, interpreted ground, model reading and question.':'Your interpreted ground, model reading and question.')+' Changes are saved as you work. Choose any layer, then open Artwork.';
  // Paper sections are exact print crops; model sections use the same source
  // points and scales in a responsive reading, without changing the print.
  this.dialog.setAttribute('data-section',region.edit);document.getElementById('map-point').hidden=region.edit!=='time';
  document.getElementById('map-preview').setAttribute('data-region',this.region);document.getElementById('map-preview').style.setProperty('--paper-height',String((this.options.plateStyle==='horizon'?horizonSurfaceSize(500,{count:this.record.visitor_composition.places.length,words:true,response:!!this.options.response,emphasis:this.options.emphasis}).height-Math.max(0,this.record.visitor_composition.places.length-4)*64:this.options.plateStyle==='montage'?2120:this.options.plateStyle==='fieldatlas'?2500:this.options.plateStyle==='counterground'?2260:1800)+Math.max(0,this.record.visitor_composition.places.length-4)*64)+'px');
  this.reader.setAttribute('aria-label',this.artworkReading()?'Your complete speculative cartography. '+region.title+' controls are selected.':region.title+'. '+region.caption);
  document.getElementById('map-region-title').textContent=region.title;
  document.getElementById('map-section-caption').textContent=this.region==='question'?this.options.question:region.caption;
  const depths=document.getElementById('map-reference-depths');depths.hidden=this.region!=='layers';
  depths.replaceChildren(...this.R.layers.slice().sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl).slice(0,this.options.referenceCount).map(layer=>{const el=document.createElement('span');el.textContent=layer.id+' / '+layer.mean_depth_m_bsl.toFixed(1)+' m';return el;}));
  for(const group of ['overview','atlas','layers','time','question'])document.getElementById('map-edit-'+group).hidden=region.edit!==group;
  document.getElementById('map-subviews').hidden=region.edit!=='time'||!this.focusReading;
  for(const [id,name]of [['map-fit','whole'],['map-atlas','atlas'],['map-detail','layers'],['map-your-question','question'],['map-computed','computed'],['map-learned','learned'],['map-error','error']])document.getElementById(id).setAttribute('aria-pressed',String(this.region===name));
  document.getElementById('map-model').setAttribute('aria-pressed',String(region.edit==='time'));
  this.record.reader_window={scope:this.artworkReading()?'RESPONSIVE_ARTWORK_SURFACE':this.atlasReading()?'RESPONSIVE_EDITOR_OF_EXACT_ARCHIVAL_LOCATORS':this.modelReading()?'RESPONSIVE_READING_OF_EXACT_MODEL_TARGETS':window.innerWidth>=1000&&this.region==='layers'?'RESPONSIVE_REFERENCE_DRAWING':'EXACT_CROP_OF_FULL_PRINT',region:this.region,editing:this.editing,print_region_rectangle_pixels:this.artworkReading()?null:[...region.rect],source_rectangle_pixels:this.artworkReading()?null:this.atlasReading()||this.modelReading()||window.innerWidth>=1000&&this.region==='layers'?null:[...region.rect],PNG_exports_full_sheet:true};
  document.getElementById('map-context').textContent=this.options.family+' / '+this.options.time/3600+' model h / '+(this.record.source_role||'UNEXPORTED')+' / '+(this.options.example?'labelled example':'your selected case');
  const index=document.getElementById('map-atlas-places');index.replaceChildren(...this.record.visitor_composition.places.map(p=>{const row=document.createElement('li');row.textContent=p.ordinal+' / '+p.name+(p.country?' / '+p.country:'');row.style.borderLeft='4px solid '+p.colour;return row;}));
  const composition=visitComposition(this.getVisit(),this.A);document.getElementById('map-visit-summary').textContent=(composition.places.length?composition.places.map(p=>p.name).join(' > '):'No atlas places selected.')+' / '+this.options.question;
  document.getElementById('map-spread-value').textContent=Math.round(this.options.spread*100)+'%';document.getElementById('map-angle-value').textContent=Math.round(this.options.angle*180/Math.PI)+'°';document.getElementById('map-lens-origin').textContent=this.options.lens&&this.options.lens!=='open'?'Reading kept with this cartography: '+this.options.lens+'. It names an attention and shapes the relation’s line. The numerical values stay fixed.':'Choose a reading to carry across the archive, ground and model.';document.getElementById('map-sheet-count').textContent=this.options.referenceCount;document.getElementById('map-current-time').textContent=this.options.time/3600+' h';document.getElementById('map-time').value=String(this.options.time);
  for(const hour of [0,6,12,18,24])document.getElementById('map-time-'+hour).setAttribute('aria-pressed',String(this.options.time===hour*3600));
  const point=this.record.kept_target;document.getElementById('map-point').setAttribute('data-available',String(point.available));
  document.getElementById('map-point-title').textContent=point.available?'Target '+point.target_id+' / model layer '+point.model_layer+' / '+this.options.time/3600+' h':'A point to carry with you';
  document.getElementById('map-point-values').hidden=!point.available;
  document.getElementById('map-point-note').textContent=point.available?(point.selection_origin==='GUIDED_MAX_ABSOLUTE_EXPORTED_RESIDUAL'?'Kept through the guided difference. ':'Kept through point inspection. ')+(point.position.available?'The crosshair marks this same target.':'Position not exported; no marker is invented.')+' Values below belong to this map time.':point.missing_reason==='NO_RECORDED_TARGET_SELECTION'?'Inspect a point in the model to carry it onto this sheet.':'The recorded point cannot be read here: '+point.missing_reason+'.';
  if(point.available)for(const kind of ['computed','learned','error']){const value=kind==='error'?point.values_at_map_time.signed_error:point.values_at_map_time[kind].value;document.getElementById('map-point-'+kind).textContent=prettyValue(value);}
  this.studio.sync(montage&&this.options.format==='hybrid',this.editing,()=>this.selectRegion('whole'));
  const final=this.region==='whole'||montage&&this.artworkReading(),viewTools=document.getElementById('map-view-tools'),viewHome=this.artworkReading()&&window.innerWidth>=1000?document.getElementById('map-header-actions'):this.viewToolsHome;if(viewTools.parentElement!==viewHome)viewHome.append(viewTools);document.getElementById('map-continue').hidden=true;document.getElementById('map-back-edit').hidden=!final;
  for(const [id,step]of [['map-atlas','atlas'],['map-detail','layers'],['map-model','computed'],['map-your-question','question'],['map-fit','whole']])document.getElementById(id).setAttribute('data-kept',String(this.keptSteps.has(step)));
  const names={atlas:'Places',layers:'Ground',computed:'Model & ML',question:'Inscription',whole:'Final artwork'},nextIndex=COMPOSITION_STEPS.indexOf(compositionStep(this.region))+1;document.getElementById('map-continue').textContent=nextIndex===4?'Open final artwork →':'Next: '+names[COMPOSITION_STEPS[nextIndex]]+' →';
  this.record.composition_workflow={mode:montage?'AUTOSAVED_DIRECT_COMPOSITION_ON_ONE_PAPER':'AUTOSAVED_COMPONENT_STUDIES_AND_FULL_PAGE_ARTWORK',automatic_saving:true,free_tab_navigation:true,sequence:[...COMPOSITION_STEPS],kept_steps:[...this.keptSteps],restored_from_validated_device_draft:!!this.restoredDraft,storage_scope:'BROWSER_LOCAL_OPTIONS_AND_ARCHIVE_IDS'};
  this.record.print_layout={logical:this.printSurfaceSize(),pixels:this.exportSize(),scope:'COMPLETE_PRINT_REFLOW_OF_THE_SAME_CHOICES'};this.paintReader();this.storeDraft();document.getElementById('map-draft-status').textContent=(this.draftPersisted?'Changes saved automatically':'Changes kept for this visit')+(final?' · artwork ready to keep.':' · '+names[compositionStep(this.region)]);
  document.getElementById('map-status').textContent=this.record.scientific.spatial_available?'Reading '+region.title+'. The PNG exports the complete sheet. Scientific source values stay unchanged.':this.record.scientific.missing_reason+' - no substitute spatial field has been supplied.';
 }
}
