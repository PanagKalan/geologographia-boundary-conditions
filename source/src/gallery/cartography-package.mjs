// A small, uncompressed ZIP: no service, dependency or transformation of files.
// UTF-8 names, CRC-32 and both directory records follow the ZIP file format.
const CRC_TABLE = Uint32Array.from({length:256},(_,i)=>{
 let c=i;for(let bit=0;bit<8;bit++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;
});
function crc32(bytes){let crc=0xffffffff;for(const b of bytes)crc=CRC_TABLE[(crc^b)&255]^(crc>>>8);return(crc^0xffffffff)>>>0;}
function header(length,put){const bytes=new Uint8Array(length);put(new DataView(bytes.buffer));return bytes;}

export function cartographyZip(entries){
 if(!entries.length||entries.length>65535)throw Error('PACKAGE_ENTRY_COUNT');
 const encoder=new TextEncoder();
 const parts=[],directory=[],names=new Set();let offset=0;
 for(const entry of entries){
  if(!entry.name||/[\\\x00-\x1f]/.test(entry.name)||entry.name.startsWith('/')||entry.name.split('/').some(p=>!p||p==='.'||p==='..')||names.has(entry.name))throw Error('PACKAGE_FILE_NAME');
  names.add(entry.name);
  const name=encoder.encode(entry.name),bytes=typeof entry.data==='string'?encoder.encode(entry.data):entry.data;
  if(Object.prototype.toString.call(bytes)!=='[object Uint8Array]'||name.length>65535||bytes.length>0xffffffff)throw Error('PACKAGE_FILE_SIZE');
  const crc=crc32(bytes),local=header(30,v=>{
   v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);
   v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);v.setUint16(26,name.length,true);
  });
  directory.push(header(46,v=>{
   v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);
   v.setUint16(14,33,true);v.setUint32(16,crc,true);v.setUint32(20,bytes.length,true);v.setUint32(24,bytes.length,true);v.setUint16(28,name.length,true);v.setUint32(42,offset,true);
  }),name);
  parts.push(local,name,bytes);offset+=local.length+name.length+bytes.length;
 }
 const directoryLength=directory.reduce((n,p)=>n+p.length,0),total=offset+directoryLength+22;
 if(total>0xffffffff)throw Error('PACKAGE_TOO_LARGE');
 const end=header(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,directoryLength,true);v.setUint32(16,offset,true);});
 const zip=new Uint8Array(total);let cursor=0;for(const part of [...parts,...directory,end]){zip.set(part,cursor);cursor+=part.length;}return zip;
}

export async function cartographyTerms(doc=globalThis.document){
 const offline=doc?.getElementById?.('offline-third-party-notices');
 if(offline?.content?.textContent)return offline.content.textContent.trim();
 const response=await fetch('THIRD_PARTY_NOTICES.txt');
 if(!response.ok)throw Error('SOURCE_TERMS_UNAVAILABLE');return response.text();
}

export async function cartographyPackage({name,png,svg,record,reading,terms}){
 const evidence=JSON.stringify(record,null,2),text=reading.text;
 const [blob,vector,notice]=await Promise.all([new Promise((resolve,reject)=>png.toBlob(value=>value?resolve(value):reject(Error('PNG_UNAVAILABLE')),'image/png')),svg,terms]);
 if(!notice)throw Error('SOURCE_TERMS_UNAVAILABLE');
 return{name:name+'.zip',type:'application/zip',data:cartographyZip([
  {name:'Cartography.png',data:new Uint8Array(await blob.arrayBuffer())},
  {name:'Cartography.svg',data:vector.text},
  {name:'Evidence.json',data:evidence},
  {name:'Reading.txt',data:text},
  {name:'Source_terms.txt',data:notice}
 ])};
}
