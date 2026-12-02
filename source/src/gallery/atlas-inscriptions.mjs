// Screen-space inscriptions. Archive coordinates and the visitor's order stay fixed.
const intersects=(a,b,pad=6)=>a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;
function fit(c,text,width){let s=String(text);while(s.length&&c.measureText(s+'…').width>width)s=s.slice(0,-1);return s+'…';}
function lines(c,text,width){
 const words=String(text).split(/\s+/),out=[];let line='';
 for(let i=0;i<words.length;i++){
  const next=line?line+' '+words[i]:words[i];
  if(c.measureText(next).width<=width){line=next;continue;}
  if(!line){out.push(fit(c,words[i],width));line='';}else{out.push(line);line=words[i];}
  if(out.length===1){const rest=[line,...words.slice(i+1)].filter(Boolean).join(' ');out.push(c.measureText(rest).width<=width?rest:fit(c,rest,width));return out;}
 }if(line)out.push(line);return out.length?out:[''];
}
export function placeAtlasNames(c,marks,width,height,{mobile=false,focusId=null,previous=[],obstacles=marks}={}){
 const placed=[],margin=10,maxWidth=Math.min(mobile?166:190,width-2*margin),nameSize=mobile?14:13,countrySize=12;
 const namedId=marks.find(p=>p.id===focusId)?.id||marks.at(-1)?.id;
 for(const p of marks){
  const named=!mobile||p.id===namedId;c.font=nameSize+'px Manrope, Arial, sans-serif';
  const nameLines=named?lines(c,p.name,maxWidth-32):[],country=named?String(p.country):'';
  let w=22,h=22;
  if(named){const a=Math.max(...nameLines.map(s=>c.measureText(s).width));c.font=countrySize+'px Manrope, Arial, sans-serif';w=Math.min(maxWidth,Math.max(a,c.measureText(country).width)+32);h=nameLines.length*17+19;}
  const old=previous.find(q=>q.id===p.id&&!!q.nameLines?.length===named),candidates=[];
  if(old&&Math.hypot(old.labelX-p.x,old.labelY-p.y)<160)candidates.push([old.box.x,old.box.y]);
  for(const d of [18,44,76,116,160,210,270])for(const [sx,sy]of [[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[0,1],[1,0],[-1,0]]){
   candidates.push([p.x+(sx>0?d:sx<0?-d-w:-w/2),p.y+(sy>0?d:sy<0?-d-h:-h/2)]);
  }
  let best=null;
  for(const [xx,yy]of candidates){
   const box={x:Math.max(margin,Math.min(width-margin-w,xx)),y:Math.max(margin,Math.min(height-margin-h,yy)),w,h};
   if(placed.some(q=>intersects(box,q.box)))continue;
   // A text label must not cover another selected light.
   if(obstacles.some(q=>q.id!==p.id&&q.x>=box.x-7&&q.x<=box.x+w+7&&q.y>=box.y-7&&q.y<=box.y+h+7))continue;
   const labelX=box.x+11,labelY=box.y+11,distance=Math.hypot(labelX-p.x,labelY-p.y),continuity=old?Math.hypot(box.x-old.box.x,box.y-old.box.y)*.22:0,score=distance+continuity;
   if(!best||score<best.score)best={box,labelX,labelY,score};
  }
  // In an exceptionally small or crowded view, keep the light pickable and its
  // complete name in the selection list rather than overlap neighbouring text.
  if(!best)continue;
  placed.push({...p,...best,radius:11,nameLines,country,nameSize,countrySize});
 }return placed;
}
export function hitAtlasInscription(labels,x,y,padding=5){
 return labels.find(p=>p.box&&x>=p.box.x-padding&&x<=p.box.x+p.box.w+padding&&y>=p.box.y-padding&&y<=p.box.y+p.box.h+padding)||null;
}
export function paintAtlasNames(c,placed,{focused=null}={}){
 c.save();
 for(const p of placed){
  c.strokeStyle=p.colour;c.globalAlpha=p.id===focused?.9:.5;c.lineWidth=.8;
  if(Math.hypot(p.x-p.labelX,p.y-p.labelY)>23){c.beginPath();c.moveTo(p.x,p.y);const dx=p.labelX-p.x,dy=p.labelY-p.y,n=Math.hypot(dx,dy);c.lineTo(p.labelX-dx/n*11,p.labelY-dy/n*11);c.stroke();}
  c.globalAlpha=1;c.fillStyle=p.colour;c.beginPath();c.arc(p.x,p.y,p.id===focused?4:3,0,Math.PI*2);c.fill();
  c.fillStyle='#0a1111';c.beginPath();c.arc(p.labelX,p.labelY,11,0,Math.PI*2);c.fill();c.strokeStyle=p.colour;c.stroke();
  c.fillStyle=p.colour;c.font='12px Manrope, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(p.ordinal),p.labelX,p.labelY+.5);
  c.textAlign='left';c.textBaseline='alphabetic';
  if(p.nameLines.length){
   // A fine dark text halo preserves legibility over stipple without a card.
   c.font=p.nameSize+'px Manrope, Arial, sans-serif';c.lineWidth=3;c.strokeStyle='#071011';
   p.nameLines.forEach((s,i)=>{const x=p.box.x+28,y=p.box.y+13+i*17;c.strokeText(s,x,y);c.fillStyle=p.id===focused?'#fff6df':'#eceee3';c.fillText(s,x,y);});
   c.font=p.countrySize+'px Manrope, Arial, sans-serif';const y=p.box.y+p.nameLines.length*17+12;c.strokeText(p.country,p.box.x+28,y);c.fillStyle='#b8cac0';c.fillText(p.country,p.box.x+28,y);
  }
 }c.restore();return placed;
}
