// The visit as an atlas of plates. Every scene is one numbered plate of one
// act, in visiting order: GEO, LOGOS, VOID, GRAPHIA. This is the single numbering
// of the visit; it describes the order of the artwork, not any data.
export const PLATE_SCOPE='PLATE_NUMBERING_OF_THE_VISIT_NOT_DATA';
export const ACT_ORDER=Object.freeze(['geo','logos','void','graphia']);
export const ACT_NAMES=Object.freeze({geo:'GEO',logos:'LOGOS',void:'VOID',graphia:'GRAPHIA'});
export const PLATES=Object.freeze([
 {n:1,act:'geo',key:'cover',title:'What leaves our sight',movement:'surface'},
 {n:2,act:'geo',key:'method',title:'What is GeoLogo-Graphia?',movement:'surface'},
 {n:3,act:'geo',key:'hidden',title:'Hidden landscapes',movement:'surface'},
 {n:4,act:'geo',key:'ccs',title:'Carbon capture and storage',movement:'surface'},
 {n:5,act:'geo',key:'atlas',title:'Carbon infrastructure around the world',movement:'elsewhere'},
 {n:6,act:'geo',key:'descent',title:'Below the sea at Sleipner',movement:'ground'},
 {n:7,act:'logos',key:'outlines',title:'Nine interpreted outlines',movement:'outlines'},
 {n:8,act:'logos',key:'surveys',title:'The seismic surveys',movement:'accounts'},
 {n:9,act:'logos',key:'computed',title:'The computed account',movement:'accounts'},
 {n:10,act:'logos',key:'field',title:'The field test',movement:'accounts'},
 {n:11,act:'logos',key:'climate',title:'Stored is not avoided',movement:'accounts'},
 {n:12,act:'void',key:'closure',title:'After closure',movement:'closure'},
 {n:13,act:'graphia',key:'map',title:'Your map',movement:'sheet'},
 // the epilogue closes the visit.
 {n:14,act:'graphia',key:'epilogue',title:'What remains with you',movement:'sheet'}
].map(Object.freeze));
const OPENING_PLATES=Object.freeze({0:1,1:2,2:3,4:4,3:12});
export function plateFor(state){
 const route=state?.route,chapter=state?.score?.chapter??0;
 const n=route==='opening'?(OPENING_PLATES[chapter]??1):route==='atlas'?5:route==='passage'?6:route==='layers'?7:route==='model'?8:route==='evaluation'?({surveys:8,field:10,climate:11})[state.evaluationPage]??9:route==='ending'?(state.endingPage==='epilogue'?14:13):1;
 return PLATES[n-1];
}
export const plateNumber=n=>String(n).padStart(2,'0');
export const plateLabel=plate=>ACT_NAMES[plate.act]+' · PLATE '+plateNumber(plate.n);
export const plateIndex=plate=>'Plate '+plateNumber(plate.n)+' of '+PLATES.length+' · '+plate.title;
// the authored specimens fill more of the plate on a wide screen. A display
// zoom only; the visitor's own zoom stays within the existing limits.
export function plateZoom(kind,width=globalThis.window?.innerWidth??1024){return kind==='opening'&&width>=1000?1.2:1;}
