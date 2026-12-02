// Desktop has its own composition. Portrait retains the original DOM order.
export const DESKTOP_MIN_WIDTH=1000;
export function desktopScene(width,route){return width>=DESKTOP_MIN_WIDTH&&['atlas','passage','layers','model'].includes(route);}
export function syncDesktopLayout(route,width=window.innerWidth){
 const $=id=>document.getElementById(id),active=desktopScene(width,route),stage=$('stage');
 stage.setAttribute('data-desktop',String(active));$('desktop-details').hidden=!active;
 const home=$('art-column'),side=$('desktop-details');
 if(active){
  for(const id of ['atlas-thread','atlas-inscription','layer-inscription','field-readings','evidence-strip'])if($(id).parentElement!==side)side.append($(id));
 }else if($('atlas-inscription').parentElement===side){
  for(const id of ['atlas-thread','image-register','camera-tools','atlas-inscription','field-readings','evidence-strip'])home.append($(id));
  $('image-register').append($('layer-inscription'));
 }
 $('desktop-reference-note').hidden=!active||route!=='passage';
 return active;
}
export function apertureFractions(stage,slot){
 if(![stage.width,stage.height,slot.width,slot.height].every(Number.isFinite)||stage.width<=0||stage.height<=0||slot.width<=0||slot.height<=0)throw Error('INVALID_DESKTOP_APERTURE');
 return{fillX:Math.min(1,slot.width/stage.width),fillY:Math.min(1,slot.height/stage.height)};
}
export function apertureGlobeDistance(stage,slot,fov=42,radius=3.65){
 const {fillX,fillY}=apertureFractions(stage,slot),tanY=Math.tan(fov*Math.PI/360);
 return radius/Math.sin(Math.min(Math.atan(tanY*fillY),Math.atan(tanY*(stage.width/stage.height)*fillX)))*1.04;
}
