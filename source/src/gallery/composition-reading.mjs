import {visitComposition} from './visitor-tools.mjs';
import {geographicPoint,relationCurve} from './hybrid-cartography.mjs';
import {placeAtlasLabels} from './atlas-design.mjs';
export const relationKey=e=>e.from+'>'+e.to;
export function quadraticPoint(curve,t){const u=1-t;return{x:u*u*curve.a.x+2*u*t*curve.control.x+t*t*curve.b.x,y:u*u*curve.a.y+2*u*t*curve.control.y+t*t*curve.b.y};}
export function nearbyCompositionPlaces(points,x,y,radius=14){return points.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})).filter(p=>p.d<=radius).sort((a,b)=>a.d-b.d||String(a.id).localeCompare(String(b.id)));}
export function nearestCompositionRelation(curves,x,y,radius=10){
 return curves.map(c=>({...c,d:Math.min(...Array.from({length:41},(_,i)=>{const p=quadraticPoint(c,i/40);return Math.hypot(p.x-x,p.y-y);} ))})).filter(p=>p.d<radius).sort((a,b)=>a.d-b.d)[0]||null;
}
// A legible editor draws the same archive coordinates and authored relations as the print.
export function paintAtlasReading(c,{A,W,visit,options},{width,height},view={}){
 const composition=visitComposition(visit,A),margin=22,keyHeight=view.artwork?20:34;
 const mapWidth=Math.max(1,Math.min(width-margin*2,(height-keyHeight-28)*2)),mapHeight=mapWidth/2;
 const box={x:(width-mapWidth)/2,y:16+(height-keyHeight-28-mapHeight)/2,w:mapWidth,h:mapHeight},zoom=view.zoom||1,px=(view.panX||0)*width,py=(view.panY||0)*height;
 const point=place=>{const p=geographicPoint(place,box);return p?{x:width/2+(p.x-width/2)*zoom+px,y:height/2+(p.y-height/2)*zoom+py}:null;};
 c.save();c.fillStyle='#eeeadd';c.fillRect(0,0,width,height);c.beginPath();c.rect(0,0,width,height-keyHeight);c.clip();
 c.strokeStyle='#79856e30';c.lineWidth=.7;
 for(let lat=-60;lat<=60;lat+=30){const a=point({lon:-180,lat}),b=point({lon:180,lat});c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
 for(let lon=-180;lon<=180;lon+=60){const a=point({lon,lat:90}),b=point({lon,lat:-90});c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
 for(const ring of W||[]){if(ring.length<4||Math.max(...ring.map(p=>p[0]))-Math.min(...ring.map(p=>p[0]))>210)continue;
  c.beginPath();ring.forEach(([lon,lat],i)=>{const p=point({lon,lat});if(p)(i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));});c.closePath();c.fillStyle='#7f8d7430';c.fill();c.strokeStyle='#68765f88';c.lineWidth=.8;c.stroke();
 }
 const selected=new Map(composition.places.map(p=>[p.id,p])),points=(A?.records||[]).flatMap(p=>{const q=point(p);return q&&q.x>=0&&q.x<=width&&q.y>=0&&q.y<height-keyHeight?[{...p,...q,selected:selected.has(p.id)}]:[];}),byId=new Map(points.map(p=>[p.id,p])),curves=[];
 for(const edge of composition.relations){const a=point(composition.places.find(p=>p.id===edge.from)||{}),b=point(composition.places.find(p=>p.id===edge.to)||{});if(!a||!b)continue;
  const key=relationKey(edge),bend=options.relationBends?.[key]??options.relationBend??.55;
  const ca=geographicPoint(composition.places.find(p=>p.id===edge.from),{x:0,y:0,w:1390,h:455}),cb=geographicPoint(composition.places.find(p=>p.id===edge.to),{x:0,y:0,w:1390,h:455}),raw=relationCurve(ca,cb,bend);
  const control=point({lon:raw.control.x/1390*360-180,lat:90-raw.control.y/455*180});
  // An authored curve may extend outside geographic bounds; transform its graphic control directly.
  const mapped=control||{x:width/2+(box.x+raw.control.x/1390*box.w-width/2)*zoom+px,y:height/2+(box.y+raw.control.y/455*box.h-height/2)*zoom+py};
  const curve={a,b,control:mapped,key,...edge};curves.push(curve);
  c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(curve.control.x,curve.control.y,b.x,b.y);c.strokeStyle='#26372f';c.lineWidth=2;c.stroke();
  c.save();if((options.lens||composition.reading_lens)==='labour')c.setLineDash([3,7]);c.beginPath();c.moveTo(a.x,a.y+2);c.quadraticCurveTo(curve.control.x,curve.control.y+2,b.x,b.y+2);c.strokeStyle=selected.get(edge.from)?.colour||'#26372f';c.lineWidth=2.5;c.stroke();c.restore();
  if((options.lens||composition.reading_lens)==='residue'){c.save();c.globalAlpha=.35;c.beginPath();c.moveTo(a.x,a.y+8);c.quadraticCurveTo(curve.control.x,curve.control.y+8,b.x,b.y+8);c.strokeStyle=selected.get(edge.from)?.colour||'#26372f';c.lineWidth=1.5;c.stroke();c.restore();}
  if(!view.artwork){const mid=quadraticPoint(curve,.5);c.save();c.translate(mid.x,mid.y);c.rotate(Math.PI/4);c.fillStyle='#eeeadd';c.fillRect(-5,-5,10,10);c.strokeStyle='#26372f';c.strokeRect(-5,-5,10,10);c.restore();}
 }
 for(const p of points){const chosen=selected.get(p.id);if(view.artwork&&!chosen)continue;c.beginPath();c.arc(p.x,p.y,chosen?6:3.2,0,Math.PI*2);c.fillStyle=chosen?chosen.colour:'#5d6c58';c.fill();c.strokeStyle='#26372f';c.lineWidth=chosen?1.2:.5;c.stroke();
 }
 const labels=placeAtlasLabels(points.filter(p=>p.selected).map(p=>({...p,...selected.get(p.id)})),width,Math.max(30,height-keyHeight));
 c.font='13px Manrope, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
 for(const p of labels){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.labelX,p.labelY);c.strokeStyle='#52684d';c.lineWidth=.65;c.stroke();c.fillStyle='#eeeadd';c.fillRect(p.labelX-7,p.labelY-8,14,16);c.fillStyle='#26372f';c.fillText(String(p.ordinal),p.labelX,p.labelY);}
 c.restore();if(!view.artwork){c.font='13px Manrope, Arial, sans-serif';c.fillStyle='#45523f';c.fillText(composition.places.length+' places / '+composition.relations.length+' relations',16,height-15);}
 return{points,curves,labels,box,source_coordinates_changed:false};
}
