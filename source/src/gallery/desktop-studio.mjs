// A desktop work surface owns its instruments; source data and mobile order do not change.
export function studioScene(width,route,chapter=0){return width>=1000&&(['atlas','passage','layers','model'].includes(route)||route==='opening'&&[2,3,4].includes(chapter));}
export function studioCue(state){
 // short, literal hints about what the image does; no chain of instructions.
 if(state.route==='opening')return state.score.chapter===4?'Four stages of CCS at Sleipner. One can be kept for your map.':state.score.chapter===3?'The slider removes the platform from the drawing. Drag to turn it.':'Three examples: energy, work and waste. Drag to turn the drawing.';
 if(state.route==='atlas')return state.score.thread.length<2?'Each light is one record. Two or more places make a connection.':state.score.thread.length+' places kept. More can be added.';
 if(state.route==='passage')return 'The slider moves the drawing down below the seabed. Drag to turn it.';
 if(state.route==='layers')return 'Each outline can be selected to read its depth.';
 return !state.score.committed?'The model day starts at 6 hours.':state.modelView==='traces'?'Each curve gives exact values when selected.':state.reading==='error'?'Each point gives its exact difference when selected.': [0,1].includes(state.boundary)?'Split shows both results side by side. Each point can be read.':'Left of the divider: the calculation. Right: the ML result. Each point can be read.';
}
export class DesktopStudio{
 constructor(){
  this.$=id=>document.getElementById(id);
  this.homes=['desktop-opening-controls','spatial-note','spatial-memory','essay-margin','place-context','atlas-inscription','passage-instrument','inheritance-states','attention','hidden-reveal-controls','inheritance-slider-controls','engineering-keys','opening-reset','opening-camera-buttons','opening-reading-feedback','section-reading-controls','geology-material-key','opening-art-slot','gesture-help','image-actions','atlas-thread','layer-inscription','reference-plan-detail','desktop-model-tools','field-readings','layer-spread-control'].map(id=>{const node=this.$(id);return{node,parent:node.parentElement,index:[...node.parentElement.children].indexOf(node)};});
  this.moved=new Set();
 }
 restore(){
  for(const h of this.homes)if(this.moved.has(h.node)){h.parent.insertBefore(h.node,h.parent.children[h.index]||null);}
  this.moved.clear();
 }
 move(id,destination){const node=this.$(id),parent=this.$(destination);if(node.parentElement!==parent){parent.append(node);this.moved.add(node);}}
 sync(state){
  const $=this.$,desktop=window.innerWidth>=1000,active=studioScene(window.innerWidth,state.route,state.score.chapter),opening=active&&state.route==='opening';
  $('stage').setAttribute('data-studio',String(active));
  for(const id of ['desktop-task','desktop-opening-controls','desktop-context-tools','desktop-data-bar'])$(id).hidden=!active;
  if(!desktop){if(state.route==='layers')this.move('layer-inscription','art-column');if(state.route==='passage')this.move('passage-instrument','art-column');return;}
  $('restart-opening').hidden=state.route!=='ending';
  $('ending-preview').setAttribute('tabindex','0');$('ending-preview').setAttribute('role','button');$('ending-preview').setAttribute('aria-label','Arrange this cartography');
  if(!active)return;
  const spatial=state.route!=='model'||state.modelView!=='traces';
  if(spatial){this.move('spatial-note','spatial-register');this.move('desktop-opening-controls','spatial-register');this.move('spatial-memory','spatial-register');this.move('essay-margin','spatial-register');$('desktop-details').hidden=true;}
  $('desktop-task').textContent=studioCue(state);
  $('desktop-opening-controls').hidden=!opening&&!['layers','atlas'].includes(state.route);$('desktop-data-bar').hidden=opening?![3,4].includes(state.score.chapter):state.route==='passage'||state.route==='atlas';
  if(opening){
   this.move('opening-art-slot','image-register');this.move('section-reading-controls','desktop-context-tools');this.move('geology-material-key','desktop-data-bar');this.move('opening-reset','desktop-context-tools');this.move('opening-camera-buttons','desktop-context-tools');this.move('opening-reading-feedback','desktop-opening-controls');
   if(state.score.chapter===2){this.move('attention','desktop-opening-controls');this.move('hidden-reveal-controls','desktop-opening-controls');}
   if(state.score.chapter===3){this.move('inheritance-states','desktop-opening-controls');this.move('inheritance-slider-controls','desktop-opening-controls');}
   if(state.score.chapter===4)this.move('engineering-keys','desktop-opening-controls');
  }else{
   this.move('image-actions','desktop-context-tools');
   if(state.route==='atlas'){this.move('atlas-thread','desktop-opening-controls');this.move('atlas-inscription','reading-column');this.move('essay-margin','reading-column');}
   if(state.route==='passage'){this.move('passage-instrument','desktop-opening-controls');this.move('image-actions','desktop-opening-controls');this.move('gesture-help','desktop-context-tools');this.move('place-context','reading-column');$('desktop-opening-controls').hidden=false;}
   if(state.route==='layers'){this.move('layer-inscription','desktop-opening-controls');this.move('reference-plan-detail','layers-instrument');}
   if(state.route==='model'){this.move('desktop-model-tools',spatial?'desktop-opening-controls':'desktop-details');this.move('field-readings','desktop-data-bar');if(spatial)$('desktop-opening-controls').hidden=false;}
  }
 }
}
