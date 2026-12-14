// the website package. One address: the site root opens the prologue, whose door leads
// to Boundary Echoes (echoes/, kept in docs/echoes/), which descends to the exhibition
// (exhibition.html); the exhibition links back to the root. /prologue/ keeps
// working for anyone who has that link. dist/ itself is unchanged (index.html there stays the
// exhibition, which the checks read); site/ is what is uploaded to the existing Site.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export const SITE_LAYOUT={root:'index.html (the prologue)',echoes:'echoes/ (Boundary Echoes, not built here)',exhibition:'exhibition.html',prologue:'prologue/index.html (the same prologue)'};
export function packageSite(dist='dist',out='site'){
 const exhibitionSource=fs.readFileSync(path.join(dist,'index.html'),'utf8'),prologueSource=fs.readFileSync(path.join(dist,'prologue/index.html'),'utf8');
 const link='href="prologue/index.html"',url='"url":"../index.html"';
 if(exhibitionSource.split(link).length!==3)throw Error('EXHIBITION_PROLOGUE_LINKS_CHANGED');
 if(prologueSource.split(url).length!==2)throw Error('PROLOGUE_EXHIBIT_URL_NOT_CONFIGURED');
 fs.rmSync(out,{recursive:true,force:true});fs.cpSync(dist,out,{recursive:true});
 fs.writeFileSync(path.join(out,'exhibition.html'),exhibitionSource.replaceAll(link,'href="index.html"'));
 fs.writeFileSync(path.join(out,'index.html'),prologueSource.replace(url,'"url":"echoes/"'));
 fs.writeFileSync(path.join(out,'prologue/index.html'),prologueSource.replace(url,'"url":"../echoes/"'));
 return {out,files:fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(path.join(out,f)).isFile()).length};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(packageSite(process.argv[2],process.argv[3])));
