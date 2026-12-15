// the website package. One address: the site root opens GEOLOGOGRAPHIA · Atlas (kept in docs/,
// built in its own repository); its passage into Boundary Conditions leads to Boundary Echoes
// (echoes/, kept in docs/echoes/), which descends to the exhibition (exhibition.html); the
// exhibition links back to the root. /prologue/ redirects to the root for anyone who has that
// link. dist/ itself is unchanged (index.html there stays the exhibition, which the checks read);
// site/ holds only what this build makes, so copying it over docs/ leaves the Atlas in place.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export const SITE_LAYOUT={root:'index.html (the Atlas, not built here)',echoes:'echoes/ (Boundary Echoes, not built here)',exhibition:'exhibition.html',prologue:'prologue/index.html (redirects to the root)'};
export function packageSite(dist='dist',out='site'){
 const exhibitionSource=fs.readFileSync(path.join(dist,'index.html'),'utf8');
 const link='href="prologue/index.html"';
 if(exhibitionSource.split(link).length!==3)throw Error('EXHIBITION_PROLOGUE_LINKS_CHANGED');
 fs.rmSync(out,{recursive:true,force:true});fs.cpSync(dist,out,{recursive:true});
 fs.rmSync(path.join(out,'index.html'),{force:true});
 fs.writeFileSync(path.join(out,'exhibition.html'),exhibitionSource.replaceAll(link,'href="index.html"'));
 fs.mkdirSync(path.join(out,'prologue'),{recursive:true});
 fs.writeFileSync(path.join(out,'prologue/index.html'),'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>GEOLOGOGRAPHIA · Atlas</title>\n<meta http-equiv="refresh" content="0; url=../">\n<link rel="canonical" href="../">\n</head>\n<body>\n<p><a href="../">GEOLOGOGRAPHIA · Atlas</a></p>\n</body>\n</html>\n');
 return {out,files:fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(path.join(out,f)).isFile()).length};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(packageSite(process.argv[2],process.argv[3])));
