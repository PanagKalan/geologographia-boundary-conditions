// The same authored painter can emit editable vector paths and real text.
// Source values are never rasterized, inferred, sampled or sent to a service.
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const n=x=>Number(x.toFixed(4));
const defaults={fillStyle:'#000000',strokeStyle:'#000000',globalAlpha:1,lineWidth:1,font:'10px sans-serif',textAlign:'left',textBaseline:'alphabetic',lineCap:'butt',lineJoin:'miter'};
export class SvgCanvas{
 constructor(width,height,measure){Object.assign(this,defaults);this.width=width;this.height=height;this.measure=measure;this.matrix=[1,0,0,1,0,0];this.stack=[];this.clips=[];this.defs=[];this.items=[];this.dash=[];this.path='';}
 save(){this.stack.push({...Object.fromEntries(Object.keys(defaults).map(k=>[k,this[k]])),matrix:[...this.matrix],clips:[...this.clips],dash:[...this.dash]});}
 restore(){const s=this.stack.pop();if(s)Object.assign(this,s);}
 setTransform(a,b,c,d,e,f){this.matrix=[a,b,c,d,e,f];}
 transform(a,b,c,d,e,f){const m=this.matrix;this.matrix=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]];}
 translate(x,y){this.transform(1,0,0,1,x,y);}scale(x,y){this.transform(x,0,0,y,0,0);}rotate(a){this.transform(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0);}
 beginPath(){this.path='';this.last=null;}
 moveTo(x,y){this.path+='M'+n(x)+' '+n(y);this.last=[x,y];}
 lineTo(x,y){if(!this.last)this.moveTo(x,y);else{this.path+='L'+n(x)+' '+n(y);this.last=[x,y];}}
 closePath(){this.path+='Z';}
 rect(x,y,w,h){this.path+=`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;this.last=[x,y];}
 quadraticCurveTo(a,b,x,y){this.path+=`Q${n(a)} ${n(b)} ${n(x)} ${n(y)}`;this.last=[x,y];}
 bezierCurveTo(a,b,c,d,x,y){this.path+=`C${n(a)} ${n(b)} ${n(c)} ${n(d)} ${n(x)} ${n(y)}`;this.last=[x,y];}
 arc(x,y,r,a,b,ccw=false){
  const sx=x+r*Math.cos(a),sy=y+r*Math.sin(a);if(!this.last)this.moveTo(sx,sy);else if(Math.hypot(this.last[0]-sx,this.last[1]-sy)>1e-6)this.lineTo(sx,sy);
  const full=Math.abs(b-a)>=Math.PI*2-1e-6,delta=ccw?-1:1;
  const end=t=>{const px=x+r*Math.cos(t),py=y+r*Math.sin(t);this.path+=`A${n(r)} ${n(r)} 0 ${full?0:Math.abs(b-a)>Math.PI?1:0} ${ccw?0:1} ${n(px)} ${n(py)}`;this.last=[px,py];};
  if(full){end(a+delta*Math.PI);end(a+delta*Math.PI*2);}else end(b);
 }
 setLineDash(a){this.dash=[...a];}
 attrs(colour){const alpha=/^#[\da-f]{8}$/i.test(colour)?parseInt(colour.slice(7),16)/255:1;return{colour:alpha===1?colour:colour.slice(0,7),opacity:n(this.globalAlpha*alpha)};}
 put(s){for(const id of this.clips)s=`<g clip-path="url(#${id})">${s}</g>`;this.items.push(s);}
 matrixAttr(){return ' transform="matrix('+this.matrix.map(n).join(' ')+')"';}
 fill(){const a=this.attrs(this.fillStyle);this.put(`<path d="${this.path}" fill="${esc(a.colour)}" opacity="${a.opacity}"${this.matrixAttr()}/>`);}
 stroke(){const a=this.attrs(this.strokeStyle);this.put(`<path d="${this.path}" fill="none" stroke="${esc(a.colour)}" stroke-width="${n(this.lineWidth)}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"${this.dash.length?' stroke-dasharray="'+this.dash.map(n).join(' ')+'"':''} opacity="${a.opacity}"${this.matrixAttr()}/>`);}
 clip(){const id='clip'+this.defs.length;this.defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path d="${this.path}"${this.matrixAttr()}/></clipPath>`);this.clips.push(id);}
 fillRect(x,y,w,h){const a=this.attrs(this.fillStyle);this.put(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${esc(a.colour)}" opacity="${a.opacity}"${this.matrixAttr()}/>`);}
 strokeRect(x,y,w,h){const path=this.path,last=this.last;this.beginPath();this.rect(x,y,w,h);this.stroke();this.path=path;this.last=last;}
 clearRect(){}
 measureText(s){this.measure.font=this.font;return this.measure.measureText(s);}
 fillText(s,x,y){const a=this.attrs(this.fillStyle),match=this.font.match(/([\d.]+)px\s+(.+)/),size=match?.[1]||'10',family=match?.[2]||'sans-serif',anchor=this.textAlign==='center'?'middle':['right','end'].includes(this.textAlign)?'end':'start';this.put(`<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-family="${esc(family)}" text-anchor="${anchor}" fill="${esc(a.colour)}" opacity="${a.opacity}"${this.matrixAttr()}>${esc(s)}</text>`);}
 toSVG({title='GeoLogo-Graphia: Boundary Conditions',description='',fontCss='',terms=''}={}){return`<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-labelledby="art-title" aria-describedby="art-desc"><title id="art-title">${esc(title)}</title><desc id="art-desc">${esc(description)}</desc>${terms?'<metadata id="art-source-terms">'+esc(terms)+'</metadata>':''}<defs><style>${fontCss}</style>${this.defs.join('')}</defs>${this.items.join('')}</svg>`;}
}

export async function svgFontCss(doc=globalThis.document){
 const faces=[];
 for(const sheet of doc?.styleSheets||[]){try{for(const rule of sheet.cssRules||[]){if(!rule.cssText?.startsWith('@font-face'))continue;const family=rule.style?.getPropertyValue('font-family')||'',src=rule.style?.getPropertyValue('src')||'';if(/Instrument|Manrope/.test(family)&&!faces.some(p=>p.family===family))faces.push({family,src});}}catch{/* Other-origin style sheets are not read. */}}
 const result=[];
 for(const face of faces){let url=face.src.match(/url\(["']?([^"')]+)["']?\)/)?.[1];if(!url)continue;
  if(!url.startsWith('data:')){const response=await fetch(new URL(url,doc.baseURI));if(!response.ok)throw Error('VECTOR_FONT_UNAVAILABLE');const bytes=new Uint8Array(await response.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));url='data:font/woff2;base64,'+btoa(binary);}
  result.push(`@font-face{font-family:${face.family};font-style:normal;font-weight:400;src:url('${url}') format('woff2');}`);
 }
 return result.join('');
}
