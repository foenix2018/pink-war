// Unpack the existing CC0 Tevy exterior, retaining its UVs, textures and pivots.
import {readFileSync,writeFileSync} from 'node:fs';
import {MeshoptDecoder} from '../../dist/vendor/addons/libs/meshopt_decoder.module.js';
const [, , source, target]=process.argv;
const gb=readFileSync(source), jl=gb.readUInt32LE(12);
const doc=JSON.parse(gb.subarray(20,20+jl)), bin=gb.subarray(28+jl);
const chunks=[];let offset=0;
await MeshoptDecoder.ready;
for(const view of doc.bufferViews){
 const comp=view.extensions?.EXT_meshopt_compression;
 let bytes;
 if(comp){
  bytes=Buffer.alloc(comp.count*comp.byteStride);
  const start=comp.byteOffset||0;
  MeshoptDecoder.decodeGltfBuffer(bytes,comp.count,comp.byteStride,bin.subarray(start,start+comp.byteLength),comp.mode,comp.filter);
  delete view.extensions.EXT_meshopt_compression;
  if(!Object.keys(view.extensions).length)delete view.extensions;
 }else{
  const start=view.byteOffset||0;bytes=bin.subarray(start,start+view.byteLength);
 }
 view.buffer=0;view.byteOffset=offset;view.byteLength=bytes.length;
 const pad=Buffer.alloc((-bytes.length)&3);chunks.push(bytes,pad);offset+=bytes.length+pad.length;
}
for(const key of ['extensionsRequired','extensionsUsed'])doc[key]=doc[key].filter(x=>x!=='EXT_meshopt_compression');
doc.buffers=[{byteLength:offset}];
let j=Buffer.from(JSON.stringify(doc));j=Buffer.concat([j,Buffer.alloc((-j.length)&3,32)]);
const header=Buffer.alloc(20),bHead=Buffer.alloc(8);
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+j.length+offset,8);
header.writeUInt32LE(j.length,12);header.write('JSON',16);
bHead.writeUInt32LE(offset,0);bHead.write('BIN\0',4,'ascii');
writeFileSync(target,Buffer.concat([header,j,bHead,...chunks]));
