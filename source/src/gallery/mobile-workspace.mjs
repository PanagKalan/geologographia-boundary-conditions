// Mobile presentation owns its layout only. It never changes the visit or data.
export class MobileWorkspace {
 constructor(){
  const $=id=>document.getElementById(id);this.$=$;
  const destinations={
   'model-layout':'mobile-model-controls','model-point-policy':'mobile-model-controls','model-display-details':'mobile-model-controls','model-visibility-note':'mobile-model-controls','image-actions':'mobile-image-tools','boundary-presets':'mobile-image-tools',
   'trace-presentation':'mobile-trace-options','trace-scope':'mobile-trace-options',
   'field-readings':'mobile-readings','evidence-strip':'mobile-readings',
   'atlas-instrument':'mobile-atlas-tools','attention':'opening-touch-tools',
   'hidden-reveal-controls':'opening-touch-tools','inheritance-slider-controls':'opening-touch-tools',
   'inheritance-states':'opening-touch-tools','engineering-keys':'opening-touch-tools'
  };
  this.homes=Object.entries(destinations).map(([id,to])=>{const node=$(id);return{node,to,parent:node.parentElement,index:[...node.parentElement.children].indexOf(node)};});
 }
 sync({route,chapter,modelView,target,threadLength}){
  const $=this.$,mobile=window.innerWidth<1000,active=mobile&&['atlas','passage','layers','model'].includes(route);
  for(const h of this.homes){
   const destination=$(h.to);
   const openingChapter=({'attention':2,'hidden-reveal-controls':2,'inheritance-slider-controls':3,'inheritance-states':3,'engineering-keys':4})[h.node.id];
   const move=openingChapter!==undefined?mobile&&route==='opening'&&chapter===openingChapter:h.node.id==='atlas-instrument'?mobile&&route==='atlas':active;
   if(move){if(h.node.parentElement!==destination)destination.append(h.node);}
   else if(h.node.parentElement===destination)h.parent.insertBefore(h.node,h.parent.children[h.index]||null);
  }
  if(active){
   const home=$('art-column'),bar=$('mobile-image-tools'),camera=$('camera-tools'),readings=$('mobile-readings');
   if(bar.parentElement===home&&camera.parentElement===home)home.insertBefore(bar,camera);
   if(readings.parentElement===home&&[...home.children].at(-1)!==readings)home.append(readings);
  }
  $('mobile-image-tools').hidden=!active;
  $('mobile-atlas-tools').hidden=!mobile||route!=='atlas';
  $('opening-touch-tools').hidden=!mobile||route!=='opening'||![2,3,4].includes(chapter);
  $('atlas-gesture-note').hidden=!mobile||route!=='atlas';
  $('mobile-atlas-status').textContent=threadLength===0?'No places yet. Choose two to draw a relation.':threadLength===1?'1 place kept. Choose another to connect them.':threadLength+' places kept. Your relation is ready.';
  $('mobile-readings').hidden=!active||route!=='model';
  $('mobile-trace-options').hidden=!active||route!=='model'||modelView!=='traces';
  $('mobile-model-note').hidden=!active||route!=='model'||modelView==='traces';
  $('restart-opening').hidden=!mobile||route!=='ending';
  if(active&&target&&target!==this.target)$('mobile-readings').open=true;
  this.target=target;
  if(active&&route==='atlas')$('places-open').textContent=threadLength===0?'Choose your first place +':threadLength===1?'Choose a second place +':'Add another place +';
  else $('places-open').textContent='Choose a place +';
  $('mobile-readings-title').textContent=target?'Target '+target+' · values and evidence':'Numerical readings and evidence';
  const key=route+'|'+(route==='model'?modelView:route==='opening'?chapter:'');
  if(mobile&&key!==this.key)$('stage').scrollTop=0;
  this.key=key;
 }
}
