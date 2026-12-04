import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateRawSync} from 'node:zlib';
import {readVesperPack} from '../dist/vesper-01-pack-reader.js';
import {MESH_DATA,MESH_INDEX_DATA,MESH_INFO} from '../dist/levels/vesper-01-mesh.js';
import {SURFACE_DATA,SURFACE_INFO} from '../dist/levels/vesper-01-textures.js';
import {VESPER_ART_SOURCE,vesperMeshBlocks,vesperSurface} from '../dist/vesper-01-art-source.js';
const get=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const packed=get('assets/m01/vesper-01-art.pwv1');

test('binary Vesper geometry, materials and metadata are byte-identical to legacy authored data',()=>{
 const pack=readVesperPack(packed);
 assert.deepEqual(pack.meshInfo,MESH_INFO);
 assert.deepEqual(pack.surfaceInfo,SURFACE_INFO);
 assert.deepEqual(pack.meshBlocks.map(p=>p[0]),Object.keys(MESH_DATA));
 assert.equal(pack.meshBlocks.length,14);
 let triangles=0,surfaces=0;
 for(const [name,vertex,index] of pack.meshBlocks){
  const v=Buffer.from(MESH_DATA[name],'base64'),i=Buffer.from(MESH_INDEX_DATA[name],'base64');
  assert.deepEqual(Buffer.from(vertex),v);assert.deepEqual(Buffer.from(index),i);
  const position=inflateRawSync(vertex),indices=inflateRawSync(index);
  assert.equal(position.length%32,0);assert.equal(indices.length%12,0);
  for(let k=0;k<indices.length;k+=4)assert.ok(indices.readUInt32LE(k)<position.length/32);
  triangles+=indices.length/12;
 }
 assert.equal(triangles,MESH_INFO.triangles);
 for(const [name,maps] of Object.entries(SURFACE_DATA))for(const [kind,url] of Object.entries(maps)){
  const [type,data]=url.slice(5).split(';base64,');
  const actual=pack.surfaceBlocks.get(name).get(kind);
  assert.equal(actual.type,type);assert.deepEqual(Buffer.from(actual.bytes),Buffer.from(data,'base64'));
  surfaces++;
 }
 assert.equal(surfaces,25);
 const before=get('levels/vesper-01-mesh.js').length+get('levels/vesper-01-textures.js').length;
 assert.ok(packed.length<before*.76);
});
test('pack validates bounds before allowing an asset into the renderer',()=>{
 const invalid=Buffer.from(packed);invalid.writeUInt32LE(0xffffffff,4);
 assert.throws(()=>readVesperPack(invalid),/Invalid Vesper manifest length/);
 assert.throws(()=>readVesperPack(packed.subarray(0,-1)),/Invalid Vesper block/);
 assert.throws(()=>readVesperPack(Buffer.concat([packed,Buffer.of(0)])),/Unexpected Vesper data length/);
 assert.throws(()=>readVesperPack(new Uint8Array([0,1,2])),/Invalid Vesper pack header/);
});
test('file installs retain the legacy path with no HTTP requirement',()=>{
 assert.equal(VESPER_ART_SOURCE,'legacy');
 assert.equal([...vesperMeshBlocks()].length,14);
 assert.equal(vesperSurface('missing','color'),null);
 const image=vesperSurface('concrete','color');
 assert.equal(image.url,SURFACE_DATA.concrete.color);
 assert.doesNotThrow(()=>image.release());
});
