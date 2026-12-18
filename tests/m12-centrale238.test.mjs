import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {OPTICS_INSTALLATION_238 as blocks,OPTICS_CALIBRATION_238 as sources,OPTICS_FOCUS_238 as focus,OPTICS_SCREEN_238 as panel,keepWestWingGeometry} from '../dist/m12-optique-plan-v238.js';
import {buildCollisions,RESONANCE_BAY_COLLIDERS,walkSurfaces,createTraversal} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createResonanceEquipment,RESONANCE_EQUIPMENT_MODEL} from '../dist/m12-resonance-equipment.js';
function asset(suffix){
 const g=readFileSync(new URL('../dist/assets/m12/refit238/centrale-synchro-x238'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(g),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:g.length};
}
test('Blender central rack, open aisles and optical drivers fit both profiles without a roof',()=>{
 const full=asset(''),lite=asset('-compact');
 assert.equal(full.ps.length,7);assert.equal(lite.ps.length,2);
 assert.equal(full.tri-lite.tri,2016);assert.ok(lite.bytes<.64*full.bytes);
 for(const a of [full,lite]){
  const xyz=a.ps.map(p=>a.j.accessors[p.attributes.POSITION]);
  for(const p of xyz){
   assert.ok(p.min[0]>=12.35&&p.max[0]<16.84&&p.min[1]>=16&&p.max[1]<20.24&&p.min[2]>=-48.48&&p.max[2]<-44.13,JSON.stringify(p));
  }
 }
 const optical=RESONANCE_BAY_COLLIDERS.filter(o=>o.kind.startsWith('optique'));
 assert.equal(optical.length,blocks.length);
 assert.ok(optical.every(o=>o.y===16&&walkSurfaces(o.x,o.z).some(f=>f.id==='resonance'&&f.height===16)));
 assert.ok(!optical.some(o=>o.kind.includes('auvent')));
 assert.ok(Math.abs(panel.x-blocks[1].xmin)<.018);
});
test('both laser optics point visibly from the station to the center of the existing dome',()=>{
 for(const a of sources){
  assert.ok(a[0]>12.4&&a[0]<12.55&&a[1]>17.44&&a[1]<17.60);
  assert.ok(focus[0]<a[0]&&Math.hypot(focus[0]-a[0],focus[2]-a[2])<9);
 }
});
test('real walk-through can reach the console face and pass the new station without climbing through solids',()=>{
 for(const hero of ['ghju','lylu']){
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  Object.assign(g.player,{x:10.45,z:-46.35,elevation:16,grounded:true});g.nextWave=-1;g.toSpawn=0;
  for(const [x,z] of [[13.53,-46.35],[11.68,-46.35],[11.68,-41.50],[13.88,-41.50]]){
   for(let i=0;i<600;i++){
    const dx=x-g.player.x,dz=z-g.player.z, d=Math.hypot(dx,dz);if(d<.15)break;
    g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,d*3)});
    assert.ok(Math.abs(g.player.elevation-16)<.16);
   }
   assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.16,[hero,x,z,g.player.x,g.player.z].join(' '));
  }
 }
});
test('triage-only preserves the authentic ambulance gear and omits the superseded optics meshes',async()=>{
 const group=new T.Group(),steel=new T.MeshStandardMaterial(),p=readFileSync(RESONANCE_EQUIPMENT_MODEL);
 const a=createResonanceEquipment(T,group,{steel},{onlyTriage:true,fetchImpl:async()=>new Response(p)});
 await a.ready;
 assert.ok(a.stats().triangles>0&&a.stats().triangles<4500);
 assert.ok(a.group.children.every(o=>o.geometry.boundingBox.max.x<8));
 assert.equal(a.group.children.filter(o=>o.geometry.boundingBox.min.x<-3).length,a.stats().batches);
 a.dispose();steel.dispose();
});
