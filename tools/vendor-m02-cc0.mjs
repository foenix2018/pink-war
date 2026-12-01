import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {M02_ASSETS} from '../dist/m02-cc0-assets.js';
import {INTERIOR_CATALOG} from '../dist/m02-interior-detail.js';
const ids=[...new Set([...Object.values(M02_ASSETS),...Object.values(INTERIOR_CATALOG)].map(x=>x.id))].sort((a,b)=>a-b);
const dir=fileURLToPath(new URL('../dist/assets/m02/3dassets/',import.meta.url));
await mkdir(dir,{recursive:true});
const manifest=[];
function validate(b){
 if(b.length<24||b.length>2*1024*1024||b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length||b.readUInt32LE(16)!==0x4e4f534a)throw Error('Invalid GLB header/size');
 const end=20+b.readUInt32LE(12);
 if(end>b.length)throw Error('Truncated GLB JSON');
 const j=JSON.parse(b.toString('utf8',20,end).trim());
 if(!j.meshes?.length||!j.scenes?.length)throw Error('No meshes or scenes');
 for(const v of [...(j.buffers||[]),...(j.images||[])])if(v.uri&&!v.uri.startsWith('data:'))throw Error('External dependency');
 for(const ext of j.extensionsRequired||[])if(!['KHR_mesh_quantization','EXT_texture_webp','KHR_materials_unlit','KHR_texture_transform','KHR_materials_emissive_strength'].includes(ext))throw Error('Unsupported required extension: '+ext);
}
for(const id of ids){
 const url='https://cdn.3dassets.dev/assets/'+id+'/v1/model.glb',file=dir+id+'.glb';
 let b;try{b=await readFile(file);}catch(e){if(e.code!=='ENOENT')throw e;const r=await fetch(url,{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error(id+' HTTP '+r.status);b=Buffer.from(await r.arrayBuffer());}
 validate(b);
 await writeFile(file+'.tmp',b);await rename(file+'.tmp',file);
 manifest.push({id,url,license:'CC0-1.0',bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});
}
await writeFile(dir+'manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest,null,2));
