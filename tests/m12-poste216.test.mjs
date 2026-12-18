import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ENTRY_CONTROL_ROOM as room, ENTRY_CONTROL_SUPERSTRUCTURE as block, refugeShellColliders} from '../dist/m12-refuge-shell-plan.js';

const asset=(suffix)=>{
 const raw=readFileSync(new URL('../dist/assets/m12/refit216/poste-acces-v216'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(raw),doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 const m=doc.meshes.flatMap(m=>m.primitives).map(p=>({n:doc.accessors[p.indices].count/3,pos:doc.accessors[p.attributes.POSITION],mat:doc.materials[p.material]}));
 return {m,n:m.reduce((a,p)=>a+p.n,0),size:raw.length};
};

test('both Blender posts stay above the entrance, within the original structural footprint',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.m.length,6);
  for(const {pos} of a.m){
   assert.ok(pos.min[1]>=block.y-.00001&&pos.max[1]<=block.y+block.h+.00001);
   assert.ok(pos.min[0]>=block.x-block.w/2-.01&&pos.max[0]<block.x+room.w/2+.065);
   assert.ok(pos.min[2]>block.z-room.d/2&&pos.max[2]<block.z+room.d/2);
  }
  assert.ok(a.m.some(p=>p.mat.name==='verre clair AEGIS'&&p.n===8));
 }
 const c=refugeShellColliders().filter(p=>p.kind==='volume technique supérieur');
 assert.equal(c.length,1);assert.equal(c[0].y,block.y);assert.equal(c[0].height,block.h);
});
test('less detail on hidden secondary trim, same four panes on the compact profile',()=>{
 const full=asset(''),lite=asset('-compact');
 assert.ok(full.n-lite.n>200&&lite.size<full.size*.85);
 const src=readFileSync(new URL('../dist/m12-poste-v216.js',import.meta.url),'utf8');
 assert.match(src,/m.envMap=env/);assert.match(src,/m.depthWrite=false/);
});
test('the real player collision motor walks through the ground-floor post in both directions',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {buildCollisions,createTraversal}=await import('../dist/m12-layout.js');
 for(const side of [-1,1]){
  const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());game.nextWave=-1;
  Object.assign(game.player,{x:room.x,z:room.z+7.8*side,elevation:4,grounded:true,verticalSpeed:0});
  const yaw=side===1?0:Math.PI;
  for(let i=0;i<420;i++){
   const dz=room.z-7.8*side-game.player.z;if(side*dz>-.46)break;
   game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*3),yaw,moveYaw:yaw});
  }
  assert.equal(game.player.elevation,4);
  assert.ok(side*(game.player.z-room.z)<-room.d/2);
 }
});
