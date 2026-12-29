import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
test('the two packed V73 files reconstruct the exact Blender-derived meshopt GLB',async()=>{
 const model=Buffer.concat(['a','b'].map(n=>gunzipSync(readFileSync(new URL('../dist/assets/prison/prison-v73-'+n+'.glb.gz',import.meta.url)))));
 assert.equal(createHash('sha256').update(model).digest('hex'),'9407acae4c68d4d994b2a820a459c65db06fe9faa33e882405ced1893fa87867');
 assert.equal(model.subarray(0,4).toString(),'glTF');assert.equal(model.readUInt32LE(8),model.length);
 const len=model.readUInt32LE(12),doc=JSON.parse(model.subarray(20,20+len).toString()),bin=model.subarray(28+len),names=new Set(doc.nodes.map(n=>n.name));
 for(const name of ['U_CoastalSea','P_Fortifications','P_Fortifications_LOD','R_CoastCliff_Mid','R_CoastCliff_Mid_LOD','R_CoastCliff_Upper','R_CoastCliff_Upper_LOD','Door_Vent'])assert.ok(names.has(name),name);
 await MeshoptDecoder.ready;let views=0;
 for(const view of doc.bufferViews){const ext=view.extensions?.EXT_meshopt_compression;if(!ext)continue;
  const target=new Uint8Array(ext.count*ext.byteStride);const source=bin.subarray(ext.byteOffset||0,(ext.byteOffset||0)+ext.byteLength);
  MeshoptDecoder.decodeGltfBuffer(target,ext.count,ext.byteStride,source,ext.mode,ext.filter||'NONE');views++;
 }
 assert.ok(views>0);assert.equal(views,doc.bufferViews.filter(v=>v.extensions?.EXT_meshopt_compression).length);
});
