// Small drawings that carry the meaning of the first plates, so the text can stay
// short. Each is an explanatory diagram in the work's line language: no site, scale,
// depth or quantity is drawn, except where a label says so.
export const FIGURE_SCOPE='EXPLANATORY_PICTOGRAMS_NO_SITE_SCALE_OR_QUANTITY';
const INK='#d6decc',SOFT='#8f9b8f',GOLD='#e3b878',SEA='#8fb6c9',LABEL='#c3cdbd';
const svg=(label,w,h,body)=>`<svg class="plate-figure" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label}"><title>${label}</title>${body}</svg>`;
const text=(x,y,s,{fill=LABEL,size=10.5,anchor='start',face='Manrope, Arial, sans-serif',italic=false}={})=>`<text x="${x}" y="${y}" fill="${fill}" stroke="none" font-size="${size}" font-family="${face}"${italic?' font-style="italic"':''} text-anchor="${anchor}">${s}</text>`;
const waves=(x0,x1,y,step=18)=>{let d=`M${x0} ${y}`;for(let x=x0;x<x1;x+=step)d+=`q${step/4} -4 ${step/2} 0t${step/2} 0`;return`<path d="${d}" stroke="${SEA}"/>`;};

// Plate 01: what we use is in sight; what it depends on lies below the line.
const cover=svg('Above the ground line, a city and a phone. Below it, a mine, buried waste and a cable on the seabed; under the sea, a store of carbon dioxide.',440,172,
 `<path d="M10 74H252" stroke="${INK}"/>${waves(252,430,74)}<path d="M252 96H430" stroke="${SOFT}" stroke-dasharray="2 4"/>`+
 `<path d="M22 74V44h14v30M40 74V30h16v44M60 74V50h12v24M76 74V38h12v36" stroke="${INK}"/><rect x="100" y="48" width="12" height="20" rx="2.5"/><path d="M104 64h4"/>`+
 `<path d="M136 74l8 9h40l8-9M146 83l7 9h22l7-9M155 92l6 8h10l6-8" stroke="${INK}"/>`+
 `<path d="M206 74c6-12 30-12 36 0" stroke="${SOFT}"/><path d="M210 82h28M214 88h20" stroke="${SOFT}" stroke-dasharray="2 3"/>`+
 `<path d="M106 70v10c0 8 6 14 14 14h290" stroke="${GOLD}" stroke-dasharray="1 4" stroke-width="1.4"/>`+
 `<path d="M352 56v84" stroke="#e6d9ad"/><path d="M342 58h20v-6h-20z" stroke="#e6d9ad"/><path d="M262 124H430" stroke="#4a5a5e" stroke-width="5"/><ellipse cx="372" cy="146" rx="52" ry="10" fill="${GOLD}" fill-opacity=".28" stroke="${GOLD}" stroke-opacity=".7"/>`+
 text(10,18,'IN SIGHT',{size:9.5,fill:SOFT})+text(10,124,'OUT OF SIGHT',{size:9.5,fill:SOFT})+text(98,40,'a phone')+text(130,112,'a mine')+text(205,108,'buried waste')+text(270,90,'a cable on the seabed')+text(300,168,'a store of CO₂ under the sea')+text(366,48,'well')
);
// Plate 02: the four words of the method, each with what it stands for.
const methodCell=(x,word,gloss,colour,icon)=>`<g transform="translate(${x} 0)">${icon}${text(55,82,word,{size:11.5,anchor:'middle',fill:colour,face:'IBM Plex Mono, ui-monospace, monospace'})}${text(55,98,gloss,{anchor:'middle'})}</g>`;
const method=svg('The four words of the method: GEO, the ground; LOGOS, how we know it; GRAPHIA, how we draw it; VOID, where the evidence stops.',440,108,
 methodCell(0,'GEO','the ground','#dfe9cf',`<path d="M35 22h40v34H35zM35 33c10-4 30 4 40 0M35 44c10-4 30 4 40 0" stroke="${INK}"/><path d="M48 22v-8l7-5 7 5v8"/>`)+
 methodCell(110,'LOGOS','how we know it','#8fd0c4',`<path d="M34 56V16M34 56h44" stroke="${INK}"/><path d="M38 50c8-2 12-20 20-22s12 8 18 4" stroke="#8fd0c4"/><circle cx="46" cy="44" r="2" fill="#8fd0c4" stroke="none"/><circle cx="58" cy="28" r="2" fill="#8fd0c4" stroke="none"/><circle cx="70" cy="33" r="2" fill="#8fd0c4" stroke="none"/>`)+
 methodCell(220,'GRAPHIA','how we draw it','#c9e36f',`<path d="M32 50c8-6 16 2 24-4s14-2 22-8M32 40c8-6 16 2 24-4s14-2 22-8" stroke="${INK}"/><path d="M66 14l10 10-14 14-6 2 2-6z" stroke="#c9e36f"/>`)+
 methodCell(330,'VOID','where evidence stops','#a9b0aa',`<rect x="36" y="16" width="38" height="38" stroke="#a9b0aa" stroke-dasharray="3 4"/><path d="M50 32a5 5 0 1 1 7 4.6c-1.6.7-2 1.6-2 3.4" stroke="#a9b0aa"/><circle cx="55" cy="45" r="1.3" fill="#a9b0aa" stroke="none"/>`)
);
// Plate 03: one phone and the three places it depends on, matching the three drawings.
const hidden=svg('A phone linked to three places it depends on: a cable on the seabed, metals from a mine and buried waste.',300,150,
 `<rect x="14" y="52" width="26" height="46" rx="4"/><path d="M23 92h8"/>`+text(27,116,'a phone',{anchor:'middle'})+
 `<path d="M42 64C70 40 84 28 110 26M42 75h68M42 86c28 24 42 36 68 38" stroke="${GOLD}" stroke-dasharray="1 4" stroke-width="1.4"/>`+
 waves(116,170,18,13)+`<path d="M116 32h54" stroke="${SOFT}" stroke-dasharray="2 4"/><path d="M118 36c16 2 34 2 52-5" stroke="${GOLD}" stroke-width="1.4"/>`+
 `<path d="M116 68l7 8h40l7-8M126 76l6 8h22l6-8" stroke="${INK}"/>`+
 `<path d="M120 126c7-15 41-15 48 0z" stroke="${SOFT}"/><path d="M126 121h36M132 115h24" stroke="${SOFT}" stroke-dasharray="2 3"/><path d="M114 126h60" stroke="${INK}"/>`+
 text(182,24,'Energy',{fill:'#e3b878',size:11.5})+text(182,38,'a cable on the seabed',{size:11.5})+
 text(182,74,'Work',{fill:'#e3b878',size:11.5})+text(182,88,'metals from a mine',{size:11.5})+
 text(182,118,'Waste',{fill:'#e3b878',size:11.5})+text(182,132,'buried out of sight',{size:11.5})
);
export const PLATE_FIGURES=Object.freeze({cover,method,hidden});
export const figureFor=plate=>PLATE_FIGURES[plate?.key]||'';
