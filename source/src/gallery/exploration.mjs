import {mapRegion} from './framing.mjs';
export function nearestMark(marks,x,y,radius=16){
 return marks.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})).filter(p=>p.d<radius).sort((a,b)=>a.d-b.d||Number(!!b.active)-Number(!!a.active)||a.id-b.id)[0]||null;
}
export function sheetSection(x,y,format='research'){
 for(const name of ['atlas','layers','computed','learned','error','question']){const [a,b,w,h]=mapRegion(name,format).rect;if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return name;}
 return null;
}
export function triangleContains(points,x,y){
 if(Math.abs((points[1].x-points[0].x)*(points[2].y-points[0].y)-(points[2].x-points[0].x)*(points[1].y-points[0].y))<1e-8)return false;
 const sign=(a,b)=>(x-b.x)*(a.y-b.y)-(a.x-b.x)*(y-b.y),v=points.map((p,i)=>sign(p,points[(i+1)%3]));
 return !(v.some(n=>n<0)&&v.some(n=>n>0));
}
export function porePick(faces,x,y){return [...faces].reverse().find(f=>triangleContains(f.points,x,y))||null;}
export class ImagePreview{
 constructor(){this.node=document.getElementById('image-preview');}
 show(title,body,event){
  if(!this.node)return;const parent=this.node.parentElement,b=parent.getBoundingClientRect();
  document.getElementById('preview-title').textContent=title;document.getElementById('preview-body').textContent=body;
  this.node.hidden=false;const x=event?event.clientX-b.left+18:16,y=event?event.clientY-b.top+18:16;
  this.node.style.left=Math.max(8,Math.min(x,b.width-290))+'px';this.node.style.top=Math.max(8,Math.min(y,b.height-190))+'px';
 }
 hide(){if(this.node)this.node.hidden=true;}
}
