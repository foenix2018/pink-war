import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pinkSlots,loadPinkServices} from '../dist/m20-pink-services-blender.js';
import {renderPinkCradleService} from '../dist/m20-pink-cradle-service.js';
const source=readFileSync(new URL('../dist/m20-layout.js',import.meta.url),'utf8');
const lists=n=>JSON.parse(source.match(new RegExp('export const '+n+'=(\\[[^\\n]+?\\])'))[1]);
const props=lists('STORY_PROPS'),room={...lists('FLOORS').find(r=>r.id==='sector-3'),h:7};
test('Replaces four conduits and four braces per capsule, leaves all lights and footings alone',()=>{
 assert.deepEqual(pinkSlots(props,room),[[-67,15.872,-50],[-53,15.872,-40]]);
 const all=[],other=[],kit=[];
 renderPinkCradleService(props,room,{box:(...a)=>all.push(a),beam:(...a)=>all.push(a)});
 renderPinkCradleService(props,room,{box:(...a)=>other.push(a),beam:()=>assert.fail('Only the four service conduits have beams'),serviceBox:(...a)=>kit.push(a),serviceBeam:(...a)=>kit.push(a)});
 assert.equal(kit.length,16);assert.equal(other.length,20);
 assert.deepEqual(all.map(JSON.stringify).sort(),[...other,...kit].map(JSON.stringify).sort());
});
test('One material batch fits just above the capsule cap and below the ceiling box',()=>{
 let b=readFileSync(new URL('../dist/assets/m20/salle-rose-raccords.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
 assert.ok(a.min[0]>-.68&&a.max[0]<.68&&a.min[1]>.23&&a.max[1]<2.91&&a.min[2]>-.23&&a.max[2]<.23);
 assert.ok(b.length<700000&&j.accessors[p.indices].count/3<5000);
});
test('A missing asset leaves the stock services in place',async()=>{
 const stock={visible:true};
 const kit=loadPinkServices({}, {},props,room,stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
