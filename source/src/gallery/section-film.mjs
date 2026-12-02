// Original explanatory scenery. Every surface is an authored schematic,
// never an assertion about the measured geometry of Sleipner.
const point=(x,y,z)=>({x,y,z});
export function relief(x,z){return .17*Math.sin(x*.88+z*.4)+.09*Math.cos(z*1.7-x*.3)+.035*Math.sin(x*3+z*2);}
function polygon(c,pts,fill,stroke=null,width=.65){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
export function sectionMesh(chapter=0,openness=1){
 const faces=[],gap=chapter===0?.10:Math.min(1,Math.max(0,openness))*1.55;
 const add=(v,color,edge=null)=>faces.push({v,color,edge});
 const N=26,M=20;
 for(const side of [-1,1]){
  const x0=side<0?-5.2:-.02,x1=side<0?.02:5.2,shift=side*gap;
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
   const x=x0+(x1-x0)*i/N,xx=x0+(x1-x0)*(i+1)/N,z=-3.2+6.4*j/M,zz=-3.2+6.4*(j+1)/M;
   const a=point(x+shift,relief(x,z),z),b=point(xx+shift,relief(xx,z),z),d=point(x+shift,relief(x,zz),zz),e=point(xx+shift,relief(xx,zz),zz);
   for(const tri of [[a,b,d],[b,e,d]]){const u={x:tri[1].x-tri[0].x,y:tri[1].y-tri[0].y,z:tri[1].z-tri[0].z},v={x:tri[2].x-tri[0].x,y:tri[2].y-tri[0].y,z:tri[2].z-tri[0].z},nx=u.y*v.z-u.z*v.y,ny=u.z*v.x-u.x*v.z,nz=u.x*v.y-u.y*v.x,n=Math.hypot(nx,ny,nz),shade=Math.round(108+88*Math.abs((nx*-.4+ny*-.7+nz*.5)/(n||1)));add(tri,`rgb(${shade},${shade},${shade})`,'#13151530');}
  }
  // Geological-looking bands are explicitly schematic, with no site depths.
  for(let l=0;l<9;l++){
   const top=-l*.32-.1,bot=-(l+1)*.32-.1,lum=[105,145,77,125,83,152,96,119,68][l];
   const edges=[[point(x0+shift,0,3.2),point(x1+shift,0,3.2)],[point((side<0?x1:x0)+shift,0,-3.2),point((side<0?x1:x0)+shift,0,3.2)]];
   for(const [a,b]of edges){
    const vertices=[],edge=(u,low)=>{const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,wiggle=.047*Math.sin(x*1.5+z*.6)+.027*Math.sin(z*2.4-x*.2),y=low?bot+wiggle:l===0?relief(x-shift,z):top+wiggle;return point(x,y,z);};
    for(let i=0;i<=36;i++)vertices.push(edge(i/36,false));for(let i=36;i>=0;i--)vertices.push(edge(i/36,true));
    add(vertices,`rgb(${lum},${lum},${lum})`,'#d6d8d244');
   }
  }
 }
 return faces;
}
function projection(w,h,chapter,time,pointer){
 const yaw=-.62+(pointer?.x||0)*.06+(chapter===2?.10:0),pitch=.43,co=Math.cos(yaw),si=Math.sin(yaw),scale=Math.min(w/15.5,h/10),cx=w*.49,cy=h*.49;
 return p=>{const x=p.x*co+p.z*si,z=-p.x*si+p.z*co;return{x:cx+x*scale,y:cy-(p.y*Math.cos(pitch)-z*Math.sin(pitch))*scale,depth:p.y*Math.sin(pitch)+z*Math.cos(pitch)};};
}
function stroke(c,points,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}
function box(faces,x,y,z,w,h,d){const p=(a,b,e)=>point(x+a*w,y+b*h,z+e*d);for(const [v,color]of [[[p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0)],'#959c98'],[[p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0)],'#49524e'],[[p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1)],'#e2e3dc']])faces.push({v,color,edge:'#141a17'});}
export function paintSectionFilm(c,w,h,chapter,{time=0,progress=1,reduced=false,pointer=null,attention=null}={}){
 c.fillStyle='#08090a';c.fillRect(0,0,w,h);const p=projection(w,h,chapter,time,pointer),faces=sectionMesh(chapter,progress),small=w<500;
 // Machinic objects use a common schematic scale, not mapped buildings.
 if(chapter!==1){for(let i=0;i<7;i++)box(faces,-4.4+i*.4,.12,-1.7,.25,.2+(i%3)*.22,.3);box(faces,2.3,.12,-.4,1.1,.15,.75);for(let i=0;i<3;i++)box(faces,2.4+i*.28,.27,-.2,.11,.6,.18);}
 // Sort by the centroid (keep the calculation separate from scientific data).
 faces.sort((a,b)=>{const mean=v=>point(v.reduce((s,p)=>s+p.x,0)/v.length,v.reduce((s,p)=>s+p.y,0)/v.length,v.reduce((s,p)=>s+p.z,0)/v.length);return p(mean(a.v)).depth-p(mean(b.v)).depth;});
 for(const face of faces)polygon(c,face.v.map(p),face.color,face.edge);
 const labels=[];
 if(chapter===1){labels.push(['GEO / MATERIAL GROUND',point(-4.9,-.6,3.3)],['LOGOS / AN ACCOUNT OF THE GROUND',point(-4.9,-1.5,3.3)],['GRAPHIA / ITS INSCRIPTION',point(-4.9,-2.5,3.3)]);}
 if(chapter===2){
  const nodes=[point(-4.4,.85,-1.7),point(2.9,.9,-.1),point(.1,-2.1,.3)],route=attention==='labour'?[nodes[0],point(-2,.4,2),nodes[2]]:attention==='residue'?[nodes[1],nodes[2]]:nodes;
  stroke(c,route.map(p),'#eeeeebbb',1.2);for(const node of nodes){const q=p(node);c.beginPath();c.arc(q.x,q.y,4,0,Math.PI*2);c.fillStyle='#f5f2e8';c.fill();}
  labels.push(['SERVERS / HEAT',nodes[0]],['EXTRACTION / ENERGY',nodes[1]],['STORED CARBON',nodes[2]]);
 }
 if(chapter===3){
  const a=p(point(-1.2,.7,2.3)),b=p(point(-1.2,.12,2.3)),r=Math.max(3,w*.004);c.fillStyle='#f4f1e8';c.beginPath();c.arc(a.x,a.y-r*2,r,0,Math.PI*2);c.fill();stroke(c,[a,b],'#f4f1e8',r*1.1);stroke(c,[{x:a.x-r*2,y:a.y+r},a,{x:a.x+r*2,y:a.y+r}],'#f4f1e8',r*.6);
  const q=p(point(2.8,.7,-.1));stroke(c,[a,{x:q.x,y:a.y},q],'#e6e8df66',.8);labels.push(['HUMAN',point(-1.2,1.45,2.3)],['MACHINIC',point(2.8,1.2,-.1)],['INHERITED GROUND',point(.8,-2.8,3.2)]);
 }
 if(chapter===4){
  const route=[point(2.8,.65,-.1),point(1.3,.65,-.1),point(.2,.65,-.1),point(.2,-2.2,-.1)];stroke(c,route.map(p),'#f4f3e8',3);
  // Diagrammatic CO2 glyphs follow an authored engineering path.
  const t=reduced?.65:(time%9000)/9000;
  for(let i=0;i<8;i++){const f=(t+i/8)%1,j=Math.min(2,Math.floor(f*3)),a=route[j],b=route[j+1],u=f*3-j,q=p(point(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u));
   c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,2.5,0,Math.PI*2);c.fill();c.strokeStyle='#cbd0c6';c.lineWidth=.6;for(const dx of [-7,7]){c.beginPath();c.arc(q.x+dx,q.y,2.8,0,Math.PI*2);c.stroke();}}
  for(let i=0;i<72;i++){const x=-.8+(i%12)*.17,z=-.6+Math.floor(i/12)*.16,q=p(point(x,-2.15+.02*Math.sin(i),z));c.globalAlpha=.15+(i%5)*.09;c.fillStyle='#f2f1e7';c.beginPath();c.arc(q.x,q.y,1.4,0,Math.PI*2);c.fill();}c.globalAlpha=1;
  labels.push(['SEPARATE CO₂',point(3,.95,-.1)],['COMPRESS / TRANSPORT',point(-1.4,.85,-.1)],['INJECT INTO PORE SPACE',point(.2,-2.4,1)]);
 }
 c.font=(small?8:10)+'px Manrope, Arial, sans-serif';c.fillStyle='#c5ccc2';for(const [label,v]of labels){const q=p(v);c.fillText(label,q.x+10,q.y-9);}
 c.fillStyle='#92998f';c.font=(small?7:9)+'px Manrope, Arial, sans-serif';c.fillText('AUTHORED ENGINEERING SECTION / NOT SITE GEOMETRY / NOT TO SCALE',w*.06,h*.94);
}
