import * as THREE from 'three';
import {compatibilityReferenceCamera} from './reference-labels.mjs';
import {descentIllustration,descentCamera,makeDescentIllustration,paintDescentIllustration,paintDescentCaptions} from './descent-illustration.mjs';

export const REFERENCE_STUDY_SCOPE='EXACT_INTERPRETED_FOOTPRINTS_AT_REPRESENTATIVE_MEAN_DEPTHS';
const cache=new WeakMap();
const selectedInk=0xe6c692,contextInk=0x8faea9;
export function referenceStudyCamera(width,height,R,T,options={}){
 if(!options.layers)return descentCamera(width,height,descentIllustration(referenceStudy(R,T)),options);
 return compatibilityReferenceCamera(width,height,R,T,{...options,layers:true,focus:options.focus??null});
}

export function insideReference(point,rings){
 let inside=false;
 for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j];if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
function signedArea(ring){return ring.reduce((n,a,i)=>{const b=ring[(i+1)%ring.length];return n+a[0]*b[1]-b[0]*a[1];},0)/2;}
function cleanRing(ring){const r=ring.map(p=>[...p]);if(r.length>1&&r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1])r.pop();return r;}
export function referenceShapes(rings){
 // Nesting, rather than supplied winding, determines holes. All path vertices
 // are copied; the source polygons are neither smoothed nor repaired.
 const paths=rings.map(cleanRing).filter(r=>r.length>=3).map(ring=>({ring,area:Math.abs(signedArea(ring))}));
 for(const p of paths)p.parents=paths.filter(q=>q!==p&&q.area>p.area&&insideReference(p.ring[0],[q.ring])).sort((a,b)=>a.area-b.area);
 const shapes=[];
 for(const p of paths.filter(p=>p.parents.length%2===0)){
  const outer=signedArea(p.ring)<0?p.ring:[...p.ring].reverse(),shape=new THREE.Shape(outer.map(p=>new THREE.Vector2(...p)));
  for(const hole of paths.filter(q=>q.parents.length%2===1&&q.parents[0]===p)){
   const r=signedArea(hole.ring)>0?hole.ring:[...hole.ring].reverse();shape.holes.push(new THREE.Path(r.map(p=>new THREE.Vector2(...p))));
  }shapes.push(shape);
 }return shapes;
}
export function referenceHatch(rings,steps=42){
 const all=rings.flat(),xs=all.map(p=>p[0]),zs=all.map(p=>p[1]),bounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)},gap=Math.max(bounds.maxX-bounds.minX,bounds.maxZ-bounds.minZ)/steps,segments=[];
 for(const axis of [0,1]){
  const min=axis?bounds.minZ:bounds.minX,max=axis?bounds.maxZ:bounds.maxX;
  for(let value=Math.ceil(min/gap)*gap;value<max;value+=gap){
   const intersections=[];for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j];if((a[axis]>value)!==(b[axis]>value))intersections.push(a[1-axis]+(b[1-axis]-a[1-axis])*(value-a[axis])/(b[axis]-a[axis]));
   }
   intersections.sort((a,b)=>a-b);for(let j=0;j+1<intersections.length;j+=2){const a=axis?[intersections[j],value]:[value,intersections[j]],b=axis?[intersections[j+1],value]:[value,intersections[j+1]];if(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-9)segments.push([a,b]);}
  }
 }
 return{segments,bounds,gap,scope:'GRAPHIC_MESH_CLIPPED_TO_INTERPRETED_RINGS_NOT_NUMERICAL_GRID'};
}
export function referenceStudy(R,T){
 if(cache.get(R)?.has(T))return cache.get(R).get(T);
 const sheets=R.layers.map((layer,index)=>{
  const hatch=referenceHatch(layer.rings),point=([x,z])=>T.referencePoint(x,z,layer.mean_depth_m_bsl);
  return{index,id:layer.id,depth:layer.mean_depth_m_bsl,rings:layer.rings.map(r=>r.map(point)),hatches:hatch.segments.map(s=>s.map(point)),sourceRings:layer.rings,bounds:hatch.bounds,source_vertex_count:layer.rings.reduce((n,r)=>n+r.length,0)};
 });if(!cache.has(R))cache.set(R,new WeakMap());cache.get(R).set(T,sheets);return sheets;
}
export function installReferenceStudy(engine,R,T){
 const sheets=referenceStudy(R,T),items=[];
 for(const sheet of sheets){
  const parent=engine.layers[sheet.index],legacy=[...parent.children],group=new THREE.Group();group.userData={scope:REFERENCE_STUDY_SCOPE,layerIndex:sheet.index};
  const geometry=new THREE.ShapeGeometry(referenceShapes(sheet.sourceRings)),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){const v=T.referencePoint(p.getX(i),p.getY(i),sheet.depth);p.setXYZ(i,...v);}p.needsUpdate=true;geometry.computeVertexNormals();geometry.userData={scope:REFERENCE_STUDY_SCOPE,representative_mean_depth_m_bsl:sheet.depth,adds_thickness:false};
  const surface=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:contextInk,transparent:true,opacity:.035,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true}));surface.renderOrder=0;group.add(surface);
  const lines=new THREE.BufferGeometry().setFromPoints(sheet.hatches.flat().map(p=>new THREE.Vector3(...p))),grid=new THREE.LineSegments(lines,new THREE.LineBasicMaterial({color:contextInk,transparent:true,opacity:.12,depthWrite:false}));grid.renderOrder=1;grid.userData.scope='GRAPHIC_REFERENCE_HATCH_NOT_MODEL_GRID';group.add(grid);
  const points=new THREE.Points(new THREE.BufferGeometry().setFromPoints(sheet.rings.flat().map(p=>new THREE.Vector3(...p))),new THREE.PointsMaterial({color:contextInk,size:.018,transparent:true,opacity:.3,depthWrite:false}));points.renderOrder=2;points.userData.scope='SOURCE_OUTLINE_VERTICES_NOT_CO2_TARGETS';group.add(points);parent.add(group);
  items.push({sheet,legacy,group,surface,grid,points});
 }const descent=makeDescentIllustration(descentIllustration(sheets));engine.scene?.add(descent.root);return{items,descent,scope:REFERENCE_STUDY_SCOPE};
}
export function updateReferenceStudy(engine,route){
 const study=engine.referenceStudy;if(!study)return;
 const active=['passage','layers'].includes(route),layerView=route==='layers',order=[...study.items].sort((a,b)=>a.sheet.depth-b.sheet.depth),step=Math.round((engine.state?.traceProgress||0)*8),reading=layerView?engine.state.layer:order[step]?.sheet.index;
 if(study.descent){study.descent.root.visible=route==='passage';if(route==='passage'){if(engine.chain)engine.chain.visible=false;study.descent.update(engine.state?.traceProgress||0,0,true);}}
 for(const item of study.items){
  item.group.visible=active;if(!active)continue;
  for(const node of item.legacy){if(node.isLine2){node.visible=true;node.material.color.setHex(item.sheet.index===reading?selectedInk:contextInk);node.material.opacity=item.sheet.index===reading?1:layerView?.4:.48;node.material.linewidth=item.sheet.index===reading?1.8:.8;}else node.visible=false;}
  const selected=item.sheet.index===reading,read=layerView||order.findIndex(p=>p===item)<=step,colour=selected?selectedInk:contextInk;
  item.surface.material.color.setHex(colour);item.surface.material.opacity=selected?.12:read?.035:.012;
  item.grid.material.color.setHex(colour);item.grid.material.opacity=selected?.45:read?.12:.045;
  item.points.material.color.setHex(colour);item.points.material.opacity=selected?.64:read?.2:.07;
 }
 if(active){if(engine.referenceAxis)engine.referenceAxis.visible=false;if(engine.witness)engine.witness.visible=false;if(engine.dust)engine.dust.visible=false;}
 return{selected:reading,scope:REFERENCE_STUDY_SCOPE};
}
export function paintReferenceStudy(c,width,height,R,T,camera,{layers=false,spread=1,selected=0,solo=false,progress=0,now=0,reduced=false,pan={x:0,y:0},captions=false}={}){
 c.clearRect(0,0,width,height);const sheets=referenceStudy(R,T),order=[...sheets].sort((a,b)=>a.depth-b.depth),step=Math.round(progress*8),reading=layers?selected:order[step].index,project=p=>{const q=new THREE.Vector3(p[0],p[1]*spread,p[2]).project(camera);return{x:(q.x+1)*width/2+(pan.x||0),y:(1-q.y)*height/2+(pan.y||0),z:q.z};};
 const sorted=sheets.map(s=>({...s,sort:s.rings.flat().reduce((n,p)=>n+project(p).z,0)/s.rings.flat().length})).sort((a,b)=>b.sort-a.sort),polygons=[];
 c.save();
 if(!layers)paintDescentIllustration(c,descentIllustration(sheets),project,{progress,now,reduced,phase:'back'});
 for(const s of sorted){
  if(layers&&solo&&s.index!==selected)continue;const chosen=s.index===reading,read=layers||order.findIndex(p=>p.index===s.index)<=step;
  c.beginPath();const rings=s.rings.map(r=>r.map(project));for(const r of rings){r.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();}
  c.fillStyle=chosen?'rgba(230,198,146,.11)':read?'rgba(143,174,169,.035)':'rgba(143,174,169,.012)';c.fill('evenodd');
  c.strokeStyle=chosen?'rgba(230,198,146,.46)':read?'rgba(143,174,169,.14)':'rgba(143,174,169,.05)';c.lineWidth=chosen?.6:.45;c.beginPath();for(const seg of s.hatches){const [a,b]=seg.map(project);c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);}c.stroke();
  c.beginPath();for(const r of rings){r.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();}c.strokeStyle=chosen?'#e6c692':read?'rgba(143,174,169,.66)':'rgba(143,174,169,.24)';c.lineWidth=chosen?1.65:.75;c.stroke();
  c.fillStyle=chosen?'rgba(242,217,174,.75)':'rgba(143,174,169,.26)';for(const r of rings)for(let i=0;i<r.length;i+=3)c.fillRect(r[i].x-.6,r[i].y-.6,1.2,1.2);
  polygons.push({id:s.id,index:s.index,rings,depth:s.depth});
 }
 const illustration=layers?null:paintDescentIllustration(c,descentIllustration(sheets),project,{progress,now,reduced,phase:'front'});
 if(!layers&&captions)paintDescentCaptions(c,width,height);
 c.restore();return{scope:REFERENCE_STUDY_SCOPE,polygons,selected:reading,illustration,graphic_mesh_not_numerical_geometry:true,source_values_changed:false};
}
export function paintReferencePlan(c,R,index,width,height){
 const layer=R.layers[index],bounds=layer.rings.flat(),rotate=width>height&&Math.max(...bounds.map(p=>p[1]))-Math.min(...bounds.map(p=>p[1]))>Math.max(...bounds.map(p=>p[0]))-Math.min(...bounds.map(p=>p[0])),turn=([x,z])=>rotate?[z,-x]:[x,z],points=bounds.map(turn),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),lo=[Math.min(...xs),Math.min(...zs)],hi=[Math.max(...xs),Math.max(...zs)],scale=Math.min((width-20)/(hi[0]-lo[0]),(height-16)/(hi[1]-lo[1])),point=p=>{const[x,z]=turn(p);return{x:width/2+(x-(lo[0]+hi[0])/2)*scale,y:height/2-(z-(lo[1]+hi[1])/2)*scale};};
 c.clearRect(0,0,width,height);c.save();
 for(const l of [...R.layers.filter(l=>l!==layer),layer]){c.beginPath();for(const r of l.rings){r.map(point).forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();}c.strokeStyle=l===layer?'#e6c692':'#8faea92a';c.lineWidth=l===layer?1.4:.6;if(l===layer){c.fillStyle='#e6c69215';c.fill('evenodd');}c.stroke();}
 c.restore();return{id:layer.id,mean_depth_m_bsl:layer.mean_depth_m_bsl,display_rotation_radians:rotate?Math.PI/2:0,scope:'PLAN_OF_EXACT_INTERPRETED_OUTLINE_IN_REFERENCE_LOCAL_COORDINATES'};
}
