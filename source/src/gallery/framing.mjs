// Display framing only. No source coordinates or target values are transformed here.
export function imageViewport(stage,slot,opening=false){
 for(const b of [stage,slot])if(!['left','top','width','height'].every(k=>Number.isFinite(b[k])))throw Error('INVALID_IMAGE_VIEWPORT');
 if(!(stage.width>0&&stage.height>0))throw Error('EMPTY_EXHIBITION_STAGE');
 if(opening)return{left:0,top:0,width:stage.width,height:stage.height};
 return{left:slot.left-stage.left,top:slot.top-stage.top,width:Math.max(1,slot.width),height:Math.max(1,slot.height)};
}
export function globeDistance(aspect,fov=42,radius=3.65){
 if(![aspect,fov,radius].every(Number.isFinite)||!(aspect>0&&fov>0&&fov<180&&radius>0))throw Error('INVALID_GLOBE_FRAMING');
 const halfY=fov*Math.PI/360,halfX=Math.atan(Math.tan(halfY)*aspect);
 return radius/Math.sin(Math.min(halfY,halfX))*1.04;
}
export const MAP_REGIONS=Object.freeze({
 whole:Object.freeze({title:'The complete sheet',rect:Object.freeze([0,0,2400,1700]),edit:'overview',caption:'Your complete sheet. Zoom in to read it, or open a section. The PNG keeps the whole composition.'}),
 atlas:Object.freeze({title:'Your geographic relations',rect:Object.freeze([85,290,2230,145]),edit:'atlas',caption:'Your selected archival places and visitor-composed relations. These lines do not map pipelines or measured carbon flows.'}),
 layers:Object.freeze({title:'Interpreted ground',rect:Object.freeze([90,530,1070,645]),edit:'layers',caption:'Interpreted footprints and representative mean depths. Unfolding is a drawing choice. They are not registered to the Layer 9 grid.'}),
 computed:Object.freeze({title:'Layer 9, in plan',rect:Object.freeze([1230,525,350,665]),edit:'time',caption:'Choose a survey year. Filled: the seismic footprint. Line: the calibrated simulation. Dashed: the 2006 map. The PNG keeps the complete sheet.'}),
 learned:Object.freeze({title:'The frozen ML estimate',rect:Object.freeze([1595,525,350,665]),edit:'time',caption:'A frozen estimate of the computed targets. The same positions and fixed log-brightness scale are retained.'}),
 error:Object.freeze({title:'Where the two differ',rect:Object.freeze([1960,525,350,665]),edit:'time',caption:'ML minus computed. Hollow: ML lower. Filled: ML higher. Difference has its own fixed log-brightness scale.'}),
 question:Object.freeze({title:'Your question and its limit',rect:Object.freeze([85,1275,2230,270]),edit:'question',caption:'Your question is a curatorial inscription. A request for a later survey appears only when recorded during your visit.'})
});
export const HYBRID_REGIONS=Object.freeze({
 whole:MAP_REGIONS.whole,
 atlas:Object.freeze({...MAP_REGIONS.atlas,rect:Object.freeze([85,270,2230,540])}),
 layers:Object.freeze({...MAP_REGIONS.layers,rect:Object.freeze([90,892,1030,410])}),
 computed:Object.freeze({...MAP_REGIONS.computed,rect:Object.freeze([1190,900,350,395])}),
 learned:Object.freeze({...MAP_REGIONS.learned,rect:Object.freeze([1555,900,350,395])}),
 error:Object.freeze({...MAP_REGIONS.error,rect:Object.freeze([1920,900,350,395])}),
 question:Object.freeze({...MAP_REGIONS.question,rect:Object.freeze([85,1325,2230,235])})
});
export function mapRegion(name,format='research'){const regions=format==='hybrid'?HYBRID_REGIONS:MAP_REGIONS;if(!Object.prototype.hasOwnProperty.call(regions,name))throw Error('UNKNOWN_CARTOGRAPHY_READING');return regions[name];}
