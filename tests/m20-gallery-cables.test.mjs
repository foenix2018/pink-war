import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galleryCableAnchor,loadGalleryCables} from '../dist/m20-gallery-cables.js';
test('The cable jacket remains within the gallery and lands on the original cabinet gland',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/galerie-gaines.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.equal(j.meshes.length,1);assert.ok(b.length<700000);
 const p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.ok(a.min[0]>-18&&a.max[0]<16.45&&a.min[1]>3.03&&a.max[1]<6.10&&a.min[2]>-9&&a.max[2]<4.7);
 assert.ok(Math.abs(a.min[1]-3.04)<.001);assert.ok(p.attributes.COLOR_0!==undefined);
 assert.ok(j.materials[0].normalTexture&&j.materials[0].pbrMetallicRoughness.baseColorTexture);
 assert.deepEqual(galleryCableAnchor({x:-140,height:12,z:35}),[-140,12,35]);
});
test('Stock cabling stays visible until Blender GLB has loaded',async()=>{
 const stock={visible:true};
 const kit=loadGalleryCables({}, {x:-140,height:12,z:35},stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
