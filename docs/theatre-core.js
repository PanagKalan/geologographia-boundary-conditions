(function(root){
'use strict';
const views=['prologue','atlas','sleipner'],modes=['trace','slice','predict'],rates=[0,.00005,.0001,.0002];
const reasons=Object.freeze({future:'OUTSIDE_TRAINED_TIME_DOMAIN',mass:'GEOMETRY_NOT_LAYER_MASS'});
const chapterScenes=Object.freeze([0,1,2,3,4,5,6]),chapterCount=chapterScenes.length;
function storyScene(chapter){if(!Number.isInteger(chapter)||chapter<0||chapter>=chapterCount)throw Error('INVALID_CHAPTER');return chapterScenes[chapter];}
function initial(){return{view:'prologue',chapter:0,attention:null,mode:'trace',selected:'CCS-001',atlasGroup:'all',thread:[],profile:1,rate:.0001,committed:false,t:0,traceProgress:0,layer:8,projection:'cloud',mlLens:'mean',voidReason:null,requestedTime:null};}
function step(state,action,atlas){
 const s={...state,thread:[...state.thread]};
 switch(action.type){
  case'view':if(!views.includes(action.value))throw Error('UNKNOWN_VIEW');s.view=action.value;break;
  case'chapter':if(!Number.isInteger(action.value))throw Error('INVALID_CHAPTER');s.view='prologue';s.chapter=Math.max(0,Math.min(chapterCount-1,action.value));break;
  case'attention':if(!['energy','labour','residue'].includes(action.value))throw Error('UNKNOWN_CURATORIAL_VIEWPOINT');s.attention=action.value;break;
  case'mode':if(!modes.includes(action.value))throw Error('UNKNOWN_GESTURE');s.mode=action.value;s.voidReason=null;s.requestedTime=null;break;
  case'ml-lens':if(!['mean','error','peak'].includes(action.value))throw Error('UNKNOWN_ML_LENS');s.mlLens=action.value;break;
  case'atlas-group':if(!['all','storage','eor','industry','removal','africa'].includes(action.value))throw Error('UNKNOWN_ARCHIVE_SECTION');s.atlasGroup=action.value;break;
  case'select':if(!atlas.records.some(p=>p.id===action.id))throw Error('UNKNOWN_ATLAS_RECORD');s.selected=action.id;if(!s.thread.includes(action.id)){if(s.thread.length>=8)throw Error('VISITOR_THREAD_LIMIT');s.thread.push(action.id);}break;
  case'undo':s.thread.pop();break;
  case'clear':s.thread=[];break;
  case'profile':if(!s.committed){if(![1,2,3].includes(action.value))throw Error('UNSUPPORTED_THERMAL_ASSUMPTION');s.profile=action.value;}break;
  case'rate':if(!s.committed){if(!rates.includes(action.value))throw Error('UNSUPPORTED_INPUT_RATE');s.rate=action.value;}break;
  case'commit':s.committed=true;break;
  case'time':if(s.committed&&!s.voidReason){if(!Number.isFinite(action.value)||action.value<0||action.value>86400)throw Error('OUTSIDE_TRAINED_TIME_DOMAIN');s.t=Math.round(action.value/900)*900;}break;
  case'advance':if(s.committed&&!s.voidReason)s.t=Math.min(86400,s.t+900);break;
  case'trace':if(!Number.isFinite(action.value))throw Error('INVALID_AUTHORED_TRACE_POSITION');s.traceProgress=Math.max(0,Math.min(1,action.value));break;
  case'layer':if(!Number.isInteger(action.value)||action.value<0||action.value>8)throw Error('UNKNOWN_REFERENCE_LAYER');s.layer=action.value;break;
  case'projection':if(!['cloud','plan','section'].includes(action.value))throw Error('UNKNOWN_REFERENCE_VIEW');s.projection=action.value;break;
  case'future':if(s.committed){s.requestedTime=172800;s.voidReason=reasons.future;}break;
  case'weigh':s.voidReason=reasons.mass;s.requestedTime=null;break;
  case'return':s.voidReason=null;s.requestedTime=null;break;
  case'reset-model':s.committed=false;s.t=0;s.voidReason=null;s.requestedTime=null;break;
  default:throw Error('UNKNOWN_ACTION');
 }
 return s;
}
function edges(thread){return thread.slice(1).map((id,i)=>({from:thread[i],to:id,kind:'VISITOR_COMPOSED_RELATION_NOT_INFRASTRUCTURE'}));}
function spherical(lon,lat,r=1){const a=lon*Math.PI/180,b=lat*Math.PI/180;return[r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a)];}
function greatCircle(a,b,n=64,r=3.24){const av=spherical(a.lon,a.lat),bv=spherical(b.lon,b.lat),dot=Math.max(-1,Math.min(1,av.reduce((v,x,i)=>v+x*bv[i],0))),omega=Math.acos(dot),sn=Math.sin(omega);const out=[];
 for(let i=0;i<=n;i++){const t=i/n;let p;if(Math.abs(sn)<1e-8){p=av.map((v,k)=>v*(1-t)+bv[k]*t);const len=Math.hypot(...p);if(len<1e-8)p=[av[2],av[0],-av[1]];else p=p.map(v=>v/len);}else p=av.map((v,k)=>(Math.sin((1-t)*omega)*v+Math.sin(t*omega)*bv[k])/sn);const h=r+Math.sin(t*Math.PI)*.38;out.push(p.map(v=>v*h));}return out;}
function referencePoint(x,z,depth,offset=0){return[x*2,(900-depth)/1000*18+offset,z*2];}
function depthOrder(layers){return layers.map((l,i)=>({i,depth:l.mean_depth_m_bsl})).sort((a,b)=>a.depth-b.depth).map(x=>x.i);}
function revealedLayers(layers,progress){if(!Number.isFinite(progress)||progress<0||progress>1)throw Error('INVALID_DISPLAY_SCAN');return depthOrder(layers).slice(0,Math.ceil(progress*layers.length));}
function relationQuestion(attention){return{energy:'What places sustain the energy you use?',labour:'Whose work makes a distant place legible?',residue:'Who inherits what is moved out of sight?'}[attention]||'What becomes connected when you give two places your attention?';}
function encounter(s,layers){
 if(s.mode==='trace'){
  if(s.traceProgress===0)return{title:'What happens below the surface?',copy:'Move downward to reveal nine interpreted outlines. The moving CO₂ is a drawn passage.',action:'Begin the descent →'};
  if(s.traceProgress===1)return{title:'You have revealed nine outlines.',copy:'These lines are interpretations, not solid floors or gas volumes. Now read one layer and ask what an outline can tell us.',action:'Read the layers →'};
  return{title:'The rock is not an empty tank.',copy:'CO₂ can occupy pores between grains of rock. This image reveals layer outlines; the molecular motion is an authored passage.',action:'Go deeper →'};
 }
 if(s.mode==='slice')return{title:'What can an outline tell us?',copy:'You are reading '+layers[s.layer].id+' at a representative depth. Rotate the interpretation, change its layer, then ask it for tonnes.',action:'Read a layer'};
 if(!s.committed)return{title:'Can a machine learn a place?',copy:'Here it learns a numerical model. The lines preview nine registered model cases. Begin a test day, give it time and compare.',action:'Begin a test day →'};
 return{title:s.t===0?'Now give the model time.':'How close is the learned image?',copy:s.mlLens==='error'?'Difference shows how far the learned gas fractions are from the calculated ones. It is model error, not the risk of a leak.':s.mlLens==='peak'?'Peak compares the largest gas-fraction averages among the model targets. The three maxima may occur at different places.':'Model gas fractions, averaged across rock volumes. Solid: calculated; dashed: learned; dotted: reference. This is not a plume map.',action:'Compare the methods →'};
}
const api={initial,step,edges,spherical,greatCircle,referencePoint,reasons,depthOrder,revealedLayers,chapterCount,storyScene,encounter,relationQuestion};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GG_THEATRE=api;
})(typeof window!=='undefined'?window:globalThis);
