import {exactTargetComparison} from './target-comparison.mjs';
import {DESCENT_SCOPE} from './descent-illustration.mjs';
import {hasNavigationModifier} from '../keyboard.mjs';
import {ExhibitionReturn} from './return-reading.mjs';
import {SpatialEssay} from './spatial-essay.mjs';
import {PlaceContext} from './place-context.mjs';
import {FieldTest} from './field-test.mjs';
import {Layer9Ground} from './layer9-ground.mjs';
import {DesktopStudio} from './desktop-studio.mjs';
import {createScore,opening,OPENING_ORDER,CODA_CHAPTER} from './score.mjs';
import {GalleryEngine,GalleryField,drawScalarTrace} from './engine.mjs';
import {paintReferencePlan} from './reference-study.mjs';
import {accounts} from './accounts.mjs';
import {careReading} from './critical-reading.mjs';
import {CartographyComposer} from './cartography.mjs';
import {ATTENTION,prettyValue,visitComposition,compactControls} from './visitor-tools.mjs';
import {syncDesktopLayout,desktopScene} from './desktop-layout.mjs';
import {pointCounts} from './point-reading.mjs';
import {mobileStorageView,storageCameraView} from './storage-gestures.mjs';
import {questionReading} from './question-reading.mjs';
import {FocusView} from './focus-view.mjs';
import {PoreView} from './pore-view.mjs';
import {ImagePreview} from './exploration.mjs';
import {TraceReader} from './trace-reading.mjs';
import {MobileWorkspace} from './mobile-workspace.mjs';
import {AtlasAnalysis,ARCHIVE_SECTIONS} from './atlas-analysis.mjs';
import {AtlasInterface} from './atlas-interface.mjs';
import {atlasPlaces} from './atlas-design.mjs';
import {controlIcon,controlLabel} from './control-graphics.mjs';
import {FrameLoop} from './frame-loop.mjs';
import {motionSnapshot,openMotionCheck} from './motion-check.mjs';
import {HIDDEN_STUDIES} from './opening-models.mjs';
import {PROCESS_STEPS,PROCESS_WHOLE_STEP,processStep,bindProcessSwipe} from './opening-interface.mjs';
import {plateFor,plateLabel,plateIndex,plateNumber,PLATES,ACT_NAMES} from './plates.mjs';
import {CLOSURE_VALUES,closureStage} from './closure-afterlife.mjs';
import {figureFor} from './plate-figures.mjs';
import {setHorizonGlobe,horizonGlobe,resetHorizonGlobe} from './horizon-plate.mjs';
import {EssayInterface} from './essay-interface.mjs';
import {saveJourney,restoreJourney} from './journey-memory.mjs';
import {RegisterStrip} from './register-strip.mjs';
import {registersFor} from './evidence-register.mjs';
import {plainHeading,HIDDEN_STUDY_COPY,SECTION_COPY} from './plain-copy.mjs';

// one line for each moment of the closure (the panel carries the sources).
const CLOSURE_STATUS=Object.freeze(['Injecting. CO₂ goes down the well into the porous rock.','Sealed. The well is plugged with cement and the platform is taken away. The well stays in the rock.','Watched. The operator keeps measuring for years before anyone else takes over.','Long after. The well stays, sealed; the CO₂ slowly dissolves into the salt water, where surveys can no longer see it.']);
// literal readings for the pore illustration (porosity: Chadwick & Eiken 2013, section 10.3.1).
const PORE_READINGS=Object.freeze({grain:'Mineral grain: the solid part of the rock. At Sleipner the storage rock is a fine, loose sand; about 35–40% of it is pore space.',water:'Salt water (H₂O: one oxygen, two hydrogens) filled these pores before injection. The CO₂ pushes some of it aside.',CO2:'Stored CO₂ (one carbon between two oxygens) fills part of the pore space. Over time some of it dissolves into the salt water. The molecules are enlarged symbols; they do not count a quantity.'});
const $=id=>document.getElementById(id),T=window.GG_THEATRE,C=window.GG_SCORE,S=window.GG_SPATIAL,E=window.GG_EVIDENCE,A=window.GG_CONTEXT_ATLAS,R=window.GG_REFERENCE,M=window.GG_ML,D=window.GG_SPATIAL_DATA;
const diagnostics=M.validate(window.GG_ML_DATA,E),score=createScore({T,C,S,E,A,R,M,D}),validatedTrace=C.validateExhibitionTrace(E.exhibition_trace,E),modelFamilies=E.families.map(f=>C.family(E,f.profile,f.rate,validatedTrace));
let state=score.initial(),engine=null,field=null,cartography=null,reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let desktopModelLayer=0,mobileModelLayer=0,desktopPointPolicy='nonzero',fieldLayout='apart',stratumOn=true,lastPointView=null,storageGestureMode='rotate',storageHintSeen=false,focusView=null,poreView=null;
let layerSolo=false,layerSpread=1,desktopTracePresentation='flat',mobileTracePresentation='flat',traceScope='all',traceReader=null,imagePreview=null,tracePin=null,traceContextKey='';
let atlasMotionWanted=true,questionThreadKey='',engineeringStep=PROCESS_WHOLE_STEP,endingPreviewKey='',soundStarted=false,soundWanted=false,audioEpoch=0,readTopic='work',readPage=0,listPage=0,lastIdentity='';
let openingReveal=.7,inheritanceWithdrawal=0,sectionExposure=0;
let placeCandidates=null,placeCandidateTitle=null,processFocus=null,mapMade=false;
let motionPreference=null,journeyStorage=null;
try{journeyStorage=window.sessionStorage;}catch{}
const restoredJourney=restoreJourney(journeyStorage,{score,D,A});
if(restoredJourney){state=restoredJourney.state;({openingReveal,inheritanceWithdrawal,engineeringStep,processFocus}=restoredJourney.display);sectionExposure=restoredJourney.display.sectionExposure||0;atlasMotionWanted=restoredJourney.display.atlasMotionWanted!==false;motionPreference=restoredJourney.display.motionPreference??null;if(motionPreference!==null)reduced=motionPreference;}
function rememberJourney(){saveJourney(journeyStorage,state,D,{openingReveal,inheritanceWithdrawal,sectionExposure,engineeringStep,processFocus,atlasMotionWanted,motionPreference});}
const runtimeInitialization=[];
const initializationFailure=(area,error)=>{runtimeInitialization.push({area,message:String(error?.message||error),stack:String(error?.stack||'').slice(0,1600)});if(runtimeInitialization.length>12)runtimeInitialization.shift();};
window.addEventListener('error',event=>initializationFailure('window',event.error||event.message));
window.addEventListener('unhandledrejection',event=>initializationFailure('promise',event.reason));
const placeContext=new PlaceContext(A,window.GG_WORLD);
// the field test (plate 10): Layer 9 against the seismic surveys, from its own frozen export.
const fieldTest=(()=>{try{const F=window.GG_FIELD,t=new FieldTest(F,{canvas:$('survey-canvas'),years:$('survey-years'),layers:$('survey-layers'),readout:$('survey-readout')});
 const f=v=>v.toFixed(2),R=F.forecast_range,o=F.overlap,j=y=>F.years.indexOf(y);
 for(const y of [2008,2010]){const m=o.calibrated[j(y)],p=o.persistence[String(y)];$('survey-'+y+'-model').innerHTML=f(m)+'<small>'+F.calibrations+' calibrations: '+f(R[String(y)][0])+'–'+f(R[String(y)][1])+'</small>';$('survey-'+y+'-persist').innerHTML=f(p)+'<small>'+(p>R[String(y)][1]?'closer than every calibration':'within the range of the calibrations')+'</small>';$('survey-'+y+'-persist').setAttribute('data-lead',String(p>R[String(y)][1]));const mm=$('survey-'+y+'-model'),pp=$('survey-'+y+'-persist');mm.tabIndex=0;pp.tabIndex=0;
 mm.dataset.tip=y+', calibrated simulation: '+f(m)+'. The area where both the simulation (more than half a metre of CO₂) and the '+y+' seismic footprint have CO₂, divided by the area where either has it. 1 would be a perfect match. The simulation never saw '+y+'; '+F.calibrations+' calibrations gave '+f(R[String(y)][0])+'–'+f(R[String(y)][1])+'.';
 pp.dataset.tip=y+', the 2006 map unchanged: '+f(p)+'. The same overlap, using the 2006 seismic footprint as if nothing had moved. '+(p>R[String(y)][1]?'Higher than every calibration: the last survey was the better forecast.':'Within the range of the calibrations: the two forecasts are level.');}
 $('survey-density').textContent=F.density_kg_m3.range[0]+'–'+F.density_kg_m3.range[1];$('survey-first').textContent=f(o.reference[j(2008)])+' in 2008 and '+f(o.reference[j(2010)])+' in 2010';
 return t;}catch(error){console.error(error);$('survey-reading').setAttribute('data-unavailable','true');return null;}})();
// plate 8: the surveys, footprint only; plate 9: the computed account, a turned relief of Layer 9.
const surveysView=(()=>{try{return new FieldTest(window.GG_FIELD,{canvas:$('surveys-canvas'),years:$('surveys-years'),readout:$('surveys-readout'),surveysOnly:true,year:2010});}catch(error){console.error(error);$('surveys-page').setAttribute('data-unavailable','true');return null;}})();
// plate 08: the footprint area of each survey, as small bars that also choose the year.
(()=>{const F=window.GG_FIELD,host=$('surveys-areas');if(!F||!host||!surveysView)return;const max=Math.max(...F.area_km2.seismic);
 host.innerHTML=F.years.map((y,j)=>'<button type="button" data-year="'+y+'" title="'+y+': '+F.area_km2.seismic[j].toFixed(2)+' km²" aria-label="'+y+', footprint '+F.area_km2.seismic[j].toFixed(2)+' square kilometres"><span>'+F.area_km2.seismic[j].toFixed(2)+'</span><i style="height:'+Math.max(2,62*F.area_km2.seismic[j]/max).toFixed(1)+'px"></i><b>'+y+'</b></button>').join('');
 for(const b of host.querySelectorAll('button')){b.addEventListener('click',()=>{surveysView.year=Number(b.dataset.year);surveysView.render();});b.addEventListener('mouseenter',()=>{$('surveys-note').textContent=b.dataset.year+': the seismic footprint covers '+b.title.split(': ')[1]+'. Click to show that year.';});}
 surveysView.onRender=v=>{for(const b of host.querySelectorAll('button'))b.setAttribute('aria-pressed',String(v.year==='all'||Number(b.dataset.year)===v.year));};
})();
// any element with data-tip explains itself in a small panel near the pointer.
{const tip=document.createElement('div');tip.className='ui-tip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);let cur=null;
 const place=(x,y)=>{const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x+14))+'px';tip.style.top=(y+18+h>innerHeight?y-h-12:y+18)+'px';};
 const show=(el,x,y)=>{cur=el;tip.textContent=el.dataset.tip;tip.hidden=false;place(x,y);};
 document.addEventListener('pointerover',e=>{const el=e.target.closest?.('[data-tip]');if(el)show(el,e.clientX,e.clientY);else if(cur){cur=null;tip.hidden=true;}});
 document.addEventListener('pointermove',e=>{if(cur&&!tip.hidden)place(e.clientX,e.clientY);},{passive:true});
 document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-tip]');if(!el)return;const r=el.getBoundingClientRect();show(el,r.left,r.bottom);});
 document.addEventListener('focusout',()=>{cur=null;tip.hidden=true;});
 addEventListener('scroll',()=>{cur=null;tip.hidden=true;},{passive:true,capture:true});}
// keys and table rows that explain themselves on hover, focus or tap.
for(const el of document.querySelectorAll('[data-note]')){const box=el.closest('[data-note-target]'),target=box&&$(box.dataset.noteTarget);if(!target)continue;if(!target.dataset.rest)target.dataset.rest=target.textContent;
 const show=()=>{target.textContent=el.dataset.note;for(const o of box.querySelectorAll('[data-note]'))o.toggleAttribute('data-active',o===el);};
 el.addEventListener('mouseenter',show);el.addEventListener('focus',show);el.addEventListener('click',show);if(!el.title)el.title=el.dataset.note;}
const groundView=(()=>{try{const g=new Layer9Ground(window.GG_FIELD,{canvas:$('ground-canvas'),readout:$('ground-readout'),onChange:g=>syncGround(g)});$('ground-density').textContent=window.GG_FIELD.density_kg_m3.range[0]+'–'+window.GG_FIELD.density_kg_m3.range[1];return g;}catch(error){console.error(error);$('ground-page').setAttribute('data-unavailable','true');return null;}})();
function syncGround(g=groundView){if(!g)return;$('ground-year').value=String(g.year);$('ground-year-value').textContent=String(g.year);for(const [id,on] of [['ground-co2',g.showCO2],['ground-survey',g.showSurvey],['ground-change',g.showChange]])$(id).setAttribute('aria-pressed',String(on));$('ground-benchmark').setAttribute('aria-checked',String(g.surface==='benchmark'));$('ground-calibrated').setAttribute('aria-checked',String(g.surface==='calibrated'));$('ground-survey').dataset.tip='Show or hide the seismic footprint (interpreted from the surveys). '+(window.GG_FIELD.years.includes(g.year)?'Now: the survey of '+g.year+'.':'There was no survey in '+g.year+'; the footprint appears in 1999, 2001, 2004, 2006, 2008 and 2010.');}
const players=new Map();
function play(id,view,years){if(!view)return;const b=$(id);if(players.has(id)){clearInterval(players.get(id));players.delete(id);b.setAttribute('aria-pressed','false');b.textContent='Play';return;}
 b.setAttribute('aria-pressed','true');b.textContent='Pause';let k=view.year===years.at(-1)?0:Math.max(0,years.indexOf(view.year)+1);const step=()=>{if(k>=years.length){clearInterval(players.get(id));players.delete(id);b.setAttribute('aria-pressed','false');b.textContent='Play';return;}view.year=years[k++];view.render();if(view===groundView)syncGround();};step();players.set(id,setInterval(step,reduced?1600:900));}
function laterSurvey(year,opener){act({type:'after-2010',value:year},false);setText('void-title','Surveyed in '+year+'. Not public.');setText('void-copy','Monitoring at Sleipner did not stop in 2010: further 4D seismic surveys were made in 2013, 2016 and 2020. Only the surveys up to 2010 have been released publicly. The simulation could be run on to '+year+', but there would be nothing public to check it against. Absence is not zero: the CO₂ is still there, and the surveys exist; what is missing is open access.');setText('void-care',careReading(state.care).title+' '+careReading(state.care).outside);setText('void-reason','Requested: the '+year+' survey / public surveys: 1994–2010');openDialog('void-dialog',opener);}
globalThis.addEventListener?.('resize',()=>{if(state.route!=='evaluation')return;if(state.evaluationPage==='field')fieldTest?.render(false);if(state.evaluationPage==='surveys')surveysView?.render(false);if(state.evaluationPage==='result')groundView?.render(false);});
for(const id of ['essay-margin','desktop-details'])$(id).addEventListener('toggle',()=>{if($(id).open)$(id==='essay-margin'?'desktop-details':'essay-margin').open=false;});
const desktopStudio=new DesktopStudio(),dialogOpeners=new Map(),depthOrder=T.depthOrder(R.layers),mobileWorkspace=new MobileWorkspace(),atlasInterface=new AtlasInterface(A,id=>{act({type:'locate',id},false);engine?.focusSite?.(id);},action=>act(action),(id,opener)=>{act({type:'locate',id},false);showRead('record',opener);},id=>{atlasAnalysis.highlightPlace(id);engine?.setAtlasInspection?.(id);});
const atlasAnalysis=new AtlasAnalysis(A,(opener,ids,title)=>openPlaces(opener,ids,title),(ids,reading)=>engine?.setAtlasEmphasis?.(ids,reading),()=>{const surface=$('work-art-slot');surface.focus({preventScroll:true});$('image-register').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});});
const essay=new EssayInterface({navigate:go,question:opener=>openDialog('question-dialog',opener),evidence:marginAction,frameworkAction:(key,opener)=>marginAction(key==='geo'?'ground':key==='logos'?'methods':key==='graphia'?'compose':state.score.committed?'future':'model',opener)});
const registerStrip=new RegisterStrip({A,R,D,movementButtons:essay.movementButtons});
function marginAction(action,opener){if(action==='compose')makeCartography(opener);else if(action==='ground')go('passage');else if(action==='model')go('model');else if(action==='future')laterSurvey(2013,opener);else if(action==='mass')requestLimit(action,opener);else showRead(action,opener);}
const exhibitionReturn=new ExhibitionReturn({care:value=>act({type:'care',value}),revise:opener=>openDialog('question-dialog',opener),evidence:opener=>showRead('critical',opener),places:()=>go('atlas'),model:()=>go('model')});
const spatialEssay=new SpatialEssay({relation:(value,source,focus)=>{
 try{state=score.reduce(state,{type:'relation',value,source});if(focus){state=score.reduce(state,{type:'attention',value:focus});renderQuestionReading();$('stage').setAttribute('data-reading-focus',questionReading(score.record(state),A).focus);atlasInterface.render(state,questionReading(score.record(state),A));}spatialEssay.render(state,{reveal:openingReveal,withdrawal:inheritanceWithdrawal,step:engineeringStep},A);atlasInterface.applyView();rememberJourney();if(cartography?.dialog.open)cartography.render();}
 catch(e){say(e.message);}
},returnToAtlas:()=>go('atlas')});
const number=x=>x===null||x===undefined?'unavailable':x===0?'0':x.toExponential(7);
const setText=(id,text)=>{
 const node=$(id),value=String(text);
 if(/↗/.test(value)&&['BUTTON','A'].includes(node.tagName)){
  node.textContent=value.replace(/\s*↗[\ufe0e\ufe0f]?/g,'');node.classList.add?.('vector-link');
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.innerHTML=controlIcon('arrow');node.append(icon);
 }else node.textContent=value;
};
function say(text){setText('live-status',text);}
// a card for the chosen outline: what the benchmark gives for it, and where it sits.
function renderLayerCard(){const el=$('layer-card');if(!el)return;const show=['passage','layers'].includes(state.route)&&state.layerRead;el.hidden=!show;if(!show)return;
 const L=R.layers[state.score.layer];if(!L)return;const order=[...R.layers].sort((a,b)=>a.mean_depth_m_bsl-b.mean_depth_m_bsl),rank=order.indexOf(L)+1,d=L.mean_depth_m_bsl;
 const above=L.id==='L9'?'Directly under the caprock: the mudstone seal, 50–100 m thick, that holds the whole store.':'A thin layer of mudstone inside the sand. The CO₂ rises until such a layer stops it, and spreads out beneath it.';
 el.innerHTML='';const h=document.createElement('p');h.className='layer-card-title';h.textContent=L.id+' · '+d.toFixed(1)+' m below sea level';
 const dl=document.createElement('dl');for(const [k,v] of [['Position',rank===1?'the shallowest of nine':rank===9?'the deepest of nine':rank+' of 9, counted from the top'],['Above the injection point','about '+Math.round(1012-d)+' m'],['Drawn as',L.rings.length+(L.rings.length===1?' outline':' separate outlines')],['What holds it',above]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd);}
 const src=document.createElement('p');src.className='layer-card-source';src.textContent='Outline and mean depth: Sleipner 2019 Benchmark Model (Equinor 2020), the 2010 plume. An outline shows where the CO₂ is, not how much.';
 el.append(h,dl,src);}
function title(text){$('scene-title').replaceChildren(...plainHeading(document,text));}
function openDialog(id,opener){dialogOpeners.set(id,opener||document.activeElement);$(id).showModal();const first=$(id).querySelector('button,input,select');first?.focus();}
function closeDialog(id){$(id).close();dialogOpeners.get(id)?.focus({preventScroll:true});}
function act(action,announce=true){
 if(lastPointView&&state.route==='model'&&state.modelView==='spatial'&&field?.pose)lastPointView={...lastPointView,focus_target_id:field.focusedTarget??null,camera:{...field.pose}};
 try{const restarting=state.route==='ending'&&state.endingPage==='epilogue'&&action.type==='next'||action.type==='restart';state=score.reduce(state,action);if(restarting){processFocus=null;engineeringStep=PROCESS_WHOLE_STEP;mapMade=false;resetHorizonGlobe();desktopModelLayer=0;desktopPointPolicy='nonzero';fieldLayout='apart';lastPointView=null;layerSolo=false;layerSpread=1;desktopTracePresentation='flat';mobileTracePresentation='flat';traceScope='all';tracePin=null;storageGestureMode='rotate';mobileModelLayer=0;storageHintSeen=false;cartography?.resetVisit?.();}render();if(announce){if(action.type==='time')say('Model time '+state.score.t/3600+' hours. Five exported spatial samples; no interpolation.');else if(action.type==='select')say(A.records.find(p=>p.id===action.id).name+' selected. '+state.score.thread.length+' places in your thread.');else say(sceneAccount().title.replace(/\n/g,' '));}return true;}
 catch(e){say(e.message==='VISITOR_THREAD_LIMIT'?'Your thread has eight places. Undo one selection to add another.':e.message);return false;}
}
async function sound(on){const token=++audioEpoch;try{const yes=await window.GG_SOUND.enable(on);if(token!==audioEpoch)return;soundWanted=!!yes;updateSound();}catch{soundWanted=false;updateSound();say('Sound is unavailable. The full work remains available silently.');}}
function updateSound(){$('sound').setAttribute('aria-pressed',String(soundWanted));$('sound').setAttribute('aria-label',soundWanted?'Mute sound':'Enable sound');setText('sound-word',soundWanted?'Mute':'Sound');$('sound-mark').style.opacity=soundWanted?'1':'.45';$('void-mute').hidden=!soundWanted;}
function beginSound(){if(!soundStarted){soundStarted=true;void sound(true);}}
function on(id,event,fn,withSound=true){$(id).addEventListener(event,e=>{if(withSound)beginSound();fn(e);});}
function focusHeading(){const id=state.route==='evaluation'?({climate:'boundary-title',field:'survey-title',surveys:'surveys-title'})[state.evaluationPage]??'result-title':state.route==='ending'?(state.endingPage==='epilogue'?'epilogue-title':'ending-title'):'scene-title';$(id).focus({preventScroll:true});}
// the first continuation performs the authored descent once, then the
// next one opens the layers. Reduced motion and an explicit pause jump to its end.
let descentPlay=null;
function playDescent(){
 if(descentPlay){globalThis.cancelAnimationFrame?.(descentPlay);descentPlay=null;act({type:'trace',value:1},false);return;}const from=state.score.traceProgress;
 if(reduced||typeof requestAnimationFrame!=='function'){act({type:'trace',value:1},false);return;}
 const clock=()=>globalThis.performance?.now?.()??Date.now(),start=clock(),duration=Math.max(600,3400*(1-from));
 const step=()=>{if(state.route!=='passage'||reduced){descentPlay=null;if(state.route==='passage')act({type:'trace',value:1},false);return;}const k=Math.min(1,(clock()-start)/duration),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;act({type:'trace',value:k>=1?1:from+(1-from)*e},false);descentPlay=k<1?requestAnimationFrame(step):null;};
 descentPlay=requestAnimationFrame(step);
}
function go(route){act(route==='coda'?{type:'coda'}:{type:'route',value:route});focusHeading();}

function sceneAccount(){
 const q=state.score;
 if(state.route==='opening')return opening[q.chapter];
 if(state.route==='atlas')return{folio:'GEO / THE NEGATIVE ATLAS',phase:'geo',title:'Carbon infrastructure\naround the world.',body:q.thread.length>1?'You have connected places from the archive. The connection is your own reading, not a pipeline. Next, the visit goes below the sea at one of these places: Sleipner, off Norway.':'The Negative Atlas is my archive of 54 records of carbon capture, storage and removal in 26 countries. Each light on the globe is one record, with its source and date. Seen together, they form one hidden landscape spread across the planet. Lines drawn below the surface join the records that report storing or injecting CO₂ underground. You can keep places from the archive and connect them; they will appear on your map at the end.',brief:q.thread.length>1?'Your connection is your own reading, not a pipeline. It will appear on your map. Next: below the sea at Sleipner.':'54 records in 26 countries. Each light is one record with its source and date. Together they form one hidden landscape spread across the planet. Places you keep will appear on your map.',note:'54 records / 26 countries / mixed source dates 2023, 2024 and 2026',action:'Go below Sleipner'};
 if(state.route==='passage'){
  const i=Math.min(4,Math.floor(q.traceProgress*4));return[
   {title:'Sleipner:\nbelow the sea.',body:'Since 1996, CO₂ removed from Sleipner’s natural gas has been injected into the Utsira formation, a layer of porous rock filled with salt water, deep below the seabed. The animation follows the CO₂ down. The moving dots are a drawing, not a measurement of flow.',brief:'Since 1996, CO₂ removed from Sleipner’s natural gas has been injected into porous rock filled with salt water, deep below the seabed. The moving dots are a drawing, not a measurement.',action:'Follow the CO₂ down'},
   {title:'Below the seabed.',body:'Under about 80 metres of sea, the well passes through some 700 metres of clay and sand, then a seal of mudstone 50 to 100 metres thick that holds the CO₂ in. Below the seal lies the Utsira Sand, where the CO₂ is stored. The drawing shows the order of the layers, not their thickness, and its pace is not a travel time.',brief:'Under about 80 m of sea and some 700 m of clay and sand, a seal of mudstone holds the CO₂ in the Utsira Sand below.',action:'Continue down'},
   {title:'Storage happens\nin the pores of rock.',body:'The rock is not hollow. It is made of grains of sand with tiny spaces between them, called pores. The CO₂ fills part of these spaces and pushes aside some of the salt water. The moving symbols do not calculate this filling.',brief:'The rock is not hollow. CO₂ fills part of the tiny spaces between its grains, called pores, and pushes aside some of the salt water.',action:'Continue down'},
   {title:'Nine outlines\nof the stored CO₂.',body:'In a published reference dataset (the Sleipner 2019 Benchmark Model), the spread of the CO₂ in 2010 is interpreted as nine flat outlines, at depths from about 800 to 1,030 metres below sea level. Below them, an enlarged drawing shows the spaces between grains. The outlines and the drawing are at very different scales.',brief:'Nine interpreted outlines show where the CO₂ has spread, about 800 to 1,030 metres below sea level. The pore drawing beneath them is enlarged.',action:'Continue down'},
   {title:'From the outlines\nto the pores.',body:'The outlines show where the CO₂ has spread. The enlarged drawing shows how it is held between grains. Neither shows how much CO₂ is stored. The nine outlines keep their own depths.',brief:'The outlines show where the CO₂ has spread; the enlarged drawing shows how it is held between grains. Neither shows how much CO₂ is stored.',action:'See the nine outlines'}
  ][i];
 }
 if(state.route==='layers')return{folio:'LOGOS / INTERPRETED OUTLINES',phase:'logos',title:'Nine interpreted\noutlines.',body:'Each outline is an interpretation, from seismic surveys, of where the CO₂ had spread by 2010 at one depth, between 802 and 1,034 metres below sea level. An outline shows an area, not a volume or an amount of CO₂. The depths are drawn nine times further apart than they are. Outlines and depths come from the Sleipner 2019 Benchmark Model (Equinor 2020). The shallowest, L9, is the one the next plates follow survey by survey.',brief:'Each outline shows where the CO₂ has spread at one depth. It is an area, not an amount. The next plates follow L9, survey by survey.',note:'Nine interpreted outlines / the 2010 plume / depth drawn ×9',action:'Follow Layer 9'};
 if(state.route==='model'&&!q.committed)return{folio:'LOGOS / THE COMPUTER MODEL',phase:'logos',title:'Can machine learning\nimitate the model?',body:'A computer model calculates how gas fills the pore space during one model day, from 0 to 24 hours. Machine learning (ML) is trained on earlier results to imitate that calculation. A much simpler estimate is tested too. Both are compared here with the full calculation. These are model results, not measurements at Sleipner, and this edition makes no claim about speed. The model injects 3 to 13 tonnes of CO₂ a day, hundreds of times less than Sleipner: its longest day ends with 13 tonnes, while Sleipner held 13 million tonnes by 2011.',brief:'A computer model calculates how gas fills the pore space over one model day. Machine learning is trained to imitate it; a simpler estimate is tested too. These are model results, at an injection rate hundreds of times lower than Sleipner’s.',note:'Precomputed model results / not measurements in the field',action:'Start at 6 hours'};
 if(state.route==='model'){
  const traces=state.modelView==='traces',body=traces?(q.mlLens==='error'?'How far the ML result is from the full calculation over the model day, as a weighted average error. Nine cases, each with 97 recorded values.':q.mlLens==='peak'?'The largest value in each account over the model day. The three largest values can be in different places.':'The average value of each account over the model day. Solid line: the calculation. Dashed: ML. Dotted: the simpler estimate. Faint lines show the other cases.'):q.t===0?'At 0 hours no gas has entered yet: every value is zero. The first frame with gas is at 6 hours.':state.reading==='error'?'Each point shows the ML result minus the calculation at that model cell. A filled circle means ML is higher; a hollow circle means it is lower.':state.reading==='reference'?'The simpler estimate takes one earlier calculation and scales it to the injection rate used here, without learning. It is compared with the same calculation.':'Each point is one cell of the model. The brighter the point, the higher its value: a model measure of how much of the pore space is filled with gas. Left of the divider is the full calculation; right of it, the ML result. Both use the same positions and the same brightness scale.'+(fieldLayout==='apart'?' The nine model layers are drawn apart, the deepest at the bottom; only the gap between them is added.':'');
  return{folio:'LOGOS / TEST CASE '+score.family(state).id+' / '+q.t/3600+' HOURS INTO THE MODEL DAY',phase:'logos',title:traces?({mean:'Averages over\nthe model day.',peak:'The largest\nvalues.',error:'How far ML\nis from the model.'})[q.mlLens]:state.reading==='error'?'Where do\nthey differ?':state.reading==='reference'?'A simpler\nestimate.':'The calculation\nand the ML result.',body,brief:traces?(q.mlLens==='error'?'How far ML is from the full calculation over time. Nine cases, 97 values each.':'Values over the model day. These curves are not a map of the ground.'):q.t===0?'At 0 hours every value is zero. The first frame with gas is at 6 hours.':state.reading==='error'?'ML result minus the calculation, cell by cell. ● ML higher / ○ ML lower.':state.reading==='reference'?'One earlier calculation, scaled to this injection rate, compared with the same calculation.':'One point is one model cell. Brighter means more of its pore space is filled with gas. Left of the divider: the calculation. Right: the ML result.'+(fieldLayout==='apart'?' The nine model layers are drawn apart.':''),note:'Model values without units / not checked against field measurements',action:q.t<86400?'Go to '+S.nextTime(q.t)/3600+' hours':'See the test result'};
 }
 if(state.route==='evaluation')return state.evaluationPage==='climate'?{folio:'LOGOS / THE CLIMATE ACCOUNT',phase:'logos',title:'Stored is not avoided.',body:'',action:'After closure'}:state.evaluationPage==='field'?{folio:'LOGOS / THE FIELD TEST',phase:'logos',title:'The last survey is still the forecast to beat.',body:'',action:'Stored is not avoided'}:state.evaluationPage==='surveys'?{folio:'LOGOS / THE SURVEYS',phase:'logos',title:'Sound sent down, a change sent back.',body:'',action:'The computed account'}:{folio:'LOGOS / THE COMPUTED ACCOUNT',phase:'logos',title:'The model needed a different ground.',body:'',action:'The field test'};
 return{folio:'GRAPHIA / YOUR MAP',phase:'graphia',title:'Make a map of what you followed.',body:'',action:'Return to the opening'};
}

// the plate frame sits on the image aperture of each scene (viewport coordinates, so a
// scrolling text plate keeps its frame); the legend sits in its corner.
function renderPlate(plate){
 $('plate-label').innerHTML='<b>'+ACT_NAMES[plate.act]+'</b><span>PLATE '+plateNumber(plate.n)+' / '+PLATES.length+'</span><i>'+plate.title+'</i>';
 $('plate-frame').setAttribute('data-act',plate.act);$('plate-frame').setAttribute('data-plate',String(plate.n));
}
function plateAperture(){
 const stage=$('stage'),box=stage.getBoundingClientRect(),visible=e=>e&&!e.hidden&&e.getClientRects?.().length&&e.getBoundingClientRect().width>160&&e.getBoundingClientRect().height>160;
 const route=state.route,chapter=state.score.chapter,studio=route==='opening'&&[2,3,4].includes(chapter);
 const slot=studio?$('opening-art-slot'):['atlas','passage','layers'].includes(route)||route==='model'&&state.modelView==='traces'?$('work-art-slot'):route==='model'?$('field-view'):null;
 let r=['evaluation','ending'].includes(route)?{left:box.left+10,right:box.right-10,top:box.top+10,bottom:box.bottom-10}:visible(slot)?slot.getBoundingClientRect():null;
 if(!r){const left=[$('reading-column'),$('scene-copy')].find(visible),right=[$('spatial-register'),$('story-annotation')].find(visible),l=route==='opening'&&left?left.getBoundingClientRect().right+28:box.left+24,rr=route==='opening'&&right?right.getBoundingClientRect().left-28:box.right-24;r={left:l,right:rr,top:box.top+18,bottom:box.bottom-18};}
 // The model plates carry their own corner labels: their plate number and legend sit in a band above.
 if(route==='model')r={left:r.left,right:r.right,top:r.top-46,bottom:r.bottom};
 const left=Math.max(box.left+8,r.left),right=Math.min(box.right-8,r.right),top=Math.max(box.top+8,r.top),bottom=Math.min(box.bottom-8,r.bottom);
 return{left,top,width:right-left,height:bottom-top};
}
function placePlate(){
 const frame=$('plate-frame'),wide=window.innerWidth>=1000&&!(state.route==='ending'&&state.endingPage!=='epilogue');frame.hidden=!wide;frame.setAttribute('data-text-plate',String(['evaluation','ending'].includes(state.route)));frame.setAttribute('data-layout',state.route==='model'?'band':state.route==='passage'?'right':'corner');if(!wide||typeof $('stage').getBoundingClientRect!=='function')return;
 const a=plateAperture();if(!(a.width>200&&a.height>160)){frame.hidden=true;return;}
 Object.assign(frame.style,{left:Math.round(a.left)+'px',top:Math.round(a.top)+'px',width:Math.round(a.width)+'px',height:Math.round(a.height)+'px'});
}
// the epilogue gathers what the visitor kept.
function renderEpilogue(){
 const kept=state.score.thread.map(id=>A.records.find(p=>p.id===id)).filter(Boolean),host=$('epilogue-places');
 if(!kept.length)host.textContent='None: an open map.';else host.replaceChildren(...kept.map((p,i)=>{const li=document.createElement('span');li.className='kept-chip';const n=document.createElement('i'),b=document.createElement('b'),c=document.createElement('small');n.textContent=String(i+1).padStart(2,'0');b.textContent=p.name;c.textContent=p.country;li.append(n,b,c);return li;}));
 setText('epilogue-question',state.question||ATTENTION[state.attention||'energy']?.question||'What will these places leave for others to inherit?');
 const answer=(state.response||'').trim();setText('epilogue-response',answer||'Not written yet.');
}
function render(){
 desktopStudio.restore();
 placeContext.sync(state);
 const q=state.score,info=sceneAccount(),isModel=state.route==='model',committed=isModel&&q.committed,traces=committed&&state.modelView==='traces',identity=state.route+'|'+q.chapter;
 imagePreview?.hide();
 focusView?.sync(state.route,window.innerWidth);
 $('stage').setAttribute('data-route',state.route);$('stage').setAttribute('data-chapter',String(q.chapter));$('stage').setAttribute('data-committed',String(q.committed));$('exhibit').setAttribute('data-reduced',String(reduced));
 $('stage').setAttribute('data-model-view',state.modelView);
 $('stage').setAttribute('data-opening-study',String(state.route==='opening'&&[2,3,4].includes(q.chapter)));
 const desktop=syncDesktopLayout(state.route);
 const sleipner=['passage','layers','model'].includes(state.route),openingRoute=state.route==='opening',endRoute=['evaluation','ending'].includes(state.route);
 $('exhibit').setAttribute('data-context',sleipner?'sleipner':state.route);$('passage-nav').hidden=!sleipner;
 for(const [id,route]of [['passage-follow','passage'],['passage-layers','layers'],['passage-model','model']])$(id).setAttribute('aria-current',state.route===route?'page':'false');
 $('scene-copy').hidden=endRoute;$('art-column').hidden=endRoute;$('work-art-slot').hidden=endRoute||isModel&&!traces;
 setText('scene-folio',info.folio||'SLEIPNER / AN AUTHORED PASSAGE');renderLayerCard();title(info.title);setText('scene-body',info.body);setText('scene-brief',info.brief||info.body);setText('scene-note',info.note||'');$('scene-note').hidden=!info.note;
 const coda=openingRoute&&q.chapter===CODA_CHAPTER;setText('scene-number',openingRoute&&!coda?String(Math.max(0,OPENING_ORDER.indexOf(q.chapter))+1).padStart(2,'0'):'');
 // one numbering for the whole visit; every scene is a plate of one act.
 const plate=plateFor(state);setText('progress-index',plateIndex(plate));$('progress-index').setAttribute('title',plateIndex(plate)+'. Open the index.');$('progress-index').setAttribute('aria-label',plateIndex(plate)+'. Open the index of the visit.');
 $('evaluation').setAttribute('data-page',['climate','field','surveys'].includes(state.evaluationPage)?state.evaluationPage:'result');renderPlate(plate);
 if(state.route==='evaluation'&&state.evaluationPage==='field')requestAnimationFrame(()=>fieldTest?.render());
 // drawn after the section is shown, so the canvases have their size.
 if(state.route==='evaluation'&&state.evaluationPage==='surveys')requestAnimationFrame(()=>surveysView?.render());
 if(state.route==='evaluation'&&state.evaluationPage==='result'){syncGround();requestAnimationFrame(()=>groundView?.render());}
 // a small drawing carries the meaning of the first plates.
 {const figure=figureFor(plate);$('scene-figure').hidden=!figure;if($('scene-figure').getAttribute('data-plate')!==plate.key){$('scene-figure').innerHTML=figure;$('scene-figure').setAttribute('data-plate',plate.key);}$('stage').setAttribute('data-figure',String(!!figure));}
 setText('next-label',state.route==='ending'?(state.endingPage==='epilogue'?'Begin again':'Compose your map'):window.innerWidth<1000&&state.route==='atlas'&&q.thread.length<2?'Choose places':state.route==='passage'?(q.traceProgress<1?(q.traceProgress>0?'Continue down':'Follow the CO₂ down'):'See the nine outlines'):info.action);$('previous').disabled=openingRoute&&q.chapter===0;
 // one act per scene, in visiting order; VOID lights wherever unavailable evidence is in view.
 const voidInView=registersFor(state).includes('void');for(const phase of ['geo','logos','graphia','void']){const on=phase==='void'?voidInView:(info.phase||'geo')===phase;$('phase-'+phase).classList.toggle('active',on);$('phase-'+phase).setAttribute('aria-current',on&&phase!=='void'?'step':'false');}
 $('attention').hidden=!openingRoute||q.chapter!==2;for(const value of ['energy','labour','residue'])$('attention-'+value).setAttribute('aria-pressed',String(state.attention===value));
 const attention=ATTENTION[state.attention];renderOpeningStudy();
 $('engineering-keys').hidden=!openingRoute||q.chapter!==4;renderEngineering();
 $('atlas-inscription').hidden=state.route!=='atlas';$('atlas-thread').hidden=state.route!=='atlas';$('layer-inscription').hidden=state.route!=='layers';$('scene-instrument').hidden=openingRoute||endRoute;
 for(const key of ['atlas','passage','layers','model-intro','model'])$(key+'-instrument').hidden=key==='model-intro'?!(isModel&&!q.committed):key==='model'?!committed:state.route!==key;
 const place=A.records.find(p=>p.id===q.selected),chosen=q.thread.includes(place.id);
 setText('place-section',(chosen?'ADDED TO YOUR MAP':'PREVIEW / NOT YET ADDED')+' / DATED ARCHIVE');
 setText('place-name',place.name);setText('place-country',place.country+' / source label '+place.reported);setText('place-account',A.curated[place.id]?.description||place.archive_description||'An archival locator in the artist’s research index.');
 setText('thread-count',q.thread.length?q.thread.length+(q.thread.length===1?' place / ':' places / ')+Math.max(0,q.thread.length-1)+(q.thread.length===2?' composed relation':' composed relations'):'Choose your first place.');$('thread-undo').disabled=q.thread.length===0;
 setText('thread-names',q.thread.map(id=>A.records.find(p=>p.id===id).name).join(' → '));$('thread-review').disabled=q.thread.length===0;
 setText('atlas-question-summary',state.question||attention?.question||'Ask what these infrastructures will leave for others to inherit.');
 for(const value of ['energy','labour','residue'])setText('question-'+value,({energy:'Energy',labour:'Labour',residue:'What remains'})[value]+'\n'+ATTENTION[value].question);
 if($('relation-question').value!==state.question)$('relation-question').value=state.question;
 $('relation-question').placeholder=attention?.question||'What will these places leave for others to inherit?';
 $('descent').value=Math.round(q.traceProgress*100);setText('descent-value',Math.round(q.traceProgress*100)+'%');$('descent-back').disabled=q.traceProgress===0;$('descent-forward').disabled=q.traceProgress===1;
 $('depth').value=depthOrder.indexOf(q.layer);setText('depth-number',R.layers[q.layer].mean_depth_m_bsl.toFixed(1));setText('depth-layer',R.layers[q.layer].id);$('layer-fit').textContent='Frame '+R.layers[q.layer].id;$('layer-shallower').disabled=depthOrder.indexOf(q.layer)===0;$('layer-deeper').disabled=depthOrder.indexOf(q.layer)===8;
 const presentation=window.innerWidth>=1000?desktopTracePresentation:mobileTracePresentation,flatTraces=traces&&presentation==='flat';
 $('stage').setAttribute('data-trace-flat',String(flatTraces));$('trace-flat').hidden=!flatTraces;$('field-view').hidden=!isModel||traces;$('visual-field').hidden=isModel&&!traces||endRoute||flatTraces||openingRoute&&[5,6].includes(q.chapter);$('plot-status').hidden=!traces;
 $('trace-reading-tools').hidden=!traces;for(const name of ['flat','space'])$('trace-'+name+'-view').setAttribute('aria-pressed',String(presentation===name));for(const scope of ['all','selected'])$('trace-scope-'+scope).setAttribute('aria-pressed',String(traceScope===scope));
 setText('trace-scope-all',score.family(state).role==='CONTROL'?'Nine cases + zero control':'All nine cases');
 setText('trace-key',!desktop?(q.mlLens==='error'?'Dashed: ML error against the computed targets. Tap a curve to keep an exact scalar sample.':'Solid: computed · dashed: ML · dotted: simpler. Tap a curve to keep a sample.'):(q.mlLens==='error'?'Dashed: ML target error. Hover to read a family and exact scalar sample.':'This case: solid computed · dashed ML · dotted simpler. '+(flatTraces?'Faint solid lines give the other computed cases.':'The background rows show the nine ML cases, arranged in parameter space.')+' Hover to read; click to keep an exact scalar sample.'));
 if(engine){engine.flatTraces=flatTraces;engine.traceScope=traceScope;engine.referenceSpread=desktop&&state.route==='layers'?layerSpread:1;}
 if(traceReader){traceReader.scope=traceScope;traceReader.update({active:flatTraces,family:score.family(state),lens:q.mlLens,time:q.t});}
 const traceKey=score.family(state).id+'|'+q.mlLens+'|'+q.t;if(traceKey!==traceContextKey){traceContextKey=traceKey;tracePin=null;}
 setText('trace-picked',tracePin?scalarCaption(tracePin):desktop?'Left/right: scalar time. Up/down: computed, ML or simpler. These curves do not add spatial frames.':'97 scalar samples per case. Spatial maps remain limited to the five exported times.');
 $('world-gl').setAttribute('aria-label',traces?'Model traces in time, value and family parameter space. Use the camera controls to rotate. These are not subsurface geometry.':'Interactive artwork image. Use the scene controls for keyboard alternatives.');
 const sample=score.spatial(state),previewSample=isModel&&!q.committed?S.sample(D,'P2_R1',21600):sample;
 const visibleLayer=desktop?desktopModelLayer:mobileModelLayer,keptLayer=state.target?Math.floor((state.target-1)/7552)+1:null;
 field?.update(D,previewSample,{active:isModel&&!traces,mode:state.reading,wipe:state.boundary,layer:visibleLayer,selected:!q.committed||visibleLayer&&keptLayer!==visibleLayer?null:state.target,inspectable:committed,desktop,pointPolicy:desktopPointPolicy,layered:fieldLayout==='apart'});
 if(committed&&!traces)lastPointView={layout:desktop?'CENTERED_DESKTOP':'RESPONSIVE_BASE',model_layer:visibleLayer,model_layers_drawn_apart:fieldLayout==='apart'&&!visibleLayer,point_policy:desktopPointPolicy,positive_opacity_floor:desktopPointPolicy==='value'?0:state.reading==='error'?.32:.18,focus_target_id:desktop?field?.focusedTarget??null:null,camera:field?.pose?{...field.pose}:null};
 $('mobile-model-controls').hidden=desktop||!committed||traces;$('mobile-model-layer').value=String(mobileModelLayer);
 setText('mobile-brightness-range',(desktopPointPolicy==='nonzero'?'visibility floor '+(state.reading==='error'?32:18)+'% · ':'scaled brightness · ')+'0–'+(state.reading==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(1)+(state.reading==='error'?' |difference|':' saturation'));
 $('mobile-brightness-range').setAttribute('title',desktopPointPolicy==='nonzero'?'Dimensionless targets. Minimum contrast '+(state.reading==='error'?'0.32':'0.18')+' reveals nonzero values, including tiny values. Brightness is not CO₂ density.':'Dimensionless targets on a fixed logarithmic brightness scale, without a minimum contrast. Brightness is not CO₂ density.');
 $('mobile-filter-note').hidden=!mobileModelLayer||!state.target||keptLayer===mobileModelLayer;setText('mobile-filter-note','Your kept point is on model layer '+keptLayer+'. Its values are retained below.');
 $('desktop-model-tools').hidden=!desktop||!committed||traces;
 $('model-layer-view').value=String(desktopModelLayer);
 const counts=pointCounts(D,S,previewSample,visibleLayer);
 setText('model-visible-counts',counts.available?'Nonzero targets: model '+counts.computed.toLocaleString('en')+' / ML '+counts.learned.toLocaleString('en')+' / simpler '+counts.reference.toLocaleString('en')+'.'+(visibleLayer?' Model layer '+visibleLayer+'.':' Across all nine layers.'):'No spatial field is available for this case.');
 for(const policy of ['value','nonzero'])$('points-'+policy).setAttribute('aria-pressed',String(desktopPointPolicy===policy));
 for(const value of ['apart','together'])$('layout-'+value).setAttribute('aria-pressed',String(fieldLayout===value));$('model-layout').hidden=!!visibleLayer;
 const filteredPoint=state.target&&visibleLayer&&Math.floor((state.target-1)/7552)+1!==visibleLayer;
 setText('model-point-explanation',(desktopPointPolicy==='value'?'Faint squares locate model targets. Circular marks follow the fixed log value scale.':'Minimum contrast reveals every nonzero target, including very small values.')+' Point crowding is not CO₂ density.'+(filteredPoint?' Your kept point is outside this layer. Its values stay in the readout.':''));
 $('model-legend').hidden=!committed||traces;
 setText('model-visibility-note',desktopPointPolicy==='value'?'Fixed log brightness. Very small positive values can be faint.':'Visibility floor: '+(state.reading==='error'?32:18)+'%. Faint targets are lifted; exact values stay available.');
 setText('model-legend-range','Fixed logarithmic scale: 0 to '+prettyValue(state.reading==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum)+(state.reading==='error'?' absolute difference. ○ ML lower · ● ML higher.':' gas-saturation target.'));
 setText('model-legend-policy',desktopPointPolicy==='nonzero'?'Minimum opacity: '+(state.reading==='error'?'0.32 for signed differences.':'0.18 for target values.')+' Circle count shows model locations, not CO₂ density.':'Brightness follows the value without a visibility floor. Tiny values can disappear from view.');
 setText('field-left',q.committed?(state.reading==='reveal'?(state.boundary===0?'ML RESULT':'FULL CALCULATION'):state.reading==='error'?'ML MINUS THE CALCULATION':'SIMPLER ESTIMATE'):'CURATED PREVIEW / COMPUTED');
 setText('field-right',q.committed?(state.reading==='reveal'?(state.boundary===1?'CALCULATION ONLY':state.boundary===0?'ML ONLY':'ML RESULT'):state.reading==='error'?'○ ML LOWER / ● ML HIGHER':'ONE EARLIER RESULT, RESCALED'):'P2_R1 / 6 h / ML');
 $('model-start').hidden=!isModel||q.committed;$('field-empty').hidden=!q.committed||sample.available&&q.t!==0;
 setText('field-empty',!q.committed?'Begin at 6 h to compare the computed field with its learned estimate.':!sample.available?'No curated spatial field for this zero control. Its scalar evidence remains in Time traces.':q.t===0?'Initial reference / present targets have value zero.':'');
 $('boundary-presets').hidden=!committed||traces||state.reading!=='reveal'||!sample.available;
 $('boundary-control').hidden=traces||state.reading!=='reveal';$('boundary').value=Math.round(state.boundary*100);
 const wipeText=Math.round(state.boundary*100)+'% computed, '+Math.round((1-state.boundary)*100)+'% ML. Changes the reading only.';
 $('boundary').setAttribute('aria-valuetext',wipeText);$('field-wipe').hidden=!committed||traces||state.reading!=='reveal'||!sample.available;
 $('wipe-handle').style.left=(state.boundary*100)+'%';$('wipe-handle').setAttribute('aria-valuenow',String(Math.round(state.boundary*100)));$('wipe-handle').setAttribute('aria-valuetext',wipeText);
 for(const [id,value]of [['wipe-model',1],['wipe-split',.5],['wipe-ml',0]])$(id).setAttribute('aria-pressed',String(state.boundary===value));
 for(const kind of ['reveal','error','reference'])$('reading-'+kind).setAttribute('aria-pressed',String(!traces&&state.reading===kind));$('reading-traces').setAttribute('aria-pressed',String(traces));$('trace-metrics').hidden=!traces;
 for(const metric of ['mean','peak','error'])$('metric-'+metric).setAttribute('aria-pressed',String(q.mlLens===metric));
 const curves=M.curves(score.family(state),traces?q.mlLens:'mean',diagnostics),scalarValues=curves.map(c=>M.valueAt(c,q.t)),isError=traces&&q.mlLens==='error';
 const point=!traces&&q.committed&&state.target?S.targetReadout(D,sample.frame,state.target):null;
 const pinned=!!point,values=pinned?['computed','learned','reference'].map(k=>point[k].value):scalarValues;
 setText('model-case-context',score.family(state).id+' / '+(({TRAIN:'used in fitting',VALIDATION:'used in model selection',TEST:'held out for TEST',CONTROL:'zero diagnostic control'})[score.family(state).role]||'zero diagnostic control')+' / '+q.t/3600+' model h');
 $('field-readings').hidden=!committed;$('model-readouts').setAttribute('data-selected',String(pinned));$('readout-error').hidden=!pinned;
 $('readout-computed').hidden=isError;$('readout-reference').hidden=isError;$('model-readouts').setAttribute('data-reference',String(pinned));setText('label-learned',isError?'ML weighted RMSE':'Learned');setText('label-computed','Computed');setText('label-reference','Simpler');
 const readings=[['value-computed',values[0]],['value-learned',isError?values[0]:values[1]],['value-reference',values[2]],['value-error',point?.signed_error??null]];
 for(const [id,value]of readings){setText(id,q.committed?prettyValue(value):'unassigned');$(id).setAttribute('title',value===null||value===undefined?'unavailable':String(value));}
 const comparison=exactTargetComparison(point,D.scales.value_maximum,S.luminance);$('target-account-note').hidden=!pinned;setText('target-account-note','Three accounts of this same point. Bars use one fixed log value scale; the values above are dimensionless.'+(state.targetSelection==='GUIDED_MAX_ABSOLUTE_EXPORTED_RESIDUAL'?' Chosen here for the largest exported ML difference.':''));
 for(const kind of ['computed','learned','reference']){const row=comparison?.find(r=>r.kind===kind),bar=$('target-bar-'+kind);bar.hidden=!pinned;bar.style.width=(row?.fraction||0)*100+'%';$('readout-'+kind).setAttribute('data-value-state',row?.state||'whole-model');}
 setText('readout-caption',pinned?'ONE TARGET / '+state.target+' / MODEL LAYER '+point.model_layer:isError?'Average ML error over the whole model / no unit':traces&&q.mlLens==='peak'?'Largest values in the model / no unit':'Average over the whole model, weighted by pore volume / no unit');
 $('clear-selection').hidden=!pinned;$('find-difference').hidden=traces;$('find-difference').disabled=!sample.available||q.t===0;
 setText('field-gesture',traces?(q.mlLens==='error'?'Dashed: ML target error / weighted RMSE':'Solid: model / dashed: ML / dotted: simpler estimate'):pinned?'This same target stays selected as model time changes.':desktop?'Hover to read a point. Click to keep it as time changes.':'Tap a point to keep it across model times.');
 $('model-time').value=S.TIMES.indexOf(q.t);$('model-time').disabled=!q.committed||!!q.voidReason;setText('time-value',String(q.t/3600).padStart(2,'0')+' h');$('model-time').setAttribute('aria-valuetext',q.t/3600+' model hours of 24');
 for(const hour of [0,6,12,18,24]){$('time-'+hour).setAttribute('aria-pressed',String(q.t===hour*3600));$('time-'+hour).disabled=!q.committed||!!q.voidReason;}
 setText('model-scale-note',traces?'97 samples per family / 9 families / shared log scale within each metric':(state.reading==='error'?'○ lower / ● higher / ':'')+'Shared log brightness / vertical ×4 / datum unverified');
 $('camera-tools').hidden=openingRoute||endRoute;$('view-plan').hidden=traces||state.route==='atlas'||state.route==='passage';
 const evidence=isModel?['MODEL RESULTS',traces?'Time / value / family, not a subsurface map':'Dimensionless gas-saturation targets / not field observations']:state.route==='atlas'?['ARCHIVAL LOCATORS','Dates belong to the source archive; current operation unverified']:state.route==='layers'?['INTERPRETED OUTLINES','Representative depths / vertical ×9 / no verified model alignment']:['AUTHORED PASSAGE','Drawn CO₂ symbols / no measured flow or travel time'];
 setText('evidence-kind',evidence[0]);setText('evidence-scope',evidence[1]);
 $('evaluation').hidden=state.route!=='evaluation';$('ending').hidden=state.route!=='ending'||state.endingPage==='epilogue';$('epilogue').hidden=!(state.route==='ending'&&state.endingPage==='epilogue');if(state.route==='ending'&&state.endingPage==='epilogue')renderEpilogue();$('evaluation-result').hidden=false;
 $('evaluation').setAttribute('aria-labelledby',({climate:'boundary-title',field:'survey-title',surveys:'surveys-title'})[state.evaluationPage]??'result-title');
 for(const kind of ['simulation','persistence'])$('wager-'+kind).setAttribute('aria-pressed',String(state.guess===kind));
 {const F=window.GG_FIELD,R=F.forecast_range,el=$('wager-result');el.hidden=!state.guess;if(state.guess)el.textContent=(state.guess==='simulation'?'You expected the calibrated simulation to be closer. In 2008 it was not: ':'You expected the 2006 survey, unchanged, to be closer. In 2008 it was, clearly: ')+F.overlap.persistence['2008'].toFixed(2)+' for the 2006 map against '+R['2008'][0].toFixed(2)+'–'+R['2008'][1].toFixed(2)+' for the four calibrations. In 2010 the two are level: '+F.overlap.persistence['2010'].toFixed(2)+' against '+R['2010'][0].toFixed(2)+'–'+R['2010'][1].toFixed(2)+'.';}
 setText('wager-status',state.guess?'Your expectation: '+(state.guess==='simulation'?'the calibrated simulation':'the 2006 survey, unchanged')+'. The field test, on the next plate, gives the answer.':'');
 const composition=visitComposition(visitRecord(),A),modelText=state.fieldSeen?'Layer 9, 1999–2010: the surveys, the calibrated simulation and the field test'+(state.guess?' (you expected '+(state.guess==='simulation'?'the simulation':'the 2006 survey')+' to be closer)':'')+'.':state.evaluationSeen?'Layer 9: the surveys and the computed account.':'The surveys of Layer 9 are not yet opened.';
 const rows=[...(composition.relation_text?[['Your relation',composition.relation_text]]:[]),['Your places',composition.places.length?composition.places.map(p=>p.name).join(' → '):'No atlas relation composed.'],[state.question?'Your question':'Question to keep',state.question||composition.question],['Layer 9',modelText],['Unanswered',composition.limits.length?composition.limits.map(l=>l.reason==='SURVEY_NOT_PUBLIC'?'The '+l.requested_year+' survey requested; not public.':l.reason==='OUTSIDE_TRAINED_TIME_DOMAIN'?'A later image requested; none supplied.':'Tonnes requested; no mass supplied.').join(' '):'No unsupported request recorded.']];
 $('ending-account').replaceChildren(...rows.flatMap(([key,value])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;return[dt,dd];}));
 mobileWorkspace.sync({route:state.route,chapter:q.chapter,modelView:state.modelView,target:state.target,threadLength:q.thread.length});
 renderQuestionReading();$('stage').setAttribute('data-reading-focus',questionReading(score.record(state),A).focus);atlasInterface.render(state,questionReading(score.record(state),A));spatialEssay.render(state,{reveal:openingReveal,withdrawal:inheritanceWithdrawal,step:engineeringStep},A);renderEndingPreview();adaptControls();desktopStudio.sync(state);atlasInterface.applyView();atlasAnalysis.render(state);if(state.route==='passage')placeContext.paint();essay.render(state,questionReading(score.record(state),A),{R,E,D});registerStrip.render(state);fitHeadline();fitReadingColumn();engine?.updateEdition(state,score.family(state),reduced);updateCameraTools();placePlate();window.requestAnimationFrame?.(placePlate);rememberJourney();
 engine?.setLayerDisplay?.(desktop&&state.route==='layers'?{solo:layerSolo,spread:layerSpread}:{solo:false,spread:1});
 engine?.setAtlasMotion?.(atlasMotionWanted);$('atlas-drift').hidden=state.route!=='atlas';$('atlas-drift').disabled=reduced;$('atlas-drift').setAttribute('aria-pressed',String(atlasMotionWanted&&!reduced));setText('atlas-drift',reduced?'Motion paused':atlasMotionWanted?'Drift on':'Drift off');$('atlas-drift').setAttribute('title',reduced?'Motion is paused. Use Resume in the header to allow movement.':atlasMotionWanted?'Slow continuous turn. Drag to pause; release to resume. Click to turn drift off.':'Click to resume the slow continuous turn.');
 if(identity!==lastIdentity){lastIdentity=identity;if(!reduced)$('scene-copy').animate?.([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:700,easing:'cubic-bezier(.2,.6,.2,1)'});window.GG_SOUND.cue(openingRoute?q.chapter:state.route==='atlas'?6:state.route==='passage'?4:5);}
 if(cartography?.dialog.open)cartography.render();
 if($('target-dialog').open)renderTarget(false);if($('read-dialog').open&&readTopic==='scene')renderRead();
 $('motion').setAttribute('aria-pressed',String(reduced));$('motion').setAttribute('aria-label',reduced?'Resume motion':'Pause motion');$('motion').innerHTML=controlIcon(reduced?'play':'pause')+'<span class="motion-word">'+(reduced?'Resume':'Pause')+'</span>';updateSound();
}
function adaptControls(){
 // Only layout density changes. The same instruments remain beside the image.
 const small=compactControls(window.innerWidth,window.innerHeight);
 $('stage').setAttribute('data-compact',String(small&&!['opening','ending','evaluation'].includes(state.route)));
 $('stage').setAttribute('data-controls-detached','false');
}
function visitRecord(){
 const record=score.record(state),desktop=desktopScene(window.innerWidth,state.route);
 const current=state.route==='model'&&state.modelView==='spatial',pointView=lastPointView&&current&&field?.pose?{...lastPointView,focus_target_id:field.focusedTarget??null,camera:{...field.pose}}:lastPointView;
 return{...record,descent_display:{scope:DESCENT_SCOPE,progress:state.score.traceProgress,source_kind:'CO2_SEPARATED_FROM_PRODUCED_NATURAL_GAS',mass_encoded:false,measured_flow:false,pore_detail_to_scale:false,reference_coordinates_changed:false},question_reading:questionReading(record,A),opening_display:{hidden_study:state.attention||'energy',section_reveal:openingReveal,bed_separation:sectionExposure,bed_separation_scope:'GRAPHIC_GAPS_NOT_PHYSICAL_VOID_SPACE',ccs_stage:processStep(engineeringStep).name,kept_process:processFocus,reading_section:inheritanceWithdrawal,reading_scope:'SPECULATIVE_WITHDRAWAL_AND_RETAINED_TRACE_NOT_CLOSURE_FORECAST',scope:'AUTHORED_ILLUSTRATIONS_NOT_SIMULATION'},atlas_display:{places:atlasPlaces(record.atlas_places,A).map(p=>({id:p.id,ordinal:p.ordinal,colour:p.colour,name:p.name,country:p.country})),drift_enabled:atlasMotionWanted,colour_scope:'VISITOR_SELECTION_KEY_NOT_MEASURED_VALUES'},screen_reading:{layout:desktop?'CENTERED_DESKTOP':'RESPONSIVE_BASE',point_reading_scope:current?'CURRENT_MODEL_VIEW':'LAST_MODEL_VIEW_OR_UNBEGUN',model_layer:pointView?.model_layer??null,point_policy:pointView?.point_policy??null,positive_opacity_floor:pointView?.positive_opacity_floor??null,last_point_view:pointView?{...pointView}:null,reference_display:{solo:layerSolo,spacing_factor:layerSpread,spacing_is_a_drawing_choice:true},trace_screen:{presentation:desktop?desktopTracePresentation:mobileTracePresentation,families:traceScope,pinned_scalar_sample:tracePin},source_values_changed:false,filter_is_a_display_choice:true}};
}
function guideDifference(){desktopModelLayer=0;mobileModelLayer=0;if(act({type:'guide-difference'},false)){if(state.target)render();say(state.target?'Target '+state.target+' is the largest absolute exported difference at this time. Read its exact values in the readout.':'All exported target differences are zero at this time.');}}
function fitHeadline(){
 // Fit width only. The grid, not an absolute bottom anchor, owns available height.
 if(!window.getComputedStyle||$('scene-copy').hidden)return;
 const h=$('scene-title');h.style.fontSize='';
 const base=parseFloat(window.getComputedStyle(h).fontSize),width=$('scene-copy').getBoundingClientRect().width;
 const c=document.createElement('canvas').getContext('2d');if(!c||!width||!Number.isFinite(base))return;
 c.font=base+'px '+window.getComputedStyle(h).fontFamily;
 const max=Math.max(...sceneAccount().title.split('\n').map(t=>c.measureText(t).width));
 if(max>width*.99)h.style.fontSize=Math.max(27,base*width*.99/max)+'px';
}
function fitReadingColumn(){
 // Measure the actual desktop column after width fitting. Short copy has its
 // full account in Read; controls are never hidden to make the text fit.
 const column=$('reading-column'),h=$('scene-title'),tolerance=state.route==='atlas'?0:2;column.setAttribute('data-fit','normal');
 if(window.innerWidth<=760||$('scene-copy').hidden||!(column.clientHeight>0))return;
 if(column.scrollHeight<=column.clientHeight+tolerance)return;
 column.setAttribute('data-fit','brief');
 let size=parseFloat(window.getComputedStyle(h).fontSize);
 while(size>34&&column.scrollHeight>column.clientHeight+tolerance){size=Math.max(34,size-2);h.style.fontSize=size+'px';}
 // Native overflow remains available for unusually large text or zoom.
}
function renderOpeningStudy(){
 const chapter=state.score.chapter,opening=state.route==='opening',study={...HIDDEN_STUDIES[state.attention||'energy'],...HIDDEN_STUDY_COPY[state.attention||'energy']};
 if(chapter===2||chapter===3)setText('opening-touch-title',chapter===2?study.title:'The well after the platform');
 const sectionReadable=opening&&([3,4].includes(chapter)||chapter===2&&(state.attention||'energy')!=='labour');
 $('section-reading-controls').hidden=!sectionReadable||chapter===4&&engineeringStep===0;
 $('section-closed').setAttribute('aria-pressed',String(sectionExposure===0));$('section-open').setAttribute('aria-pressed',String(sectionExposure===1));
 setText('section-reading-note',sectionExposure?SECTION_COPY.apart:SECTION_COPY.together);
 $('geology-material-key').hidden=!opening||![3,4].includes(chapter)||chapter===4&&engineeringStep===0;$('opening-art-slot').hidden=!opening||![2,3,4].includes(chapter);$('opening-art-slot').setAttribute('data-inspectable',String(opening&&[2,3,4].includes(chapter)));$('opening-art-slot').setAttribute('aria-hidden',String(!opening||![2,3,4].includes(chapter)));$('opening-art-slot').setAttribute('tabindex',opening&&[2,3,4].includes(chapter)?'0':'-1');$('opening-reset').hidden=!opening||![2,3,4].includes(chapter);$('opening-camera-buttons').hidden=!opening||![2,3,4].includes(chapter);$('story-annotation').hidden=!opening||chapter!==2;$('inheritance-controls').hidden=!opening||chapter!==3;
 $('story-annotation').setAttribute('data-attention',state.attention||'energy');setText('attention-folio','MATERIAL STUDY / '+(state.attention||'energy').toUpperCase());
 setText('attention-title',study.title);setText('attention-detail',study.detail);setText('attention-question',ATTENTION[state.attention||'energy'].question);
 setText('hidden-reveal-label',study.action);setText('hidden-reveal-start',study.ends[0]);setText('hidden-reveal-end',study.ends[1]);$('hidden-reveal').value=Math.round(openingReveal*100);setText('hidden-reveal-value',state.attention==='labour'?'Terrace '+Math.min(7,Math.floor(openingReveal*7)+1)+' / 7':Math.round(openingReveal*100)+'%');
 const sectionText=chapter===3?CLOSURE_STATUS[closureStage(inheritanceWithdrawal)]:(state.attention==='labour'?('Terrace '+Math.min(7,Math.floor(openingReveal*7)+1)+' / 7 — each step of the cut needs access, digging and maintenance.'):state.attention==='residue'?(openingReveal<.35?'Covered / a thing can stop being used before its material is gone.':openingReveal<.75?'Uncovered / the buried waste takes up space, even out of sight.':'Still here / someone inherits what remains.'):(openingReveal<.3?'City / using a phone or a screen depends on a physical connection.':openingReveal<.7?'Crossing / the cable continues under the seabed.':'The service is used here; part of its infrastructure is elsewhere.'));
 setText('opening-reading-feedback',sectionText);$('opening-reading-feedback').hidden=![2,3].includes(chapter);
 $('inheritance-withdrawal').value=Math.round(inheritanceWithdrawal*100);setText('inheritance-value',Math.round(inheritanceWithdrawal*100)+'%');setText('inheritance-status',CLOSURE_STATUS[closureStage(inheritanceWithdrawal)]);
 if(opening&&chapter===2)for(const key of ['energy','labour','residue'])$('attention-'+key).setAttribute('aria-pressed',String((state.attention||'energy')===key));
 engine?.setOpeningStudy?.({reveal:openingReveal,inheritance:inheritanceWithdrawal,exposure:sectionExposure});
 spatialEssay.render(state,{reveal:openingReveal,withdrawal:inheritanceWithdrawal,step:engineeringStep},A);rememberJourney();
}
function renderEngineering(){
 // the whole process first; each stage is a closer look at the same drawing.
 const whole=engineeringStep===PROCESS_WHOLE_STEP,step=processStep(engineeringStep);
 if(state.route==='opening'&&state.score.chapter===4){$('section-reading-controls').hidden=engineeringStep===0;$('geology-material-key').hidden=engineeringStep===0;}
 $('process-pore').hidden=engineeringStep<2||engineeringStep===PROCESS_WHOLE_STEP;
 $('engineering-keys').setAttribute('data-step',String(engineeringStep));$('engineering-keys').setAttribute('data-whole',String(whole));
 $('process-keep').hidden=whole;if(!whole){$('process-keep').setAttribute('aria-pressed',String(processFocus===step.name));setText('process-keep',processFocus===step.name?step.name+' kept ✓':'Keep '+step.name);}
 $('engineering-whole').setAttribute('aria-pressed',String(whole));for(const [i,name]of ['separate','transport','inject','monitor'].entries())$('engineering-'+name).setAttribute('aria-pressed',String(i===engineeringStep));
 if(state.score.chapter===4)setText('opening-touch-title',step.title);$('engineering-title').replaceChildren(...plainHeading(document,step.title));if($('engineering-caption').textContent!==step.caption)setText('engineering-caption',step.caption);setText('engineering-look',step.look);
 setText('engineering-count',whole?'01–04':String(engineeringStep+1).padStart(2,'0')+' / 04');$('engineering-progress').value=whole?0:engineeringStep;$('engineering-progress').setAttribute('aria-valuetext',whole?'All four stages':(engineeringStep+1)+' of 4: '+step.name);
 const card=whole?0:engineeringStep;$('engineering-track').style.transform='translate3d(-'+(card*25)+'%,0,0)';for(let i=0;i<4;i++)$('engineering-card-'+i).setAttribute('aria-hidden',String(i!==card));
 $('engineering-back').disabled=whole;$('engineering-forward').disabled=engineeringStep===3;
 engine?.setEngineeringStep?.(engineeringStep,reduced);
 spatialEssay.render(state,{reveal:openingReveal,withdrawal:inheritanceWithdrawal,step:engineeringStep},A);rememberJourney();
}
function selectEngineering(step){const n=Math.round(Number(step));engineeringStep=n===PROCESS_WHOLE_STEP?PROCESS_WHOLE_STEP:Math.max(0,Math.min(3,n));if(engineeringStep!==PROCESS_WHOLE_STEP)processFocus=PROCESS_STEPS[engineeringStep].name;renderEngineering();}
function renderQuestionReading(){
 const reading=questionReading(score.record(state),A),carried=!!state.question||!!state.attention||!!state.questionFocus;
 $('question-care').value=state.care||'time';
 $('question-thread').hidden=!carried||!['passage','layers','model'].includes(state.route);
 const threadKey=reading.question+'|'+state.route;if(threadKey!==questionThreadKey){questionThreadKey=threadKey;$('question-thread').open=false;}
 setText('question-thread-label',reading.label+' / '+reading.question);setText('question-thread-text',reading.question);setText('question-thread-reading',reading[state.route]||'');setText('question-thread-lens',reading.lens);setText('question-thread-ref',reading.lens_ref);
 for(const key of ['question','returning','encountered','limit'])setText('ending-question-'+key,reading[key]);
 exhibitionReturn.render(state,reading,A);
 setText('ending-care-reading',reading.care.text+' '+reading.care.outside);for(const key of ['water','work','time'])$('care-'+key).setAttribute('aria-pressed',String((state.care||'time')===key));
 if($('visitor-response').value!==state.response)$('visitor-response').value=state.response;
 for(const key of ['energy','labour','residue']){$('question-'+key).setAttribute('aria-pressed',String(state.questionFocus===key));$('question-focus-'+key).setAttribute('aria-pressed',String(state.questionFocus===key));}
}
// the path of the visit, from the question carried in to what was found; each step says where it can be changed.
function renderVisitPath(){const host=$('ending-path');if(!host)return;const v=score.record(state),places=(v.atlas_places||[]).map(id=>A.records.find(p=>p.id===id)?.name).filter(Boolean),F=window.GG_FIELD;
 const steps=[['You began with',v.visitor_question||'no question yet','carried from the start · revise it in Edit map'],
  ['You connected',places.length?places.join(' → '):'no places','plate 05 · add or remove places on the map'],
  ['You wrote',v.visitor_relation||'no relation','plate 05'],
  ['You expected',v.visitor_expectation==='simulation'?'the simulation to forecast better':v.visitor_expectation==='persistence'?'the 2006 map to forecast better':'no expectation','plate 09'],
  ['The field test found','the 2006 map was closer in 2008 ('+F.overlap.persistence['2008'].toFixed(2)+' against '+F.overlap.calibrated[F.years.indexOf(2008)].toFixed(2)+'); level in 2010','plate 10'],
  ['The account','106,000 t stored and 658,000 t emitted on the platform, 2023: stored is not avoided','plate 11'],
  ['Read with','Barad (the apparatus), Lefebvre (conceived space), Haraway (situated knowledge; staying with the trouble)','the theory notes on plates 08–11']];
 host.replaceChildren(...steps.map(([k,val,where])=>{const li=document.createElement('li'),b=document.createElement('b'),sp=document.createElement('span'),sm=document.createElement('small');b.textContent=k;sp.textContent=val;sm.textContent=where;li.append(b,sp,sm);return li;}));}
function renderEndingPreview(){
 const visible=state.route==='ending';if(visible)renderVisitPath();$('ending-preview').hidden=!visible;
 if(!visible||!cartography)return;
 const visit=visitRecord(),key=JSON.stringify([visit.model_family,visit.last_supported_spatial_seconds,visit.atlas_places,visit.visitor_question,visit.attention,visit.inspected_target,visit.encountered_limits,visit.visitor_response,visit.visitor_relation,visit.care,window.innerWidth,window.innerHeight,cartography.options]);
 if(key!==endingPreviewKey){endingPreviewKey=key;cartography.preview($('ending-preview-canvas'),{family:visit.model_family,time:visit.last_supported_spatial_seconds??visit.last_supported_model_seconds});}
}
function updateCameraTools(){
 for(const key of ['top','left','bottom','transform'])$('camera-tools').style[key]='';
 const active=storageCameraView(window.innerWidth,state.route),surface=$('work-art-slot');
 surface.setAttribute('data-storage-interactive',String(active));surface.setAttribute('data-storage-mode',storageGestureMode);
 const atlasTouch=window.innerWidth<1000&&state.route==='atlas';
 surface.setAttribute('data-atlas-interactive',String(atlasTouch));
 surface.setAttribute('aria-hidden',String(!active&&!atlasTouch));surface.setAttribute('tabindex',active||atlasTouch?'0':'-1');
 surface.setAttribute('aria-label',atlasTouch?'Interactive archival globe. Tap a light to choose a place. Drag to turn; pinch to zoom. Enter opens the searchable list.':'Interactive 3D storage scene. Arrow keys turn or move the view; plus and minus zoom; Home resets.');
 surface.setAttribute('aria-describedby',atlasTouch?'atlas-gesture-note':'storage-gesture-note');
 const modelCamera=state.route==='model'&&state.score.committed&&state.modelView==='spatial';$('storage-view-tools').hidden=!active&&!modelCamera;field?.setMode?.(storageGestureMode);$('field-canvas').setAttribute('aria-label','Model target field. Drag to '+storageGestureMode+'. Arrow keys '+(storageGestureMode==='move'?'pan':'orbit')+'; plus and minus zoom; Home fits. Inspect reads any exact target.');$('gesture-help').hidden=!active;$('storage-gesture-note').hidden=!active;
 $('storage-gesture-note').setAttribute('data-dismissed',String(storageHintSeen));
 const focusEligible=window.innerWidth<1000&&['atlas','passage','layers','model'].includes(state.route)&&!(state.route==='model'&&(!state.score.committed||state.modelView==='traces'));
 $('image-actions').hidden=!focusEligible&&state.route!=='passage';$('focus-open').hidden=!focusEligible||!!focusView?.active;$('pore-open').hidden=state.route!=='passage';
 $('layer-explore').hidden=window.innerWidth<1000||state.route!=='layers';$('layer-solo').setAttribute('aria-pressed',String(layerSolo));setText('layer-solo',layerSolo?'Show all outlines':'Isolate this outline');$('layer-spread').value=String(layerSpread*100);setText('layer-spread-value',layerSpread.toFixed(2)+'×');
 if(state.route==='layers'){const canvas=$('reference-plan'),layer=R.layers[state.score.layer],c=canvas.getContext('2d');const plan=c?paintReferencePlan(c,R,state.score.layer,canvas.width,canvas.height):null;canvas.setAttribute('aria-label',layer.id+' in plan at representative mean depth '+layer.mean_depth_m_bsl.toFixed(1)+' metres below sea level. Faint outlines provide the other eight footprints.');setText('reference-plan-caption',layer.id+' / '+layer.rings.length+' '+(layer.rings.length===1?'ring':'rings')+' / '+(plan?.display_rotation_radians?'rotated ':'')+'reference-local plan');}
 for(const layer of R.layers){const b=$('outline-'+layer.id.slice(1));b.setAttribute('aria-pressed',String(layer.id===R.layers[state.score.layer].id));b.setAttribute('title',layer.id+' / '+layer.mean_depth_m_bsl.toFixed(1)+' m below sea level');}
 const modelAccount=state.reading==='error'?'Difference: ML − computed':state.reading==='reference'?'Simpler estimate':state.boundary===0?'ML estimate':state.boundary===1?'Computed targets':'Computed and ML';
 $('focus-dialog').setAttribute('data-route',state.route);setText('focus-context',state.route==='model'?score.family(state).id+' / '+state.score.t/3600+' model h / '+modelAccount:state.route==='passage'?'Authored passage / '+Math.round(state.score.traceProgress*100)+'%':state.route==='layers'?'Interpreted outlines / depth display ×9':'Your archival places');
 for(const mode of ['rotate','move'])$('storage-'+mode).setAttribute('aria-pressed',String(storageGestureMode===mode));
 setText('storage-gesture-note',window.innerWidth>=1000?(storageGestureMode==='move'?'Drag to move · wheel to zoom · Reset view to fit':'Drag to rotate 360° · wheel to zoom · passage slider controls the descent'):(storageGestureMode==='move'?'Drag to move. Pinch to zoom. Use the circular arrows to turn.':'Drag to rotate. Pinch to zoom; two fingers to move.'));
 controlLabel($('view-fit'),active?'Reset the 3D storage view':'Fit the 3D view',active?'Reset view':'Fit view');
 engine?.setStorageMode?.(storageGestureMode);
}
function scalarCaption(p){return p.family+' / '+p.role+' / '+(p.t/3600)+' model h / scalar sample\n'+p.label+': '+prettyValue(p.value);}
function previewScalar(p,event){if(window.innerWidth<1000)return;if(!p){imagePreview?.hide();return;}imagePreview?.show(p.family+' · '+p.t/3600+' model h',p.label+': '+prettyValue(p.value)+'\nExact scalar sample. Click to keep this reading.',event);}
function pinScalar(p){tracePin={family:p.family,role:p.role,t:p.t,key:p.key,label:p.label,value:p.value,scope:'SCALAR_READING_ONLY_NOT_A_SPATIAL_FRAME'};setText('trace-picked',scalarCaption(p));say(scalarCaption(p));}
function previewImage(hit,event){
 atlasAnalysis.highlightPlace(hit?.kind==='atlas'?hit.id:null);atlasInterface.highlightPlace(hit?.kind==='atlas'?hit.id:null);
 if(!hit){imagePreview?.hide();return;}
 if(hit.kind==='atlas'){const p=A.records.find(p=>p.id===hit.id);if(p)imagePreview?.show(p.name,p.country+' / source label '+p.reported+'\nClick to add this place to your relation.',event);}
 else if(hit.kind==='layer'){const p=R.layers[hit.index];imagePreview?.show(p.id+' · '+p.mean_depth_m_bsl.toFixed(1)+' m','Interpreted outline / mean depth below sea level\nClick to select. Spacing is a drawing choice.',event);}
 else if(hit.kind==='trace')previewScalar(hit,event);
}
function previewPoint(hit,event){
 const sample=score.spatial(state);if(!hit||state.route!=='model'||state.modelView!=='spatial'||!sample.available){imagePreview?.hide();return;}
 const p=S.targetReadout(D,sample.frame,hit.id);imagePreview?.show('Preview / target '+hit.id+' · model layer '+p.model_layer,'Computed  '+prettyValue(p.computed.value)+'\nML  '+prettyValue(p.learned.value)+'\nML − computed  '+prettyValue(p.signed_error)+'\n'+sample.frame.t/3600+' model h · click to keep',event);
}

function openPlaces(opener=$('places-open'),ids=null,title=null){
 placeCandidates=ids;placeCandidateTitle=title;listPage=0;$('place-search').value='';$('place-group').value='all';
 renderPlaces();openDialog('places-dialog',opener);
}
function renderPlaces(){
 const query=$('place-search').value.trim().toLocaleLowerCase(),group=$('place-group').value||'all';
 const source=placeCandidates?placeCandidates.map(id=>A.records.find(p=>p.id===id)).filter(Boolean):A.records;
 const list=source.filter(p=>(group==='all'||p.archive_group===group)&&(!query||(p.name+' '+p.country).toLocaleLowerCase().includes(query)));
 const size=5,pages=Math.max(1,Math.ceil(list.length/size));listPage=Math.min(listPage,pages-1);
 setText('places-title',placeCandidates?(placeCandidateTitle||'Places near your touch.'):'Connect archival places.');
 $('places-browse-all').hidden=!placeCandidates;
 const count=state.score.thread.length;$('places-undo').disabled=count===0;
 setText('places-selection',count===0?'Choose a first place, then a second.':count===1?'1 place kept. Choose another to draw a relation.':count+' places kept · '+(count-1)+' composed '+(count===2?'relation':'relations')+'.');
 setText('places-skip',count?'Continue with one place':'Continue without a relation');$('places-skip').hidden=window.innerWidth>=1000||state.route!=='atlas'||count>=2;
 setText('places-done',count>1?'See your relation →':'Return to the globe');
 // Keep the actual focused row and its scroll position while a place is kept or
 // removed. Replacing it after every tap used to leave keyboard focus on body.
 const host=$('place-list'),existing=new Map([...host.children].map(b=>[b.getAttribute('data-place-id'),b]));
 const buttons=list.slice(listPage*size,(listPage+1)*size).map(p=>{
  let b=existing.get(p.id);
  if(!b){
   b=document.createElement('button');b.type='button';b.setAttribute('data-place-id',p.id);
   const first=document.createElement('span'),name=document.createElement('span'),detail=document.createElement('small'),mark=document.createElement('span');
   name.textContent=p.name;detail.textContent=p.country+' / '+p.archive_technology+' / archive '+p.reported;first.append(name,detail);mark.className='place-choice-mark';first.className='place-choice-copy';b.append(first,mark);
   b.addEventListener('click',()=>{
    const kept=state.score.thread.includes(p.id);
    if(!kept&&state.score.thread.length>=8){setText('places-selection','Eight places kept. Remove a kept place to make room for another.');return;}
    if(act({type:kept?'remove-place':'select',id:p.id})){
     if(!kept)engine?.focusSite?.(p.id);
     renderPlaces();
    }
   });
  }
  const ordinal=state.score.thread.indexOf(p.id)+1,kept=ordinal>0,colour=kept?atlasPlaces(state.score.thread,A)[ordinal-1].colour:'';
  b.setAttribute('aria-label',p.name+', '+p.country+', source label '+p.reported+(kept?'. Kept as place '+ordinal+'. Activate to remove.':'. Activate to keep.'));
  b.setAttribute('aria-pressed',String(kept));b.style.borderLeftColor=colour;b.children[1].style.color=colour;b.children[1].textContent=kept?ordinal+' · Remove':'＋';return b;
 });
 if(!buttons.length){const p=document.createElement('p');p.textContent='No archival entry matches that reading.';host.replaceChildren(p);}
 else if(buttons.length!==host.children.length||buttons.some((b,i)=>b!==host.children[i]))host.replaceChildren(...buttons);
 setText('places-page',list.length+' '+(list.length===1?'record':'records')+' · '+(listPage+1)+' / '+pages);$('places-previous').disabled=listPage===0;$('places-next').disabled=listPage===pages-1;
}
// a place's record: the archive's own facts, what can be derived from them, and questions to carry into the relation.
const PLACE_PROMPTS=[['lefebvre','Who made this place, and for whom?'],['parikka','What minerals, energy and work does it depend on?'],['barad','What can be observed here, and by whom?'],['nixon','What harm here could be slow and out of sight?'],['haraway','Who stays with it after it closes?']];
function recordAccount(){
 const p=A.records.find(p=>p.id===state.score.selected),body=document.createElement('div');body.className='record-account';
 const status={'reported-operational':'Listed as operational','reported-planned':'Listed as planned',historical:'Historical entry',trial:'Trial'}[p.archive_status]||'Archive entry';
 const s=A.records.find(r=>/sleipner/i.test(r.name)),rad=Math.PI/180,km=s&&s.id!==p.id?Math.round(6371*2*Math.asin(Math.sqrt(Math.sin((p.lat-s.lat)*rad/2)**2+Math.cos(p.lat*rad)*Math.cos(s.lat*rad)*Math.sin((p.lon-s.lon)*rad/2)**2))):0;
 const same=A.records.filter(r=>r.country===p.country).length,kind=A.records.filter(r=>r.archive_group===p.archive_group).length;
 const lead=document.createElement('p');lead.textContent=A.curated?.[p.id]?.description||p.archive_description||'An archival place in the artist’s research index.';body.append(lead);
 const dl=document.createElement('dl');dl.className='record-facts';
 for(const [k,v,tip] of [['Country',p.country+(p.region?' · '+p.region:''),''],['What it is',p.archive_technology,'As the source archive describes it.'],['Archive section',(ARCHIVE_SECTIONS[p.archive_group]||p.archive_group)+' · '+kind+' of 54 records',''],['Status in the source',status+' ('+p.reported+')','The date of the source entry. Its present operation has not been verified here unless the description says so.'],['Distance from Sleipner',km?km.toLocaleString('en-GB')+' km, great circle':'this is Sleipner','Computed from the approximate coordinates.'],['Records in '+p.country,String(same),''],['Location precision',p.coordinate_precision==='representative'?'approximate: a representative point':p.coordinate_precision||'approximate','The marker does not trace a well, a storage footprint or an impact zone.']]){
  const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;if(tip)dd.title=tip;dl.append(dt,dd);}
 body.append(dl);
 const h=document.createElement('p');h.className='record-prompts-title';h.textContent='Carry this place into your relation';body.append(h);
 const list=document.createElement('div');list.className='record-prompts';
 for(const [lens,q] of PLACE_PROMPTS){const b=document.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',()=>{if($('read-dialog').open)closeDialog('read-dialog');$('atlas-view-relation')?.click();window.dispatchEvent(new CustomEvent('gg:relation-seed',{detail:{place:p.name,lens}}));requestAnimationFrame(()=>$('relation-writing')?.scrollIntoView({block:'center',behavior:'smooth'}));});list.append(b);}
 body.append(list);
 const link=document.createElement('a');link.href=p.source_url;link.target='_blank';link.rel='noopener';link.textContent='Read the archive source ↗︎';body.append(link);return body;
}
function showRead(topic='work',opener=$('read-work')){readTopic=topic;readPage=0;$('read-topic').value=topic;renderRead();openDialog('read-dialog',opener);requestAnimationFrame(drawTrace);}
function renderRead(){
 if(window.innerWidth<1000)$('read-content').scrollTop=0;
 const scene=sceneAccount(),pages=readTopic==='scene'?[[scene.title.replaceAll('\n',' '),'']]:accounts[readTopic]||[['The selected archival record','']],page=pages[readPage]||pages[0];setText('read-title',readTopic==='record'?A.records.find(p=>p.id===state.score.selected).name:page[0]);
 if(readTopic==='record')$('read-content').replaceChildren(recordAccount());else if(readTopic==='scene'){const a=document.createElement('p'),b=document.createElement('p');a.textContent=scene.body;b.textContent=scene.note||'';$('read-content').replaceChildren(a,b);
  if(state.route==='opening'&&[2,3,4].includes(state.score.chapter)){
   const section=document.createElement('p'),source=document.createElement('p');
   section.textContent='The cuts distinguish sand bodies, finer sediment beds and a sealing formation. Their shapes, textures and thicknesses are authored. They do not reconstruct a surveyed site. Opening the beds separates them for reading; the gaps are not empty cavities underground.';
   source.innerHTML='Geological reading: <a href="https://www.usgs.gov/faqs/what-are-sedimentary-rocks" target="_blank" rel="noopener">USGS: sedimentary bedding</a>; <a href="https://repository.tno.nl/SingleDoc?docId=79724" target="_blank" rel="noopener">Zweigel et al.: Utsira sands and shale interbeds</a>; <a href="https://www.bgs.ac.uk/geological-research/national-geoscience/3d-geological-modelling/" target="_blank" rel="noopener">BGS: constructing a geological model from evidence</a>.';
   $('read-content').append(section,source);
  }
  if(state.route==='opening'&&state.score.chapter===4){const detail=document.createElement('p'),sources=document.createElement('p');detail.textContent=processStep(engineeringStep).title+' '+processStep(engineeringStep).caption;sources.innerHTML='Background: <a href="https://www.equinor.com/news/archive/2019-06-12-sleipner-co2-storage-data" target="_blank" rel="noopener">Sleipner: CO₂ from produced gas</a>; <a href="https://www.bgs.ac.uk/discovering-geology/climate-change/carbon-capture-and-storage/" target="_blank" rel="noopener">BGS: capture, transport and storage</a>; <a href="https://www.bgs.ac.uk/geology-projects/carbon-capture-and-storage/monitoring/" target="_blank" rel="noopener">BGS: monitoring</a>.';$('read-content').append(detail,sources);}
 }else $('read-content').innerHTML=page[1];
 $('trace-chart').hidden=true;$('access-options').hidden=readTopic!=='access';$('reduce-motion').checked=reduced;
 $('read-pagination').hidden=pages.length===1;setText('read-page',(readPage+1)+' / '+pages.length);$('read-previous').disabled=readPage===0;$('read-next').disabled=readPage===pages.length-1;requestAnimationFrame(drawTrace);
}
function drawTrace(){if($('trace-chart').hidden||!$('read-dialog').open)return;const canvas=$('trace-chart'),b=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.round(b.width*d);canvas.height=Math.round(b.height*d);const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);drawScalarTrace(c,b.width,b.height,score.family(state),diagnostics,state.score.t);}
function pinTarget(id){if(act({type:'target',value:id},false)){const sample=score.spatial(state),r=S.targetReadout(D,sample.frame,id);say('Target '+id+', model layer '+r.model_layer+'. Computed '+prettyValue(r.computed.value)+', machine learning '+prettyValue(r.learned.value)+'. This point stays selected as model time changes.');}}
function inspectTarget(id=null){
 $('target-candidates').hidden=true;
 const next=id??state.target??D.positions.positive_union_target_ids[0];$('target-id').value=next;
 if(act({type:'target',value:Number(next)},false)){renderTarget(false);openDialog('target-dialog',$('model-inspect'));}
}
function inspectCandidates(ids){
 inspectTarget(ids[0]);const host=$('target-candidates');host.hidden=false;
 host.replaceChildren(...ids.map(id=>{const b=document.createElement('button'),name=document.createElement('span'),value=document.createElement('small'),r=S.targetReadout(D,score.spatial(state).frame,id);b.type='button';name.textContent='Target '+id+' / model L'+r.model_layer;value.textContent='Δ '+prettyValue(r.signed_error);b.setAttribute('aria-pressed',String(state.target===id));b.append(name,value);b.addEventListener('click',()=>{act({type:'target',value:id},false);$('target-id').value=id;renderTarget(false);for(const node of host.children)node.setAttribute('aria-pressed',String(node===b));});return b;}));
}
function renderTarget(assign=true){
 const id=Number($('target-id').value);if(assign&&!act({type:'target',value:id},false)){setText('target-status','Choose a whole target ID between 1 and 67,968.');return;}
 const sample=score.spatial(state),r=S.targetReadout(D,sample.frame,id);setText('target-context',score.family(state).id+' / '+state.score.t/3600+' h / model layer '+r.model_layer+' / target '+id);
 for(const kind of ['computed','learned','reference'])setText('target-'+kind,number(r[kind].value));setText('target-error',number(r.signed_error));
 setText('target-status',!sample.available?sample.missing_reason:r.computed.missing_reason||'Present zero and unavailable remain distinct.');
}
function openConditions(opener){$('profile').value=state.score.committed?state.score.profile:2;$('rate').value=state.score.committed?state.score.rate:.00005;openDialog('conditions-dialog',opener);}
function requestLimit(kind,opener){
 if(!act({type:kind},false)||!state.score.voidReason)return;
 setText('void-title',kind==='future'?'Beyond the recorded model day.':'This outline cannot give tonnes.');
 setText('void-copy',kind==='future'?'You requested a 48-hour field. Only 0, 6, 12, 18 and 24 model hours were exported. The last supported model time is '+state.score.t/3600+' h. A later image would require additional modelling and evaluation. Carry this limit into your cartography, or return to the recorded field.':'You asked an interpreted footprint for CO₂ tonnes per layer. The image supplies neither gas volume nor the appropriate mass model. No layer mass can be given from this drawing.');
 setText('void-care',careReading(state.care).title+' '+careReading(state.care).outside);setText('void-reason',kind==='future'?'Requested: 48 model h / exported frames: 0–24 h':'Footprint and depth available / mass unavailable');openDialog('void-dialog',opener);
}
function revealEvaluation(){act({type:'reveal-evaluation'},false);$('stage').scrollTop=0;$('evaluation').scrollTop=0;$('result-title').focus({preventScroll:true});}
function saveFile(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');
 a.href=url;a.download=name;a.hidden=true;
 const host=document.activeElement?.closest?.('dialog[open]')||[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
 host?.append(a);a.click();
 setTimeout(()=>{a.remove?.();URL.revokeObjectURL(url);},30000);
}
function readableRecord(){const r=visitRecord(),composition=visitComposition(r,A),places=r.atlas_places.map(id=>A.records.find(p=>p.id===id).name);return['GEOLOGOGRAPHIA: BOUNDARY CONDITIONS','THE TRACE YOU LEAVE','Panagiotis Kalantzis / 2026','','YOUR ATLAS',...(places.length?places:['No places selected.']),(r.visitor_question?'Your kept question: ':'Question to keep: ')+composition.question,'Question origin: '+composition.question_source,'READING AGAINST YOUR QUESTION',r.question_reading.returning,r.question_reading.encountered,r.question_reading.limit,r.visitor_response?'YOUR RESPONSE: '+r.visitor_response:'No visitor response written.','Relations are authored connections, not pipelines or carbon flows.','','YOUR MODEL DAY',r.conditions_committed?r.model_family+' / '+r.model_role+' / '+r.last_supported_model_seconds/3600+' h':'No model day was begun. No model result is assigned.',r.last_supported_spatial_seconds===null?'Spatial answer unavailable: '+r.spatial_missing_reason:'Exact spatial sample: '+r.last_supported_spatial_seconds/3600+' h','Reading: '+r.reading,r.comparison_boundary_fraction===null?'':'Comparison boundary: '+Math.round(r.comparison_boundary_fraction*100)+'% computed.',r.inspected_target?'Inspected target: '+r.inspected_target:'No target inspected.','','THE LIMITS YOU ENCOUNTERED',...(r.encountered_limits.length?r.encountered_limits.map(x=>x.reason):['No unsupported request recorded.']),'','THE RECORDED COMPARISON','Held-out relative L1: ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'%; simpler reference '+(E.metrics.test_L1_baseline*100).toFixed(2)+'%. Lower is better. These are errors against computed targets, not field observations.','','Who inherits what this image leaves unanswered?','','Visitor choices do not change the site, simulation or trained model. Missing is not zero.','The Sleipner Group, Sleipner CO2 Reference Dataset 2019. Adapted material: '+D.source_terms,'Original artistic contributions: Panagiotis Kalantzis. Third-party rights remain applicable.'].filter(x=>x!=='').join('\n');}

on('begin-model-day','click',()=>{if(!state.score.committed){act({type:'begin'});focusHeading();}});
on('thread-review','click',()=>{
 const places=state.score.thread.map(id=>A.records.find(p=>p.id===id));
 $('review-places').replaceChildren(...places.map(p=>{const li=document.createElement('li'),name=document.createElement('span'),country=document.createElement('small');name.textContent=p.name;country.textContent=p.country+' / source label '+p.reported;li.append(name,country);return li;}));
 setText('review-question',state.question||ATTENTION[state.attention]?.question||'Keep a question with this relation.');openDialog('relation-dialog',$('thread-review'));
});
for(const [i,name]of ['separate','transport','inject','monitor'].entries())on('engineering-'+name,'click',()=>selectEngineering(i));
on('engineering-progress','input',()=>selectEngineering($('engineering-progress').value));
on('process-keep','click',()=>{if(engineeringStep===PROCESS_WHOLE_STEP)return;processFocus=processFocus===PROCESS_STEPS[engineeringStep].name?null:PROCESS_STEPS[engineeringStep].name;renderEngineering();say(processFocus?processFocus+' kept as a reading lens for your map.':'Process focus cleared.');});
on('process-pore','click',()=>poreView?.open($('process-pore')));
on('opening-reset','click',()=>engine?.resetOpening?.());
for(const [id,action]of [['opening-left',()=>engine?.turnOpening?.(-.18,0)],['opening-right',()=>engine?.turnOpening?.(.18,0)],['opening-zoom-in',()=>engine?.zoomOpening?.(1.12)],['opening-zoom-out',()=>engine?.zoomOpening?.(1/1.12)]])on(id,'click',action,false);

on('engineering-back','click',()=>selectEngineering(engineeringStep===0?PROCESS_WHOLE_STEP:engineeringStep-1));on('engineering-forward','click',()=>selectEngineering(engineeringStep===PROCESS_WHOLE_STEP?0:engineeringStep+1));on('engineering-whole','click',()=>{beginSound();selectEngineering(PROCESS_WHOLE_STEP);say('The whole process: four stages together.');});
bindProcessSwipe($('engineering-carousel'),()=>engineeringStep===PROCESS_WHOLE_STEP?-1:engineeringStep,step=>{beginSound();selectEngineering(step);});
bindProcessSwipe($('engineering-stage-controls'),()=>engineeringStep===PROCESS_WHOLE_STEP?-1:engineeringStep,step=>{beginSound();selectEngineering(step);});
for(const [id,value]of [['section-closed',0],['section-open',1]])on(id,'click',()=>{sectionExposure=value;renderOpeningStudy();});
on('hidden-reveal','input',()=>{openingReveal=Number($('hidden-reveal').value)/100;renderOpeningStudy();});
on('inheritance-withdrawal','input',()=>{inheritanceWithdrawal=Number($('inheritance-withdrawal').value)/100;renderOpeningStudy();});
// four moments of the imagined closure.
for(const [id,value]of [['inheritance-present',CLOSURE_VALUES[0]],['inheritance-sealed',CLOSURE_VALUES[1]],['inheritance-watched',CLOSURE_VALUES[2]],['inheritance-absent',CLOSURE_VALUES[3]]])on(id,'click',()=>{inheritanceWithdrawal=value;renderOpeningStudy();});
for(const [id,value]of [['descent-surface',0],['descent-well',.45],['descent-pores',1]])on(id,'click',()=>act({type:'trace',value}));
for(const mode of ['rotate','move'])on('storage-'+mode,'click',()=>{
 if(!storageCameraView(window.innerWidth,state.route)&&!(state.route==='model'&&state.score.committed&&state.modelView==='spatial'))return;storageGestureMode=mode;updateCameraTools();
 say(mode==='move'?'Move selected. Drag the image to move it.':'Rotate selected. Drag the image to turn it.');
});
on('work-art-slot','pointerdown',()=>{if(storageCameraView(window.innerWidth,state.route))beginSound();},false);
on('home','click',e=>{e.preventDefault();go('opening');});
on('next','click',()=>{if(window.innerWidth<1000&&state.route==='atlas'&&state.score.thread.length<2){openPlaces($('next'));return;}if(state.route==='ending'){if(state.endingPage!=='epilogue'){makeCartography($('next'));return;}act({type:'next'});focusHeading();return;}if(state.route==='evaluation'){act({type:'next'});focusHeading();}else{const before=state.route+'|'+state.score.chapter;if(state.route==='opening'&&state.score.chapter===OPENING_ORDER.at(-1))go('atlas');else if(state.route==='passage'){if(state.score.traceProgress<1)playDescent();else go('layers');}else act({type:'next'});if(before!==state.route+'|'+state.score.chapter)focusHeading();}});
for(const key of ['water','work','time'])on('care-'+key,'click',()=>act({type:'care',value:key}));

on('ending-critical','click',()=>showRead('critical',$('ending-critical')));
on('ending-preview','click',()=>makeCartography($('ending-preview')));
on('ending-preview','keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();makeCartography($('ending-preview'));}});
on('restart-opening','click',()=>{act({type:'restart'});focusHeading();});
// the epilogue closes the visit.
on('epilogue-map','click',()=>{act({type:'previous'});focusHeading();});on('epilogue-restart','click',()=>{act({type:'restart'});focusHeading();});
on('previous','click',()=>{if(state.route==='atlas'){go('opening');for(let i=0;i<4;i++)state=score.reduce(state,{type:'next'});render();}else act({type:'previous'});focusHeading();});
on('motion','click',()=>{reduced=!reduced;motionPreference=reduced;render();},false);
on('scene-read','click',()=>showRead('scene',$('scene-read')));
for(const id of ['question-open','atlas-question-change','question-thread-change'])on(id,'click',()=>openDialog('question-dialog',$(id)));
on('question-care','change',()=>act({type:'care',value:$('question-care').value},false),false);
on('question-skip','click',()=>closeDialog('question-dialog'));
on('atlas-drift','click',()=>{atlasMotionWanted=!atlasMotionWanted;render();},false);
for(const focus of ['energy','labour','residue'])on('question-focus-'+focus,'click',()=>act({type:'question-focus',value:focus},false));
on('atlas-home-view','click',()=>engine?.focusSite?.(A.records.find(p=>/sleipner/i.test(p.name)).id));
on('question-done','click',()=>closeDialog('question-dialog'));
on('visitor-response','input',()=>act({type:'response',value:$('visitor-response').value},false),false);
for(const value of ['energy','labour','residue'])on('question-'+value,'click',()=>{act({type:'question',value:ATTENTION[value].question,source:'VISITOR_KEPT_CURATORIAL_PROMPT',focus:value});closeDialog('question-dialog');});
on('index-open','click',()=>openDialog('index-dialog',$('index-open')));
on('progress-index','click',()=>openDialog('index-dialog',$('progress-index')));
on('focus-open','click',()=>focusView?.open(state.route,$('focus-open')));
on('pore-open','click',()=>poreView?.open($('pore-open')));
on('gesture-help','click',()=>{storageHintSeen=false;$('storage-gesture-note').setAttribute('data-dismissed','false');},false);

on('presentation-mode','click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();closeDialog('index-dialog');}catch{say('Presentation mode is unavailable in this browser. The framed artwork remains available.');}});
$('offline-copy').hidden=document.documentElement.dataset.offlineEdition==='true';
for(const route of ['opening','atlas','passage','model'])on('go-'+route,'click',()=>{closeDialog('index-dialog');go(route);});
for(const [id,route]of [['passage-follow','passage'],['passage-layers','layers'],['passage-model','model']])on(id,'click',()=>go(route));
for(const button of document.querySelectorAll('[data-close]'))button.addEventListener('click',()=>closeDialog(button.getAttribute('data-close')));
for(const id of ['index-dialog','places-dialog','conditions-dialog','target-dialog','read-dialog','question-dialog','relation-dialog'])$(id).addEventListener('cancel',()=>{setTimeout(()=>dialogOpeners.get(id)?.focus({preventScroll:true}),0);});
on('places-open','click',()=>openPlaces());
on('places-browse-all','click',()=>{placeCandidates=null;listPage=0;renderPlaces();$('place-search').focus({preventScroll:true});});
on('places-done','click',()=>closeDialog('places-dialog'));
on('places-skip','click',()=>{closeDialog('places-dialog');act({type:'next'});focusHeading();});
on('places-undo','click',()=>{act({type:'undo'});renderPlaces();if($('places-undo').disabled)$('places-done').focus({preventScroll:true});});
for(const id of ['place-search','place-group'])on(id,id==='place-search'?'input':'change',()=>{listPage=0;renderPlaces();},false);
for(const [id,delta]of [['places-previous',-1],['places-next',1]])on(id,'click',()=>{listPage=Math.max(0,listPage+delta);renderPlaces();$('place-list').scrollTop=0;$('place-list').querySelector('button')?.focus({preventScroll:true});});
on('thread-undo','click',()=>act({type:'undo'}));
for(const key of ['energy','labour','residue'])on('attention-'+key,'click',()=>act({type:'attention',value:key}));
on('relation-question','input',()=>act({type:'question',value:$('relation-question').value},false));
for(const [id,delta]of [['descent-back',-.25],['descent-forward',.25]])on(id,'click',()=>act({type:'trace',value:Math.max(0,Math.min(1,state.score.traceProgress+delta))}));
on('descent','input',()=>act({type:'trace',value:Number($('descent').value)/100},false));
on('depth','input',()=>act({type:'layer',value:depthOrder[Number($('depth').value)]}));on('layer-fit','click',()=>engine?.focusLayer(state.score.layer));
for(const [id,delta]of [['layer-shallower',-1],['layer-deeper',1]])on(id,'click',()=>act({type:'layer',value:depthOrder[Math.max(0,Math.min(8,depthOrder.indexOf(state.score.layer)+delta))]}));
on('mass-request','click',()=>{const b=$('mass-request'),open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));$('mass-answer').hidden=!open;});
for(const k of ['reveal','error','reference'])on('reading-'+k,'click',()=>act({type:'reading',value:k}));
on('reading-traces','click',()=>act({type:'model-view',value:'traces'}));for(const k of ['mean','peak','error'])on('metric-'+k,'click',()=>act({type:'metric',value:k}));
on('boundary','input',()=>act({type:'boundary',value:Number($('boundary').value)/100},false));on('model-time','input',()=>act({type:'time',value:S.TIMES[Number($('model-time').value)]}));
on('conditions-open','click',()=>openConditions($('conditions-open')));on('model-change','click',()=>openConditions($('model-change')));
on('conditions-form','submit',e=>{e.preventDefault();if(act({type:'conditions',profile:Number($('profile').value),rate:Number($('rate').value)})){closeDialog('conditions-dialog');$('scene-title').focus();}});
on('model-inspect','click',()=>inspectTarget());
on('clear-selection','click',()=>act({type:'clear-target'}));
on('model-layer-view','change',()=>{const layer=Number($('model-layer-view').value);if(Number.isInteger(layer)&&layer>=0&&layer<=9){desktopModelLayer=mobileModelLayer=layer;render();}},false);
on('mobile-model-layer','change',()=>{const layer=Number($('mobile-model-layer').value);if(Number.isInteger(layer)&&layer>=0&&layer<=9){desktopModelLayer=mobileModelLayer=layer;render();}},false);
for(const policy of ['value','nonzero'])on('points-'+policy,'click',()=>{desktopPointPolicy=policy;render();},false);
on('atlas-below-toggle','click',()=>{stratumOn=!stratumOn;if(engine){engine.stratumVisible=stratumOn;engine.dirty=true;}$('atlas-below-toggle').setAttribute('aria-pressed',String(stratumOn));say(stratumOn?'The drawn landscape below the surface is shown.':'The drawn landscape below the surface is hidden.');},false);
for(const value of ['apart','together'])on('layout-'+value,'click',()=>{fieldLayout=value;render();say(value==='apart'?'The nine model layers are drawn apart. Only the spacing between them is added.':'The nine model layers are drawn together.');},false);
for(const layer of R.layers)on('outline-'+layer.id.slice(1),'click',()=>{act({type:'layer',value:R.layers.indexOf(layer)});engine?.focusLayer?.(state.score.layer);});
on('layer-solo','click',()=>{layerSolo=!layerSolo;render();},false);
on('layer-spread','input',()=>{const value=Number($('layer-spread').value)/100;if(Number.isFinite(value)&&value>=1&&value<=1.8){layerSpread=value;render();engine?.fit?.();}},false);
for(const mode of ['flat','space'])on('trace-'+mode+'-view','click',()=>{if(window.innerWidth>=1000)desktopTracePresentation=mode;else mobileTracePresentation=mode;render();},false);
for(const scope of ['all','selected'])on('trace-scope-'+scope,'click',()=>{traceScope=scope;render();},false);
on('find-difference','click',()=>{guideDifference();});
for(const hour of [0,6,12,18,24])on('time-'+hour,'click',()=>act({type:'time',value:hour*3600}));
for(const [id,value]of [['wipe-model',1],['wipe-split',.5],['wipe-ml',0]])on(id,'click',()=>act({type:'boundary',value},false));
let wipeDragging=false;
const moveWipe=e=>{const b=$('field-view').getBoundingClientRect();if(b.width)act({type:'boundary',value:Math.max(0,Math.min(1,(e.clientX-b.left)/b.width))},false);};
on('wipe-handle','pointerdown',e=>{e.preventDefault();wipeDragging=true;$('wipe-handle').setPointerCapture?.(e.pointerId);moveWipe(e);});
on('wipe-handle','pointermove',e=>{if(wipeDragging)moveWipe(e);},false);
for(const event of ['pointerup','pointercancel'])on('wipe-handle',event,()=>{wipeDragging=false;},false);
on('wipe-handle','keydown',e=>{if(hasNavigationModifier(e))return;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();act({type:'boundary',value:e.key==='Home'?0:e.key==='End'?1:Math.max(0,Math.min(1,state.boundary+(e.key==='ArrowLeft'?-.05:.05)))},false);}},false);on('target-read','click',()=>renderTarget());
for(const [id,delta]of [['target-previous',-1],['target-next',1]])on(id,'click',()=>{const ids=D.positions.positive_union_target_ids,i=ids.indexOf(Number($('target-id').value));$('target-id').value=ids[Math.max(0,Math.min(ids.length-1,i+delta))];renderTarget();});
on('model-evidence','click',()=>{showRead('methods',$('model-evidence'));readPage=2;renderRead();});
const fieldCamera=()=>state.route==='model'&&state.modelView!=='traces';
for(const [id,dx]of [['turn-left',-.22],['turn-right',.22]])on(id,'click',()=>fieldCamera()?field?.orbit(dx):engine?.orbit(dx,0));
on('view-plan','click',()=>{if(fieldCamera())field?.plan();else act({type:'projection',value:'plan'});});on('view-fit','click',()=>{if(fieldCamera())field?.fit();else{act({type:'projection',value:'cloud'},false);engine?.fit();}});
on('zoom-in','click',()=>fieldCamera()?field?.zoom(1.2):engine?.zoom(1.2));on('zoom-out','click',()=>fieldCamera()?field?.zoom(1/1.2):engine?.zoom(1/1.2));
on('sound','click',()=>{soundStarted=true;void sound(!soundWanted);},false);
on('read-work','click',()=>showRead('ideas',$('read-work')));on('place-evidence','click',()=>showRead('record',$('place-evidence')));
on('read-topic','change',()=>{readTopic=$('read-topic').value;readPage=0;renderRead();},false);on('read-previous','click',()=>{readPage--;renderRead();});on('read-next','click',()=>{readPage++;renderRead();});
on('reduce-motion','change',()=>{reduced=$('reduce-motion').checked;motionPreference=reduced;render();},false);on('volume','input',()=>window.GG_SOUND.volume(Number($('volume').value)/100),false);
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(motionPreference===null){reduced=e.matches;render();}});
for(const kind of ['simulation','persistence'])on('wager-'+kind,'click',()=>{act({type:'guess',value:kind},false);say('Your expectation: '+(kind==='simulation'?'the calibrated simulation.':'the 2006 survey, unchanged.'));});
on('surveys-play','click',()=>play('surveys-play',surveysView,window.GG_FIELD.years));on('ground-play','click',()=>play('ground-play',groundView,window.GG_FIELD.yearly.years));
on('ground-year','input',()=>groundView?.setYear(Number($('ground-year').value)));
on('ground-co2','click',()=>groundView?.set('showCO2',!groundView.showCO2));on('ground-change','click',()=>groundView?.set('showChange',!groundView.showChange));on('ground-zoom-in','click',()=>groundView?.zoomBy(1.2));on('ground-zoom-out','click',()=>groundView?.zoomBy(1/1.2));on('ground-reset','click',()=>groundView?.resetView());
on('ground-benchmark','click',()=>groundView?.set('surface','benchmark'));on('ground-calibrated','click',()=>groundView?.set('surface','calibrated'));on('ground-survey','click',()=>groundView?.set('showSurvey',!groundView.showSurvey));
for(const b of document.querySelectorAll('.l9-void-years button[data-void]'))b.addEventListener('click',()=>{beginSound();laterSurvey(Number(b.dataset.void),b);});
on('void-return','click',()=>{act({type:'return'},false);closeDialog('void-dialog');});on('void-ending','click',()=>{$('void-dialog').close();act({type:'return'},false);go('ending');makeCartography($('ending-map'));});on('void-mute','click',()=>void sound(false),false);
$('void-dialog').addEventListener('cancel',e=>{e.preventDefault();act({type:'return'},false);closeDialog('void-dialog');});
on('keep-trace','click',()=>{saveFile('GeoLogoGraphia_my_trace.txt',readableRecord(),'text/plain;charset=utf-8');say('Your trace was downloaded.');});
on('keep-evidence','click',()=>{saveFile('GeoLogoGraphia_performed_evidence.json',JSON.stringify(visitRecord(),null,2),'application/json');say('Your evidence record was downloaded.');});
function makeCartography(opener){
 mapMade=true;const f=state.score.committed?score.family(state).id:null;
 cartography?.open({family:f,time:state.score.committed?state.score.t:null,opener});
}
for(const id of ['model-map','ending-map'])on(id,'click',()=>makeCartography($(id)));
on('index-map','click',()=>{closeDialog('index-dialog');makeCartography($('index-open'));});
on('map-return-atlas','click',()=>{cartography?.close();act({type:'route',value:'atlas'});});
on('map-close','click',()=>{cartography?.close();renderEndingPreview();});
$('cartography-dialog').addEventListener('cancel',e=>{e.preventDefault();cartography?.close();renderEndingPreview();});
// closing the map at the end of the visit leads to the epilogue, not back to the same page.
const finishVisit=()=>{if(state.route==='ending'&&state.endingPage!=='epilogue'&&mapMade){act({type:'next'});focusHeading();}};
on('map-close','click',finishVisit);$('cartography-dialog').addEventListener('cancel',finishVisit);
document.addEventListener('visibilitychange',()=>{if(document.hidden){audioEpoch++;window.GG_SOUND.suspend();soundWanted=false;updateSound();}});
function visibleHeight(){const height=window.visualViewport?.height||window.innerHeight;document.documentElement.style?.setProperty?.('--visible-height',height+'px');}
visibleHeight();window.visualViewport?.addEventListener('resize',visibleHeight);
window.addEventListener('resize',()=>{visibleHeight();});
window.addEventListener('resize',()=>{render();if($('places-dialog').open)renderPlaces();drawTrace();});
document.addEventListener('keydown',e=>{if(e.defaultPrevented||hasNavigationModifier(e)||document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;if(document.activeElement===$('field-canvas'))return;if(state.route==='opening'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();$(e.key==='ArrowRight'?'next':'previous').click();}});

try{engine=new GalleryEngine($('world-gl'),$('world-fallback'),id=>act({type:'select',id}),i=>{if(state.route!=='passage')go('layers');act({type:'layer',value:i});},progress=>{beginSound();act({type:'trace',value:progress},false);});}catch(e){initializationFailure('scene',e);say('The 3D image is unavailable. All scene controls, evidence and text remain available.');}
try{field=new GalleryField($('field-canvas'),id=>pinTarget(id));}catch(e){initializationFailure('field',e);setText('field-empty','Canvas rendering is unavailable. Inspect and Traces & evidence retain the numerical readings.');}
imagePreview=new ImagePreview();if(field){field.onHover=previewPoint;field.onCandidates=inspectCandidates;}if(engine){engine.onHover=previewImage;engine.onScalarPick=pinScalar;engine.onAtlasCandidates=ids=>openPlaces($('work-art-slot'),ids);engine.onAtlasBrowse=()=>openPlaces($('work-art-slot'));}
try{traceReader=new TraceReader({M,data:diagnostics,families:modelFamilies,onPreview:previewScalar,onPin:pinScalar});}catch(e){initializationFailure('traces',e);say('The flat chart is unavailable. The 3D traces and source readings remain available.');desktopTracePresentation='space';mobileTracePresentation='space';}
engine&&(engine.onViewInteraction=()=>{storageHintSeen=true;$('storage-gesture-note').setAttribute('data-dismissed','true');});
try{focusView=new FocusView({beforeLayout:active=>engine?.setFocusViewport?.(active),afterLayout:()=>{engine?.resize?.();if(field)field.dirty=true;updateCameraTools();}});poreView=new PoreView();
 // the pore readings name the matter literally (the view's own module is unchanged).
 const poreSelect=poreView.select.bind(poreView);poreView.select=feature=>{poreSelect(feature);if(PORE_READINGS[feature])setText('pore-selection',PORE_READINGS[feature]);};}catch(e){initializationFailure('expanded-view',e);say('The expanded view is unavailable. The main scene remains available.');}
try{cartography=new CartographyComposer({D,R,S,E,A,getVisit:()=>visitRecord(),save:saveFile,onSelectPlace:id=>act({type:'select',id}),onUndoPlace:()=>act({type:'undo'}),choosePlaces:()=>openPlaces($('map-choose-place')),restorePlaces:ids=>{if(!state.score.thread.length)for(const id of ids)act({type:'select',id},false);}});}catch(e){initializationFailure('cartography',e);$('map-status').textContent='Cartographic rendering unavailable: '+e.message;}
// drag the globe on the map to turn it in three dimensions; double-click returns it to Sleipner.
{const reader=$('map-reading-canvas');let turning=null,queued=false;
 const repaint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;cartography?.render?.();});};
 const onGlobe=e=>{const d=cartography?.finalSurface?.layout?.disc;if(!d||!cartography.artworkReading?.())return null;const b=reader.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;return Math.hypot(x-d.cx,y-d.cy)<=d.r?{d,b}:null;};
 reader?.addEventListener('pointerdown',e=>{const g=onGlobe(e);if(!g)return;turning={x:e.clientX,y:e.clientY,view:horizonGlobe(),r:g.d.r};reader.style.cursor='grabbing';},true);
 window.addEventListener('pointermove',e=>{if(!turning)return;const k=90/Math.max(40,turning.r);setHorizonGlobe({lon:turning.view.lon-(e.clientX-turning.x)*k,lat:turning.view.lat+(e.clientY-turning.y)*k});repaint();});
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{if(turning)reader.style.cursor='';turning=null;});
 reader?.addEventListener('dblclick',e=>{if(!onGlobe(e))return;resetHorizonGlobe();repaint();},true);
 reader?.setAttribute('title','Drag the globe to turn it; double-click to return to Sleipner.');}
// every part of the sheet explains itself under the pointer.
{const reader=$('map-reading-canvas'),tip=$('map-tip');
 const TIPS={
  disc:['01 · The world from Sleipner','The archive’s places on a globe. Your kept places are numbered; your relations are the curves. Faint marks are on the far side. Drag to turn it; double-click to return to Sleipner.'],
  inscription:['Your question','The question you carried from the start of the visit. Revise it in Edit map.'],
  relation:['Your relation','What you wrote about how the kept places are connected.'],
  layers:['02 · Nine interpreted outlines','Where the CO₂ had spread by 2010, at nine depths from 802 to 1,034 m below sea level (Sleipner 2019 Benchmark Model, Equinor 2020). Drag sideways to turn the stack, up or down to open it. Click an outline or its label to make it your reading.'],
  model:['03 · Layer 9 in plan','The year you chose. Green: the seismic footprint. White line: the calibrated simulation. Amber dashed: the 2006 map, kept unchanged. Change the year in Edit map.'],
  ladder:['Overlap by year','Shared area divided by combined area; 1 is a perfect match. In 2008 the simulation scored 0.49 and the 2006 map 0.69; in 2010, 0.47 and 0.48.'],
  multiples:['04 · Three accounts of one year','What the echoes recorded, what the simulation computed, what the last map assumed. None of them is the ground.'],
  caption:['04 · The field test','The finding in words: calibrated, the simulation did not forecast the plume better than the last survey.'],
  account:['06 · The account','Sleipner, 2023: 106,000 t stored; 658,000 t emitted by the platform’s gas turbines (Norwegian Environment Agency data; Equinor reporting). Stored is not avoided.'],
  time:['05 · The surveys','The public seismic surveys, 1994–2010. Monitoring continued in 2013, 2016 and 2020, but those surveys are not public: the hatched void.'],
  index:['Your places','The places you kept, in the order you connected them.'],
  section:['Sleipner, in section','A schematic drawn to depth: the sea (about 80 m), the overburden, the mudstone seal, the Utsira Sand with its nine CO₂ layers, and the injection point at 1,012 m. Widths are not to scale. Sources: Chadwick & Eiken 2013; Sleipner 2019 Benchmark Model.'],
  data:['Layer 9, the computed account','Left: the top of Layer 9 as plate 9 shows it, with the simulated CO₂ (white) and the seismic footprint (green) for the chosen year. Right: the area of the footprint in the survey years (dots) and of the calibrated simulation every year (line), in km². The shaded years were never used in calibration.'],
  reading:['07 · Reading','Three writers the visit read with. Lefebvre, The Production of Space (1991); Barad, Meeting the Universe Halfway (2007); Haraway, Staying with the Trouble (2016).'],
  legend:['Kinds of evidence','Each mark keeps its own kind of evidence: dated records, what I drew, interpreted outlines, computed values, and what is not available.']};
 const hit=(x,y)=>{const L=cartography?.finalSurface?.layout;if(!L||!cartography.artworkReading?.())return null;if(L.disc&&Math.hypot(x-L.disc.cx,y-L.disc.cy)<=L.disc.r)return'disc';
  for(const k of ['section','data','ladder','model','multiples','account','reading','caption','relation','inscription','index','legend','time','layers']){const r=L[k];if(r&&r.w>0&&r.h>0&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return k;}return null;};
 reader?.addEventListener('pointermove',e=>{const b=reader.getBoundingClientRect(),k=hit(e.clientX-b.left,e.clientY-b.top);if(!k||!TIPS[k]||e.buttons){tip.hidden=true;return;}
  tip.querySelector('strong').textContent=TIPS[k][0];tip.querySelector('span').textContent=TIPS[k][1];tip.hidden=false;
  const tw=tip.offsetWidth,th=tip.offsetHeight;tip.style.left=Math.min(window.innerWidth-tw-12,e.clientX+16)+'px';tip.style.top=(e.clientY+16+th>window.innerHeight?e.clientY-th-12:e.clientY+16)+'px';});
 reader?.addEventListener('pointerleave',()=>{tip.hidden=true;});
 // click an outline, or its label on the depth ruler, to make it your reading.
 const inPoly=(x,y,pts)=>{let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)k=!k;}return k;};
 const layerAt=(x,y)=>{const F=cartography?.finalSurface;if(!F||!cartography.artworkReading?.())return null;
  for(const lb of F.labels||[])if(lb.kind==='depth'&&/^L\d/.test(lb.text)&&x>=lb.x-4&&x<=lb.x+lb.width+4&&y>=lb.y-3&&y<=lb.y+lb.height+3)return lb.text.split(' ')[0];
  for(const p of [...(F.groundPolygons||[])].reverse())if(inPoly(x,y,p.points))return p.id;return null;};
 let downAt=null;reader?.addEventListener('pointerdown',e=>{downAt={x:e.clientX,y:e.clientY};});
 reader?.addEventListener('click',e=>{if(!downAt||Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)>5)return;const b=reader.getBoundingClientRect(),id=layerAt(e.clientX-b.left,e.clientY-b.top);if(!id)return;const i=R.layers.findIndex(l=>l.id===id);if(i<0)return;act({type:'layer',value:i});cartography?.render?.();});
 reader?.addEventListener('pointermove',e=>{const b=reader.getBoundingClientRect();if(!e.buttons&&layerAt(e.clientX-b.left,e.clientY-b.top))reader.style.cursor='pointer';else if(!e.buttons&&reader.style.cursor==='pointer')reader.style.cursor='';});}
if(['#atlas','#motion-check'].includes(window.location.hash))state=score.reduce(state,{type:'route',value:'atlas'});else if(window.location.hash==='#sleipner')state=score.reduce(state,{type:'route',value:'passage'});
else if(window.location.hash==='#ml')state=score.reduce(state,{type:'route',value:'model'});
render();if(restoredJourney)say('Your visit has been restored. '+sceneAccount().title.replaceAll('\n',' '));document.fonts?.ready.then(()=>{render();if(cartography?.dialog.open)cartography.render();});
if(window.location.hash==='#cartography')makeCartography($('index-open'));
const visualLoop=new FrameLoop({ready:()=>!document.hidden&&!$('pore-dialog').open&&!$('cartography-dialog').open,tasks:{scene:now=>engine?.render(now),field:()=>field?.render(),traces:()=>traceReader?.render()}});visualLoop.start();
// Read-only inspection surface. It confers no model mutation or private inputs.
window.GG_EXHIBITION={motion:()=>motionSnapshot({engine,state,reduced,wanted:atlasMotionWanted,loop:visualLoop,initialization:runtimeInitialization}),getState:()=>JSON.parse(JSON.stringify(state)),record:()=>visitRecord(),cartography:()=>cartography?.record,modelDataValid:true,spatialDataValid:true};

let motionCheckOpened=false;
function checkMotionLink(){if(window.location.hash==='#motion-check'&&!motionCheckOpened){motionCheckOpened=true;if(state.route!=='atlas')go('atlas');openMotionCheck(()=>window.GG_EXHIBITION.motion());}}
window.addEventListener('hashchange',checkMotionLink);checkMotionLink();
