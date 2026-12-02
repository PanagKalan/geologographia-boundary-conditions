import {hasNavigationModifier} from '../keyboard.mjs';
// Original vector diagrams, with the same four stages as the 3D illustration.
export const PROCESS_STEPS=Object.freeze([
 {name:'Separate',title:'CO₂ is removed from the natural gas.',caption:'Natural gas produced from the field enters a processing plant. There the CO₂ is separated from the gas, which continues on its way.',look:'The tall vessels stand for the separation equipment. The drawing is schematic.'},
 {name:'Transport',title:'The CO₂ is compressed and sent to a well.',caption:'After separation, the CO₂ is compressed and carried to an injection well. Other CCS projects use pipelines or ships.',look:'The bright line is a drawn connection, with no real distance or travel time.'},
 {name:'Inject',title:'The CO₂ is pumped into porous rock.',caption:'The well carries the CO₂ deep below the seabed into porous rock, under a layer of sealing rock. It is stored in the spaces between grains, not in a tank.',look:'The opening below the surface stands for pore space, not an underground cavity.'},
 {name:'Monitor',title:'The store is watched over time.',caption:'Surveys are made before, during and after injection and compared with each other to follow where the CO₂ goes.',look:'The survey lines are drawn symbols. They do not show a real survey or prove that the CO₂ will stay.'}
]);
// the four stages are one process. The whole view comes first; a stage is a closer look.
export const PROCESS_WHOLE_STEP=4;
export const PROCESS_WHOLE=Object.freeze({name:'Whole process',title:'One process in four stages.',caption:'At Sleipner the CO₂ is separated from natural gas on a platform (1), compressed and sent to a well (2), pumped into porous rock deep below the seabed (3), and watched with repeated surveys (4). The gas itself is still produced and used. Each stage needs equipment and energy.',look:'Choose a stage to look closer. Drawn equipment and connections, not to scale; the symbols do not measure flow.'});
export const processStep=i=>i===PROCESS_WHOLE_STEP?PROCESS_WHOLE:PROCESS_STEPS[i];
const co2=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-8 0H8"/><circle cx="-12" r="4"/><circle r="5" fill="currentColor" stroke="none"/><circle cx="12" r="4"/></g>`;
export function processStageArt(step){
 const common='<path class="process-soft" d="M25 116H455"/>';
 const drawings=[
  `<path d="M28 62H131M117 55l14 7-14 7M156 101V43a12 12 0 0 1 24 0v58M207 101V24a14 14 0 0 1 28 0v77M260 101V51a12 12 0 0 1 24 0v50M145 101h151M180 64h27M235 64h25M284 64h63v22h90M423 79l14 7-14 7M235 34h112V20h90M423 13l14 7-14 7"/>${co2(372,86)}<text x="27" y="42">Produced gas</text><text x="359" y="9">Gas onward</text><text x="354" y="112">Separated CO₂</text>`,
  `<path d="M31 80h151v-3M214 77h99M341 77h100M427 70l14 7-14 7M31 89h151M214 89h227"/><circle cx="198" cy="82" r="16"/><path d="m193 74 13 8-13 8Z"/>${co2(104,82)}${co2(268,82)}<path d="M327 61v42M317 61h20M317 103h20"/><text x="31" y="49">Captured CO₂</text><text x="163" y="121">Compress</text><text x="348" y="58">To the well</text>`,
  `<path class="process-soft" d="M25 44h430M25 69h430M25 82h430"/><path d="M74 22h104v73h48M172 22v79h54"/><path class="process-soft" d="M25 102h105M312 102h143"/>${co2(177,59)}<path d="m231 104 17-8 12 9-2 17-18 3-12-10Zm46-11 14-2 11 13-7 18-17-2-8-13Z"/><circle cx="265" cy="117" r="4" fill="currentColor" stroke="none"/><text x="300" y="35">Seabed</text><text x="301" y="68">Sealing rock</text><text x="319" y="118">Pore space</text>`,
  `<path d="m38 36 13 15h93l16-15ZM74 36V20h34v16M92 20V9M108 22h17M185 50l-26 62M206 50v62M227 50l26 62"/><path class="process-soft" d="M25 58h430M25 86h430M25 112h430M315 24h26l12-11 19 25 11-14h51"/><path d="M322 100q25-18 50 0t52 0M322 108q25-18 50 0t52 0"/><text x="28" y="131">Repeat surveys</text><text x="308" y="65">Compare evidence</text>`
 ];
 if(!Number.isInteger(step)||!drawings[step])throw Error('INVALID_PROCESS_DIAGRAM');
 return `<svg class="process-illustration" viewBox="0 0 480 145" width="480" height="145" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${common}${drawings[step].replaceAll('<text ','<text fill="currentColor" stroke="none" font-family="Arial, sans-serif" font-size="13" ')}</svg>`;
}
export function processCarousel(){return `<div class="process-heading"><p>CCS at Sleipner / one process, four stages</p><output id="engineering-count" aria-hidden="true">01–04</output></div>
 <div id="engineering-stage-controls" class="engineering-steps" role="group" aria-label="The whole CCS process and its four stages"><button id="engineering-whole" class="engineering-whole" type="button" aria-pressed="true"><span>1–4</span>Whole process<small class="stage-line">See the four stages together.</small></button>${PROCESS_STEPS.map((s,i)=>`<button id="engineering-${s.name.toLowerCase()}" type="button" aria-pressed="false"><span>0${i+1}</span>${s.name}<small class="stage-line">${s.title}</small></button>`).join('')}</div>
 <div id="engineering-carousel" class="engineering-carousel" tabindex="0" role="group" aria-roledescription="carousel" aria-label="CCS process. Swipe, or use the left and right arrow keys."><div id="engineering-track" class="engineering-track">${PROCESS_STEPS.map((s,i)=>`<figure id="engineering-card-${i}" aria-hidden="${i!==0}">${processStageArt(i)}</figure>`).join('')}</div></div>
 <h2 id="engineering-title">${PROCESS_WHOLE.title}</h2><p id="engineering-caption" aria-live="polite">${PROCESS_WHOLE.caption}</p><p id="engineering-look" class="process-look">${PROCESS_WHOLE.look}</p><button id="process-keep" type="button" class="process-keep" aria-pressed="false" hidden>Carry Separate into your map</button>
 <div id="engineering-range-controls"><label class="sr-only" for="engineering-progress">Slide through the four CCS stages</label><input id="engineering-progress" type="range" min="0" max="3" step="1" value="0" aria-valuetext="1 of 4: Separate"></div>
 <div class="process-navigation"><button id="engineering-back" type="button" aria-label="Previous CCS stage" disabled><!--control:back--><span>Previous</span></button><p>Four stages</p><button id="engineering-forward" type="button" aria-label="Next CCS stage"><span>Next</span><!--control:arrow--></button></div>
 <button id="process-pore" class="process-pore" type="button" hidden aria-haspopup="dialog" aria-controls="pore-dialog"><!--pore-entry-art--><span>Inside the pore space<small>A close-up drawing of grains, salt water and CO₂.</small></span><!--control:arrow--></button><small>Illustrated process · no mapped route or scale</small>`;}
export function renderOpeningGraphics(html){return html.replace('<!--engineering-carousel-->',processCarousel());}
export function bindProcessSwipe(node,getStep,change){
 let start=null,suppressClick=false;
 node.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;suppressClick=false;start={x:e.clientX,y:e.clientY,id:e.pointerId};});
 node.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){suppressClick=true;e.preventDefault?.();change(Math.max(0,Math.min(3,getStep()+(dx<0?1:-1))));}});
 node.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation?.();suppressClick=false;}},true);
 for(const type of ['pointercancel','pointerleave'])node.addEventListener(type,()=>{start=null;});
 node.addEventListener('keydown',e=>{if(e.defaultPrevented||hasNavigationModifier(e))return;const next=e.key==='ArrowRight'?getStep()+1:e.key==='ArrowLeft'?getStep()-1:e.key==='Home'?0:e.key==='End'?3:null;if(next===null)return;e.preventDefault();change(Math.max(0,Math.min(3,next)));});
}
