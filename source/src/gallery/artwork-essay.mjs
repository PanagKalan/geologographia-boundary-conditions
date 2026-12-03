import {setSheetYear} from './layer9-sheet.mjs';
import {paintDwellingHorizon} from './horizon-plate.mjs';
import {paintCartographicMontage} from './cartographic-montage.mjs';
import {paintCounterground} from './counterground.mjs';
import {paintFieldAtlas} from './field-atlas.mjs';
import {paintSubsurfaceAtlas} from './subsurface-atlas.mjs';
import {paintInscribedAtlas} from './inscribed-atlas.mjs';
import {artworkAccounts} from './artwork-accounts.mjs';
import {paintLandscapePlate} from './landscape-plate.mjs';
import {paintSpeculativePlate} from './speculative-plate.mjs';
import {paintAtlasReading} from './composition-reading.mjs';
import {visitComposition} from './visitor-tools.mjs';
import {cartographicPoint} from './cartographic-point.mjs';
import {paintCarbonPlate} from './carbon-plate.mjs';
export function artworkLayout(width,height,emphasis='relation'){
 const margin=Math.max(22,width*.025),gap=width*.028,head=Math.min(154,height*.22),foot=Math.min(190,height*.27),body=Math.max(110,height-head-foot),portrait=width/height<1.1;
 if(portrait){const available=height-head-foot-2*gap,a=available*(emphasis==='relation'?.44:.28),g=available*(emphasis==='ground'?.44:.28),m=available*(emphasis==='model'?.44:.28);return{width,height,margin,portrait,atlas:{x:margin,y:head,w:width-2*margin,h:a},layers:{x:margin,y:head+a+gap,w:width-2*margin,h:g},model:{x:margin,y:head+a+g+2*gap,w:width-2*margin,h:m},inscription:{x:margin,y:height-foot+12,w:width-2*margin,h:foot-28}};}
 if(height<800){const usable=width-margin*2-gap*2,large=usable*.46,small=(usable-large)/2,order=emphasis==='ground'?['layers','atlas','model']:emphasis==='model'?['model','atlas','layers']:['atlas','layers','model'],regions={};let x=margin;order.forEach((key,i)=>{const w=i===0?large:small;regions[key]={x,y:head,w,h:body};x+=w+gap;});return{width,height,margin,portrait,...regions,inscription:{x:margin,y:height-foot+12,w:width-2*margin,h:foot-28}};}
 const left={x:margin,y:head,w:width*.54-margin-gap,h:body},top={x:width*.54,y:head,w:width*.46-margin,h:(body-gap)*.54},bottom={...top,y:head+(body-gap)*.54+gap,h:(body-gap)*.46};
 return{width,height,margin,portrait,...(emphasis==='ground'?{layers:left,atlas:top,model:bottom}:emphasis==='model'?{model:left,atlas:top,layers:bottom}:{atlas:left,layers:top,model:bottom}),inscription:{x:margin,y:height-foot+12,w:width-2*margin,h:foot-28}};
}
export {artworkAccounts} from './artwork-accounts.mjs';
// PNG and SVG share the complete drawing and its chosen emphasis.
export function paintArtworkSurface(c,o,data,{width,height,print=false},{text,line,boundedLines,referenceSheets,field}){
 setSheetYear(o);
 if(o.plateStyle==='horizon')return paintDwellingHorizon(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='montage')return paintCartographicMontage(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='fieldatlas')return paintFieldAtlas(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='counterground')return paintCounterground(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='subsurface')return paintSubsurfaceAtlas(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(['inscribed','relations'].includes(o.plateStyle))return paintInscribedAtlas(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='landscape')return paintSpeculativePlate(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='archive')return paintLandscapePlate(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 if(o.plateStyle==='carbon')return paintCarbonPlate(c,o,data,{width,height,print},{text,line,boundedLines,referenceSheets,field});
 const layout=artworkLayout(width,height,o.emphasis||'relation'),{D,R,S,E,A,W,visit}=data,composition=visitComposition(visit,A),sample=S.sample(D,o.family,o.time),kept=cartographicPoint(o,{D,S,visit}),ink='#27332e',muted='#697361';
 c.save();c.fillStyle='#eeeadd';c.fillRect(0,0,width,height);text(c,'GEOLOGO-GRAPHIA / BOUNDARY CONDITIONS',layout.margin,25,13,undefined,muted);
 const titleSize=Math.min(54,width*.035,layout.atlas.y*.32),titleY=layout.atlas.y*.57;text(c,'What leaves our sight',layout.margin,titleY,titleSize,'Instrument, Georgia, serif',ink);text(c,'still occupies a place.',layout.margin,titleY+titleSize*.94,titleSize,'Instrument, Georgia, serif',ink);
 const lens=o.lens||composition.reading_lens||'open',side=width*.58;text(c,lens==='open'?'An open reading.':lens.charAt(0).toUpperCase()+lens.slice(1)+' / a way of looking.',side,titleY,Math.min(29,width*.019),'Instrument, Georgia, serif',muted);if(composition.process_focus)text(c,'KEPT PROCESS / '+composition.process_focus.toUpperCase(),side,titleY+31,13,undefined,muted);
 const a=layout.atlas;line(c,a.x,a.y,a.x+a.w,a.y,'#87907f55',.7);text(c,'01 / YOUR RELATION',a.x,a.y+23,15,undefined,muted);const mapBox={x:a.x,y:a.y+35,w:a.w,h:Math.max(45,a.h-96)};
 c.save();c.translate(mapBox.x,mapBox.y);const drawing=paintAtlasReading(c,{A,W,visit,options:o},{width:mapBox.w,height:mapBox.h},{artwork:true});c.restore();const offset=p=>({...p,x:p.x+mapBox.x,y:p.y+mapBox.y});drawing.points=drawing.points.filter(p=>p.selected).map(offset);drawing.curves=drawing.curves.map(curve=>({...curve,a:offset(curve.a),b:offset(curve.b),control:offset(curve.control)}));
 boundedLines(c,composition.places.map(p=>p.ordinal+' '+p.name+' ('+p.country+')').join('  /  ')||'Choose archival places to compose a relation.',a.x,a.y+a.h-34,a.w,2,16,21);
 const g=layout.layers;line(c,g.x,g.y,g.x+g.w,g.y,'#87907f55',.7);text(c,'02 / INTERPRETED GROUND',g.x,g.y+23,15,undefined,muted);referenceSheets(c,R,o,{x:g.x,y:g.y+34,w:g.w,h:Math.max(35,g.h-66)},true,'artwork');const depths=R.layers.map(p=>p.mean_depth_m_bsl);text(c,o.referenceCount+' outlines / '+Math.min(...depths).toFixed(1)+'–'+Math.max(...depths).toFixed(1)+' m bsl',g.x,g.y+g.h-8,13,undefined,muted);
 const m=layout.model;line(c,m.x,m.y,m.x+m.w,m.y,'#87907f55',.7);text(c,'03 / '+o.family+' / '+(sample.family?.role||'UNEXPORTED')+' / '+o.time/3600+' MODEL h'+(o.example?' / CURATED EXAMPLE':''),m.x,m.y+23,15,undefined,muted);
 const accounts=artworkAccounts(o.modelAccount||'comparison'),boxes=[];for(const [i,[kind,label]]of accounts.entries()){const box={x:m.x+i*m.w/accounts.length,y:m.y+57,w:m.w/accounts.length-(accounts.length>1?12:0),h:Math.max(25,m.h-127)};field(c,D,S,sample,kind,box,kept,{floor:.32,radius:1.3});text(c,label,box.x,box.y-9,13,undefined,muted);boxes.push({...box,kind});}
 text(c,'Fixed log: 0–'+(o.modelAccount==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum).toExponential(3)+' / opacity floor 0.32',m.x,m.y+m.h-47,12,undefined,muted);
 if(o.modelAccount==='error'){const y=m.y+m.h-27;c.strokeStyle=muted;c.fillStyle=muted;c.lineWidth=1;c.beginPath();c.arc(m.x+4,y-4,3,0,Math.PI*2);c.stroke();text(c,'ML lower',m.x+13,y,13,undefined,muted);c.beginPath();c.arc(m.x+94,y-4,3,0,Math.PI*2);c.fill();text(c,'ML higher / fixed log',m.x+103,y,13,undefined,muted);}else text(c,'Dimensionless / fixed log brightness',m.x,m.y+m.h-27,13,undefined,muted);
 text(c,'TEST L1: simpler '+(E.metrics.test_L1_baseline*100).toFixed(2)+'% / ML '+(E.metrics.test_L1_ML*100).toFixed(2)+'%',m.x,m.y+m.h-7,14,undefined,ink);
 const q=layout.inscription;line(c,q.x,q.y-2,width-layout.margin,q.y-2,'#87907f66',.7);text(c,'GRAPHIA / A QUESTION TO CARRY',q.x,q.y+23,13,undefined,muted);boundedLines(c,o.question||'An unanswered question remains.',q.x,q.y+58,q.w*.56,2,Math.min(35,width*.023),38,'Instrument, Georgia, serif');const right=q.x+q.w*.60;if(o.response)boundedLines(c,'After looking: '+o.response,right,q.y+28,q.w*.40,3,16,22);
 text(c,composition.has_future_request?'48 h requested / no image supplied':'24 h / no later prediction supplied',right,q.y+q.h-35,14,undefined,muted);
 text(c,'Panagiotis Kalantzis / 2026 · Visitor-composed relations, not transport routes.',layout.margin,height-43,12,undefined,muted);text(c,'The Sleipner Group, Sleipner CO₂ Reference Dataset 2019 · Adapted material · Ground/model alignment unverified.',layout.margin,height-26,11,undefined,muted);text(c,'Terms: co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf · Model '+D.source_model_sha256.slice(0,12)+'… / reference '+R.source_file_sha256.slice(0,12)+'…',layout.margin,height-9,10,undefined,muted);
 c.restore();return{layout,drawing,modelBoxes:boxes,scope:'RESPONSIVE_VISITOR_COMPOSED_ARTWORK',emphasis:o.emphasis||'relation',model_account:o.modelAccount||'comparison',source_values_changed:false};
}
