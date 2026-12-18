import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {isReplacedTriage217} from '../dist/m12-parvis-v217.js';
import {REFUGE_CAMP,ENTRY_CONTROL_ROOM} from '../dist/m12-refuge-shell-plan.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {civilBuildingParts} from '../dist/rigid-civil-buildings.js';

const triage=REFUGE_CAMP.find(x=>x.id==='m12-triage');
function model(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit217/parvis-triage-v217'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 return {gz,p:j.meshes.flatMap(m=>m.primitives).map(p=>({n:j.accessors[p.indices].count/3,pos:j.accessors[p.attributes.POSITION],mat:j.materials[p.material].name}))};
}
test('triage only: preserve the door, sign and window, replace only the shallow legacy canopy',()=>{
 for(const site of [...REFUGE_CAMP,ENTRY_CONTROL_ROOM]){
  assert.deepEqual(civilBuildingParts(site).parts.filter(p=>isReplacedTriage217(site,p.id)).map(p=>p.id),site===triage?['canopy']:[]);
 }
});
test('both Blender versions fit the frontage, and the compact keeps all five material batches',()=>{
 const full=model(''),lite=model('-compact'),face=triage.z+triage.d/2;
 for(const {p} of [full,lite]){
  assert.equal(p.length,5);
  for(const {pos} of p){
   assert.ok(pos.min[0]>=triage.x-2.20&&pos.max[0]<=triage.x+1.66);
   assert.ok(pos.min[2]>=face-.055&&pos.max[2]<=face+1.56);
   assert.ok(pos.min[1]>=4&&pos.max[1]<7.05);
  }
  assert.ok(p.some(({mat})=>mat.startsWith('verre ambre')));
 }
 assert.ok(full.p.reduce((n,p)=>n+p.n,0)-lite.p.reduce((n,p)=>n+p.n,0)>=120);
 assert.ok(lite.gz.length<full.gz.length);
});
test('the game collision motor can walk from the approach into the existing treatment room and out',()=>{
 const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal());g.nextWave=-1;
 Object.assign(g.player,{x:triage.x,z:triage.z+5.25,elevation:4,grounded:true,verticalSpeed:0});
 for(let i=0;i<215&&g.player.z>triage.z+.70;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
 assert.ok(g.player.z<triage.z+1.1);assert.equal(g.player.elevation,4);
 for(let i=0;i<215&&g.player.z<triage.z+4.9;i++)g.step(1/60,{x:0,z:-1,yaw:Math.PI,moveYaw:Math.PI});
 assert.ok(g.player.z>triage.z+4.7);assert.equal(g.player.elevation,4);
});
