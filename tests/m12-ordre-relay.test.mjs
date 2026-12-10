import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createOrdreRelay,RELAY_MODEL} from '../dist/m12-ordre-relay.js';
import {buildCollisions,createTraversal,OBJECTIVE_STATIONS} from '../dist/m12-layout.js';

test('Blender relay enclosure contacts the deck; the original mission station remains outside it',async()=>{
 const root=new T.Group(),steel=new T.MeshStandardMaterial(),file=await readFile(RELAY_MODEL);
 const relay=createOrdreRelay(T,root,{steel},{fetchImpl:async()=>new Response(file)});
 relay.setPowered(false);
 await relay.ready;
 const stats=relay.stats();
 assert.equal(stats.mode,'blender');
 assert.equal(stats.batches,5);
 assert.ok(stats.triangles<4200&&stats.bytes<60000);
 root.updateMatrixWorld(true);
 const bbox=new T.Box3().setFromObject(relay.group);
 assert.ok(Math.abs(bbox.min.y-12)<.02);
 assert.ok(bbox.max.y>19&&bbox.max.y<20.5);
 assert.ok(relay.group.children.filter(o=>o.name.endsWith('signal')).every(o=>o.material.color.getHex()===0x303743));
 relay.setPowered(true);
 assert.ok(relay.group.children.some(o=>o.name.endsWith('signal')&&o.material.color.getHex()===0xb54b74));
 const station=OBJECTIVE_STATIONS.find(o=>o.id==='relais');
 assert.equal(createTraversal().height(89,-27,12),12);
 assert.ok(buildCollisions().filter(o=>o.kind.startsWith('relay')).every(o=>Math.abs(o.x-station.x)>o.hx+.55||Math.abs(o.z-station.z)>o.hz+.55));
 relay.dispose();assert.equal(root.children.length,0);steel.dispose();
});

test('a failed download retains a discernible parabolic dish and illuminated controls',async()=>{
 const root=new T.Group(),steel=new T.MeshStandardMaterial();
 const relay=createOrdreRelay(T,root,{steel},{fetchImpl:async()=>new Response(null,{status:404})});
 await relay.ready;assert.equal(relay.stats().mode,'native');
 assert.ok(relay.group.children.some(o=>o.geometry.type==='LatheGeometry'));
 relay.setPowered(false);assert.equal(relay.stats().powered,false);
 relay.dispose();steel.dispose();
});
