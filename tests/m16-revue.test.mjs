import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {usesStation} from '../dist/m16-objectives.js';
import {createM16Mission} from '../dist/m16-mission.js';
import {ROOM_FLOORS,APRONS,m16TrailSamples} from '../dist/m16-floor-spec.js';

const cols=L.buildCollisions(),traversal=L.createTraversal();
const game=()=>{const g=new ArenaGame(cols,()=>.5,traversal);g.nextWave=-1;g.mode='campaign';return g;};
const at=(g,x,z)=>Object.assign(g.player,{x,z,elevation:L.groundSample(x,z),grounded:true,verticalSpeed:0});
function walk(g,x,z,limit=4500){
 const y=L.groundSample(x,z);
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-y)<.27)return true;
  const yaw=Math.atan2(-dx,-dz);g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 return false;
}
test('M16 both main and auxiliary routes pass actual controller physics',()=>{
 const g=game();at(g,L.START.x,L.START.z);
 let n=0;
 for(const [i,p] of L.GUIDES.entries())for(const {x,z} of p.slice(1)){assert.ok(walk(g,x,z),L.INTERACTIONS[i].id+' @ '+x+' '+z);n++;}
 assert.equal(n,27);
 for(const r of L.EXPLORATION){at(g,...r.points[0]);for(const [x,z] of r.points.slice(1))assert.ok(walk(g,x,z),r.id+' @ '+x+' '+z);}
});
test('M16 all 22 stations have physical colliders and stand reachable from their fronts',()=>{
 const g=game(),stations=L.objectiveStations();
 assert.equal(stations.length,22);
 for(const [i,s] of stations.entries()){
  const it=L.INTERACTIONS[i];assert.equal(it.id,s.id);
  if(s.automatic){assert.ok(!cols.some(c=>c.id==='m16-console-'+s.id));continue;}
  assert.ok(cols.some(c=>c.id==='m16-console-'+s.id));
  at(g,it.x,it.z);assert.ok(walk(g,s.face.x,s.face.z,100),s.id);
  assert.equal(usesStation(g.player,s),true,s.id);
  assert.equal(usesStation({x:s.x-Math.sin(s.yaw),z:s.z-Math.cos(s.yaw),elevation:s.y},s),false);
 }
});
test('M16 physically blocks the sas until the control completes, and restores an open door',()=>{
 const g=game(),saved=new Map(),storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},door=new Map();
 const create=()=>createM16Mission({game:g,storage,hooks:{setDoor:(id,o)=>door.set(id,o)}});
 let m=create();m.start();const gate=L.GATE;
 assert.equal(door.get(gate.id),false);
 assert.equal(g.obstacles.some(c=>c.id===gate.id),true);
 at(g,gate.x,gate.z+3);assert.equal(walk(g,gate.x,gate.z-2,180),false);
 for(const id of ['access','gate']){
  const s=L.objectiveStations().find(s=>s.id===id);at(g,s.face.x,s.face.z);if(id==='access'){assert.equal(m.interact(),null);m.update();}else assert.equal(m.interact()?.id,id);
  if(id==='gate'){g.time+=L.HOLDS.gate+1;m.update();}
 }
 assert.equal(m.stageId,'archives');
 assert.equal(door.get(gate.id),true);
 assert.equal(g.obstacles.some(c=>c.id===gate.id),false);
 at(g,gate.x,gate.z+3);assert.ok(walk(g,gate.x,gate.z-2,180));
 m=create();m.start({resume:true});assert.equal(m.stageId,'archives');assert.equal(door.get(gate.id),true);assert.deepEqual(m.opened,[gate.id]);
});
test('M16 shelter access uses the authored door and its actual cabin is reachable',()=>{
 const door=L.chapterSpaces().doors.find(p=>p.room==='access');assert.ok(door);
 const g=game(),dx=door.axis==='z'?door.side:0,dz=door.axis==='x'?door.side:0;
 at(g,door.x+dx*3,door.z+dz*3);
 assert.ok(walk(g,door.x-dx*1.35,door.z-dz*1.35,250));
});
test('M16 material classification and trail mesh follow actual surface',()=>{
 for(const r of L.ROOMS){assert.ok(ROOM_FLOORS[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,ROOM_FLOORS[r.id].sound);}
 for(const r of L.TERRACES){assert.ok(APRONS[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,'concrete');}
 assert.equal(L.walkSurfaces(-150,74)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(-7.5,0)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(-74,125)[0].surface,'gravel');
 for(const r of L.EXPLORATION){
  const n=m16TrailSamples(r.points,L.groundSample);
  assert.ok(n.every((s,i)=>s.y===L.groundSample(s.x,s.z)&&(!i||s.along>n[i-1].along)));
 }
});

test('memory screens separate the two recordings and keep both console approaches free',async()=>{
 const {MEMORY_BAYS}=await import('../dist/m16-memory-full-plan.js');
 const screens=cols.filter(c=>c.kind==='écran de mémoire');
 assert.deepEqual(MEMORY_BAYS.map(r=>r.id),['gab','car']);assert.equal(screens.length,2);
 for(const reel of MEMORY_BAYS){
  assert.ok(screens.some(c=>c.x===reel.x&&c.z===reel.signZ&&c.y>=13.8&&c.height>2));
  assert.equal(L.groundSample(reel.x,reel.z),12);
  for(const s of L.objectiveStations().filter(p=>p.id==='gab'||p.id==='car')){
   assert.ok(screens.every(c=>Math.hypot(s.x-c.x,s.z-c.z)>4));
  }
 }
});
