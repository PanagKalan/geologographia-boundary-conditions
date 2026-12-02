import {careReading} from './critical-reading.mjs';
// A responsive reading, rather than a crop enlarged from a small print label.
export function paintInscriptionReading(c,o,{width:w,height:h}){
 const m=w<600?24:40,care=careReading(o.care);c.save();c.fillStyle='#eeeadd';c.fillRect(0,0,w,h);
 const text=(s,x,y,size=16,serif=false)=>{c.fillStyle='#293d36';c.font=size+'px '+(serif?'Instrument, Georgia, serif':'Manrope, Arial, sans-serif');c.fillText(s,x,y);};
 function wrap(s,y,size,rows=3){c.font=size+'px Instrument, Georgia, serif';let row='',count=0;for(const word of s.split(' ')){const next=row+(row?' ':'')+word;if(row&&c.measureText(next).width>w-2*m){text(row,m,y,size,true);y+=size*1.14;row=word;if(++count>=rows-1)break;}else row=next;}if(row)text(row,m,y,size,true);return y;}
 text('GRAPHIA / A QUESTION KEPT WITH THE IMAGE',m,32,w<600?11:13);
 const size=Math.min(w<600?36:54,Math.max(26,h*.13));const y=wrap(o.question||care.question,Math.max(80,h*.24),size,3);
 if(o.response)wrap(o.response,Math.max(y+52,h*.65),Math.min(29,w*.035),3);else text(care.title,m,Math.max(y+52,h*.68),w<600?19:25,true);
 const end=h-36; c.strokeStyle='#6c7b6555';c.lineWidth=1;c.beginPath();c.moveTo(m,end);c.lineTo(w-m,end);c.stroke();
 for(const [i,t]of [0,6,12,18,24].entries()){const x=m+i*(w-2*m)/4;c.fillStyle='#293d36';c.beginPath();c.arc(x,end,o.time===t*3600?4:2,0,Math.PI*2);c.fill();text(t+' h',x-(i===4?25:0),end+22,11);}
 c.restore();return{care:o.care||'time',question:o.question,response:o.response||null,time_seconds:o.time,model_changed:false};
}
