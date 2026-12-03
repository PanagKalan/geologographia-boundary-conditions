// evidential registers. One visual language identifies how each image
// knows the ground. The marks describe provenance; they never alter a value.
export const REGISTER_SCOPE='EVIDENTIAL_STATUS_OF_THE_IMAGE_NOT_A_SCIENTIFIC_VALUE';
export const REGISTER_ORDER=Object.freeze(['archival','authored','interpreted','computed','composed','void']);
export const REGISTERS=Object.freeze({
 archival:Object.freeze({name:'Archival',short:'Dated records',colour:'#dfe9cf',meaning:'Places, names and public accounts from an archive, with approximate locations and the date of each source. Not a survey.'}),
 authored:Object.freeze({name:'Authored',short:'Drawn by me',colour:'#e3b878',meaning:'Illustrations that explain a process or a relation. They have no site coordinates and measure no flow or amount.'}),
 interpreted:Object.freeze({name:'Interpreted',short:'Interpreted outlines',colour:'#8fd0c4',meaning:'Interpreted footprints of stored CO₂: outlines from the Sleipner 2019 reference dataset, placed at representative depths, and the Layer 9 footprints I picked from the 4D seismic surveys. A footprint is an area, not a volume or a mass.'}),
 computed:Object.freeze({name:'Computed',short:'Computed values',colour:'#f0eee5',meaning:'Numbers from finished computer models: a one-day calculation, a machine-learning imitation of it and a simpler estimate; and a simulation of Layer 9 from 1999 to 2010, calibrated on the seismic surveys of 2001–2006. One point or cell is one model cell.'}),
 composed:Object.freeze({name:'Composed',short:'Composed by you',colour:'#c9e36f',meaning:'The places you choose, the line you write between them and your question. A relation, not a pipeline or a measured flow.'}),
 void:Object.freeze({name:'Void',short:'Not available',colour:'#8b938d',meaning:'Evidence this work does not have, such as a field after 24 model hours or tonnes from an outline. It is never drawn as zero.'})
});

// Which registers are present in a given view of the exhibition.
export function registersFor(state){
 const route=state?.route,chapter=state?.score?.chapter??0;
 if(route==='opening')return chapter===3?['authored','void']:chapter>=5?['archival','composed']:['authored'];
 if(route==='atlas')return['archival','authored','composed'];// the landscape below the surface is drawn
 if(route==='passage')return['interpreted','authored'];
 if(route==='layers')return['interpreted'];
 if(route==='model')return['computed'];
 if(route==='evaluation')return state.evaluationPage==='field'?['interpreted','computed','void']:state.evaluationPage==='surveys'?['interpreted','void']:state.evaluationPage==='climate'?['archival','void']:['computed','interpreted'];
 if(route==='ending')return['archival','interpreted','computed','composed','void'];
 return['authored'];
}
export function registerCaption(state){
 const route=state?.route,chapter=state?.score?.chapter??0;
 if(route==='opening')return chapter===3?'An imagined scene, and what the evidence cannot show':chapter===4?'A drawing of the process':chapter>=5?'Dated records and your connection':'A drawing, not a real site';
 if(route==='atlas')return'Dated records, a drawn relation and your connection';
 if(route==='passage')return'Interpreted outlines and a drawing';
 if(route==='layers')return'Interpreted outlines';
 if(route==='model')return'Results of a computer model';
 if(route==='evaluation')return state.evaluationPage==='field'?'Seismic footprints, a calibrated simulation and what they cannot show':state.evaluationPage==='surveys'?'Seismic footprints and the surveys that are not public':state.evaluationPage==='climate'?'Dated records and what storage does not avoid':'A calibrated simulation, with the footprints it was fitted to';
 if(route==='ending')return'Your map';
 return'A drawing';
}

// 16 × 16 inline SVG marks for the interface.
const SVG_PATHS={
 archival:'<rect x="3" y="3" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>',
 authored:'<path d="M8 2.2 13.8 8 8 13.8 2.2 8Z" fill="none" stroke="currentColor" stroke-width="1.2"/>',
 interpreted:'<path d="M2 6.2q3-2.6 6 0t6 0M2 10.6q3-2.6 6 0t6 0" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
 computed:'<circle cx="8" cy="4.4" r="1.6" fill="currentColor"/><circle cx="4.2" cy="11" r="1.6" fill="currentColor"/><circle cx="11.8" cy="11" r="1.6" fill="currentColor"/>',
 composed:'<path d="M3.2 11.6Q8 2.4 12.8 11.6" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="3.2" cy="11.6" r="1.7" fill="currentColor"/><circle cx="12.8" cy="11.6" r="1.7" fill="currentColor"/>',
 void:'<rect x="3" y="3" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M3 9.5 9.5 3M6.5 13 13 6.5" stroke="currentColor" stroke-width="1"/>'
};
export function registerIcon(kind){
 if(!SVG_PATHS[kind])throw Error('UNKNOWN_EVIDENTIAL_REGISTER');
 return'<svg class="register-glyph" data-register="'+kind+'" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">'+SVG_PATHS[kind]+'</svg>';
}

// The same marks painted on a canvas or the vector adapter.
export function paintRegisterGlyph(c,kind,x,y,size,colour){
 if(!SVG_PATHS[kind])throw Error('UNKNOWN_EVIDENTIAL_REGISTER');
 const k=size/16,P=(px,py)=>[x+(px-8)*k,y+(py-8)*k],lw=Math.max(.8,1.2*k);
 c.save();c.strokeStyle=colour;c.fillStyle=colour;c.lineWidth=lw;c.setLineDash?.([]);
 const square=()=>{const [a,b]=P(3,3);c.beginPath();c.rect(a,b,10*k,10*k);c.stroke();};
 const dot=(px,py,r)=>{const [a,b]=P(px,py);c.beginPath();c.arc(a,b,r*k,0,Math.PI*2);c.fill();};
 if(kind==='archival'){square();dot(8,8,1.6);}
 else if(kind==='authored'){c.beginPath();for(const [i,[px,py]]of [[8,2.2],[13.8,8],[8,13.8],[2.2,8]].entries()){const [a,b]=P(px,py);i?c.lineTo(a,b):c.moveTo(a,b);}c.closePath();c.stroke();}
 else if(kind==='interpreted'){for(const yy of [6.2,10.6]){c.beginPath();let [a,b]=P(2,yy);c.moveTo(a,b);let [qa,qb]=P(5,yy-2.6);[a,b]=P(8,yy);c.quadraticCurveTo(qa,qb,a,b);[qa,qb]=P(11,yy+2.6);[a,b]=P(14,yy);c.quadraticCurveTo(qa,qb,a,b);c.stroke();}}
 else if(kind==='computed'){dot(8,4.4,1.6);dot(4.2,11,1.6);dot(11.8,11,1.6);}
 else if(kind==='composed'){c.beginPath();let [a,b]=P(3.2,11.6);c.moveTo(a,b);const [qa,qb]=P(8,2.4);[a,b]=P(12.8,11.6);c.quadraticCurveTo(qa,qb,a,b);c.stroke();dot(3.2,11.6,1.7);dot(12.8,11.6,1.7);}
 else{square();c.lineWidth=Math.max(.7,k);for(const [[x1,y1],[x2,y2]]of [[[3,9.5],[9.5,3]],[[6.5,13],[13,6.5]]]){const [a,b]=P(x1,y1),[cc,d]=P(x2,y2);c.beginPath();c.moveTo(a,b);c.lineTo(cc,d);c.stroke();}}
 c.restore();
}
