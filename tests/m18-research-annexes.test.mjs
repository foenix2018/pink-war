import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';
import {researchAnnex} from '../dist/m18-research-annexes.js';

test('two authored Blender benches use compact material groups and glazing only at the prep station',()=>{
 const meshes=['analysis-station','preparation-station'].map(name=>{
  const b=readFileSync(new URL('../dist/assets/m18-research/'+name+'.glb.gz',import.meta.url));
  assert.ok(b.length<32000);const raw=gunzipSync(b);
  assert.equal(raw.subarray(0,4).toString(),'glTF');
  return JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 });
 for(const m of meshes){
  assert.ok(m.meshes.length<=8);
  assert.ok(m.meshes.flatMap(x=>x.primitives).reduce((n,p)=>n+m.accessors[p.indices].count/3,0)<6000);
 }
 assert.equal(meshes[0].materials.filter(m=>m.alphaMode==='BLEND').length,0);
 assert.equal(meshes[1].materials.filter(m=>m.alphaMode==='BLEND').length,1);
});

test('both annexes remain walkable from their real doors and collider height follows equipment',()=>{
 const c=L.buildCollisions();
 for(const p of planLateRooms(L.chapterSpaces(),18).filter(researchAnnex)){
  const [dx,dz]=p.door,s=Math.sign(p.x-dx);
  const g=new ArenaGame(c,()=>.5,L.createTraversal());
  g.mode='campaign';g.nextWave=Infinity;
  Object.assign(g.player,{x:dx-s*.95,z:dz,elevation:p.y,grounded:true});
  for(const goal of [dx+s*4.05,dx-s*.86]){
   for(let f=0;f<250&&Math.abs(goal-g.player.x)>.17;f++){
    const d=goal-g.player.x,yaw=Math.atan2(-d,0);
    g.step(1/60,{x:0,z:-Math.min(1,Math.abs(d)*4),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(g.player.x-goal)<.22,p.key+' '+g.player.x+' -> '+goal);
   assert.ok(Math.abs(g.player.elevation-p.y)<.06);
  }
  const rear=c.filter(q=>q.id?.startsWith(p.id+'-storage-'));
  assert.equal(rear.length,2);
  assert.ok(rear.every(q=>(q.x-dx)*s>6));
  const fitted=c.filter(q=>q.id?.startsWith(p.id+'-part-'));
  assert.ok(fitted.length>0&&fitted[0].shotParts.length===fitted.length);
  assert.equal(fitted[0].shotParts.some(q=>q.surface==='glass'),p.id.endsWith('-1-furn'));
  assert.ok(fitted.every(q=>(q.x-dx)*s>4.5));
 }
});
