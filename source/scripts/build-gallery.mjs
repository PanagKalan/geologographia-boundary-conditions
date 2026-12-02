import fs from 'node:fs';import {build} from 'esbuild';
import {renderControlGraphics} from '../src/gallery/control-graphics.mjs';
import {renderOpeningGraphics} from '../src/gallery/opening-interface.mjs';
fs.mkdirSync('dist/fonts',{recursive:true});
for(const [family,names]of [['instrument-serif',['400-normal','400-italic']],['manrope',['400-normal','500-normal']]]){
 for(const variant of names){const name=family+'-latin-'+variant+'.woff2';fs.copyFileSync('node_modules/@fontsource/'+family+'/files/'+name,'dist/fonts/'+name);}
}
fs.copyFileSync('src/gallery/desktop.css','dist/desktop.css');
fs.copyFileSync('src/gallery/mobile-evaluation.css','dist/mobile-evaluation.css');
fs.copyFileSync('src/gallery/mobile-interaction.css','dist/mobile-interaction.css');
fs.copyFileSync('src/gallery/visitor-interface.css','dist/visitor-interface.css');
fs.copyFileSync('src/gallery/desktop-reading.css','dist/desktop-reading.css');
fs.copyFileSync('src/gallery/desktop-workspace.css','dist/desktop-workspace.css');
fs.copyFileSync('src/gallery/mobile-workspace.css','dist/mobile-workspace.css');
fs.copyFileSync('src/gallery/atlas-interface.css','dist/atlas-interface.css');
fs.copyFileSync('src/gallery/control-graphics.css','dist/control-graphics.css');
fs.copyFileSync('src/gallery/opening-interface.css','dist/opening-interface.css');
fs.copyFileSync('src/gallery/mobile-refinements.css','dist/mobile-refinements.css');
fs.copyFileSync('src/gallery/hybrid-edition.css','dist/hybrid-edition.css');
fs.copyFileSync('src/gallery/desktop-studio.css','dist/desktop-studio.css');
fs.copyFileSync('src/gallery/composition-studio.css','dist/composition-studio.css');
for(const name of ['continuous-surface','cartography-journey','essay','carbon-essay','spatial-essay','composition-field','return-reading','paper-reading','atlas-essay','exhibition-edition','experience','cartography-montage','descent','horizon','plain','drawing','plates','matter','figures'])fs.copyFileSync('src/gallery/'+name+'.css','dist/'+name+'.css');
fs.cpSync('src/gallery/assets','dist/assets',{recursive:true});
fs.writeFileSync('dist/index.html',renderControlGraphics(renderOpeningGraphics(fs.readFileSync('src/gallery/index.html','utf8'))));fs.copyFileSync('src/gallery/gallery.css','dist/gallery.css');
await build({entryPoints:['src/gallery/main.mjs'],outfile:'dist/gallery.js',bundle:true,format:'iife',target:['es2020'],minify:true,legalComments:'inline',loader:{'.woff2':'dataurl'}});
const notice='GeoLogo-Graphia: Boundary Conditions / Panagiotis Kalantzis, 2026.\nOriginal artistic and research contributions retain their author\'s rights.\nProgramming was assisted by AI coding tools. Simulations: MATLAB with MRST.\nNo proprietary reference-site code, recordings or images are included.\n\nThe Sleipner Group / Equinor (2020), Sleipner 2019 Benchmark Model, CO2DataShare, https://doi.org/10.11582/2020.00004. Adapted conditional-model material.\nSpecific dataset terms: https://co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf\nNo endorsement is claimed. No blanket licence for the MASTER system or original source data is granted.\n\nNorth Sea contextual satellite image: NASA Earth Observatory / Jesse Allen, Aqua–MODIS, 27 October 2006. Regional context. Source: https://science.nasa.gov/earth/earth-observatory/stormy-weather-in-the-north-sea-7084/\nNatural Earth outlines: public domain.\nThe prologue (GEOLOGO–GRAPHIA) is the author\'s own interactive instrument; it uses no third-party code, and its references are cited inside it.\nThe author\'s earlier studies (Carbon Atlas; Carbon Recursion reference geometry) are reused in the exhibition.\n\nThree.js 0.180.0 / Three.js authors / MIT\nIncludes OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, Line2, LineGeometry, LineMaterial, RoomEnvironment and RoundedBoxGeometry.\n\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n\nInstrument Serif / SIL Open Font Licence\n'+fs.readFileSync('node_modules/@fontsource/instrument-serif/LICENSE','utf8')+'\n\nManrope / SIL Open Font Licence\n'+fs.readFileSync('node_modules/@fontsource/manrope/LICENSE','utf8');
fs.writeFileSync('dist/THIRD_PARTY_NOTICES.txt',notice);
let offline=fs.readFileSync('dist/index.html','utf8').replace('<html lang="en"','<html lang="en" data-offline-edition="true"');
for(const m of offline.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)){
 let css=fs.readFileSync('dist/'+m[1].split('?')[0],'utf8');
 css=css.replace(/url\('(fonts\/[^']+)'\)/g,(_,file)=>"url('data:font/woff2;base64,"+fs.readFileSync('dist/'+file).toString('base64')+"')");offline=offline.replace(m[0],()=>'<style>'+css+'</style>');
}
for(const m of offline.matchAll(/<script src="([^"]+)"><\/script>/g)){const name=m[1].split('?')[0];offline=offline.replace(m[0],()=>'<script data-module="'+name+'">'+fs.readFileSync('dist/'+name,'utf8').replaceAll('</script','<\\/script')+'</script>');}
offline=offline.replace(/src="(assets\/[^"]+\.jpg)"/g,(_,file)=>'src="data:image/jpeg;base64,'+fs.readFileSync('dist/'+file).toString('base64')+'"');
offline=offline.replace('</body>',()=>'<template id="offline-third-party-notices"><pre>'+notice.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></template></body>');
if(/<script[^>]*\ssrc=|<link[^>]*stylesheet|url\(['"]?fonts\//.test(offline.replace(/<script[^>]*>[\s\S]*?<\/script>/g,'')))throw Error('OFFLINE_EXTERNAL_RUNTIME_REFERENCE');
// the Carmentalia prologue links to the offline exhibition in the offline edition.
offline=offline.replaceAll('href="prologue/index.html"','href="GeoLogoGraphia_Prologue_offline.html"');
fs.writeFileSync('dist/GeoLogoGraphia_BoundaryConditions_Exhibition_offline.html',offline);
// the prologue (its own self-contained app, built from prologue/ with python3 prologue/build.py)
// is the entrance at dist/prologue/; its portal leads to the exhibition at ../index.html.
const prologue=fs.readFileSync('prologue/dist/index.html','utf8'),prologueLink='"url":"../index.html"';
if(prologue.split(prologueLink).length!==2)throw Error('PROLOGUE_EXHIBIT_URL_NOT_CONFIGURED');
fs.mkdirSync('dist/prologue',{recursive:true});fs.writeFileSync('dist/prologue/index.html',prologue);
fs.writeFileSync('dist/GeoLogoGraphia_Prologue_offline.html',prologue.replace(prologueLink,'"url":"GeoLogoGraphia_BoundaryConditions_Exhibition_offline.html"'));
// Retired interface files are preserved in archive/edition-v16 and Git history.
for(const old of ['app.js','scene.js','theatre.css','spatial.css'])fs.rmSync('dist/'+old,{force:true});
// the website package (site/): the root opens the prologue, which leads to exhibition.html.
const {packageSite}=await import('./package-site.mjs');const site=packageSite('dist','site');
console.log(JSON.stringify({site_files:site.files,prologue_bytes:Buffer.byteLength(prologue),renderer_and_controller_bytes:fs.statSync('dist/gallery.js').size,offline_bytes:Buffer.byteLength(offline),fonts_embedded_offline:true,external_runtime_dependencies:false}));
