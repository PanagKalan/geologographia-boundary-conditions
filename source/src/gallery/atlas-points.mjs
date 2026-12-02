// Geographic stipple and atmosphere are drawing materials, not CO2 measurements.
// Equal-area sampling avoids polar crowding from a latitude/longitude mesh.
const fields=new WeakMap();
export function geographicStipple(mask,count=42000){
 if(fields.has(mask))return fields.get(mask);
 const pixels=mask.pixels||mask.getContext('2d').getImageData(0,0,mask.width,mask.height).data,points=[],golden=Math.PI*(3-Math.sqrt(5));
 for(let i=0;i<count;i++){
  const y=1-2*(i+.5)/count,lat=Math.asin(y),lon=((i*golden+Math.PI)%(2*Math.PI))-Math.PI;
  const x=Math.min(mask.width-1,Math.floor((lon+Math.PI)/(2*Math.PI)*mask.width)),row=Math.min(mask.height-1,Math.floor((.5-lat/Math.PI)*mask.height));
  if(pixels[(row*mask.width+x)*4]<128)continue;
  const r=Math.sqrt(1-y*y);points.push({xyz:[r*Math.sin(lon),y,r*Math.cos(lon)],weight:.56+.44*((i*37%101)/100)});
 }
 fields.set(mask,points);return points;
}
export function atmosphericStipple(count=320){
 const points=[];for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,a=i*2.399963229728653,r=1.08+((i*47)%97)/97*.27,s=Math.sqrt(1-y*y);points.push({xyz:[r*s*Math.sin(a),r*y,r*s*Math.cos(a)],weight:.25+((i*19)%31)/62});}return points;
}
export function paintPointEarth(c,{points,atmosphere,project,cx,cy,radius}){
 c.save();const edge=c.createRadialGradient(cx-radius*.25,cy-radius*.3,0,cx,cy,radius);edge.addColorStop(0,'#090e10');edge.addColorStop(.85,'#05090b');edge.addColorStop(1,'#10191b');
 c.fillStyle=edge;c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);c.fill();c.fillStyle='#c6d1cb';
 for(const p of atmosphere){const q=project(p.xyz);if(Math.hypot(q.x-cx,q.y-cy)<radius*1.025)continue;c.globalAlpha=p.weight*.42;c.fillRect(q.x,q.y,1,1);}
 for(const p of points){const q=project(p.xyz);if(q.z<=.015)continue;const light=.35+.65*Math.sqrt(q.z),r=.45+Math.min(.26,radius/2000);c.globalAlpha=light*p.weight*.78;c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fill();}
 c.globalAlpha=.20;c.strokeStyle='#aabeb5';c.lineWidth=.7;c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);c.stroke();c.restore();
 return{geographic_marks:points.length,meaning:'NATURAL_EARTH_GEOGRAPHIC_STIPPLE_NOT_SCIENTIFIC_TARGETS'};
}
