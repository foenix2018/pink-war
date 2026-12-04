import {writeFileSync} from 'node:fs';
import {MESH_INFO,MESH_DATA,MESH_INDEX_DATA} from '../dist/levels/vesper-01-mesh.js';
import {SURFACE_INFO,SURFACE_DATA} from '../dist/levels/vesper-01-textures.js';

// Pack the exact authored compressed buffers and encoded texture images.
let offset=0;
const parts=[];
function block(bytes){
 const ref=[offset,bytes.length];offset+=bytes.length;parts.push(bytes);return ref;
}
const meshes=Object.fromEntries(Object.entries(MESH_DATA).map(([name,vertex])=>[
 name,[block(Buffer.from(vertex,'base64')),MESH_INDEX_DATA[name]?block(Buffer.from(MESH_INDEX_DATA[name],'base64')):null]
]));
const surfaces=Object.fromEntries(Object.entries(SURFACE_DATA).map(([name,maps])=>[
 name,Object.fromEntries(Object.entries(maps).map(([kind,url])=>{
  const match=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(url);
  if(!match)throw Error('Unknown Vesper texture format: '+name+'/'+kind);
  return [kind,[...block(Buffer.from(match[2],'base64')),match[1]]];
 }))
]));
const manifest=Buffer.from(JSON.stringify({meshInfo:MESH_INFO,surfaceInfo:SURFACE_INFO,meshes,surfaces}));
const start=Buffer.alloc(8);start.write('PWV1');start.writeUInt32LE(manifest.length,4);
const packed=Buffer.concat([start,manifest,...parts]);
writeFileSync(new URL('../dist/assets/m01/vesper-01-art.pwv1',import.meta.url),packed);
console.log(packed.length+' bytes; '+Object.keys(meshes).length+' mesh parts; '+Object.values(surfaces).reduce((sum,m)=>sum+Object.keys(m).length,0)+' maps');
