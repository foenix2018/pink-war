import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {familyPhase,FAMILY_CONSOLE,PANE_REVEALS} from '../dist/m15-family-memory.js';
import {HOLDS,INTERACTIONS,OBJECTIVE_STATIONS,buildCollisions,PODS} from '../dist/m15-layout.js';

test('M15 the archive phases fit the real truth hold and persist as a trace only when finished',()=>{
 assert.deepEqual([-1,0,159,161,174,176,334].map(t=>familyPhase(t,false)),['attente','parents','parents','signatures','signatures','reconnaissance','reconnaissance']);
 assert.equal(familyPhase(-1,true),'trace');
 assert.equal(HOLDS.truth,335);
 assert.ok(PANE_REVEALS[1]<PANE_REVEALS[2]&&PANE_REVEALS[2]<HOLDS.truth);
});

test('M15 the four caissons share a small PBR Blender asset and the portraits are one compressed atlas',()=>{
 const asset=url=>readFileSync(new URL('../dist/assets/m15-memoire/'+url,import.meta.url));
 const gb=asset('caisson-transcendance.glb'), len=gb.readUInt32LE(12);
 assert.equal(gb.toString('ascii',0,4),'glTF');assert.equal(gb.readUInt32LE(8),gb.length);
 const g=JSON.parse(gb.toString('utf8',20,20+len));
 const prim=g.meshes.flatMap(m=>m.primitives);
 assert.equal(prim.length,4);assert.equal(g.materials.length,4);
 assert.ok(prim.every(p=>Number.isInteger(p.indices)&&p.mode!==0&&g.materials[p.material].pbrMetallicRoughness));
 const triangles=prim.reduce((a,p)=>a+g.accessors[p.indices].count/3,0);
 assert.ok(triangles>=1000&&triangles<10000);
 assert.ok(gb.length<300000);
 const portraits=asset('archives-heritiers.webp');
 assert.equal(portraits.toString('ascii',8,12),'WEBP');assert.ok(portraits.length<120000);
});

test('M15 the souvenir cabinet is physical and leaves the original objective access',()=>{
 const truth=INTERACTIONS.find(s=>s.id==='truth'), plaque=OBJECTIVE_STATIONS.find(s=>s.id==='truth');
 assert.ok(Math.hypot(plaque.x+1.35*Math.sin(plaque.yaw)-truth.x,plaque.z+1.35*Math.cos(plaque.yaw)-truth.z)<truth.radius);
 assert.equal(buildCollisions().filter(o=>o.id===FAMILY_CONSOLE.id).length,1);
 const pods=PODS;
 assert.equal(pods.length,4);
 assert.ok(pods.every(o=>Math.abs(FAMILY_CONSOLE.x-o.x)>FAMILY_CONSOLE.hx+o.w/2||Math.abs(FAMILY_CONSOLE.z-o.z)>FAMILY_CONSOLE.hz+o.d/2));
});
