// Regional context uses the existing public-domain coastline and exact archive locator.
export function paintSleipnerLocator(c,width,height,A,W){
 const place=A.records.find(p=>/sleipner/i.test(p.name));if(!place)return null;
 const bounds={west:-13,east:21,south:50,north:66},p=(lon,lat)=>({x:16+(lon-bounds.west)/(bounds.east-bounds.west)*(width-32),y:16+(bounds.north-lat)/(bounds.north-bounds.south)*(height-32)});
 c.clearRect(0,0,width,height);c.save();c.beginPath();c.rect(0,0,width,height);c.clip();
 for(const ring of W){if(ring.length<4||Math.max(...ring.map(v=>v[0]))-Math.min(...ring.map(v=>v[0]))>210)continue;c.beginPath();ring.forEach(([lon,lat],i)=>{const q=p(lon,lat);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});c.closePath();c.fillStyle='#a8b7a526';c.fill();c.strokeStyle='#bcc6b47a';c.lineWidth=.8;c.stroke();}
 const q=p(place.lon,place.lat);c.strokeStyle='#e3be7d';c.beginPath();c.arc(q.x,q.y,12,0,Math.PI*2);c.stroke();c.fillStyle='#f3d89f';c.beginPath();c.arc(q.x,q.y,3.5,0,Math.PI*2);c.fill();
 c.font='13px Manrope, Arial, sans-serif';c.fillStyle='#eeeadd';for(const [name,lon,lat]of [['NORWAY',8,62],['SCOTLAND',-10,54.3],['NORTH SEA',3.5,55.5]]){const a=p(lon,lat);c.fillText(name,a.x,a.y);}c.fillText('Sleipner',q.x+17,q.y+4);c.restore();
 return{id:place.id,lon:place.lon,lat:place.lat,scope:'ARCHIVAL_LOCATOR_IN_REGIONAL_COASTLINE_CONTEXT'};
}
export class PlaceContext{
 constructor(A,W){this.A=A;this.W=W;this.canvas=document.getElementById('sleipner-locator');const details=document.getElementById('place-location-details');details.open=globalThis.window?.innerWidth>=1000&&globalThis.window?.innerHeight>=1000;details.addEventListener('toggle',()=>{if(details.open)this.paint();});}
 sync(state){const opening=state.route==='opening',chapter=state.score.chapter;document.getElementById('place-context').hidden=!(opening&&chapter===5||state.route==='passage');document.getElementById('relation-prelude').hidden=!opening||chapter!==6;if(opening&&chapter===5||state.route==='passage')this.paint();}
 paint(){const b=this.canvas.getBoundingClientRect(),w=Math.max(180,b.width||360),h=Math.max(110,b.height||220),d=Math.min(globalThis.window?.devicePixelRatio||1,2);this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);const c=this.canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);return paintSleipnerLocator(c,w,h,this.A,this.W);}
}
