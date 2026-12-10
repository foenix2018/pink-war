import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,nearRoute,walkSurfaces} from '../dist/m12-layout.js';
import {createM12Mission} from '../dist/m12-mission.js';
import {M12_CIVIL_VANS,m12CivilVanColliders} from '../dist/m12-civil-vans-plan.js';
import {footprintContains,segmentBox} from '../dist/world-collision.js';

test('Blender relief van preserves UV textures and loaded wheels in six mobile batches',()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m12/civil-vans.glb.gz',import.meta.url)));
 const j=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12))),p=j.meshes[0].primitives;
 assert.equal(p.length,6);
 assert.ok(p.reduce((a,b)=>a+j.accessors[b.indices].count/3,0)<=7500);
 assert.ok(j.materials.some(m=>m.name.startsWith('Carrosserie CAM')&&m.pbrMetallicRoughness.baseColorTexture));
 assert.ok(!j.extensionsUsed.includes('KHR_materials_transmission'));
 const rubber=p.find(a=>j.materials[a.material].name==='tyre');
 const bounds=j.accessors[rubber.attributes.POSITION];
 assert.ok(Math.abs(bounds.min[1])<.009&&bounds.min[0]<-.95&&bounds.max[0]>.95);
 assert.ok(bounds.min[2]<-1.6&&bounds.max[2]>3);
});
test('both vans are supported outside the route and block the body, not the space above it',()=>{
 const cols=m12CivilVanColliders();
 for(const van of M12_CIVIL_VANS){
  const at=(u,v)=>({x:van.x+van.scale*(u*Math.cos(van.yaw)+v*Math.sin(van.yaw)),z:van.z+van.scale*(-u*Math.sin(van.yaw)+v*Math.cos(van.yaw))});
  const local=cols.filter(c=>c.id===van.id);
  for(const u of [-1,1])for(const v of [-1.4,2.7]){
   const p=at(u,v);
   assert.ok(walkSurfaces(p.x,p.z).some(surface=>surface.id==='civils'&&surface.height===4));
  }
  for(const c of local)assert.ok(!nearRoute(c.x,c.z,c.y,2.25));
  assert.ok(local.some(c=>footprintContains(c,van.x,van.z)));
  for(const [h,blocked] of [[1,true],[3.1,false]]){
   const start={...at(-2,-1.7),y:van.y+h},end={...at(2,-1.7),y:van.y+h};
   assert.equal(local.some(c=>segmentBox(start,end,c)!==null),blocked);
  }
 }
});
test('no invisible vans persist in the mission after an asset failure',()=>{
 assert.equal(buildCollisions().filter(o=>o.kind==='fourgon de secours').length,6);
 const game=new ArenaGame([],()=>.5,createTraversal(),'ghju');
 const m=createM12Mission({game,characterId:'ghju',civilVans:false,storage:null});
 m.start();
 assert.equal(game.obstacles.filter(o=>o.kind==='fourgon de secours').length,0);
});
