import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {m13DoorPlan,createM13DoorController} from '../dist/m13-motor-doors.js';
import {ArenaGame} from '../dist/game-logic.js';
import {STASE_CAGES_280,cagePoint,createStaseCageState280,attachStaseCages280} from '../dist/m13-stase-grilles-v280.js';
const fetchImpl=async u=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(u)).buffer});
const mats=()=>({steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()});
function fixture(hero='ghju'){
 const b=createStaseCageState280(),g=new ArenaGame([...L.buildCollisions(),...b.colliders()],()=>.5,L.createTraversal(),hero);
 g.configureWeaponAccess({mode:'campaign',level:13});g.selectWeapon(0);g.nextWave=Infinity;g.toSpawn=0;
 const sync=()=>g.replaceObstacles([...L.buildCollisions(),...b.colliders()]);
 function place(x,z){Object.assign(g.player,{x,z,elevation:8,grounded:true,verticalSpeed:0,yaw:0});}
 return {b,g,sync,place};
}
test('Both reserves stand on the actual hall floor and do not overlap its existing obstacles',()=>{
 const t=L.createTraversal(),b=createStaseCageState280();
 for(const a of b.colliders()){
  assert.equal(t.height(a.x,a.z,0,8.05),8);
  assert.ok(!L.buildCollisions().some(o=>!o.walkableSurface&&Math.abs(a.x-o.x)<a.hx+o.hx-.025&&Math.abs(a.z-o.z)<a.hz+o.hz-.025&&a.y+Math.min(a.height,.14)>o.y&&a.y<o.y+o.height-.01),a.id);
 }
 // The whole footprint (including handle swing and interaction space) stays out
 // of the transverse and longitudinal door approaches, not just out of the doorway.
 const doors=m13DoorPlan(L.ROOMS,L.Y).filter(d=>d.id.startsWith('stase-'));
 assert.equal(doors.length,4);
 for(const d of doors) for(const a of b.colliders()){
  const x=a.x-d.x,z=a.z-d.z,normal=x*d.nx+z*d.nz,tangent=x*d.tx+z*d.tz;
  const hn=Math.abs(d.nx)*a.hx+Math.abs(d.nz)*a.hz,ht=Math.abs(d.tx)*a.hx+Math.abs(d.tz)*a.hz;
  assert.ok(Math.abs(tangent)-ht>2.95||normal+hn<-8||normal-hn>2,a.id+' '+d.id);
 }
 for(const s of STASE_CAGES_280){
  const pos=cagePoint(s,0,3.10);
  assert.equal(t.height(pos.x,pos.z,0,8.05),8);
 }
});
test('A shot, a normal use, a distant or rear swing and an enemy hit never pop a latch',()=>{
 const {b,g,place}=fixture(),s=b.bays[0];
 place(s.x,cagePoint(s,0,3.10).z);
 assert.ok(b.target(g.player,{x:0,z:1}));assert.equal(b.resolve(g,{type:'melee',hit:false}),null);
 b.queue({x:0,z:1});assert.equal(b.resolve(g,{type:'shot'}),null);
 assert.equal(b.resolve(g,{type:'melee',hit:true}),null);
 for(const [x,z,dir] of [[s.x,cagePoint(s,0,6).z,{x:0,z:1}],[s.x,cagePoint(s,0,3.10).z,{x:1,z:0}],[s.x,cagePoint(s,0,1.10).z,{x:0,z:-1}],[s.x+2,cagePoint(s,0,3.10).z,{x:0,z:1}]]){
  place(x,z);b.queue(dir);assert.equal(b.resolve(g,{type:'melee',hit:false}),null);
 }
 assert.equal(g.pickups.length,0);assert.equal(s.started,null);
});
test('Real crosse events release their chosen gates only once and create their distinct supplies',()=>{
 for(const [i,hero] of ['ghju','lylu'].entries()){
  const {b,g,sync,place}=fixture(hero),s=b.bays[i];
  place(s.x,cagePoint(s,0,3.10).z);
  const a={x:s.x,y:9.1,z:g.player.z},z={...a,z:cagePoint(s,0,1.85).z};
  assert.ok(g.blocked(a,z));
  const dir={x:0,z:1};assert.equal(g.melee(dir),true);b.queue(dir);
  for(let f=0;f<27;f++){g.step(1/60,{x:0,z:0,yaw:0});for(const e of g.drainEvents())if(e.type==='melee')b.resolve(g,e,sync);b.update(g.time,sync);}
  assert.equal(s.released,true);assert.ok(b.angle(s,g.time)>1.56);assert.equal(g.blocked(a,z),false);
  assert.ok(g.obstacles.some(q=>q.id===s.id+'-battant'));
  assert.ok(g.obstacles.some(q=>q.id===b.bays[1-i].id+'-porte'));
  assert.equal(g.pickups.length,1);assert.equal(g.pickups[0].kind,s.loot);
  b.queue(dir);assert.equal(b.resolve(g,{type:'melee',hit:false},sync),null);
  assert.equal(g.pickups.length,1);
  b.reset();sync();assert.ok(g.blocked(a,z));
 }
});
test('The central route through the room is unaffected and the opened cage can actually be entered',()=>{
 const {b,g,sync,place}=fixture(),s=b.bays[0];
 const walk=(z)=>{for(let i=0;i<750;i++){const dz=z-g.player.z;if(Math.abs(dz)<.14)break;const yaw=dz<0?0:Math.PI;g.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*2.7),yaw,moveYaw:yaw});}return g.player.z;};
 place(-79,-20);assert.ok(Math.abs(walk(-38)+38)<.26);
 const q=cagePoint(s,.33,3.12),inside=cagePoint(s,0,.2).z;
 place(q.x,q.z);assert.ok(walk(inside)<cagePoint(s,0,2.035).z);
 place(q.x,q.z);b.queue({x:0,z:1});assert.ok(b.resolve(g,{type:'melee',hit:false},sync));b.update(g.time+.30,sync);
 assert.ok(Math.abs(walk(inside)-inside)<.26);
});
test('Blender reuses the same asset for both reserves with transparent cut-outs and an operable hinge',async()=>{
 const state=createStaseCageState280(),scene=new T.Group();
 const a=attachStaseCages280(T,scene,mats(),state,{fetchImpl});
 assert.equal(await a.ready,true);assert.deepEqual(a.stats(),{mode:'blender',tris:614,bytes:8013,bays:2,batches:8,opened:0});
 const g=scene.getObjectByName('Réserves / grille');assert.ok(g.isInstancedMesh&&g.count===2&&g.material.alphaTest>.4);
 state.bays[0].started=0;a.update(1);const group=scene.getObjectByName('M13 / réserves grillagées');
 assert.ok(group.children[0].rotation.y>4.70);assert.equal(group.children[1].rotation.y,Math.PI);
 a.dispose();assert.equal(scene.children.length,0);
});
test('A missing mesh download retains the grille and the game state remains functional',async()=>{
 const state=createStaseCageState280(),scene=new T.Group();
 const a=attachStaseCages280(T,scene,mats(),state,{fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');assert.ok(scene.getObjectByName('Réserves / grille'));a.dispose();
});

test('The four room doors retain their exact approach lanes with gates shut or open',()=>{
 const doors=createM13DoorController(L.ROOMS,L.Y),base=L.buildCollisions();
 for(const open of [false,true]){
  const cages=createStaseCageState280();
  if(open)cages.bays.forEach(s=>{s.started=0;s.released=true;});
  for(const d of doors.sites.filter(d=>d.id.startsWith('stase-'))){
   const all=[...base,...cages.colliders()];
   const collides=(x,z)=>all.filter(a=>a.y<9.5&&a.y+a.height>8.2&&a.kind.startsWith('grille-stase')).some(a=>Math.abs(x-a.x)<a.hx+.42&&Math.abs(z-a.z)<a.hz+.42);
   for(const across of [-.9,0,.9])for(let n=-7.6;n<=1.5;n+=.1){
    assert.equal(collides(d.x+d.nx*n+d.tx*across,d.z+d.nz*n+d.tz*across),false,d.id);
   }
  }
 }
});
