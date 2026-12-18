import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {REFUGE_CAMP} from '../dist/m12-refuge-shell-plan.js';
import {civilLocalToWorld} from '../dist/rigid-civil-buildings.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function model(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit218/seuils-camp-v218'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,tri:p.reduce((n,x)=>n+j.accessors[x.indices].count/3,0),size:gz.length};
}
test('Blender compact keeps the four materials and removes at least one third of the triangles',()=>{
 const full=model(''),lite=model('-compact');
 assert.equal(full.p.length,4);assert.equal(lite.p.length,4);
 assert.deepEqual(full.j.materials.map(m=>m.name),lite.j.materials.map(m=>m.name));
 assert.ok(lite.tri<=full.tri*2/3);assert.ok(lite.size<full.size);
});
for(const site of REFUGE_CAMP.filter(s=>s.id!=='m12-triage')){
 test(site.id+' entrance still traverses in and out using the game collision motor',()=>{
  const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());game.nextWave=-1;
  const [x,y,z]=civilLocalToWorld(site,0,0,site.d/2+2.25);
  Object.assign(game.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  const v=()=>site.heading?game.player.x-site.x:game.player.z-site.z;
  const yaw=site.heading*Math.PI/2;
  for(let i=0;i<240&&v()>.75;i++)game.step(1/60,{x:0,z:-1,yaw,moveYaw:yaw});
  assert.ok(v()<1);assert.equal(game.player.elevation,4);
  for(let i=0;i<240&&v()<site.d/2+2.13;i++)game.step(1/60,{x:0,z:-1,yaw:yaw+Math.PI,moveYaw:yaw+Math.PI});
  assert.ok(v()>site.d/2+2);assert.equal(game.player.elevation,4);
 });
}
