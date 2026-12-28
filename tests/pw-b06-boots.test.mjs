import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachAirBoots} from '../dist/hero-air-boots.js';
const runtime=readFileSync(new URL('../dist/hero-air-boots.js',import.meta.url),'utf8');
test('game GLB is intact, packed, segmented and under 128KiB transferred',()=>{
 const bytes=readFileSync(new URL('../dist/assets/hero-boots/pw-b06.glb.gz',import.meta.url));assert.ok(bytes.length<128*1024);
 const raw=gunzipSync(bytes);assert.equal(raw.readUInt32LE(8),raw.length);assert.equal(+runtime.match(/expectedBytes:(\d+)/)[1],raw.length);
 const g=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)).toString());
 assert.equal(g.images.length,1);assert.ok(g.images[0].bufferView>=0);assert.deepEqual(new Set(g.nodes.filter(n=>n.mesh!==undefined).map(n=>n.extras?.binding)),new Set(['Foot','Flex','Shin']));assert.deepEqual(g.materials.map(m=>m.name).sort(),['Carbon','Rubber','Signal','Titanium']);
 assert.ok(g.nodes.filter(n=>n.mesh!==undefined).length>55);
});
test('real loader failure never removes fallback; later equip retries',async()=>{
 const part={positions:0},probes=[];let calls=0,changes=0;const api=attachAirBoots({setFootSoles(x){probes.push(x)}},{id:'ghju'},{armour:part,onChange(){changes++},load:async()=>{calls++;throw Error('test: offline');}});
 api.sync(3);assert.equal(calls,0);api.sync(5);assert.equal(await api.ready,false);assert.equal(api.visible,false);assert.equal(changes,0);assert.equal(probes.length,0);
 api.sync(4);api.sync(6);assert.equal(await api.ready,false);assert.equal(calls,2);api.dispose();
});
test('unloaded or disposed rigs never get late geometry',async()=>{
 let receive;const model={root:new T.Group()},api=attachAirBoots(model,{id:'lylu'},{armour:{},load:()=>new Promise(r=>receive=r)});api.sync(6);const ready=api.ready;api.dispose();receive(new T.Group());assert.equal(await ready,false);assert.equal(model.root.children.length,0);
});
