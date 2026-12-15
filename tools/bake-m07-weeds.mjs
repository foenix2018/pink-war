// Bake the exact plant geometry from MIT WeedsJS, without a new runtime Three.js
// dependency. Usage: node tools/bake-m07-weeds.mjs /path/to/WeedsJS/src/geometry.js
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
const {getPlantData}=await import(pathToFileURL(process.argv[2]).href);
const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const species=['ostrichFern','bracken','butterbur','giantHorsetail','hartsTongue','royalFern','sedge'];
const entries={};
for(const [i,id] of species.entries()){
 const m=getPlantData(id,{lod:'far',season:'summer',variant:i%3,seed:707+i*23,maturity:.39,wetness:.11});
 const {position,normal,color}=m.attributes;
 if(position.length/3>65535||!m.index.length)throw Error('Plant asset budget '+id);
 entries[id]={
  p:encode(Int16Array.from(position,p=>Math.round(p*10000))),
  n:encode(Int8Array.from(normal,n=>Math.round(n*127))),
  c:encode(Uint8Array.from(color,n=>Math.round(Math.max(0,Math.min(1,n))*255))),
  i:encode(Uint16Array.from(m.index)),triangles:m.index.length/3,
  bounds:m.bounds
 };
}
const json=JSON.stringify({source:'42dbfab439c8a9b169c1d711e37a43a0fb0a4aca',maturity:.39,species:entries});
const packed=gzipSync(json,{level:9});
writeFileSync(new URL('../dist/assets/m07-weeds/primeval.json.gz',import.meta.url),packed);
console.log('WeedsJS assets',packed.length,Object.entries(entries).map(([k,v])=>[k,v.triangles]));
