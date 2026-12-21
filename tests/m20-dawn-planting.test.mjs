import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadDawnPlanting} from '../dist/m20-dawn-planting.js';
test('All planting stays within the planter width and depth as one light two-sided geometry batch',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/aube-herbes.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
 assert.ok(j.materials[0].doubleSided===true&&p.attributes.COLOR_0!==undefined);
 assert.ok(a.min[0]>-1.385&&a.max[0]<1.385&&a.min[1]>.35&&a.max[1]<.90&&a.min[2]>-.398&&a.max[2]<.398);
 assert.ok(b.length<155000&&j.accessors[p.indices].count/3<2000);
});
test('Original grass remains if the new mesh cannot load',async()=>{
 const stock=[{visible:true},{visible:true}];
 const kit=loadDawnPlanting({}, {},[{x:95.7,y:12,z:-147.08,yaw:0}],stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.ok(stock.every(o=>o.visible));
});
